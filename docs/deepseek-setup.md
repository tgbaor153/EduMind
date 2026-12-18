# DeepSeek tutor setup

EduMind sends online chat requests through the authenticated `deepseek-ai` Supabase Edge Function. The browser never receives the DeepSeek API key. Online chat requires a signed-in learner; guests can use the local offline tutor.

## Rotate and store the API key

The key pasted into chat should be revoked in the DeepSeek console and replaced with a new key. Store the replacement only in Supabase **Edge Functions → Secrets** as `DEEPSEEK_API_KEY`. Do not put it in `VITE_*`, browser storage, source files, or screenshots.

For local development, create `supabase/functions/.env` (ignored by Git) with:

```dotenv
DEEPSEEK_API_KEY=your_rotated_key
```

Start the local Supabase stack and serve the function:

```powershell
npx supabase start
npx supabase functions serve deepseek-ai
```

Set the production secret in the Supabase dashboard, then deploy:

```powershell
npx supabase login
npx supabase functions deploy deepseek-ai --project-ref YOUR_PROJECT_REF
```

The CLI login must use the Supabase account that owns the project. Verify that `VITE_SUPABASE_URL` in the app points to the same project before deploying.

The project config requires JWT verification. The function also confirms the session against Supabase Auth before it calls DeepSeek.

## What the tutor uses

- The active subject, grade, chapter, lesson summary, and verified RAG excerpts attached to that lesson.
- Current lesson mastery, recent mastery entries, and unresolved error categories.
- Up to 16 recent messages from the active chat and recent learning requests across saved chats. DeepSeek chat completion is stateless, so EduMind sends the relevant conversation context with each request.
- Subject-specific teaching guidance from `src/data/pedagogy-rules.json`.
- Up to five uploaded files, with a 5 MB total message limit. Files are uploaded through the Edge Function and expire after 24 hours.

The model is prompted to adjust explanations and difficulty to the learner's recent progress. This is contextual personalization using saved progress and chat history; it does not fine-tune the model or create a permanent model memory outside EduMind's saved profile.

The tutor supports Socratic hints, step-by-step explanations, quiz sets, flashcard creation, and explanations tied to the open lesson. Generated flashcards are saved in the learner's existing flashcard collection. Verified RAG excerpts are passed as reference material and the tutor must not invent page numbers.

## Offline behavior

Without a signed-in account or network, messages are answered locally from verified excerpts and the bundled practice pack. Students can submit an answer and receive local feedback for the built-in quiz. TXT, MD, CSV, and JSON files can be read in the browser; image and office/PDF document parsing require the online DeepSeek function.

## Cost and data handling

The function uses the `deepseek-flash` model with thinking disabled and caps generated output to keep requests focused. DeepSeek file parsing and model calls are external requests; never upload private student records. The function enforces file count and size limits before sending files to DeepSeek.
