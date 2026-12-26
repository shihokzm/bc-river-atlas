import { supabase } from '../db/client';

// When this station was last collected without an error, or null if never.
export async function getLastSuccessfulIngest(
  stationNumber: string,
): Promise<string | null> {
  const { data, error } = await supabase
    .from('ingest_runs')
    .select('finished_at')
    .eq('station_number', stationNumber)
    .eq('status', 'success')
    .order('finished_at', { ascending: false })
    .limit(1);

  if (error) {
    throw new Error(error.code + ': ' + error.message);
  }
  return data?.[0]?.finished_at ?? null;
}
