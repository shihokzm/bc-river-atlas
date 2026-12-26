-- Salmon Flow 3D database schema (current state).
--
-- Change log (already applied to the Supabase database):
-- 2026-12-11  species_records: added a unique constraint on (station_number, species).
--             Not needed: the primary key already enforces it. Dropped on 2026-12-14
-- 2026-12-14  species_records: add latest_counted_year integer
-- 2026-12-26  ingest_runs: add station_number (older rows were all 08HA011).
--             stations: add 08HB034, 08HB002 and 08HA001.
--             NOT APPLIED YET. Run supabase/2026-12-26-add-three-rivers.sql
--
-- To change the database: run the change in the Supabase SQL editor,
-- update the create table below, and add a line to this change log.

create table public.stations (
  station_number text primary key,
  station_name   text not null,
  latitude       double precision,
  longitude      double precision
);

create table public.observations (
  station_number   text not null references public.stations,
  observed_at      timestamptz not null,
  datetime_lst     text,
  level            numeric,
  discharge        numeric,
  level_symbol     text,
  discharge_symbol text,
  fetched_at       timestamptz not null default now(),
  primary key (station_number, observed_at)
);

create table public.ingest_runs (
  id             bigint generated always as identity primary key,
  station_number text references public.stations,
  started_at     timestamptz not null default now(),
  finished_at    timestamptz,
  status         text not null default 'running'
                 check (status in ('running', 'success', 'failed')),
  rows_upserted  integer not null default 0,
  error_message  text
);

create table public.species_records (
  station_number      text not null references public.stations,
  species             text not null,
  source_title        text not null,
  source_url          text not null,
  note                text,
  latest_counted_year integer,
  primary key (station_number, species)
);

alter table public.stations        enable row level security;
alter table public.observations    enable row level security;
alter table public.ingest_runs     enable row level security;
alter table public.species_records enable row level security;

grant select, insert, update on
  public.stations,
  public.observations,
  public.ingest_runs,
  public.species_records
to service_role;

-- Names and coordinates: ECCC, https://api.weather.gc.ca/collections/hydrometric-stations
insert into public.stations (station_number, station_name, latitude, longitude)
values
  ('08HA011', 'COWICHAN RIVER NEAR DUNCAN', 48.77308, -123.71447),
  ('08HB034', 'NANAIMO RIVER NEAR CASSIDY', 49.06861, -123.88694),
  ('08HB002', 'ENGLISHMAN RIVER NEAR PARKSVILLE', 49.31611, -124.28527),
  ('08HA001', 'CHEMAINUS RIVER NEAR WESTHOLME', 48.87836, -123.70464);
