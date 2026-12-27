import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ingestAll } from './ingestAll';

type Run = Record<string, unknown> & { id: number };

// A small stand-in for the two tables that the ingest uses.
const db = vi.hoisted(() => ({
  runs: [] as Run[],
  saved: [] as { station_number: string }[],
}));

vi.mock('../db/client', () => ({
  supabase: {
    from: (table: string) =>
      table === 'observations'
        ? {
            select: () => ({
              eq: () => ({
                order: () => ({
                  limit: async () => ({ data: [], error: null }),
                }),
              }),
            }),
            upsert: async (rows: { station_number: string }[]) => {
              db.saved.push(...rows);
              return { error: null };
            },
          }
        : {
            insert: (row: Record<string, unknown>) => {
              const run: Run = { id: db.runs.length + 1, ...row };
              db.runs.push(run);
              return {
                select: () => ({
                  single: async () => ({ data: run, error: null }),
                }),
              };
            },
            update: (values: Record<string, unknown>) => ({
              eq: (_column: string, id: number) => ({
                select: async () => {
                  Object.assign(
                    db.runs.find((r) => r.id === id)!,
                    values,
                  );
                  return { error: null };
                },
              }),
            }),
          },
  },
}));

const page = (stationNumber: string) => ({
  features: [
    {
      properties: {
        STATION_NUMBER: stationNumber,
        DATETIME: '2026-12-26T08:00:00Z',
        DATETIME_LST: '2026-12-26T00:00:00-08:00',
        LEVEL: 1.5,
        DISCHARGE: 20,
        LEVEL_SYMBOL_EN: null,
        DISCHARGE_SYMBOL_EN: null,
      },
    },
  ],
  links: [],
});

/** Answers for every station, except the broken ones. */
function mockApi(broken: string[]) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      const station = new URL(url).searchParams.get('STATION_NUMBER')!;
      return broken.includes(station)
        ? new Response('', { status: 503 })
        : Response.json(page(station));
    }),
  );
}

describe('ingestAll', () => {
  beforeEach(() => {
    db.runs.length = 0;
    db.saved.length = 0;
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('records one successful run for each station', async () => {
    mockApi([]);
    expect(await ingestAll(['08HA011', '08HB034'])).toEqual([]);
    expect(db.runs).toMatchObject([
      { station_number: '08HA011', status: 'success', rows_upserted: 1 },
      { station_number: '08HB034', status: 'success', rows_upserted: 1 },
    ]);
  });

  it('records a failed station and still collects the others', async () => {
    mockApi(['08HB034']);
    expect(await ingestAll(['08HA011', '08HB034', '08HB002'])).toEqual([
      '08HB034',
    ]);
    expect(db.runs).toMatchObject([
      { station_number: '08HA011', status: 'success' },
      {
        station_number: '08HB034',
        status: 'failed',
        error_message: 'HTTP error! status: 503',
      },
      { station_number: '08HB002', status: 'success' },
    ]);
    expect(db.saved.map((row) => row.station_number)).toEqual([
      '08HA011',
      '08HB002',
    ]);
  });
});
