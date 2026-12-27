import express, { type Express } from 'express';
import cors from 'cors';
import { getLatestObservation } from './observations/getLatestObservation';
import { parseRange } from './observations/parseRange';
import { getObservationsInRange } from './observations/getObservationsInRange';
import { downsampleHourly } from './observations/downsampleHourly';
import { getLastSuccessfulIngest } from './ingest/getLastSuccessfulIngest';
import { oldestIngest } from './ingest/oldestIngest';
import { STATIONS } from './stations';
import { getSpecies } from './species/getSpecies';

const originUrl: string = process.env.CORS_ORIGIN || 'http://localhost:3000';
const app: Express = express();

app.use(cors({ origin: originUrl }));

app.get('/health', async (_req, res) => {
  try {
    const stations = await Promise.all(
      STATIONS.map(async (stationNumber) => ({
        stationNumber,
        lastSuccessfulIngestAt: await getLastSuccessfulIngest(stationNumber),
      })),
    );
    res.status(200).json({
      status: 'ok',
      lastSuccessfulIngestAt: oldestIngest(stations),
      stations,
    });
  } catch (error) {
    console.error(`Unexpected error fetching last insert time:`, error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/stations/:stationNumber/latest', async (req, res) => {
  const stationNumber = req.params.stationNumber;
  try {
    const latestObservation = await getLatestObservation(stationNumber);

    if (latestObservation) {
      res.status(200).json(latestObservation);
    } else {
      res.status(404).json({
        error: `No observation found for station ${stationNumber}`,
      });
    }
  } catch (error) {
    console.error(
      `Unexpected error fetching latest observation for station ${stationNumber}:`,
      error,
    );
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/stations/:stationNumber/range', async (req, res) => {
  const stationNumber = req.params.stationNumber;
  const from = typeof req.query.from === 'string' ? req.query.from : undefined;
  const to = typeof req.query.to === 'string' ? req.query.to : undefined;
  try {
    const checkRange = parseRange(from, to, new Date());
    if (!checkRange.ok) {
      res.status(400).json({
        error: checkRange.error,
      });
    } else {
      const dataInRange = await getObservationsInRange({
        stationNumber: stationNumber,
        from: checkRange.from,
        to: checkRange.to,
      });
      const displayData = downsampleHourly(dataInRange);
      res.status(200).json({
        stationNumber: stationNumber,
        from: checkRange.from,
        to: checkRange.to,
        resolution: 'hourly',
        points: displayData,
      });
    }
  } catch (error) {
    console.error(
      `Unexpected error fetching observations for station ${stationNumber}:`,
      error,
    );
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/stations/:stationNumber/species', async (req, res) => {
  const stationNumber = req.params.stationNumber;
  try {
    const species = await getSpecies(stationNumber);

    res.status(200).json({ stationNumber: stationNumber, species: species });
  } catch (error) {
    console.error(
      `Unexpected error fetching species for station ${stationNumber}:`,
      error,
    );
    res.status(500).json({ error: 'Internal server error' });
  }
});
export default app;
