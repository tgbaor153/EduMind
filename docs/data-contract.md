# EduMind content data

The client loads a small lesson package and selected JSONL source chunks.
`books.json` maps the dropdown options to the existing PDFs.
`lesson-packages.json` stores the fixed, reviewed narrative. `data/ocr-chunks.jsonl`
is the local draft corpus; `public/data/ocr-chunks.jsonl` contains only verified
chunks cited by public lesson packages.

## OCR chunk record

One JSON object per line:

```json
{
  "chunkId": "toan11_tap1-p012-c01",
  "subject": "toan",
  "grade": 11,
  "bookId": "toan11_tap1",
  "bookTitle": "Toán 11 · Tập 1",
  "sourceFile": "toan11_tap1.pdf",
  "sourceSha256": "...",
  "pdfPage": 12,
  "printedPage": 8,
  "chapterId": "toan11-tap1-ch01",
  "chapterTitle": "Chương I · ...",
  "lessonId": "toan11-tap1-bai01",
  "lessonTitle": "Bài 1 · ...",
  "sectionTitle": "...",
  "text": "Đoạn OCR đã rà soát...",
  "ocrStatus": "verified"
}
```

`pdfPage` is the physical PDF page index. `printedPage` is the page number printed
on the textbook page; it must be filled during review rather than guessed from
the PDF offset. The OCR script intentionally leaves lesson mapping and printed
page blank, and marks every row `needs_review`.

`ocrConfidence`, `ocrEngine`, and `ocrDpi` record the OCR pass for triage. The
`corpus/review-queue.json` file lists pages with sparse OCR or confidence below
the configured threshold (75), plus detected chapter/lesson heading candidates.
These flags prioritize manual review; a high confidence score is not proof that
equations, diagrams, or chemical notation were read correctly.

## Fixed lesson package

Each lesson record in `public/data/lesson-packages.json` has `id`, `bookId`,
`subject`, `grade`, `chapterId`, `chapterTitle`, `lessonTitle`, `lead`,
`coreIdea`, `steps`, `interactive`, `misconceptions`, `sourceChunkIds`, and
`status`. Add a `sourceChunkId` only after the text and printed page are checked.
Only `verified` chunks should be published in `sourceChunkIds`; demo packages
must remain clearly marked and cannot be treated as verified source material.

Use [`src/data/pedagogy-rules.json`](../src/data/pedagogy-rules.json) when
authoring fixed guides: it defines the shared Socratic style and subject-specific
teaching sequence for Math, Physics, and Chemistry.

## Review workflow

1. Run `npm run ingest:ocr` to OCR the PDFs in `D:\EduMind_Backend\RAG` with the
   local Tesseract.js Vietnamese and English models. Per-page OCR JSONL is written
   to `corpus/ocr-pages/`; book pages are not uploaded to a model API.
2. Run `npm run chunk:ocr` to create one JSON file per book, a corpus manifest,
   and draft chunks in `data/ocr-chunks.jsonl` outside the static public folder.
3. Inspect OCR beside the PDF page image. Correct formula symbols, units,
   reaction equations, table reading order, and printed page numbers.
4. Assign each chunk to a chapter and lesson; do not infer printed page numbers
   from PDF page numbers.
5. Write the fixed narrative using the checked source chunks and add their IDs
   to `sourceChunkIds`.
6. Run `npm run publish:lessons` to copy only verified lesson-linked excerpts
   into the static public folder.
7. Run the app. The lesson page displays verified source excerpts when they
   exist. The EduMind tutor receives only the verified excerpts linked to the
   active lesson; without them, the app reports that source coverage is
   unavailable.

The published corpus currently includes 242 ready lesson packages and 1,876
linked OCR chunks. Structural checks confirm package references and metadata
consistency, but the source scans are not included in this checkout. Treat the
publisher's `verified` flag as a review claim until each chunk, formula, and
printed page number is independently checked against its source scan.

This is a small static curriculum retrieval setup: the selected lesson narrows
the search to its source chunks, so the app does not need to download/index the
entire textbook set in the browser.
