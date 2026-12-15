create table if not exists settings (
  key text primary key,
  value text not null
);

create table if not exists pages (
  id bigserial primary key,
  slug text unique not null,
  title text not null,
  visible integer not null default 1,
  sort_order integer not null default 0
);

create table if not exists photos (
  id bigserial primary key,
  src text not null,
  category text not null default 'memories',
  caption text not null default '',
  visible integer not null default 1,
  sort_order integer not null default 0
);

create table if not exists sessions (
  token text primary key,
  created_at timestamptz not null default now()
);