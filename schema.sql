-- Demo Factory - Schema Supabase

create extension if not exists "uuid-ossp";

create table if not exists demos (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  nome text not null,
  categoria text not null,
  dati jsonb not null default '{}',
  template text not null default 'ristorante',
  stato text not null default 'bozza',
  expires_at timestamptz not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  user_id uuid references auth.users(id)
);

create table if not exists visits (
  id uuid primary key default uuid_generate_v4(),
  demo_id uuid references demos(id) on delete cascade,
  started_at timestamptz default now(),
  duration integer,
  user_agent text,
  created_at timestamptz default now()
);

create table if not exists messages (
  id uuid primary key default uuid_generate_v4(),
  demo_id uuid references demos(id) on delete cascade,
  testo text not null,
  inviato_at timestamptz,
  created_at timestamptz default now()
);

create index if not exists idx_demos_slug on demos(slug);
create index if not exists idx_demos_stato on demos(stato);
create index if not exists idx_demos_expires on demos(expires_at);
create index if not exists idx_visits_demo on visits(demo_id);

alter table demos enable row level security;
alter table visits enable row level security;
alter table messages enable row level security;

-- Policy semplici (per MVP puoi anche disabilitarle temporaneamente)
create policy "Allow all for authenticated" on demos
  for all using (true) with check (true);

create policy "Allow all visits" on visits
  for all using (true) with check (true);

create policy "Allow all messages" on messages
  for all using (true) with check (true);
