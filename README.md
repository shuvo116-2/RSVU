# Robotics Society of Varendra University (RSVU) — Maintainer Guide

Official web platform, interactive 3D robotics laboratory, and Content Management System for the **Robotics Society of Varendra University**, Rajshahi, Bangladesh.

---

## 1. Local Development & Demo Mode

The application runs as a full-stack **React 19 + TypeScript + Vite + Express** application on port `3000`.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

- **Demo / Local Persistent Mode**: When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are not set, the backend automatically runs in persistent local mode using `data/store.json` and stores uploaded images safely inside `uploads/`.
- **Initial Admin Access**:
  1. Click the shield icon (`Admin Portal`) in the top navigation bar or footer.
  2. On first launch, complete the **Initialize Admin Access** form to create your primary administrator account (hashed with `scrypt` on the server; setup locks permanently once claimed).
  3. Alternatively, set `ADMIN_PASSCODE` in your deployment environment secrets.

---

## 2. Connecting Production Supabase (PostgreSQL, Auth, Storage)

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in Supabase and run the entire migration script located at:
   - `supabase/schema.sql`
3. This creates all 13 tables (`profiles`, `committee_sessions`, `committee_members`, `mentors`, `members`, `projects`, `events`, `event_registrations`, `achievements`, `gallery`, `membership_applications`, `contact_messages`, `site_settings`), foreign keys, indexes, Row Level Security (RLS) policies, and the `society-media` storage bucket.
4. Set the environment variables listed in `.env.example`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(server-side only — never expose to the browser)*
   - Optional anti-spam: `VITE_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`.

---

## 3. Creating the First Super Admin & Handing Over to Future Committees

1. In Supabase **Authentication → Users**, create the President / General Secretary account with email & password (public admin sign-up is disabled).
2. Insert or update their row in `public.profiles`:
   ```sql
   insert into public.profiles (id, email, full_name, role)
   values ('<USER_UUID>', 'president@vu.edu.bd', 'Official Name', 'super_admin')
   on conflict (id) do update set role = 'super_admin';
   ```
3. **Roles**:
   - `super_admin`: Full CMS access, membership applications, contact inbox, and admin role management.
   - `editor`: Manages public content (projects, events, gallery, achievements) without access to private applications unless promoted.
4. **Annual Committee Handover**:
   - In the Admin Dashboard → **Executive Committee**, create a new Committee Session (e.g., `2027–2028`), mark it as **Current**, add the incoming Executive Committee members, and keep past terms archived for historical browsing.
   - Transfer `super_admin` access to the incoming President/General Secretary and remove or downgrade outgoing credentials.
