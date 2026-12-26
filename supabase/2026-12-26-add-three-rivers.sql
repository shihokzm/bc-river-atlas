-- Run once in the Supabase SQL editor, before the new ingest runs.
-- It is safe to run again.
begin;

alter table public.ingest_runs
  add column if not exists station_number text references public.stations;

-- Until now every run was for the Cowichan station.
update public.ingest_runs
set station_number = '08HA011'
where station_number is null;

insert into public.stations (station_number, station_name, latitude, longitude)
values
  ('08HB034', 'NANAIMO RIVER NEAR CASSIDY', 49.06861, -123.88694),
  ('08HB002', 'ENGLISHMAN RIVER NEAR PARKSVILLE', 49.31611, -124.28527),
  ('08HA001', 'CHEMAINUS RIVER NEAR WESTHOLME', 48.87836, -123.70464)
on conflict (station_number) do nothing;

commit;
