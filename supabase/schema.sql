-- ============================================
-- JobPilot — Supabase Schema
-- Run this in Supabase SQL Editor to set up
-- ============================================

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  is_pro boolean default false,
  stripe_customer_id text,
  default_resume text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Applications
create table if not exists public.applications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  company text not null,
  job_title text not null,
  location text,
  url text,
  status text default 'applied' check (status in (
    'bookmarked', 'applied', 'screening', 'interviewing', 'offer', 'rejected', 'withdrawn'
  )),
  applied_date date default current_date,
  salary_range text,
  job_description text,
  notes text,
  follow_up_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Scores (one per application)
create table if not exists public.scores (
  id uuid default gen_random_uuid() primary key,
  application_id uuid references public.applications on delete cascade unique not null,
  overall_score integer,
  keyword_score integer,
  experience_score integer,
  contextual_score integer,
  matched_skills jsonb default '[]'::jsonb,
  missing_skills jsonb default '[]'::jsonb,
  experience_notes text,
  contextual_notes text,
  tailoring_suggestions jsonb default '[]'::jsonb,
  soc_code text,
  soc_title text,
  created_at timestamptz default now()
);

-- Follow-up reminders
create table if not exists public.reminders (
  id uuid default gen_random_uuid() primary key,
  application_id uuid references public.applications on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  remind_at timestamptz not null,
  message text,
  sent boolean default false,
  created_at timestamptz default now()
);

-- ============================================
-- Row Level Security
-- ============================================

alter table public.profiles enable row level security;
alter table public.applications enable row level security;
alter table public.scores enable row level security;
alter table public.reminders enable row level security;

-- Profiles: users can only access their own
create policy "Users can read own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- Applications: users can only access their own
create policy "Users can read own applications" on public.applications
  for select using (auth.uid() = user_id);
create policy "Users can insert own applications" on public.applications
  for insert with check (auth.uid() = user_id);
create policy "Users can update own applications" on public.applications
  for update using (auth.uid() = user_id);
create policy "Users can delete own applications" on public.applications
  for delete using (auth.uid() = user_id);

-- Scores: access through application ownership
create policy "Users can read own scores" on public.scores
  for select using (
    exists (
      select 1 from public.applications
      where applications.id = scores.application_id
      and applications.user_id = auth.uid()
    )
  );
create policy "Users can insert own scores" on public.scores
  for insert with check (
    exists (
      select 1 from public.applications
      where applications.id = scores.application_id
      and applications.user_id = auth.uid()
    )
  );
create policy "Users can update own scores" on public.scores
  for update using (
    exists (
      select 1 from public.applications
      where applications.id = scores.application_id
      and applications.user_id = auth.uid()
    )
  );

-- Reminders: users can only access their own
create policy "Users can manage own reminders" on public.reminders
  for all using (auth.uid() = user_id);

-- ============================================
-- Auto-create profile on signup
-- ============================================

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- Updated_at trigger
-- ============================================

create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create or replace trigger applications_updated_at
  before update on public.applications
  for each row execute procedure public.update_updated_at();

create or replace trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.update_updated_at();

-- ============================================
-- Indexes for performance
-- ============================================

create index if not exists idx_applications_user_id on public.applications(user_id);
create index if not exists idx_applications_status on public.applications(status);
create index if not exists idx_applications_applied_date on public.applications(applied_date desc);
create index if not exists idx_scores_application_id on public.scores(application_id);
create index if not exists idx_reminders_user_id on public.reminders(user_id);
create index if not exists idx_reminders_remind_at on public.reminders(remind_at) where sent = false;
