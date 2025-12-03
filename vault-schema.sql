-- Document Vault Schema Migration
-- Run this in Supabase SQL Editor

-- ============================================
-- DOCUMENTS TABLE
-- ============================================

create table if not exists documents (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) not null,
  filename text not null,
  file_type text not null, -- 'pdf', 'docx', 'txt'
  file_size bigint not null,
  storage_path text not null, -- path in Supabase Storage
  category text, -- 'policy', 'regulation', 'control', 'other'
  extracted_text text, -- full extracted text
  upload_status text default 'processing', -- 'processing', 'completed', 'failed'
  error_message text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Indexes for documents
create index if not exists documents_user_id_idx on documents(user_id);
create index if not exists documents_category_idx on documents(category);
create index if not exists documents_created_at_idx on documents(created_at desc);

-- ============================================
-- DOCUMENT CHUNKS TABLE (for RAG)
-- ============================================

create table if not exists document_chunks (
  id uuid primary key default uuid_generate_v4(),
  document_id uuid references documents(id) on delete cascade not null,
  chunk_index integer not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Indexes for document_chunks
create index if not exists document_chunks_document_id_idx on document_chunks(document_id);

-- Full-text search index (GIN index for PostgreSQL full-text search)
create index if not exists document_chunks_content_search_idx 
  on document_chunks 
  using gin(to_tsvector('english', content));

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

alter table documents enable row level security;
alter table document_chunks enable row level security;

-- Drop existing policies if they exist
drop policy if exists "Users can view own documents" on documents;
drop policy if exists "Users can insert own documents" on documents;
drop policy if exists "Users can update own documents" on documents;
drop policy if exists "Users can delete own documents" on documents;

drop policy if exists "Users can view chunks of own documents" on document_chunks;
drop policy if exists "Users can insert chunks of own documents" on document_chunks;

-- Documents policies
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

-- Document chunks policies (inherit from parent document)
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

-- ============================================
-- STORAGE BUCKET SETUP
-- ============================================
-- Note: This needs to be done via Supabase Dashboard or API
-- Bucket name: compliance-documents
-- Settings:
--   - Public: false
--   - File size limit: 10485760 (10MB)
--   - Allowed MIME types: application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, text/plain

-- For now, we'll create a simple storage policy
-- You'll need to create the bucket via the Supabase Dashboard first

-- ============================================
-- HELPER FUNCTION: Search Documents
-- ============================================

create or replace function search_document_chunks(
  search_query text,
  match_count int default 5
)
returns table (
  chunk_id uuid,
  document_id uuid,
  filename text,
  category text,
  content text,
  chunk_index int,
  relevance float
)
language plpgsql
as $$
begin
  return query
  select 
    dc.id as chunk_id,
    dc.document_id,
    d.filename,
    d.category,
    dc.content,
    dc.chunk_index,
    ts_rank(to_tsvector('english', dc.content), plainto_tsquery('english', search_query)) as relevance
  from document_chunks dc
  inner join documents d on d.id = dc.document_id
  where 
    d.user_id = auth.uid()
    and d.upload_status = 'completed'
    and to_tsvector('english', dc.content) @@ plainto_tsquery('english', search_query)
  order by relevance desc
  limit match_count;
end;
$$;
