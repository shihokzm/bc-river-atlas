import request from 'supertest';
import app from './app';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getLatestObservation } from './observations/getLatestObservation';
import { getObservationsInRange } from './observations/getObservationsInRange';
import { getLastSuccessfulIngest } from './ingest/getLastSuccessfulIngest';
import { getSpecies } from './species/getSpecies';

vi.mock('./observations/getLatestObservation', () => ({
  getLatestObservation: vi.fn(),
}));
vi.mock('./observations/getObservationsInRange', () => ({
  getObservationsInRange: vi.fn(),
}));
vi.mock('./ingest/getLastSuccessfulIngest', () => ({
  getLastSuccessfulIngest: vi.fn(),
}));
vi.mock('./species/getSpecies', () => ({
  getSpecies: vi.fn(),
}));

describe('GET /health', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const fresh = '2026-12-12T02:23:00+00:00';
  const old = '2026-12-10T02:23:00+00:00';
  const mockTimes = (times: Record<string, string | null>) =>
    vi
      .mocked(getLastSuccessfulIngest)
      .mockImplementation(async (station) =>
        station in times ? times[station]! : fresh,
      );

  it('returns 200 with the last successful ingest time of each station', async () => {
    mockTimes({});

    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'ok',
      lastSuccessfulIngestAt: fresh,
      stations: ['08HA011', '08HB034', '08HB002', '08GA031'].map(
        (stationNumber) => ({ stationNumber, lastSuccessfulIngestAt: fresh }),
      ),
    });
  });

  it('does not look fresh when one station keeps failing', async () => {
    mockTimes({ '08HB002': old });

    const response = await request(app).get('/health');
    expect(response.body.lastSuccessfulIngestAt).toBe(old);
    expect(response.body.stations).toContainEqual({
      stationNumber: '08HB002',
      lastSuccessfulIngestAt: old,
    });
    expect(response.body.stations).toContainEqual({
      stationNumber: '08HA011',
      lastSuccessfulIngestAt: fresh,
    });
  });

  it('returns null when one station has never succeeded', async () => {
    mockTimes({ '08HB034': null });

    const response = await request(app).get('/health');
    expect(response.body.lastSuccessfulIngestAt).toBeNull();
  });

  it('returns 500 if the ingest status cannot be read', async () => {
    vi.mocked(getLastSuccessfulIngest).mockRejectedValue(
      new Error('Database error'),
    );

    const response = await request(app).get('/health');
    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: 'Internal server error' });
  });
});

describe('GET /stations/:stationNumber/latest', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  it('returns 200 with the latest observation', async () => {
    const observationData = {
      stationNumber: '08HA011',
      observedAt: '2026-12-09T20:00:00+00:00',
      level: 2.345,
      discharge: 15.6,
      levelSymbol: null,
      dischargeSymbol: null,
    };

    vi.mocked(getLatestObservation).mockResolvedValue(observationData);

    const response = await request(app).get('/stations/08HA011/latest');
    expect(response.status).toBe(200);
    expect(response.body).toEqual(observationData);
    expect(getLatestObservation).toHaveBeenCalledWith('08HA011');
  });

  it('returns 404 if no observation is found', async () => {
    vi.mocked(getLatestObservation).mockResolvedValue(null);

    const response = await request(app).get('/stations/08HA011/latest');
    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: 'No observation found for station 08HA011',
    });
    expect(getLatestObservation).toHaveBeenCalledWith('08HA011');
  });
  it('returns 500 if there is an error fetching the observation', async () => {
    vi.mocked(getLatestObservation).mockRejectedValue(
      new Error('Database error'),
    );

    const response = await request(app).get('/stations/08HA011/latest');
    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: 'Internal server error',
    });
    expect(getLatestObservation).toHaveBeenCalledWith('08HA011');
  });
});

describe('GET /stations/:stationNumber/range', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  // valid range: returns 200 with hourly downsampled points
  it('returns 200 with hourly downsampled points', async () => {
    // what we expected to get return
    const observations = [
      {
        observedAt: '2026-12-10T00:15:00Z',
        level: 1,
        discharge: 10,
      },
      { observedAt: '2026-12-10T00:45:00Z', level: 2, discharge: 20 },
      { observedAt: '2026-12-10T01:15:00Z', level: 3, discharge: 30 },
    ];
    // data for display
    const observationRangeData = {
      stationNumber: '08HA011',
      from: '2026-12-10T00:00:00.000Z',
      to: '2026-12-11T00:00:00.000Z',
      resolution: 'hourly',
      points: [
        { observedAt: '2026-12-10T00:45:00Z', level: 2, discharge: 20 },
        { observedAt: '2026-12-10T01:15:00Z', level: 3, discharge: 30 },
      ],
    };
    vi.mocked(getObservationsInRange).mockResolvedValue(observations);

    const response = await request(app).get(
      '/stations/08HA011/range?from=2026-12-10T00:00:00Z&to=2026-12-11T00:00:00Z',
    );
    expect(response.status).toBe(200);
    expect(response.body).toEqual(observationRangeData);
    expect(getObservationsInRange).toHaveBeenCalledWith({
      stationNumber: '08HA011',
      from: '2026-12-10T00:00:00.000Z',
      to: '2026-12-11T00:00:00.000Z',
    });
  });

  // no observations in the range: returns 200 with an empty points array
  it('returns 200 with empty points when there is no data in the range', async () => {
    vi.mocked(getObservationsInRange).mockResolvedValue([]);

    const response = await request(app).get(
      '/stations/08HA011/range?from=2026-12-10T00:00:00Z&to=2026-12-11T00:00:00Z',
    );
    expect(response.status).toBe(200);
    expect(response.body.points).toEqual([]);
  });
  // invalid range: returns 400 and does not query the database
  it('returns 400 for an invalid range without querying the database', async () => {
    const response = await request(app).get(
      '/stations/08HA011/range?from=invalid&to=2026-12-11T00:00:00Z',
    );
    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'Invalid from date' });
    expect(getObservationsInRange).not.toHaveBeenCalled();
  });
  // database error: returns 500 with a generic message
  it('returns 500 if there is an error fetching the observations', async () => {
    vi.mocked(getObservationsInRange).mockRejectedValue(
      new Error('Database error'),
    );
    const response = await request(app).get(
      '/stations/08HA011/range?from=2026-12-10T00:00:00Z&to=2026-12-11T00:00:00Z',
    );
    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: 'Internal server error' });
  });
});

describe('GET /stations/:stationNumber/species', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 200 with the species for the station', async () => {
    const speciesData = [
      {
        species: 'Chinook',
        sourceTitle:
          'NuSEDS - New Salmon Escapement Database System, Fisheries and Oceans Canada',
        sourceUrl:
          'https://open.canada.ca/data/en/dataset/c48669a3-045b-400d-b730-48aafe8c5ee6',
        note: 'Recorded in NuSEDS for COWICHAN RIVER; latest year with fish counted: 2024.',
        latestCountedYear: 2025,
      },
    ];

    vi.mocked(getSpecies).mockResolvedValue(speciesData);

    const response = await request(app).get('/stations/08HA011/species');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      stationNumber: '08HA011',
      species: speciesData,
    });
    expect(getSpecies).toHaveBeenCalledWith('08HA011');
  });

  it('returns 200 with an empty list when there are no species', async () => {
    vi.mocked(getSpecies).mockResolvedValue([]);

    const response = await request(app).get('/stations/08HA011/species');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ stationNumber: '08HA011', species: [] });
    expect(getSpecies).toHaveBeenCalledWith('08HA011');
  });
  it('returns 500 if there is an error fetching species', async () => {
    vi.mocked(getSpecies).mockRejectedValue(new Error('Database error'));

    const response = await request(app).get('/stations/08HA011/species');
    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: 'Internal server error',
    });
    expect(getSpecies).toHaveBeenCalledWith('08HA011');
  });
});
