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
    -- Cast ts_rank result (real) to double precision (float) to match return type
    ts_rank(to_tsvector('english', dc.content), plainto_tsquery('english', search_query))::float as relevance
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
