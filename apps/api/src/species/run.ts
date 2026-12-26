import { createReadStream } from 'node:fs';
import { basename } from 'node:path';
import { parse } from 'csv-parse';
import { supabase } from '../db/client';
import { extractSpecies, isInPlaces, type NusedsRow } from './extractSpecies';
import { NUSEDS_PLACES, type NusedsPlace } from './nusedsStations';

const SOURCE_TITLE =
  'NuSEDS - New Salmon Escapement Database System, Fisheries and Oceans Canada';
const SOURCE_URL =
  'https://open.canada.ca/data/en/dataset/c48669a3-045b-400d-b730-48aafe8c5ee6';

// Reads the CSV row by row and keeps only rows for the places we need,
// so the whole file (hundreds of MB) never has to sit in memory.
async function readRows(csvPath: string, places: NusedsPlace[]) {
  const rows: NusedsRow[] = [];
  const parser = createReadStream(csvPath).pipe(
    parse({ columns: true, bom: true, relax_column_count: true }),
  );
  for await (const row of parser as AsyncIterable<NusedsRow>) {
    if (isInPlaces(row, places)) rows.push(row);
  }
  return rows;
}

async function main() {
  const csvPath = process.argv[2];
  if (!csvPath) {
    console.error('Usage: tsx src/species/run.ts <path to NuSEDS CSV>');
    process.exitCode = 1;
    return;
  }

  const allPlaces = Object.values(NUSEDS_PLACES).flat();
  const rows = await readRows(csvPath, allPlaces);
  console.log(`Read ${rows.length} NuSEDS rows for ${allPlaces.length} places`);

  for (const [stationNumber, places] of Object.entries(NUSEDS_PLACES)) {
    const found = extractSpecies(rows, places);
    if (found.length === 0) {
      console.log(
        `${stationNumber}: no counted species in NuSEDS, nothing saved`,
      );
      continue;
    }
    const records = found.map(({ species, latestYear }) => ({
      station_number: stationNumber,
      species,
      source_title: SOURCE_TITLE,
      source_url: SOURCE_URL,
      latest_counted_year: latestYear,
      note: `Recorded in NuSEDS for ${places.map((p) => `${p.waterbody} (area ${p.area})`).join(', ')}. File: ${basename(csvPath)}`,
    }));
    const { error } = await supabase
      .from('species_records')
      .upsert(records, { onConflict: 'station_number,species' });
    if (error) {
      console.error(`${stationNumber}: failed to save species`, error);
      process.exitCode = 1;
      return;
    }
    console.log(
      `${stationNumber}: saved ${records.length} species (${found.map((f) => f.species).join(', ')})`,
    );
  }
}

main();
