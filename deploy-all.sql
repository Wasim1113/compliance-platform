-- Combined Schema + Seed Deployment Script
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard > SQL Editor > New Query

-- ============================================
-- PART 1: SCHEMA DEPLOYMENT
-- ============================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Regulations Table
create table if not exists regulations (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  source text not null, -- e.g., "NIST AI RMF", "EU AI Act"
  category text, -- e.g., "Privacy", "Security", "Safety"
  status text default 'active', -- 'active', 'draft', 'archived'
  applicability_score integer default 0, -- 0-100
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Controls Table
create table if not exists controls (
  id uuid primary key default uuid_generate_v4(),
  code text not null unique, -- e.g., "AC-1", "AI-01"
  title text not null,
  description text,
  status text default 'not_started', -- 'compliant', 'non_compliant', 'not_started', 'in_progress'
  owner text,
  last_assessed timestamp with time zone,
  regulation_id uuid references regulations(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Chat Sessions Table
create table if not exists chat_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id), -- Optional if we want to support anonymous initially, but better to link to auth
  title text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Chat Messages Table
create table if not exists chat_messages (
  id uuid primary key default uuid_generate_v4(),
  session_id uuid references chat_sessions(id) on delete cascade not null,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies (Basic setup)
alter table regulations enable row level security;
alter table controls enable row level security;
alter table chat_sessions enable row level security;
alter table chat_messages enable row level security;

-- Drop existing policies if they exist to avoid conflicts
drop policy if exists "Allow public read access to regulations" on regulations;
drop policy if exists "Allow public read access to controls" on controls;
drop policy if exists "Users can view own chat sessions" on chat_sessions;
drop policy if exists "Users can insert own chat sessions" on chat_sessions;
drop policy if exists "Users can view messages in own sessions" on chat_messages;
drop policy if exists "Users can insert messages in own sessions" on chat_messages;

-- Public read access for regulations (for now)
create policy "Allow public read access to regulations"
  on regulations for select
  using (true);

-- Public read access for controls (for now)
create policy "Allow public read access to controls"
  on controls for select
  using (true);

-- Users can see their own chat sessions
create policy "Users can view own chat sessions"
  on chat_sessions for select
  using (auth.uid() = user_id);

create policy "Users can insert own chat sessions"
  on chat_sessions for insert
  with check (auth.uid() = user_id);

-- Users can see messages in their sessions
create policy "Users can view messages in own sessions"
  on chat_messages for select
  using (
    exists (
      select 1 from chat_sessions
      where chat_sessions.id = chat_messages.session_id
      and chat_sessions.user_id = auth.uid()
    )
  );

create policy "Users can insert messages in own sessions"
  on chat_messages for insert
  with check (
    exists (
      select 1 from chat_sessions
      where chat_sessions.id = chat_messages.session_id
      and chat_sessions.user_id = auth.uid()
    )
  );

-- ============================================
-- PART 2: SEED DATA
-- ============================================

-- Clear existing data (optional - comment out if you want to keep existing data)
-- delete from chat_messages;
-- delete from chat_sessions;
-- delete from controls;
-- delete from regulations;

-- Seed Regulations
insert into regulations (title, description, source, category, status, applicability_score, created_at)
values
  (
    'EU AI Act',
    'Comprehensive regulation on artificial intelligence, categorizing AI systems by risk level and imposing strict obligations on high-risk systems.',
    'EU Parliament',
    'Tech',
    'active',
    95,
    '2024-05-21'
  ),
  (
    'California Consumer Privacy Act (CCPA) Amendments',
    'New amendments regarding automated decision-making technology and consumer opt-out rights.',
    'California State Legislature',
    'Privacy',
    'active',
    80,
    '2024-06-01'
  ),
  (
    'HIPAA Privacy Rule Update Proposal',
    'Proposed changes to enhance patient privacy regarding reproductive health care information.',
    'HHS',
    'Healthcare',
    'draft',
    10,
    '2024-04-15'
  ),
  (
    'SEC Cybersecurity Disclosure Rules',
    'Requirement for public companies to disclose material cybersecurity incidents and annual cybersecurity risk management, strategy, and governance.',
    'SEC',
    'Finance',
    'active',
    45,
    '2023-12-18'
  ),
  (
    'NIST AI Risk Management Framework 1.0',
    'Voluntary guidance to improve the ability to incorporate trustworthiness considerations into the design, development, use, and evaluation of AI products, services, and systems.',
    'NIST',
    'Tech',
    'active',
    60,
    '2023-01-26'
  )
on conflict do nothing;

-- Seed Controls
insert into controls (code, title, description, status, owner, last_assessed)
values
  (
    'AC-1',
    'Access Control Policy and Procedures',
    'The organization develops, documents, and disseminates to [Assignment: organization-defined personnel or roles] an access control policy.',
    'compliant',
    'CISO',
    '2024-01-15'
  ),
  (
    'AC-2',
    'Account Management',
    'The organization identifies and selects the following types of information system accounts to support organizational missions/business functions.',
    'compliant',
    'IT Security',
    '2024-02-10'
  ),
  (
    'AI-1',
    'AI Risk Assessment',
    'Conduct regular risk assessments for all high-risk AI systems deployed within the organization.',
    'in_progress',
    'AI Ethics Committee',
    '2024-05-01'
  ),
  (
    'DP-1',
    'Data Minimization',
    'Ensure that personal data gathered is adequate, relevant, and limited to what is necessary in relation to the purposes for which they are processed.',
    'not_started',
    'DPO',
    '2023-11-20'
  )
on conflict (code) do nothing;
