# EduMind

EduMind is a React + Vite study app for Vietnamese high-school learners. It includes the lesson explorer, interactive simulations, three-step practice, flashcards, error notebook, Pomodoro timer, light/dark themes, and an adaptive DeepSeek tutor.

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

The published RAG corpus currently contains 242 ready lesson packages and 1,864 eligible excerpts for Toán, Vật lí, and Hóa học in Grades 10–12. Twelve rejected OCR-noise records remain in the source file for auditability but are not linked or shown. The app's **Kho học liệu** page browses excerpts by subject, grade, book, chapter, and lesson. The repository marks eligible chunks as verified; their OCR has not been independently compared with textbook scans in this checkout. See [`docs/rag-data-contract.md`](docs/rag-data-contract.md) for coverage and verification limits.

After the RAG catalog loads, the study view also derives its chapter list from those lesson packages so learners can open all 242 lessons. Topic-specific examples appear throughout; 218 lessons have matching interactive models and the remaining review or conceptual lessons stay without a model when one would be misleading.

To prepare source material locally, the repository retains these OCR scripts:

```powershell
npm run ingest:ocr
npm run chunk:ocr
npm run build:lessons
npm run report:ocr
npm run publish:lessons
```

OCR drafts, scans, and review artifacts belong in ignored `corpus/` or root `data/` folders. Publish only reviewed excerpts and lesson packages. Do not upload textbook PDFs or unreviewed OCR text to the public repository.

## DeepSeek tutor

The tutor calls a server-side DeepSeek endpoint. Supabase mode uses an authenticated Edge Function; Vercel mode uses `/api/deepseek-ai` and supports guest access. In both modes, the DeepSeek key stays server-side. Requests include recent chats, saved learning requests, current lesson data, verified RAG excerpts, and a learning summary from mastery and error records. Chat history is saved in the learner profile or browser storage for guests.

Setup and deployment steps for Supabase are in [`docs/deepseek-setup.md`](docs/deepseek-setup.md). For Vercel hosting where learners do not need to sign in to the app, use [`docs/vercel-deepseek-setup.md`](docs/vercel-deepseek-setup.md) and set `VITE_AI_PROVIDER=vercel`. Never place a DeepSeek secret in a `VITE_*` variable, browser storage, or source control. Supabase mode accepts up to 5 MB of uploads; Vercel mode caps uploads at 2.5 MB to fit its serverless request-body limit. Uploaded files expire after 24 hours. Do not attach confidential student records.

For a local demo without learner login or Supabase/Vercel CLI login, set `VITE_AI_PROVIDER=vercel` and `DEEPSEEK_API_KEY` in the ignored root `.env.local`, then run the existing `npm run dev`. The local Vite server provides the API route. See the local-demo section in [`docs/vercel-deepseek-setup.md`](docs/vercel-deepseek-setup.md).

Offline mode answers from the local lesson corpus and built-in practice pack. It can read TXT, MD, CSV, and JSON attachments locally; image and document understanding requires the online function.

## Google account sync

Google sign-in and per-account progress sync use Supabase Auth and a row-level secured `student_progress` table. Setup steps, the SQL migration, Google OAuth callback configuration, and the required environment variables are in [`docs/account-sync-setup.md`](docs/account-sync-setup.md). Do not put a Supabase service-role/secret key or Google client secret in the browser environment or repository. Until the Supabase URL and publishable key are configured, EduMind keeps using browser-local progress.

## Working together

Each contributor should clone the repository, create a feature branch, push that branch, and open a Pull request into `main`. A local clone changes only when its owner chooses to pull or merge updates.
