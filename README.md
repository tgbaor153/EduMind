# EduMind

EduMind is a React + Vite study app for Vietnamese high-school learners. It keeps the lesson explorer, interactive simulations, three-step practice, flashcards, error notebook, Pomodoro timer, light/dark themes, and optional Gemini tutor.

The current app architecture is preserved. RAG is an optional data/retrieval layer in `src/lib/rag.js`; the existing lesson screen, app state, and tutor flow use it without replacing the UI.

## Run locally

Requirements: Node.js 22.12 or newer, Python 3 for the OCR utilities, and (for PDF OCR) Poppler tools `pdfinfo` and `pdftoppm` on `PATH`.

```powershell
npm install
npm run dev
```

Create a production build with:

```powershell
npm run build
```

## RAG sources

- `public/data/lesson-packages.json` lists lessons and the verified chunk IDs each lesson may use.
- `public/data/ocr-chunks.jsonl` stores published OCR excerpts, one JSON object per line.
- `src/lib/rag.js` matches the active lesson, filters to `ready` lesson packages and `verified` chunks, then ranks excerpts within that lesson.
- `src/data/books.json` contains book metadata; `src/data/pedagogy-rules.json` contains tutoring guidance.

The published RAG corpus currently contains 242 ready lesson packages and 1,876 linked OCR chunks. Structural checks found valid JSONL, unique chunk IDs, and consistent lesson metadata. The repository marks these chunks as verified; their OCR text has not been independently compared with textbook scans in this checkout. See [`docs/rag-data-contract.md`](docs/rag-data-contract.md) for the record format, scope, and verification rules.

To prepare source material locally, the repository retains these OCR scripts:

```powershell
npm run ingest:ocr
npm run chunk:ocr
npm run build:lessons
npm run report:ocr
npm run publish:lessons
```

OCR drafts, scans, and review artifacts belong in ignored `corpus/` or root `data/` folders. Publish only reviewed excerpts and lesson packages. Do not upload textbook PDFs or unreviewed OCR text to the public repository.

## Gemini tutor

Learners can enter their own Gemini API key in the tutor settings. The app keeps that key in the browser session; never commit a personal key, `.env` file, or credential to this repository. When verified lesson sources are available, the tutor receives the matching excerpts and citation metadata. Without them, the tutor is instructed not to invent page references and the app reports the source limitation.

## Working together

Each contributor should clone the repository, create a feature branch, push that branch, and open a Pull request into `main`. A local clone changes only when its owner chooses to pull or merge updates.
