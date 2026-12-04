-- Robotics Society of Varendra University — Supabase PostgreSQL Schema & Row Level Security
-- Execute in Supabase SQL Editor to provision production PostgreSQL tables, storage bucket, and RLS policies.

create extension if not exists "pgcrypto";

-- 1. Admin / User Profiles linked to Supabase Auth
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  role text not null default 'member' check (role in ('super_admin', 'editor', 'member')),
  created_at timestamptz not null default now()
);

-- Helper function for RLS role checking
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('super_admin', 'editor')
  );
$$;

-- 2. Committee Sessions (Academic Terms)
create table if not exists public.committee_sessions (
  id uuid primary key default gen_random_uuid(),
  year_label text not null unique,
  title text not null,
  is_current boolean not null default false,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 3. Executive Committee Members
create table if not exists public.committee_members (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.committee_sessions(id) on delete cascade,
  full_name text not null,
  designation text not null,
  department text not null,
  bio text not null default '',
  photo_url text,
  linkedin_url text,
  facebook_url text,
  official_email text,
  is_featured_lead boolean not null default false,
  is_current boolean not null default true,
  is_published boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_committee_members_session on public.committee_members(session_id, display_order);

-- 4. Faculty Mentors and Advisors
create table if not exists public.mentors (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  official_designation text not null,
  department text not null,
  institution text not null default 'Varendra University',
  mentor_role text not null,
  bio text not null default '',
  expertise text[] not null default '{}',
  academic_background text not null default '',
  photo_url text,
  linkedin_url text,
  official_email text,
  is_published boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 5. General Member Directory (Approved public profiles only)
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  department text not null,
  membership_category text not null default 'General Member',
  areas_of_interest text[] not null default '{}',
  photo_url text,
  linkedin_url text,
  github_url text,
  approved_for_public boolean not null default false,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 6. Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  summary text not null,
  description text not null,
  cover_image text,
  gallery_images text[] not null default '{}',
  technologies text[] not null default '{}',
  team_members text[] not null default '{}',
  status text not null default 'Active Prototype',
  github_url text,
  demo_url text,
  is_published boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 7. Events and Workshops
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_type text not null,
  status text not null default 'Upcoming' check (status in ('Upcoming', 'Open', 'Completed', 'Draft')),
  event_date text not null,
  event_time text not null,
  location text not null,
  description text not null,
  cover_image text,
  gallery_images text[] not null default '{}',
  registration_url text,
  capacity int not null default 60,
  registered_count int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 8. Event Registrations
create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  full_name text not null,
  student_id text not null,
  department text not null,
  email text not null,
  phone text not null,
  created_at timestamptz not null default now()
);

-- 9. Achievements and Competitions
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_name text not null,
  achievement_date text not null,
  category text not null,
  award_details text not null,
  description text not null,
  photo_url text,
  certificate_url text,
  participating_members text[] not null default '{}',
  is_published boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 10. Gallery
create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  caption text not null default '',
  image_url text not null,
  captured_at text not null default '',
  is_published boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 11. Membership Applications (Private — Admin Read Only)
create table if not exists public.membership_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  student_id text not null,
  department text not null,
  email text not null,
  phone text not null,
  academic_term text not null,
  areas_of_interest text[] not null default '{}',
  previous_experience text not null default '',
  motivation text not null,
  consent_accepted boolean not null default false,
  status text not null default 'Pending' check (status in ('Pending', 'Under Review', 'Approved', 'Archived')),
  created_at timestamptz not null default now()
);

-- 12. Contact Messages (Private — Admin Read Only)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null,
  sender_email text not null,
  subject text not null,
  message text not null,
  status text not null default 'Unread',
  created_at timestamptz not null default now()
);

-- 13. Editable Site Settings
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security across all tables
alter table public.profiles enable row level security;
alter table public.committee_sessions enable row level security;
alter table public.committee_members enable row level security;
alter table public.mentors enable row level security;
alter table public.members enable row level security;
alter table public.projects enable row level security;
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.achievements enable row level security;
alter table public.gallery enable row level security;
alter table public.membership_applications enable row level security;
alter table public.contact_messages enable row level security;
alter table public.site_settings enable row level security;

-- Public Read Policies (Published content only)
create policy "Public read committee_sessions" on public.committee_sessions for select using (true);
create policy "Public read published committee_members" on public.committee_members for select using (is_published = true);
create policy "Public read published mentors" on public.mentors for select using (is_published = true);
create policy "Public read approved members" on public.members for select using (approved_for_public = true);
create policy "Public read published projects" on public.projects for select using (is_published = true);
create policy "Public read published events" on public.events for select using (is_published = true);
create policy "Public read published achievements" on public.achievements for select using (is_published = true);
create policy "Public read published gallery" on public.gallery for select using (is_published = true);
create policy "Public read site_settings" on public.site_settings for select using (true);

-- Public Insert Policies (Forms with consent/validation)
create policy "Public insert applications" on public.membership_applications for insert with check (consent_accepted = true);
create policy "Public insert contact_messages" on public.contact_messages for insert with check (true);
create policy "Public insert event_registrations" on public.event_registrations for insert with check (true);

-- Admin Full Access Policies
create policy "Admin manage committee_sessions" on public.committee_sessions for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage committee_members" on public.committee_members for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage mentors" on public.mentors for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage members" on public.members for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage projects" on public.projects for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage events" on public.events for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage achievements" on public.achievements for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage gallery" on public.gallery for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage applications" on public.membership_applications for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage contact_messages" on public.contact_messages for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage event_registrations" on public.event_registrations for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage site_settings" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());
create policy "Users read own profile" on public.profiles for select using (auth.uid() = id or public.is_admin());

-- Storage Bucket for media uploads
insert into storage.buckets (id, name, public)
values ('society-media', 'society-media', true)
on conflict (id) do nothing;
