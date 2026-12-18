# Vercel deployment with DeepSeek

The Vercel deployment can serve the EduMind site and its `/api/deepseek-ai` function. In this mode, learners do not need to sign in to Google or Supabase to use the tutor. Account sign-in remains optional for syncing learning progress across devices.

## One-time Vercel setup

1. Import this repository/folder as a Vercel project. Use the Vite build command `npm run build` and output directory `dist`.
2. In **Project → Settings → Environment Variables**, add these variables for Production and Preview:
   - `VITE_AI_PROVIDER` = `vercel`
   - `DEEPSEEK_API_KEY` = a newly rotated DeepSeek key
3. Deploy or redeploy the project. Vercel applies changed environment variables to new deployments; an existing deployment will not pick them up automatically.

`DEEPSEEK_API_KEY` is read only by `api/deepseek-ai.js`. Never name it `VITE_DEEPSEEK_API_KEY`, because Vite variables prefixed with `VITE_` are exposed to browser code. Do not commit the key or paste it into chat.

## Local demo without account login

The Vite dev server includes a local-only middleware for the same `/api/deepseek-ai` route. No Supabase or Vercel CLI login is needed for a demo on this computer.

In the ignored root `.env.local`, set:

```powershell
VITE_AI_PROVIDER=vercel
DEEPSEEK_API_KEY=your_existing_key
```

Then run the existing `npm run dev` and open the local URL it prints. The key stays in `.env.local`; Vite only exposes `VITE_*` variables to the browser, so `DEEPSEEK_API_KEY` remains on the local server. Do not commit `.env.local`.

## Connection and limits

- The chatbot checks `/api/deepseek-ai` when the app starts and confirms the key/model with DeepSeek's model-list endpoint. It does not generate a chat answer for this check.
- Vercel Functions have a default request body limit of 4.5 MB. The client caps uploaded files at 2.5 MB because base64 encoding adds request overhead.
- The API function is configured for a 60-second maximum duration. Large or slow document parsing can still time out on that limit.
- A lightweight per-IP rate limit is applied in each function instance. For production, also add a Vercel Firewall rate-limit rule to `/api/deepseek-ai`; the in-memory counter is only a best-effort guard across serverless instances.
- An unauthenticated endpoint means requests use the project owner's DeepSeek balance. Set rate limits and monitor usage. Vercel Firewall rate limiting is available in the Vercel dashboard.

The Supabase Edge Function remains available for deployments that use `VITE_AI_PROVIDER=supabase` (or omit the variable). Vercel mode uses the server-side API route instead.
