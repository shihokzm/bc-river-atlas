import { supabase } from '../db/client';

export type SpeciesType = {
  species: string;
  sourceTitle: string;
  sourceUrl: string;
  note: string;
  latestCountedYear: number | null;
};

export async function getSpecies(
  stationNumber: string,
): Promise<SpeciesType[]> {
  const salmons: SpeciesType[] = [];
  const result = await supabase
    .from('species_records')
    .select('*')
    .eq('station_number', stationNumber)
    .order('species', { ascending: true });

  if (result.error) {
    throw new Error(
      `Error fetching species for station ${stationNumber}: ${result.error.message}`,
    );
  } else if ((result.data && result.data.length === 0) || !result.data) {
    console.log(`No species found for station ${stationNumber}.`);
    return [];
  } else {
    result.data.forEach((el) => {
      const formatedData: SpeciesType = {
        species: el.species,
        sourceTitle: el.source_title,
        sourceUrl: el.source_url,
        note: el.note,
        latestCountedYear: el.latest_counted_year,
      };
      salmons.push(formatedData);
    });
  }
  return salmons;
}
