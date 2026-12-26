import { toObservationRow } from './toObservationRow';
import type { HydrometricProperties } from './toObservationRow';
import { supabase } from '../db/client';

type HydrometricFeature = {
  properties: HydrometricProperties;
};

type HydrometricResponse = {
  features: HydrometricFeature[];
  links: {
    rel: string | null;
    href: string | null;
  }[];
};

// Collects one station and records the result in its own ingest_runs row.
// Returns false when it failed.
export async function ingestStation(stationNumber: string): Promise<boolean> {
  let nextUrl: string | null = '';
  const getLastInsert = await supabase
    .from('observations')
    .select('observed_at')
    .eq('station_number', stationNumber)
    .order('observed_at', { ascending: false })
    .limit(1);
  const lastObservedAt = getLastInsert.data?.[0]?.observed_at;

  if (getLastInsert.error) {
    console.error('Error fetching last insert:', getLastInsert.error);
  } else if (getLastInsert.data && getLastInsert.data.length > 0) {
    console.log(`Last insert for station ${stationNumber}:`, lastObservedAt);
  } else if (getLastInsert.data && getLastInsert.data.length === 0) {
    console.log(`No data found for station ${stationNumber}.`);
  }
  const lastTime: number | null = lastObservedAt
    ? new Date(lastObservedAt).getTime()
    : null;
  const nextRunTime =
    lastTime !== null ? new Date(lastTime - 24 * 60 * 60 * 1000) : null;
  console.log(
    `Next run for station ${stationNumber}:`,
    nextRunTime?.toISOString(),
  );

  nextUrl = `https://api.weather.gc.ca/collections/hydrometric-realtime/items?STATION_NUMBER=${stationNumber}&sortby=-DATETIME&limit=500&f=json`;

  if (nextRunTime) {
    const nextUrlObj = new URL(nextUrl);
    const dateString: string = nextRunTime.toISOString() + `/..`;
    nextUrlObj.searchParams.set('datetime', dateString);
    nextUrl = nextUrlObj.toString();
  }
  console.log(`Fetching data from URL: ${nextUrl}`);
  let totalCount = 0;
  const { data: runData, error: runError } = await supabase
    .from('ingest_runs')
    .insert({ status: 'running', station_number: stationNumber })
    .select()
    .single();

  if (runError) {
    console.error('Error creating ingest run:', runError);
    return false;
  }

  try {
    // get data from the API and insert into the database
    while (nextUrl) {
      const response = await fetch(nextUrl);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: HydrometricResponse = await response.json();
      totalCount += data.features.length;
      // convert the API data to the database format and insert into the database
      const rows = data.features.map((feature: HydrometricFeature) =>
        toObservationRow(feature.properties),
      );

      // Insert the rows into the database using Supabase
      const insertResponse = await supabase
        .from('observations')
        .upsert(rows, { onConflict: 'station_number,observed_at' });
      if (insertResponse.error) {
        throw new Error(
          insertResponse.error.code + ': ' + insertResponse.error.message,
        );
      }
      // check if there is a next page of data
      const nextLink = data.links?.find((link) => link.rel === 'next')?.href;
      // if there is a next page, set nextUrl to the next page URL, otherwise set it to null
      nextUrl = nextLink || null;
    }
    // update the ingest_runs table with the total count of rows inserted and the status of the run
    const insertSuccess = await supabase
      .from('ingest_runs')
      .update({
        status: 'success',
        finished_at: new Date().toISOString(),
        rows_upserted: totalCount,
      })
      .eq('id', runData?.id)
      .select();
    insertSuccess.error &&
      console.error('Error updating ingest_runs:', insertSuccess.error);
    return !insertSuccess.error;
  } catch (caughtError) {
    console.error(`Ingest failed for station ${stationNumber}:`, caughtError);
    // update the ingest_runs table with the error message and the status of the run
    const insertError = await supabase
      .from('ingest_runs')
      .update({
        status: 'failed',
        finished_at: new Date().toISOString(),
        error_message:
          caughtError instanceof Error ? caughtError.message : 'Unknown error',
        rows_upserted: totalCount,
      })
      .eq('id', runData?.id)
      .select();
    insertError.error &&
      console.error('Error updating ingest_runs:', insertError.error);
    return false;
  }
}
