# AARAMBH Digital Solutions

Public website: https://himonbaruah-prog.github.io/aarambh-digital-solutions/

## Admin-only backend setup

The backend is in `backend/` and is designed for Render + a dedicated Supabase project.

1. Create a **new Supabase project for AARAMBH**. Do not reuse another app's database.
2. In Supabase SQL Editor, run `supabase/schema.sql`.
3. In Supabase Authentication, manually create the administrator account and disable public sign-ups.
4. Copy the new user's Auth UID and run this SQL (replace the placeholder):
   `insert into public.admins (user_id) values ('YOUR-AUTH-USER-UUID');`
5. Deploy this repository on Render using the root `render.yaml` Blueprint. Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` as Render environment variables. The service-role key must stay only on Render; never put it in frontend files or GitHub.
6. After Render deploys, edit `backend-config.js` and replace the placeholder with the exact Render service URL. Commit that change and wait for GitHub Pages to redeploy.
7. Open `/admin.html` and sign in with the manually-created admin account.

Only users whose Auth UID exists in `public.admins` can create, edit, or delete projects. Visitors can only read published projects. The public browser-local project manager has been removed.

## Local backend
From `backend/`, run `npm install`, set the Supabase environment variables, then run `npm start`.
