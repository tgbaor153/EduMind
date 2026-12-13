# EduMind React · kho OCR sách giáo khoa

React + Vite prototype for the EduMind study flow: grade → subject → book → chapter →
lesson. Lesson guides and page-linked OCR excerpts are stored as JSON/JSONL. The
current static client keeps Gemini disabled until a lesson and all its source
chunks have been reviewed and marked ready/verified.

## Current data state

The supplied PDFs were re-OCRed from scanned page images at 300 DPI with Tesseract
Vietnamese + English, PSM 3: 12 books and 1,111 pages. The corpus has 1,957 page
chunks; `corpus/manifest.json` lists each book, `corpus/ocr-quality.json` summarizes
page coverage and Tesseract confidence, `corpus/review-queue.json` lists
sparse/low-confidence pages and heading candidates, and `corpus/source-coverage.json`
compares supplied PDF lengths with printed book ranges. Engine confidence is not
a proof of Vietnamese text accuracy.

`public/data/lesson-packages.json` contains 242 fixed, prewritten lesson-guide
drafts across Math, Physics, and Chemistry for grades 10–12. `public/data/ocr-chunks.jsonl`
contains 1,823 OCR chunks linked by the candidate printed-page range of each
lesson (rather than only the opening page). Each excerpt is
marked `needs_review`; each available guide is also explicitly marked as a draft.
These guides are editorial drafts based on the corrected table-of-contents lesson
titles and standard lesson concepts. They are not yet verified against every
lesson scan. OCR can confuse Vietnamese diacritics, equations, symbols, tables, and
chemical notation, so the UI labels OCR as raw and keeps AI follow-up locked until
manual source review.

Six supplied files end at their back cover before the final printed content page:
Hóa học 11–12, Vật lí 12, and Toán 10 tập 2, Toán 11 tập 2, Toán 12 tập 2. The
lesson JSON marks missing lessons as `source_missing` and lessons interrupted by
the cut as `source_partial`; it does not invent a book explanation for missing
pages. The remaining six books cover their expected printed page ranges. See
`corpus/source-coverage.json` for per-book estimates. Page offsets are candidates
and still need image review.

## Run

```powershell
npm install
npm run dev
```

## Prepare OCR source chunks

The OCR engine and Vietnamese/English language data are installed with npm.
The ingestion script also needs Poppler's `pdfinfo` and `pdftoppm` commands on
`PATH` to read page counts and render scanned pages. It reads from
`D:\EduMind_Backend\RAG` by default and writes 300 DPI OCR to
`corpus/ocr-pages-300/`. Run:

```powershell
npm run ingest:ocr
npm run chunk:ocr
npm run build:lessons
npm run report:ocr
```

The first command creates the per-page OCR JSONL. The second builds one draft
chunk JSON per book under `corpus/books/`, the combined private corpus at
`data/ocr-chunks.jsonl`, plus the manifest and review queue. The third generates
the fixed lesson drafts and publishes only the source excerpts linked to those
lessons. All OCR remains `needs_review`; chapter/lesson page ranges are candidates.
After comparing source chunks and formulas with the page scans, set reviewed
chunks to `verified` and lesson packages to `ready`, then run
`npm run publish:lessons` to publish only verified excerpts.

The older 220 DPI pass is retained in `corpus/ocr-pages/` for comparison. The
high-resolution 300 DPI pass is the default source for chunking.

For a quick page-range check before full OCR:

```powershell
npm run ingest:ocr -- --only hoa10 --from-page 10 --max-pages 3
```

## Optional Gemini follow-up

Copy `.env.example` to `.env.local` and fill in the Firebase web app config plus
a reCAPTCHA v3 site key. Set up Firebase AI Logic, register the site in App Check,
and enforce Firebase App Check in the Firebase console.
Only verified source chunks from a `ready` lesson can be sent to Gemini; the
client never contains a Gemini API key. See [Firebase AI Logic web setup](https://firebase.google.com/docs/ai-logic/get-started?platform=web).
