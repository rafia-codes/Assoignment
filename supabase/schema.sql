-- Run in Supabase SQL Editor. Keep the service-role key server-side only.
create table if not exists public.reports (
  id uuid primary key,
  email text not null,
  company text,
  workloads jsonb not null,
  report jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;
-- No public policies: browser clients cannot read leads or reports.
-- Server API uses the service role key and returns only the public report URL.
create index if not exists reports_created_at_idx on public.reports(created_at desc);
