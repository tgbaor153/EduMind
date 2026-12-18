#!/usr/bin/env python3
"""Publish only reviewed chunks referenced by public fixed lesson packages."""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "data" / "ocr-chunks.jsonl"
PACKAGES = ROOT / "public" / "data" / "lesson-packages.json"
PUBLISHED = ROOT / "public" / "data" / "ocr-chunks.jsonl"
MIN_CONFIDENCE = 80


def read_jsonl(path: Path) -> list[dict]:
    if not path.exists():
        return []
    records = []
    for line_no, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip():
            continue
        try:
            records.append(json.loads(line))
        except json.JSONDecodeError as exc:
            raise ValueError(f"Invalid JSON in {path} line {line_no}: {exc}") from exc
    return records


def find_ocr_issues(chunk: dict) -> list[str]:
    text = str(chunk.get("text") or "")
    issues: list[str] = []
    confidence = chunk.get("ocrConfidence")
    if isinstance(confidence, (int, float)) and confidence < MIN_CONFIDENCE:
        issues.append(f"ocrConfidence {confidence} < {MIN_CONFIDENCE}")
    if re.search(r"^\s*[iIl1|!'\"`~*]{1,3}[\"”’]\s+", text):
        issues.append("leading symbol noise")
    if re.search(r"\bVAT\s*L[IÍY]\b|\bvatli\b|\bThuậtngữ\b", text):
        issues.append("missing Vietnamese accent or glued word")
    if re.search(r"(?m)^.{0,2}[^\w\sÀ-ỹ.,:;!?()\[\]{}+\-=/*^%°$]{2,}", text):
        issues.append("suspicious garbage line")
    if "\ufffd" in text:
        issues.append("invalid unicode replacement char")
    return issues


def main() -> int:
    parser = argparse.ArgumentParser(description="Publish verified OCR chunks referenced by lesson-packages.json.")
    parser.add_argument(
        "--strict-ocr",
        action="store_true",
        help="Fail publishing if any referenced chunk triggers OCR quality checks.",
    )
    args = parser.parse_args()

    if not PACKAGES.exists():
        raise SystemExit(f"Missing lesson package file: {PACKAGES}")
    package_data = json.loads(PACKAGES.read_text(encoding="utf-8"))
    chunks = read_jsonl(SOURCE)
    by_id = {chunk.get("chunkId"): chunk for chunk in chunks}
    referenced = {
        chunk_id
        for lesson in package_data.get("lessons", [])
        for chunk_id in lesson.get("sourceChunkIds", [])
    }
    unapproved_lessons = [
        lesson.get("id", "(no id)")
        for lesson in package_data.get("lessons", [])
        if lesson.get("sourceChunkIds") and lesson.get("status") != "ready"
    ]
    if unapproved_lessons:
        print(
            "Lessons with source references must be marked status=ready after editorial review:",
            ", ".join(unapproved_lessons),
        )
        return 2
    missing = sorted(chunk_id for chunk_id in referenced if chunk_id not in by_id)
    unverified = sorted(
        chunk_id
        for chunk_id in referenced
        if chunk_id in by_id and by_id[chunk_id].get("ocrStatus") != "verified"
    )
    if missing or unverified:
        if missing:
            print("Missing referenced chunks:", ", ".join(missing))
        if unverified:
            print("Chunks must be reviewed and marked ocrStatus=verified:", ", ".join(unverified))
        return 2
    mismatches = []
    for lesson in package_data.get("lessons", []):
        for chunk_id in lesson.get("sourceChunkIds", []):
            chunk = by_id[chunk_id]
            for field in ("bookId", "subject", "grade", "chapterId", "lessonId"):
                if lesson.get(field) is not None and chunk.get(field) != lesson.get(field):
                    mismatches.append(f"{lesson.get('id')} ↔ {chunk_id}: {field}")
    if mismatches:
        print("Lesson/source metadata mismatch:")
        print("\n".join(f"  - {item}" for item in mismatches))
        return 2

    ocr_warnings = []
    for chunk_id in sorted(referenced):
        issues = find_ocr_issues(by_id[chunk_id])
        if issues:
            ocr_warnings.append(f"{chunk_id}: {', '.join(issues)}")
    if ocr_warnings:
        print(f"OCR quality check flagged {len(ocr_warnings)} chunk(s):")
        for item in ocr_warnings[:30]:
            print(f"  - {item}")
        if len(ocr_warnings) > 30:
            print(f"  ... and {len(ocr_warnings) - 30} more.")
        if args.strict_ocr:
            print("Publishing aborted due to --strict-ocr.")
            return 2

    selected = [by_id[chunk_id] for chunk_id in sorted(referenced)]
    PUBLISHED.parent.mkdir(parents=True, exist_ok=True)
    PUBLISHED.write_text(
        "".join(json.dumps(row, ensure_ascii=False) + "\n" for row in selected),
        encoding="utf-8",
    )
    print(f"Published {len(selected)} referenced verified source chunks to {PUBLISHED}")
    print("Only lesson-linked excerpts are placed in the static public directory.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())    