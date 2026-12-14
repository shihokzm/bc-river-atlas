import { createReadStream } from 'node:fs';
import { basename } from 'node:path';
import { parse } from 'csv-parse';
import { supabase } from '../db/client';
import { extractSpecies, type NusedsRow } from './extractSpecies';
import { NUSEDS_WATERBODIES } from './nusedsStations';

const SOURCE_TITLE =
  'NuSEDS - New Salmon Escapement Database System, Fisheries and Oceans Canada';
const SOURCE_URL =
  'https://open.canada.ca/data/en/dataset/c48669a3-045b-400d-b730-48aafe8c5ee6';

// Reads the CSV row by row and keeps only rows for the waterbodies we need,
// so the whole file (hundreds of MB) never has to sit in memory.
async function readRows(csvPath: string, waterbodies: Set<string>) {
  const rows: NusedsRow[] = [];
  const parser = createReadStream(csvPath).pipe(
    parse({ columns: true, bom: true, relax_column_count: true }),
  );
  for await (const row of parser as AsyncIterable<NusedsRow>) {
    const waterbody = (row.WATERBODY ?? '').trim().toUpperCase();
    if (waterbodies.has(waterbody)) rows.push(row);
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

  const allNames = new Set(
    Object.values(NUSEDS_WATERBODIES)
      .flat()
      .map((w) => w.trim().toUpperCase()),
  );
  const rows = await readRows(csvPath, allNames);
  console.log(
    `Read ${rows.length} NuSEDS rows for ${allNames.size} waterbodies`,
  );

  for (const [stationNumber, waterbodies] of Object.entries(
    NUSEDS_WATERBODIES,
  )) {
    const found = extractSpecies(rows, waterbodies);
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
      note: `Recorded in NuSEDS for ${waterbodies.join(', ')}. File: ${basename(csvPath)}`,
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
