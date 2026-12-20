create table if not exists garden_plants (
  id bigserial primary key,
  x double precision not null,
  y double precision not null,
  flower text not null,
  size double precision not null,
  created_at timestamptz not null default now()
);
