#!/usr/bin/env python3
"""Audit and safely clean obvious OCR noise in public/data/ocr-chunks.jsonl."""

from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_INPUT = ROOT / "public" / "data" / "ocr-chunks.jsonl"
DEFAULT_REPORT = ROOT / "docs" / "ocr-audit-report.json"

SAFE_REPLACEMENTS: list[tuple[str, str]] = [
    (r"(?m)^\s*[iIl1|!'\"`~*]{1,3}[\"”’]\s+(?=[A-ZÀ-Ỹ])", ""),
    (r"\bAT\s+(?=Galilei\b)", ""),
    (r"\bThuậtngữ\b", "Thuật ngữ"),
    (r"\bVAT\s*L[IÍ]\b", "VẬT LÍ"),
    (r"\bvat\s*li\b", "vật lí"),
    (r"\bvatli\b", "vật lí"),
    (r"\bNgười\s+tim\s+ra\b", "Người tìm ra"),
    (r"\bE\s*=\s*m\.c2\b", "$E = mc^2$"),
    (r"[\u200b\u200c\u200d\ufeff]", ""),
]


def has_glued_lower_upper(text: str) -> bool:
    for match in re.finditer(r"[^\W\d_]{2,}", text):
        word = match.group(0)
        for index in range(len(word) - 1):
            if word[index].islower() and word[index + 1].isupper():
                return True
    return False


def has_mismatched_quotes(text: str) -> bool:
    return bool(re.search(r'[“”][^“”]{0,40}"|"[^"]{0,40}[“”]', text))


def has_garbage_line(text: str) -> bool:
    return bool(re.search(r"(?m)^.{0,2}[^\w\sÀ-ỹ.,:;!?()\[\]{}+\-=/*^%°$]{2,}", text))


def safe_clean_text(text: str) -> tuple[str, int]:
    cleaned = text.replace("\r\n", "\n").replace("\r", "\n")
    changes = 0
    for pattern, replacement in SAFE_REPLACEMENTS:
        cleaned, count = re.subn(pattern, replacement, cleaned)
        changes += count
    lines = []
    for raw_line in cleaned.split("\n"):
        line = re.sub(r"[ \t]{2,}", " ", raw_line).rstrip()
        if line != raw_line:
            changes += 1
        lines.append(line)
    cleaned = "\n".join(lines).strip()
    return cleaned, changes


def inspect_chunk(row: dict) -> list[str]:
    text = str(row.get("text") or "")
    issues: list[str] = []
    confidence = row.get("ocrConfidence")
    if isinstance(confidence, (int, float)) and confidence < 80:
        issues.append(f"low_confidence:{confidence}")
    if "|" in text:
        issues.append("contains_pipe")
    if has_glued_lower_upper(text):
        issues.append("glued_lower_upper")
    if has_mismatched_quotes(text):
        issues.append("mismatched_quotes")
    if has_garbage_line(text):
        issues.append("garbage_line")
    if re.search(r"\bVAT\s*L[IÍY]\b|\bvatli\b|\bThuậtngữ\b", text):
        issues.append("missing_accent_or_glued_term")
    if re.search(r"[a-zA-Z]\.[a-zA-Z]\d\b", text):
        issues.append("possible_broken_formula")
    if "\ufffd" in text:
        issues.append("replacement_char")
    return issues


def read_jsonl(path: Path) -> list[dict]:
    records: list[dict] = []
    for line_no, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip():
            continue
        try:
            records.append(json.loads(line))
        except json.JSONDecodeError as exc:
            raise ValueError(f"Invalid JSON in {path} line {line_no}: {exc}") from exc
    return records


def main() -> int:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except (AttributeError, OSError):
        pass

    parser = argparse.ArgumentParser(description="Audit and safely clean OCR chunks.")
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT, help="Path to ocr-chunks.jsonl")
    parser.add_argument("--report", type=Path, default=DEFAULT_REPORT, help="Path to write JSON audit report")
    parser.add_argument("--apply", action="store_true", help="Write safe text cleanups back to input file (creates .bak)")
    args = parser.parse_args()

    input_path = args.input.resolve()
    if not input_path.exists():
        raise SystemExit(f"Missing input file: {input_path}")

    rows = read_jsonl(input_path)
    issue_counts: Counter[str] = Counter()
    flagged_items: list[dict] = []
    cleaned_rows: list[dict] = []
    modified_chunks = 0
    total_replacements = 0

    for row in rows:
        updated = dict(row)
        if row.get("ocrStatus") == "verified":
            original_text = str(row.get("text") or "")
            cleaned_text, change_count = safe_clean_text(original_text)
            if cleaned_text != original_text:
                updated["text"] = cleaned_text
                modified_chunks += 1
                total_replacements += change_count
            issues = inspect_chunk(updated)
            for issue in issues:
                key = issue.split(":", 1)[0]
                issue_counts[key] += 1
            if issues:
                flagged_items.append({
                    "chunkId": updated.get("chunkId"),
                    "subject": updated.get("subject"),
                    "grade": updated.get("grade"),
                    "bookId": updated.get("bookId"),
                    "pdfPage": updated.get("pdfPage"),
                    "ocrConfidence": updated.get("ocrConfidence"),
                    "issues": issues,
                    "preview": str(updated.get("text") or "")[:180],
                })
        cleaned_rows.append(updated)

    report = {
        "inputFile": str(input_path),
        "totalRecords": len(rows),
        "verifiedRecords": sum(1 for row in rows if row.get("ocrStatus") == "verified"),
        "modifiedChunksBySafeClean": modified_chunks,
        "totalSafeReplacements": total_replacements,
        "flaggedChunkCount": len(flagged_items),
        "issueCounts": dict(issue_counts.most_common()),
        "note": "Safe clean fixes only unambiguous OCR typos. Flagged items (especially multi-column layouts, tables, and formulas) still require comparison against the textbook scan.",
        "flaggedChunks": flagged_items,
    }

    args.report.parent.mkdir(parents=True, exist_ok=True)
    args.report.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    if args.apply and modified_chunks > 0:
        backup_path = input_path.with_suffix(input_path.suffix + ".bak")
        shutil.copy2(input_path, backup_path)
        input_path.write_text(
            "".join(json.dumps(row, ensure_ascii=False) + "\n" for row in cleaned_rows),
            encoding="utf-8",
        )
        print(f"Backup created: {backup_path}")
        print(f"Applied safe cleanup to {modified_chunks} chunks ({total_replacements} replacements).")
    elif args.apply:
        print("No chunks required safe cleanup.")
    else:
        print(f"Dry run complete. {modified_chunks} chunks would be cleaned ({total_replacements} replacements).")

    print(f"Flagged {len(flagged_items)} chunks for review -> {args.report}")
    print("Issue counts:", dict(issue_counts.most_common()))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())