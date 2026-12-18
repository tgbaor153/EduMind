# Google sign-in and learner progress sync

EduMind uses Google only to sign a learner in. It does not request Gmail inbox access. Flashcards, the error notebook, mastery, streak, and study preferences are stored in one `student_progress` row keyed by the authenticated Supabase user ID. Row Level Security (RLS) restricts each row to its owner.

## 1. Create the Supabase and Google OAuth projects

1. Create a Supabase project and note its **Project URL** and **Publishable key** from the project's Connect/API panel.
2. In Google Cloud Console, create an OAuth client with application type **Web application**.
3. In Supabase **Authentication → Sign In / Providers → Google**, enable Google and enter the Google OAuth Client ID and Client Secret. Keep the Google Client Secret in Supabase only; never put it in `.env`, Vite variables, or Git.
4. Copy the Supabase callback URL shown on that Google provider page into the Google OAuth client's **Authorized redirect URIs**.
5. In Supabase **Authentication → URL Configuration**, set the local site URL to `http://localhost:5173/` for normal Vite development and allow the exact local origins you use, for example `http://localhost:5173/**`, `http://127.0.0.1:4180/**`, and `http://localhost:4180/**` when using the shared preview. For a deployed site, set the production origin and add its exact redirect URL. Add the web origins to the Google OAuth client too.

The callback URL used by Google and the final URL users return to are different: Google returns to Supabase's callback; Supabase then redirects to EduMind. For this product, enable Google sign-in only; it uses the learner's Google identity and email address, not Gmail inbox access. See [Supabase's Google provider guide](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) and [redirect URL guide](https://supabase.com/docs/guides/auth/redirect-urls).

## 2. Create the private progress table

Open Supabase **SQL Editor** and run [`supabase/migrations/20261216_student_progress.sql`](../supabase/migrations/20261216_student_progress.sql). It creates the per-user table, enables RLS, and grants authenticated users only select/insert/update access to rows whose `user_id` matches `auth.uid()`.

Do not disable RLS. Do not add an `auth.uid() is null` exception. Never add a delete policy unless the product later needs an account deletion flow.

## 3. Configure EduMind

Copy `.env.example` to `.env.local` (or `.env`) and set:

```dotenv
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

The publishable key is designed to be used in a browser; the RLS policies protect the table. Never use a `service_role` or secret key here. Restart `npm run dev` after changing environment variables. For hosting, set the same two values in its environment-variable settings and add the deployed origin to both Supabase redirect allow list and Google OAuth authorized origins.

## 4. How the app handles progress

- Without configuration, EduMind continues to work in browser-local mode and shows that Google login has not been configured.
- After Google sign-in, EduMind loads that account's cloud row. A new account is asked whether to copy this browser's local progress or start with an empty profile. Choosing an option never deletes the local browser copy.
- Existing accounts load their own row; their flashcards, error notebook, streak, and lesson progress are cached under a browser key scoped to the Supabase user ID.
- Saves are debounced and sent through the user's authenticated Supabase session. DeepSeek credentials are stored as a Supabase Edge Function secret and are never included in the progress row or browser bundle.

## 5. Verify before enabling for learners

1. Sign in with two separate Google accounts in separate browser profiles.
2. Add one flashcard and one error entry under the first account; sign out and sign in with the second. The second account must not see the first account's data.
3. Sign back into the first account from another device/browser and confirm that its progress loads.
4. In Supabase Table Editor, confirm that each row's `user_id` matches its owner and that no `anon` role has table access.

The current UI and RLS migration are ready, but OAuth cannot be completed in this checkout until the owner creates the Supabase project and Google OAuth client, runs the migration, and supplies the two public Vite environment values.
