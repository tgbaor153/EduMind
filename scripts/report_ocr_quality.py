#!/usr/bin/env python3
"""Summarize OCR coverage and engine confidence without labeling OCR as verified."""

from __future__ import annotations

import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGES_DIR = ROOT / "corpus" / "ocr-pages-300"
OUTPUT = ROOT / "corpus" / "ocr-quality.json"
LOW_CONFIDENCE_THRESHOLD = 75
SPARSE_TEXT_THRESHOLD = 20


def main() -> None:
    books = []
    all_confidences = []
    for file_path in sorted(PAGES_DIR.glob("*.jsonl")):
        if file_path.stem.startswith("_"):
            continue
        rows = [json.loads(line) for line in file_path.read_text(encoding="utf-8").splitlines() if line.strip()]
        page_numbers = [int(row["pdfPage"]) for row in rows]
        confidences = [float(row["ocrConfidence"]) for row in rows if row.get("ocrConfidence") is not None]
        all_confidences.extend(confidences)
        sparse = [int(row["pdfPage"]) for row in rows if len((row.get("ocrText") or "").strip()) < SPARSE_TEXT_THRESHOLD]
        low = [int(row["pdfPage"]) for row in rows if row.get("ocrConfidence") is None or float(row["ocrConfidence"]) < LOW_CONFIDENCE_THRESHOLD]
        expected = max(page_numbers, default=0)
        seen = set(page_numbers)
        status_counts = Counter(row.get("ocrStatus", "unknown") for row in rows)
        books.append({
            "bookId": file_path.stem,
            "bookTitle": rows[0].get("bookTitle") if rows else file_path.stem,
            "pageRows": len(rows),
            "expectedPagesFromPdfInfo": expected,
            "missingPageRows": sorted(set(range(1, expected + 1)) - seen),
            "duplicatePageNumbers": sorted(page for page in seen if page_numbers.count(page) > 1),
            "dpi": sorted({row.get("ocrDpi") for row in rows}),
            "psm": sorted({row.get("ocrPsm") for row in rows}),
            "engine": sorted({row.get("ocrEngine") for row in rows}),
            "averageEngineConfidence": round(sum(confidences) / len(confidences), 2) if confidences else None,
            "minimumEngineConfidence": min(confidences) if confidences else None,
            "lowConfidencePages": low,
            "sparseTextPages": sparse,
            "recognizedCharacters": sum(len((row.get("ocrText") or "").strip()) for row in rows),
            "ocrStatusCounts": dict(status_counts),
        })

    report = {
        "version": 1,
        "source": "corpus/ocr-pages-300/*.jsonl",
        "engine": "Tesseract.js 7, Vietnamese + English",
        "dpi": 300,
        "pageSegmentationMode": 3,
        "confidenceThreshold": LOW_CONFIDENCE_THRESHOLD,
        "sparseTextThresholdCharacters": SPARSE_TEXT_THRESHOLD,
        "note": "Tesseract confidence estimates recognition certainty; it is not a measured Vietnamese accuracy score. All OCR remains needs_review until checked against the page image.",
        "bookCount": len(books),
        "pageCount": sum(book["pageRows"] for book in books),
        "averageEngineConfidence": round(sum(all_confidences) / len(all_confidences), 2) if all_confidences else None,
        "lowConfidencePageCount": sum(len(book["lowConfidencePages"]) for book in books),
        "sparseTextPageCount": sum(len(book["sparseTextPages"]) for book in books),
        "books": books,
    }
    OUTPUT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote OCR report: {report['bookCount']} books, {report['pageCount']} page rows, average engine confidence {report['averageEngineConfidence']}%.")


if __name__ == "__main__":
    main()
