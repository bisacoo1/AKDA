# AKDA — Every Idea Has a Story

AKDA is a mobile-first Expo and React Native writing app. Drafts and the device nickname are stored locally first, so writing remains available offline. Supabase sync is optional and uses an automatically created anonymous session—there is no sign-in screen or account setup flow.

## Run the app

```sh
npm install
npx expo start
```

Open the project in Expo Go or a development build.

## Optional Supabase sync

1. Create a Supabase project and enable **Anonymous Sign-Ins** under Authentication settings.
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor.
3. If Supabase was set up before finished essays were added, run [`supabase/migrations/20261207224400_add_finished_at.sql`](./supabase/migrations/20261207224400_add_finished_at.sql) in the SQL Editor.
4. Copy `.env.example` to `.env` and add the project URL and publishable/anon key.
5. Deploy the `akda-writing` Edge Function and set its Gemini secret:

   ```sh
   supabase login
   supabase link --project-ref your-project-ref
   supabase secrets set GEMINI_API_KEY=your-gemini-api-key
   supabase functions deploy akda-writing
   ```

5. Restart Expo after changing environment variables.

The app silently creates an anonymous Supabase Auth identity when it first syncs online. Its persisted Supabase user ID is unique to that installation and is used by row-level security; the app never asks for an email or password. A separate local device ID is created immediately so the app still works before connecting.

Writing tools call Gemini through the Supabase Edge Function; the Gemini API key is never included in the mobile app. The function tries `gemini-3.1-flash-lite`, `gemma-4-26b-a4b-it`, `gemma-4-31b-it`, `gemini-3.5-flash-lite`, and `gemini-2.5-flash-lite` in order when a model is unavailable, rate-limited, or returns a server error. Grammar checks make minimal edits and return only the corrected text. Spelling marks use the device or browser spell-checker while writing and do not send text to Gemini. The database limits each anonymous installation to 20 writing requests per hour. AI tools require an internet connection and the Supabase setup above; local drafts remain available offline.

## Current scope

- Nickname onboarding and a local per-install device ID.
- Local-first essay drafts, automatic saving, editing, and deletion.
- Finished essays saved and editable from **Profile → My essays**.
- Home, drafts, writing tools, and profile tabs with a centered create button.
- Optional Supabase profile and essay sync with owner-scoped row-level security.
- Gemini-powered essay maker, enhancer, grammar, and translation tools, once Supabase and the Edge Function are configured, with device-based spelling marks in the editor.
