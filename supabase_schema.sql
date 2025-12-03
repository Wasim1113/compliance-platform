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
