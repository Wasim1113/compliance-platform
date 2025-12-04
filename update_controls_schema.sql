-- Update Controls Table
alter table controls add column if not exists type text check (type in ('technical', 'administrative', 'physical'));
alter table controls drop column if exists regulation_id;

-- Create Control Mappings Table (Many-to-Many)
create table if not exists control_mappings (
  id uuid primary key default uuid_generate_v4(),
  control_id uuid references controls(id) on delete cascade not null,
  regulation_id uuid references regulations(id) on delete cascade not null,
  justification text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(control_id, regulation_id)
);

-- Enable RLS
alter table control_mappings enable row level security;

-- Public read access for mappings
create policy "Allow public read access to control_mappings"
  on control_mappings for select
  using (true);
