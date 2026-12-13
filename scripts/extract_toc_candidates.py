#!/usr/bin/env python3
"""Extract reviewable table-of-contents candidates from the targeted PSM 11 pass."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOC_DIR = ROOT / "corpus" / "ocr-toc-300"
OUTPUT = ROOT / "corpus" / "toc-candidates.json"

# These locations were inspected against the scanned page previews. TOC tables
# in these books use one or two pages; the rest of the first pages are front matter.
TOC_PAGES = {
    "hoa10": [5, 6], "hoa11": [6, 7], "hoa12": [6, 7],
    "ly10": [5], "ly11": [6], "ly12": [6],
    "toan10_tap1": [5], "toan10_tap2": [4],
    "toan11_tap1": [6], "toan11_tap2": [5],
    "toan12_tap1": [6], "toan12_tap2": [5],
}
LESSON_START = re.compile(r"^\s*(?:BÀI|BAI)\s*(\d{1,2})\s*[.:]?\s*(.*)$", re.I)
BAI_ONLY = re.compile(r"^\s*(?:BÀI|BAI)\s*$", re.I)
CHAPTER_START = re.compile(r"^\s*(?:CHƯƠNG|CHUONG)\b", re.I)
PAGE_NUMBER = re.compile(r"^\s*(\d{1,3})\s*[.]?\s*$")


def read_pages(book_id: str) -> dict[int, dict]:
    path = TOC_DIR / f"{book_id}.jsonl"
    pages = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.strip():
            row = json.loads(line)
            pages[row["pdfPage"]] = row
    return pages


def parse_lessons(text: str, pdf_page: int) -> list[dict]:
    lines = [re.sub(r"\s+", " ", line).strip() for line in text.splitlines()]
    found: list[dict] = []
    current: dict | None = None
    expect_number = False
    for line in lines:
        if not line or line.casefold() == "trang":
            continue
        if BAI_ONLY.match(line):
            if current and current.get("titleParts"):
                found.append(current)
            current = {"number": None, "titleParts": [], "printedPageCandidate": None, "tocPdfPage": pdf_page}
            expect_number = True
            continue
        match = LESSON_START.match(line)
        if match:
            if current and current.get("number") is not None:
                found.append(current)
            current = {
                "number": int(match.group(1)),
                "titleParts": [match.group(2).strip()] if match.group(2).strip() else [],
                "printedPageCandidate": None,
                "tocPdfPage": pdf_page,
            }
            expect_number = False
            continue
        if expect_number and current:
            number = PAGE_NUMBER.match(line)
            if number and 1 <= int(number.group(1)) <= 40:
                current["number"] = int(number.group(1))
                expect_number = False
                continue
        if current and current.get("number") is not None:
            page_match = PAGE_NUMBER.match(line)
            if page_match:
                page = int(page_match.group(1))
                if 1 <= page <= 220 and current["printedPageCandidate"] is None:
                    current["printedPageCandidate"] = page
                    continue
            if CHAPTER_START.match(line):
                found.append(current)
                current = None
                continue
            if not re.match(r"^(?:MỤC LỤC|MUC LUC|HOẠT ĐỘNG|BẢNG TRA CỨU|GIẢI THÍCH|TRANG)$", line, re.I):
                current["titleParts"].append(line)
    if current and current.get("number") is not None:
        found.append(current)

    cleaned = []
    seen = set()
    for row in found:
        title = re.sub(r"\s+", " ", " ".join(row["titleParts"])).strip(" .-–—")
        if not title or row["number"] is None:
            continue
        key = (row["number"], title.casefold())
        if key in seen:
            continue
        seen.add(key)
        cleaned.append({
            "lessonNumber": row["number"],
            "rawTitleCandidate": title,
            "printedPageCandidate": row["printedPageCandidate"],
            "tocPdfPage": row["tocPdfPage"],
            "status": "needs_scan_review",
        })
    return cleaned


def main() -> None:
    books = []
    for book_id, pages_to_read in TOC_PAGES.items():
        pages = read_pages(book_id)
        candidates = []
        for page_number in pages_to_read:
            if page_number in pages:
                candidates.extend(parse_lessons(pages[page_number].get("ocrText", ""), page_number))
        # Keep the first title for a repeated lesson number and retain the count
        # so a reviewer can spot accidental OCR duplication.
        by_number: dict[int, list[dict]] = {}
        for candidate in candidates:
            by_number.setdefault(candidate["lessonNumber"], []).append(candidate)
        books.append({
            "bookId": book_id,
            "tocPdfPages": pages_to_read,
            "lessonCandidates": [rows[0] for _, rows in sorted(by_number.items())],
            "duplicateNumberCandidates": {
                str(number): rows for number, rows in by_number.items() if len(rows) > 1
            },
            "status": "candidate_list_needs_scan_review",
        })
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps({"version": 1, "books": books}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote TOC candidates for {len(books)} books to {OUTPUT}")
    print(f"Lesson candidates: {sum(len(book['lessonCandidates']) for book in books)}; all remain needs_scan_review.")


if __name__ == "__main__":
    main()
