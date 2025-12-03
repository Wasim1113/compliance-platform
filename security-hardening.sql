-- Security Hardening Migration
-- Run this in Supabase SQL Editor

-- 1. Restrict Regulations to Authenticated Users Only
-- Previously was "using (true)" which allowed unauthenticated public access
drop policy if exists "Allow public read access to regulations" on regulations;

create policy "Authenticated users can view regulations"
  on regulations for select
  using (auth.role() = 'authenticated');

-- 2. Restrict Controls to Authenticated Users Only
-- Previously was "using (true)" which allowed unauthenticated public access
drop policy if exists "Allow public read access to controls" on controls;

create policy "Authenticated users can view controls"
  on controls for select
  using (auth.role() = 'authenticated');

-- 3. Verify RLS is enabled (idempotent)
alter table regulations enable row level security;
alter table controls enable row level security;
