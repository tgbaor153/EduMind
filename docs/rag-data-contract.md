# EduMind RAG data contract

EduMind keeps its React app, lesson state, simulations, and DeepSeek tutor flow. The RAG layer is a client-side retrieval service in `src/lib/rag.js`; it reads only the small, published files under `public/data/` and scopes retrieval to the active lesson.

## Published files

- `public/data/lesson-packages.json`: reviewed lesson records and the chunk IDs allowed for each lesson.
- `public/data/ocr-chunks.jsonl`: one OCR chunk per line. Only chunks manually checked against the book should be published here.
- `src/data/books.json`: curriculum book metadata copied from the upstream EduMind repository.

The current corpus contains 242 lesson packages marked `ready` across Toán, Vật lí, and Hóa học for Grades 10–12. It has 1,876 OCR records: 1,864 clean, linked excerpts are eligible for the library and retrieval; 12 `rejected_noise` records are unlinked and excluded. Every ready lesson has at least one eligible linked excerpt, and the chunk IDs and lesson metadata are structurally consistent. The app's **Kho học liệu** page browses those excerpts by subject, grade, book, chapter, and lesson.

The study dashboard builds its chapter and lesson navigation from these same ready lesson packages when the RAG index loads. This exposes the complete 242-lesson corpus in the learning flow rather than only the starter chapter lists. All 242 packages have a lesson-specific real-world example and linked source IDs. Of these, 218 have a mapped interactive model; chapter reviews and lessons without a sound, topic-specific model remain example-and-reading lessons instead of showing an unrelated animation. Model keys and parameter descriptions are stored with each lesson package and rendered by `src/components/Simulation.jsx`.

Coverage by subject and grade:

| Subject | Grade | Ready lessons | Chapters | Eligible excerpts |
| --- | ---: | ---: | ---: | ---: |
| Toán | 10 | 27 | 9 | 264 |
| Toán | 11 | 33 | 9 | 325 |
| Toán | 12 | 19 | 6 | 243 |
| Vật lí | 10 | 34 | 7 | 234 |
| Vật lí | 11 | 26 | 4 | 189 |
| Vật lí | 12 | 25 | 4 | 122 |
| Hóa học | 10 | 23 | 7 | 200 |
| Hóa học | 11 | 25 | 6 | 147 |
| Hóa học | 12 | 30 | 8 | 140 |

There are currently no RAG packages for Ngữ văn, Tiếng Anh, or Tin học. All 1,864 eligible excerpts lack a verified printed-page number, so the app cites PDF page numbers when present. This structural audit does **not** compare OCR wording, formulas, diagrams, or page labels with the source scans: the PDFs/scans are not included in this checkout. Treat `verified` as the publisher's review status, not as an independent audit by this project.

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
  "realWorldExample": "A topic-specific example that connects the concept to a familiar situation.",
  "sourceChunkIds": ["toan10_tap1-p012-c01"],
  "simulation": {
    "enabled": true,
    "simKey": "logic-truth",
    "title": "Bảng giá trị đúng – sai của mệnh đề",
    "controls": ["Mệnh đề P", "Mệnh đề Q", "Phép toán"]
  },
  "status": "ready"
}
```

Use `simulation.enabled: false` and `simKey: "none"` when an interactive model would misrepresent a lesson (for example, chapter review or safety guidance). Do not attach an unrelated model just to increase model coverage.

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
4. Retrieved excerpts and citations are passed to the DeepSeek Edge Function as reference data. The tutor is instructed to cite only those references and disclose when evidence is insufficient.
5. If no verified source matches, the existing general/offline tutor remains available and does not invent textbook citations.

Review source scans, equations, units, reaction notation, diagrams, and printed page numbers before adding a chunk ID to a published lesson package. Keep draft OCR outside `public/data/`.
