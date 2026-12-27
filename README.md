# BC River Atlas

An interactive 3D atlas of rivers in British Columbia. Choose a river on the map, see its latest water level and flow, compare the last 30 days, and scroll down under water to meet its salmon.

Website: https://bc-river-atlas.vercel.app/

- **Standard and Kids.** The same data in two ways. Standard has line charts. Kids compares the water with everyday things.
- **Day and Night.** Follows sunrise and sunset in BC, and a button changes it.
- **Clear about its data.** Every reading shows when it was observed. The scenery and the fish are illustrations, and the app says so.

## Rivers

| River      | Station (ECCC)                            | Salmon records (NuSEDS)    |
| ---------- | ----------------------------------------- | -------------------------- |
| Cowichan   | 08HA011, Cowichan River near Duncan       | COWICHAN RIVER, area 18    |
| Nanaimo    | 08HB034, Nanaimo River near Cassidy       | NANAIMO RIVER, area 17     |
| Englishman | 08HB002, Englishman River near Parksville | ENGLISHMAN RIVER, area 14S |
| Capilano   | 08GA031, Capilano River at Canyon         | CAPILANO RIVER, area 28A   |

## How it works

```
ECCC real-time data ──> ingest (GitHub Actions) ──> Supabase ──> API (Express) ──> web (Next.js)
NuSEDS CSV ───────────> species import (by hand) ──────┘
```

| Folder              | What it is                                                                 |
| ------------------- | -------------------------------------------------------------------------- |
| `apps/web`          | The website: Next.js, Tailwind CSS, Mapbox GL JS, Three.js, GSAP, Recharts |
| `apps/api`          | The API and both imports: Express and Supabase                             |
| `supabase`          | The database schema and the changes to it                                  |
| `.github/workflows` | CI, and the ingest that is scheduled every hour                            |

### API

| Address                                    | Returns                                                                      |
| ------------------------------------------ | ---------------------------------------------------------------------------- |
| `/health`                                  | The last successful ingest of each station, and the oldest of them           |
| `/stations/:stationNumber/latest`          | The latest observation                                                       |
| `/stations/:stationNumber/range?from=&to=` | Hourly observations. The last 30 days, or up to 31 days with `from` and `to` |
| `/stations/:stationNumber/species`         | The salmon species and the last year at least one fish was counted           |

## Run it on your computer

You need Node.js 24, pnpm, a Supabase project and a Mapbox token.

1. Install the packages:

   ```bash
   pnpm install
   ```

2. For a new database, run `supabase/schema.sql` in the Supabase SQL editor.
3. Copy `apps/api/.env.example` to `apps/api/.env`, and `apps/web/.env.example` to `apps/web/.env.local`. Fill in the values.
4. Fetch the readings:

   ```bash
   pnpm --filter api exec tsx --env-file=.env src/ingest/run.ts
   ```

5. Download the NuSEDS "All Areas" file from [Open Government](https://open.canada.ca/data/en/dataset/c48669a3-045b-400d-b730-48aafe8c5ee6), unzip it, and import the salmon records:

   ```bash
   pnpm --filter api exec tsx --env-file=.env src/species/run.ts "/full/path/to/the.csv"
   ```

6. Start the API and the website, each in its own terminal, then open http://localhost:3000:

   ```bash
   pnpm --filter api dev
   ```

   ```bash
   pnpm --filter web dev
   ```

### Checks

```bash
pnpm -r run test
```

```bash
pnpm --filter api typecheck
```

```bash
pnpm --filter web lint
```

```bash
pnpm --filter web build
```

The tests in a real browser build the app themselves. They need no keys: the readings are made up, and the rivers are a list instead of the map. Install the browser once:

```bash
pnpm --filter web exec playwright install chromium
```

```bash
pnpm --filter web e2e
```

## Accessibility

- **Keyboard.** Everything can be reached without a mouse. When a part of the screen goes away, the focus moves to the part that took its place.
- **No map needed.** On a very small screen, or when the map cannot load (for example without WebGL), the rivers are a list of buttons.
- **The way down is a button.** Scrolling is not the only way to the salmon.
- **Numbers, not only a picture.** The chart has its lowest and highest reading in text, and a table.
- **Motion and memory.** The app follows the reduced motion setting of the system, and keeps Kids mode for the next visit.
- **Checked in CI.** Playwright goes through the app with the keyboard, and axe checks each screen in Standard, Kids, Day and Night.

Not tested yet: a screen reader, and Safari on a real phone.

## Add a river

1. Check that the ECCC station reports both water level and discharge in real time.
2. Add the station to `apps/api/src/stations.ts`, its NuSEDS names and areas to `apps/api/src/species/nusedsStations.ts`, and a row to the `stations` table.
3. Add the river to `apps/web/src/components/map/atlasData.ts`, and its line to `apps/web/public/map/rivers.json`. `apps/web/public/map/README.md` says where the lines come from.
4. Run both imports.

## Data and licences

- Water level and flow rate. Data Source: Environment and Climate Change Canada.
- Salmon counts: Fisheries and Oceans Canada. From NuSEDS.
- Map: OpenStreetMap contributors, OpenFreeMap, OpenMapTiles, Mapzen Terrain Tiles and the BC Freshwater Atlas.

The full credits and licences are in the app, under "Sources and licences". The software licences are in `apps/web/public/licenses/THIRD-PARTY-LICENSES.txt`.

Not for navigation or safety decisions.
