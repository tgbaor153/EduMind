# EduMind RAG data contract

EduMind keeps its current React app, lesson state, simulations, and Gemini chat flow. The RAG layer is an optional client-side retrieval service in `src/lib/rag.js`; it reads only the small, published files under `public/data/` and scopes retrieval to the active lesson.

## Published files

- `public/data/lesson-packages.json`: reviewed lesson records and the chunk IDs allowed for each lesson.
- `public/data/ocr-chunks.jsonl`: one OCR chunk per line. Only chunks manually checked against the book should be published here.
- `src/data/books.json`: curriculum book metadata copied from the upstream EduMind repository.

The current published corpus contains 242 lesson packages marked `ready` and 1,876 OCR chunks marked `verified`. A structural audit confirmed that all package chunk references resolve, chunk IDs are unique, text is non-empty, and the linked subject, grade, book, chapter, and lesson metadata agree. This validates the data wiring and metadata only: the source PDFs/scans were not included in this checkout, so OCR wording, formulas, diagrams, and printed-page labels have not been independently checked against the books. Treat `verified` as the publisher's review status, not as an independent audit by this project.

## Lesson package

```json
{
  "id": "toan10_tap1-bai01",
  "bookId": "toan10_tap1",
  "subject": "toan",
  "grade": 10,
  "chapterId": "toan10_tap1-ch01",
  "chapterTitle": "Chương I · Mệnh đề và Tập hợp",
  "lessonTitle": "Bài 1 · Mệnh đề",
  "sourceChunkIds": ["toan10_tap1-p012-c01"],
  "status": "ready"
}
```

Optional `appLessonKey` can bind a package directly to the existing app identity, for example `toan-10-0-0`. Otherwise EduMind matches subject, grade, chapter, and lesson title conservatively; when the app lesson title has a `Bài N` number, a unique matching package lesson number may resolve shortened title variants only when title and chapter similarity pass minimum thresholds. Ambiguous matches are rejected.

## OCR chunk

```json
{
  "chunkId": "toan10_tap1-p012-c01",
  "subject": "toan",
  "grade": 10,
  "bookId": "toan10_tap1",
  "bookTitle": "Toán 10 · Tập 1",
  "sourceFile": "toan10_tap1.pdf",
  "sourceSha256": "...",
  "pdfPage": 12,
  "printedPage": 8,
  "chapterId": "toan10_tap1-ch01",
  "chapterTitle": "Chương I · Mệnh đề và Tập hợp",
  "lessonId": "toan10_tap1-bai01",
  "lessonTitle": "Bài 1 · Mệnh đề",
  "sectionTitle": "Khái niệm mệnh đề",
  "text": "Đoạn OCR đã được đối chiếu với trang sách...",
  "ocrStatus": "verified"
}
```

## Safety and retrieval rules

1. A lesson must have `status: "ready"` and list the chunk ID before that chunk can be used.
2. A chunk must have `ocrStatus: "verified"` and match the package's subject, grade, book, chapter, and lesson metadata.
3. Retrieval ranks only chunks attached to the active lesson. It never searches draft OCR or another chapter.
4. Retrieved excerpts and citations are passed to Gemini as reference data. The tutor is instructed to cite only those references and disclose when evidence is insufficient.
5. If no verified source matches, the existing general/offline tutor remains available and does not invent textbook citations.

Review source scans, equations, units, reaction notation, diagrams, and printed page numbers before adding a chunk ID to a published lesson package. Keep draft OCR outside `public/data/`.
