import { STATIONS } from '../stations';
import { ingestAll } from './ingestAll';

const failed = await ingestAll(STATIONS);
if (failed.length > 0) {
  console.error(`Failed stations: ${failed.join(', ')}`);
  process.exitCode = 1;
}
