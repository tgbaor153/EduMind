#!/usr/bin/env python3
"""Build a page-cited RAG corpus and chapter/lesson heading candidates from OCR JSONL."""

from __future__ import annotations

import argparse
import json
import re
import unicodedata
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGES_DIR = ROOT / "corpus" / "ocr-pages-300"
BOOKS_DIR = ROOT / "corpus" / "books"
CHUNKS_FILE = ROOT / "data" / "ocr-chunks.jsonl"
MANIFEST_FILE = ROOT / "corpus" / "manifest.json"
REVIEW_QUEUE_FILE = ROOT / "corpus" / "review-queue.json"
CHUNK_SIZE = 1250
OVERLAP = 160
LOW_CONFIDENCE = 75

CHAPTER_RE = re.compile(r"^\s*(?:CHƯƠNG|CHUONG)\s+([IVXLCDM\d]+)\s*[:.\-–—]?\s*(.*)$", re.I)
LESSON_RE = re.compile(r"^\s*(?:BÀI|BAI)\s+(\d+)\s*[:.\-–—]?\s*(.*)$", re.I)


def read_jsonl(path: Path) -> list[dict]:
    rows = []
    for line_no, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip():
            continue
        try:
            rows.append(json.loads(line))
        except json.JSONDecodeError as exc:
            raise ValueError(f"Invalid JSON at {path}:{line_no}: {exc}") from exc
    return rows


def split_chunks(text: str) -> list[str]:
    text = re.sub(r"[\t ]+", " ", text.replace("\r", "")).strip()
    if not text:
        return []
    paragraphs = [part.strip() for part in re.split(r"\n\s*\n", text) if part.strip()]
    chunks: list[str] = []
    current = ""
    for paragraph in paragraphs:
        while len(paragraph) > CHUNK_SIZE:
            if current:
                chunks.append(current)
                current = ""
            boundary = paragraph.rfind(" ", 0, CHUNK_SIZE)
            boundary = boundary if boundary > CHUNK_SIZE * 0.55 else CHUNK_SIZE
            chunks.append(paragraph[:boundary].strip())
            paragraph = paragraph[max(0, boundary - OVERLAP):].strip()
        candidate = f"{current}\n{paragraph}".strip()
        if len(candidate) <= CHUNK_SIZE:
            current = candidate
        else:
            if current:
                chunks.append(current)
            current = paragraph
    if current:
        chunks.append(current)
    return chunks


def inspect_headings(page: dict, chapter: str | None, lesson: str | None):
    candidates = []
    for raw_line in (page.get("ocrText") or "").splitlines():
        line = re.sub(r"\s+", " ", raw_line).strip()
        if not line:
            continue
        chapter_match = CHAPTER_RE.match(line)
        if chapter_match:
            chapter = f"Chương {chapter_match.group(1)} {chapter_match.group(2)}".strip()
            lesson = None
            candidates.append({"kind": "chapter", "title": chapter, "pdfPage": page["pdfPage"]})
            continue
        lesson_match = LESSON_RE.match(line)
        if lesson_match:
            lesson = f"Bài {lesson_match.group(1)} {lesson_match.group(2)}".strip()
            candidates.append({"kind": "lesson", "title": lesson, "pdfPage": page["pdfPage"]})
    return chapter, lesson, candidates


def slug(value: str) -> str:
    value = value.lower().replace("đ", "d")
    value = "".join(char for char in unicodedata.normalize("NFD", value) if unicodedata.category(char) != "Mn")
    return re.sub(r"[^a-z0-9]+", "-", value).strip("-")[:90]


def main() -> int:
    parser = argparse.ArgumentParser(description="Build draft RAG chunks from per-page OCR JSONL.")
    parser.add_argument("--pages-dir", type=Path, default=PAGES_DIR, help="Directory containing per-book OCR JSONL.")
    args = parser.parse_args()
    pages_dir = args.pages_dir.resolve()
    page_files = sorted(pages_dir.glob("*.jsonl")) if pages_dir.exists() else []
    if not page_files:
        raise SystemExit(f"No per-book OCR JSONL found in {pages_dir}. Run npm run ingest:ocr first.")
    BOOKS_DIR.mkdir(parents=True, exist_ok=True)
    CHUNKS_FILE.parent.mkdir(parents=True, exist_ok=True)
    manifest = {"version": 1, "source": "scanned textbook PDFs", "books": []}
    total_chunks = 0
    total_heading_candidates = 0
    total_blank_pages = 0
    total_low_confidence_pages = 0
    review_queue = {"version": 1, "confidenceThreshold": LOW_CONFIDENCE, "flaggedPages": [], "headingCandidates": []}

    with CHUNKS_FILE.open("w", encoding="utf-8", newline="\n") as all_chunks:
        for page_file in page_files:
            pages = sorted(read_jsonl(page_file), key=lambda row: row.get("pdfPage", 0))
            if not pages:
                continue
            chunks = []
            heading_candidates = []
            current_chapter = None
            current_lesson = None
            blank_pages = []
            low_confidence_pages = []
            for page in pages:
                current_chapter, current_lesson, found = inspect_headings(page, current_chapter, current_lesson)
                heading_candidates.extend(found)
                text = page.get("ocrText", "")
                page_flags = []
                if len(text.strip()) < 20:
                    blank_pages.append(page.get("pdfPage"))
                    page_flags.append("sparse_text")
                confidence = page.get("ocrConfidence")
                if confidence is None or confidence < LOW_CONFIDENCE:
                    low_confidence_pages.append(page.get("pdfPage"))
                    page_flags.append("low_confidence")
                if page_flags:
                    review_queue["flaggedPages"].append({
                        "bookId": page.get("bookId"),
                        "sourceFile": page.get("sourceFile"),
                        "pdfPage": page.get("pdfPage"),
                        "ocrConfidence": confidence,
                        "characterCount": len(text.strip()),
                        "flags": page_flags,
                    })
                for candidate in found:
                    review_queue["headingCandidates"].append({
                        "bookId": page.get("bookId"),
                        "sourceFile": page.get("sourceFile"),
                        **candidate,
                        "status": "needs_review",
                    })
                for index, chunk_text in enumerate(split_chunks(text)):
                    chunk_id = f"{page['bookId']}-p{page['pdfPage']:03d}-c{index + 1:02d}"
                    chapter_id = f"{page['bookId']}-ch-{slug(current_chapter)}" if current_chapter else None
                    lesson_id = f"{page['bookId']}-lesson-{slug(current_lesson)}" if current_lesson else None
                    chunk = {
                        "chunkId": chunk_id,
                        "bookId": page["bookId"],
                        "bookTitle": page.get("bookTitle"),
                        "subject": page.get("subject"),
                        "grade": page.get("grade"),
                        "volume": page.get("volume"),
                        "sourceFile": page.get("sourceFile"),
                        "sourceSha256": page.get("sourceSha256"),
                        "pdfPage": page.get("pdfPage"),
                        "printedPage": page.get("printedPage"),
                        "chapterId": chapter_id,
                        "chapterTitle": current_chapter,
                        "lessonId": lesson_id,
                        "lessonTitle": current_lesson,
                        "sectionTitle": None,
                        "text": chunk_text,
                        "ocrConfidence": page.get("ocrConfidence"),
                        "ocrEngine": page.get("ocrEngine"),
                        "ocrDpi": page.get("ocrDpi"),
                        "ocrPsm": page.get("ocrPsm"),
                        "ocrLanguages": page.get("ocrLanguages"),
                        "printedPageCandidate": page.get("printedPageCandidate"),
                        "structureStatus": "heading_candidate_needs_review",
                        "ocrStatus": "needs_review",
                    }
                    chunks.append(chunk)
                    all_chunks.write(json.dumps(chunk, ensure_ascii=False) + "\n")

            first = pages[0]
            book = {
                "version": 1,
                "bookId": first["bookId"],
                "bookTitle": first.get("bookTitle"),
                "subject": first.get("subject"),
                "grade": first.get("grade"),
                "volume": first.get("volume"),
                "sourceFile": first.get("sourceFile"),
                "sourceSha256": first.get("sourceSha256"),
                "pageCountOcr": len(pages),
                "pageCountWithText": sum(bool((page.get("ocrText") or "").strip()) for page in pages),
                "headingCandidates": heading_candidates,
                "blankOrLowTextPages": blank_pages,
                "lowConfidencePages": low_confidence_pages,
                "chunks": chunks,
                "reviewStatus": "ocr_draft_needs_human_review",
            }
            book_path = BOOKS_DIR / f"{first['bookId']}.json"
            book_path.write_text(json.dumps(book, ensure_ascii=False, indent=2), encoding="utf-8")
            row = {"bookId": first["bookId"], "bookTitle": first.get("bookTitle"), "subject": first.get("subject"), "grade": first.get("grade"), "volume": first.get("volume"), "pages": len(pages), "pagesWithText": book["pageCountWithText"], "blankOrLowTextPages": blank_pages, "lowConfidencePages": low_confidence_pages, "chunks": len(chunks), "headingCandidates": len(heading_candidates), "json": str(book_path.relative_to(ROOT))}
            manifest["books"].append(row)
            total_chunks += len(chunks)
            total_heading_candidates += len(heading_candidates)
            total_blank_pages += len(blank_pages)
            total_low_confidence_pages += len(low_confidence_pages)
            print(f"{first['bookId']}: {len(pages)} pages · {len(chunks)} chunks · {len(heading_candidates)} heading candidates · {len(blank_pages)} sparse-text · {len(low_confidence_pages)} low-confidence pages")

    manifest["totals"] = {
        "books": len(manifest["books"]),
        "pages": sum(book["pages"] for book in manifest["books"]),
        "chunks": total_chunks,
        "headingCandidates": total_heading_candidates,
        "sparseTextPages": total_blank_pages,
        "lowConfidencePages": total_low_confidence_pages,
    }
    MANIFEST_FILE.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_FILE.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    REVIEW_QUEUE_FILE.write_text(json.dumps(review_queue, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nWrote {total_chunks} draft chunks to {CHUNKS_FILE}")
    print(f"Wrote per-book JSON files, manifest, and OCR review queue to {BOOKS_DIR.parent}")
    print("OCR and detected chapter/lesson headings remain review candidates; no chunk is marked verified.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
