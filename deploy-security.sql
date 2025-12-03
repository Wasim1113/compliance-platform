-- Security Hardening & RLS Enforcement
-- Run this script to secure the database

-- Enable UUID extension (idempotent)
create extension if not exists "uuid-ossp";

-- ==============================================================================
-- 1. REGULATIONS & CONTROLS (Reference Data)
-- ==============================================================================

-- Enable RLS
alter table regulations enable row level security;
alter table controls enable row level security;

-- Drop insecure policies
drop policy if exists "Allow public read access to regulations" on regulations;
drop policy if exists "Allow public read access to controls" on controls;

-- Create secure policies (Authenticated Read Only)
create policy "Authenticated users can view regulations"
  on regulations for select
  using (auth.role() = 'authenticated');

create policy "Authenticated users can view controls"
  on controls for select
  using (auth.role() = 'authenticated');

-- ==============================================================================
-- 2. CHAT SESSIONS & MESSAGES (User Data)
-- ==============================================================================

-- Enable RLS
alter table chat_sessions enable row level security;
alter table chat_messages enable row level security;

-- Drop existing policies to ensure clean state
drop policy if exists "Users can view own chat sessions" on chat_sessions;
drop policy if exists "Users can insert own chat sessions" on chat_sessions;
drop policy if exists "Users can delete own chat sessions" on chat_sessions;
drop policy if exists "Users can view messages in own sessions" on chat_messages;
drop policy if exists "Users can insert messages in own sessions" on chat_messages;

-- Chat Sessions Policies
create policy "Users can view own chat sessions"
  on chat_sessions for select
  using (auth.uid() = user_id);

create policy "Users can insert own chat sessions"
  on chat_sessions for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own chat sessions"
  on chat_sessions for delete
  using (auth.uid() = user_id);

-- Chat Messages Policies
-- Using a more efficient join/exists check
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

-- ==============================================================================
-- 3. DOCUMENTS & CHUNKS (Vault Data)
-- ==============================================================================

-- Enable RLS
alter table documents enable row level security;
alter table document_chunks enable row level security;

-- Drop existing policies
drop policy if exists "Users can view own documents" on documents;
drop policy if exists "Users can insert own documents" on documents;
drop policy if exists "Users can update own documents" on documents;
drop policy if exists "Users can delete own documents" on documents;
drop policy if exists "Users can view chunks of own documents" on document_chunks;
drop policy if exists "Users can insert chunks of own documents" on document_chunks;
drop policy if exists "Users can delete chunks of own documents" on document_chunks;

-- Documents Policies
create policy "Users can view own documents"
  on documents for select
  using (auth.uid() = user_id);

create policy "Users can insert own documents"
  on documents for insert
  with check (auth.uid() = user_id);

create policy "Users can update own documents"
  on documents for update
  using (auth.uid() = user_id);

create policy "Users can delete own documents"
  on documents for delete
  using (auth.uid() = user_id);

-- Document Chunks Policies
create policy "Users can view chunks of own documents"
  on document_chunks for select
  using (
    exists (
      select 1 from documents
      where documents.id = document_chunks.document_id
      and documents.user_id = auth.uid()
    )
  );

create policy "Users can insert chunks of own documents"
  on document_chunks for insert
  with check (
    exists (
      select 1 from documents
      where documents.id = document_chunks.document_id
      and documents.user_id = auth.uid()
    )
  );
  
create policy "Users can delete chunks of own documents"
  on document_chunks for delete
  using (
    exists (
      select 1 from documents
      where documents.id = document_chunks.document_id
      and documents.user_id = auth.uid()
    )
  );

-- ==============================================================================
-- 4. STORAGE (If applicable via SQL)
-- ==============================================================================
-- Note: Storage policies are often managed in the 'storage' schema.
-- We attempt to secure the 'compliance-documents' bucket if it exists.

do $$
begin
  -- Attempt to create storage policy
  -- Note: We do NOT alter the table as that requires superuser permissions
  
  if exists (select 1 from pg_tables where schemaname = 'storage' and tablename = 'objects') then
    
    -- Drop potential insecure policies
    drop policy if exists "Give me access to own files" on storage.objects;
    drop policy if exists "Users can access own files in compliance-documents" on storage.objects;
    
    -- Create secure policy
    -- Users can only access objects in their own folder (user_id/...)
    create policy "Users can access own files in compliance-documents"
      on storage.objects
      for all
      using (
        bucket_id = 'compliance-documents' 
        and auth.uid()::text = (storage.foldername(name))[1]
      )
      with check (
        bucket_id = 'compliance-documents' 
        and auth.uid()::text = (storage.foldername(name))[1]
      );
      
  end if;
exception when others then
  raise notice '⚠️ Could not create storage policy via SQL (likely permission issue). Please configure Storage policies in the Supabase Dashboard.';
end $$;
