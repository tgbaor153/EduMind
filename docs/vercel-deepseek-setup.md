# Deploy EduMind to Vercel

EduMind uses the Vercel server-side function at `/api/deepseek-ai` for DeepSeek. In Vercel mode, learners can chat without signing in. Google sign-in is optional and is used to sync study progress through Supabase.

## 1. Connect the GitHub repository

Import `tgbaor153/EduMind` into Vercel. Set the project root to the repository root and use `npm ci` for installation. [`vercel.json`](../vercel.json) selects `npm run build:vercel` and `dist`; the build command checks that all four required settings exist before building. The checker reports variable names only and never prints secret values. Vercel should detect the Vite framework and the `api/deepseek-ai.js` function.

The current code is on `feature/current-edumind`. If that branch should serve the production domain, select it as the Vercel **Production Branch**. Otherwise, merge it into the configured production branch; deployments from other branches are Preview deployments.

## 2. Add Vercel environment variables

In **Project → Settings → Environment Variables**, add the following for both **Production** and **Preview**:

| Name | Value | Purpose |
| --- | --- | --- |
| `VITE_AI_PROVIDER` | `vercel` | Selects the Vercel API route at build time. |
| `DEEPSEEK_API_KEY` | A newly rotated DeepSeek key | Server-only credential read by the API function. |
| `VITE_SUPABASE_URL` | Supabase project URL | Enables optional Google sign-in and cloud progress sync. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key | Public browser key; row access is restricted by RLS. |

Never use `VITE_DEEPSEEK_API_KEY`, a Supabase service-role key, or a Google OAuth client secret in Vite variables. `VITE_*` values are embedded in the browser build; the DeepSeek key must remain server-side. Redeploy after changing variables so the new build and function receive them.

## 3. Configure Google sign-in and Supabase

Google sign-in uses the learner's Google identity; the app does not request access to Gmail inbox data.

1. In Supabase **Authentication → Sign In / Providers → Google**, enable Google and save the Google OAuth Web client ID and client secret.
2. In Google Cloud, set the **Authorized redirect URI** to the callback URL shown by Supabase. It normally has the form `https://<project-ref>.supabase.co/auth/v1/callback`.
3. Add the production Vercel domain and any custom domain to the Google OAuth client's **Authorized JavaScript origins**.
4. In Supabase **Authentication → URL Configuration**, set the production site URL and allow the exact EduMind redirect URL(s), such as `https://<production-domain>/**`. Add Preview URLs only if you need OAuth sign-in from previews.
5. Run [`supabase/migrations/20261216_student_progress.sql`](../supabase/migrations/20261216_student_progress.sql) in the Supabase SQL Editor for account progress sync. Keep RLS enabled.

Google provider being enabled in Supabase does not validate the Google client secret or redirect allow-list. A Vercel domain mismatch can still prevent sign-in.

## 4. Local demo

Copy `.env.example` to the ignored `.env.local` file and fill in local values:

```dotenv
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
VITE_AI_PROVIDER=vercel
DEEPSEEK_API_KEY=your_new_rotated_key
```

Run `npm run dev`. Vite serves the same `/api/deepseek-ai` endpoint locally. Do not commit `.env.local`; the repository ignores `.env.*` files except `.env.example`.

## 5. Verify the deployment

1. Open `https://<deployment-domain>/api/deepseek-ai`. A successful connection check returns `connected: true` and `model: "deepseek-flash"`.
2. Open EduMind and confirm the tutor status says **DeepSeek đã kiểm tra**. Send a harmless test question and check the Vercel Function logs if the request fails.
3. Test Google sign-in from the production domain and confirm it returns to that same domain. If the user signs in but progress does not load, check the Supabase migration, RLS policy, and Vercel Supabase variables.

Common signals: a 404 means the function was not deployed or the project root is wrong; a missing `DEEPSEEK_API_KEY` message means the server variable is absent from that deployment; an offline status asking for sign-in usually means the build did not include `VITE_AI_PROVIDER=vercel`.

## 6. Protect the public AI endpoint

The endpoint is intentionally available without learner login, so requests use the project owner's DeepSeek balance. The function has a small in-memory per-IP limit, which is only a best-effort guard across serverless instances. Add a Vercel Firewall rate-limit rule for `/api/deepseek-ai`, monitor provider usage, and rotate any key that has been pasted into chat, screenshots, or Git history. For a durable quota, use shared server-side rate-limit storage.

The Vercel function has a 60-second maximum duration configured. Large document parsing can still exceed the deployment plan's function limit. Uploads are capped at 2.5 MB to leave room for base64 and request context.
