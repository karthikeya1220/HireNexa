-- Idempotent migration for existing HireNexa Supabase databases to multi-tenant SaaS
alter table public.users add column if not exists active_workspace_id uuid;

create table if not exists public.workspaces (
  id                     uuid primary key default gen_random_uuid(),
  name                   text not null,
  slug                   text not null unique,
  domain                 text,
  company_size           text,
  plan                   text not null default 'starter'
                         check (plan in ('starter', 'growth', 'enterprise')),
  stripe_customer_id     text,
  stripe_subscription_id text,
  subscription_status    text not null default 'active',
  ai_credits_used        integer not null default 0,
  ai_credits_reset_at    timestamptz not null default (date_trunc('month', now()) + interval '1 month'),
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

create table if not exists public.workspace_members (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id      text not null references public.users(uid) on delete cascade,
  role         text not null default 'recruiter'
               check (role in ('owner', 'admin', 'recruiter', 'hiring_manager', 'interviewer')),
  department   text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (workspace_id, user_id)
);

create table if not exists public.workspace_invites (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  email        text not null,
  name         text,
  role         text not null default 'recruiter'
               check (role in ('admin', 'recruiter', 'hiring_manager', 'interviewer')),
  department   text,
  token        text not null unique,
  invited_by   text not null,
  expires_at   timestamptz not null default (now() + interval '7 days'),
  accepted_at  timestamptz,
  created_at   timestamptz not null default now()
);

alter table public.jobs add column if not exists workspace_id uuid references public.workspaces(id) on delete cascade;
alter table public.job_candidates add column if not exists workspace_id uuid references public.workspaces(id) on delete cascade;
alter table public.resumes add column if not exists workspace_id uuid references public.workspaces(id) on delete cascade;

create table if not exists public.interviews (
  id                  uuid primary key default gen_random_uuid(),
  workspace_id        uuid not null references public.workspaces(id) on delete cascade,
  job_id              uuid not null references public.jobs(id) on delete cascade,
  candidate_id        uuid references public.job_candidates(id) on delete set null,
  candidate_name      text not null,
  candidate_email     text not null,
  candidate_filename  text,
  stage               text not null,
  scheduled_for       timestamptz not null,
  duration_minutes    integer not null default 45,
  interviewer_id      text,
  interviewer_name    text not null,
  interviewer_role    text,
  meeting_url         text,
  status              text not null default 'scheduled'
                      check (status in ('scheduled', 'needs_scorecard', 'completed', 'cancelled')),
  scorecard_submitted boolean not null default false,
  recruiter_notes     text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create table if not exists public.offers (
  id                          uuid primary key default gen_random_uuid(),
  workspace_id                uuid not null references public.workspaces(id) on delete cascade,
  job_id                      uuid references public.jobs(id) on delete set null,
  candidate_id                uuid references public.job_candidates(id) on delete set null,
  candidate_name              text not null,
  candidate_email             text not null,
  job_title                   text not null,
  department                  text not null default 'Engineering',
  base_salary                 numeric not null,
  currency                    text not null default 'USD',
  equity_shares               text,
  signing_bonus               numeric not null default 0,
  target_start_date           text not null,
  reporting_manager           text not null,
  status                      text not null default 'draft'
                              check (status in ('draft', 'pending_approval', 'approved', 'sent', 'signed', 'declined')),
  approved_by_hiring_manager  boolean not null default false,
  approved_by_finance         boolean not null default false,
  sign_token                  text unique,
  signature_name              text,
  sent_at                     timestamptz,
  signed_at                   timestamptz,
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  actor_id     text not null,
  actor_email  text,
  action       text not null,
  target_type  text not null,
  target_id    text,
  metadata     jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now()
);

create index if not exists workspace_members_user_idx   on public.workspace_members (user_id);
create index if not exists workspace_invites_token_idx  on public.workspace_invites (token);
create index if not exists jobs_workspace_idx           on public.jobs (workspace_id);
create index if not exists job_candidates_workspace_idx on public.job_candidates (workspace_id);
create index if not exists resumes_workspace_idx        on public.resumes (workspace_id);
create index if not exists interviews_workspace_idx     on public.interviews (workspace_id, scheduled_for);
create index if not exists offers_workspace_idx         on public.offers (workspace_id);
create index if not exists offers_sign_token_idx        on public.offers (sign_token);
create index if not exists audit_logs_workspace_idx     on public.audit_logs (workspace_id, created_at desc);

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.workspace_invites enable row level security;
alter table public.interviews enable row level security;
alter table public.offers enable row level security;
alter table public.audit_logs enable row level security;
