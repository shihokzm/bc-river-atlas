# BC River Atlas

**Making public environmental data accessible, interactive, and engaging for everyone.**

An interactive 3D experience that brings British Columbia's rivers to life through real-world hydrometric data, historical salmon records, and inclusive design.

**[Open the live demo](https://bc-river-atlas.vercel.app/)**

![A river screen with its 30-day chart, then Kids mode, which compares the change in water level with four hockey pucks and the flow with the UBC Aquatic Centre, and the way down to the salmon under water](docs/demo.gif)

## Overview

Canada publishes river levels and salmon counts as open data, mostly as tables and large files made for specialists. BC River Atlas turns them into something anyone can explore. Choose a river on the map, read its latest water level and flow, look back over 30 days, and go under water to meet its salmon.

It is made above all for families:

- **Children who love nature** and want to know what is happening in a real river.
- **Children who find graphs and maths difficult.** Kids mode explains the same numbers with things they know, such as hockey pucks.
- **Parents who want to share nature with their children**, with a Standard mode for more detail.

The project brings three things together:

- **Engineering.** One path from government open data to the screen: collection, database, API and web app.
- **Data visualization.** Charts, everyday comparisons and a 3D scene for the same readings.
- **Inclusive design.** Two ways to read the data, and more than one way to operate everything.

The atlas covers the Cowichan, Nanaimo, Englishman and Capilano rivers.

## Live demo

**https://bc-river-atlas.vercel.app/**

|                                                        Standard                                                         |                                               Kids                                               |
| :---------------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------: |
| ![The map in Standard: green, faceted land, blue sea, and buttons with the names of four rivers](docs/map-standard.jpg) | ![The same map in Kids mode, with four picture steps that explain what to do](docs/map-kids.jpg) |
|                            ![Line chart of the water level over 30 days](docs/standard.jpg)                             |      ![The water dropped 10.3 cm in a day, about 4 hockey pucks stacked up](docs/kids.jpg)       |

The recording and the river pictures show real readings for the Englishman River on 26 December 2026.

## Features

- **Map** of southern Vancouver Island and Vancouver, with faceted terrain and four rivers to open.
- **Latest observation** of water level and flow rate, with the time it was observed.
- **Trends** over 24 hours, 7 days or 30 days, with the lowest and highest reading and a data table.
- **3D river and underwater scene**, connected by a scroll or a button.
- **Salmon records** with the last year each species was counted in the river.
- **Kids mode** that compares the water with everyday things and has a salmon book with stamps.
- **Day and Night** that follow the sunrise and sunset in BC, with a button to change them.
- **River guide** that explains the terms in plain words.

## Tech stack

| Area       | Tools                                               |
| ---------- | --------------------------------------------------- |
| Web        | Next.js 16, React 19, TypeScript, Tailwind CSS 4    |
| Map and 3D | Mapbox GL JS, Three.js, GSAP ScrollTrigger          |
| Charts     | Recharts                                            |
| API        | Node.js 24, Express 5, TypeScript                   |
| Database   | Supabase (PostgreSQL)                               |
| Testing    | Vitest, Testing Library, Supertest, Playwright, axe |
| Automation | GitHub Actions for CI and data collection           |
| Hosting    | Vercel (web), Render (API)                          |

## Architecture

```mermaid
flowchart LR
  subgraph sources[Public data]
    eccc[ECCC hydrometric API]
    nuseds[NuSEDS CSV from DFO]
  end

  subgraph api[apps/api]
    ingest[Water ingest]
    import[Salmon import]
    rest[Express REST API]
  end

  db[(Supabase PostgreSQL)]

  subgraph web[apps/web]
    next[Next.js app]
    map[Mapbox GL map]
    scene[Three.js scenes]
    charts[Charts]
  end

  eccc -->|scheduled, GitHub Actions| ingest
  nuseds -->|run by hand| import
  ingest --> db
  import --> db
  db --> rest
  rest -->|JSON| next
  next --> map
  next --> scene
  next --> charts
```

The browser never talks to the database. Row level security is on, and only the API and the imports hold the key.

### Data pipeline

```mermaid
flowchart TB
  subgraph water[Water level and flow, scheduled]
    direction LR
    w1[Find the newest reading in the database] --> w2[Ask ECCC for everything since 24 hours before it]
    w2 --> w3[Read every page of the answer]
    w3 --> w4[Upsert by station and time]
    w4 --> w5[Record success or failure for the station]
  end

  subgraph salmon[Salmon records, run by hand]
    direction LR
    s1[Stream the NuSEDS CSV row by row] --> s2[Match river name and area]
    s2 --> s3[Keep rows with at least one counted fish]
    s3 --> s4[Find the latest year of each species]
    s4 --> s5[Upsert by station and species]
  end

  water ~~~ salmon
```

### Repository

| Folder              | What it is                                      |
| ------------------- | ----------------------------------------------- |
| `apps/web`          | The website and its design system               |
| `apps/api`          | The API, the water ingest and the salmon import |
| `supabase`          | The database schema and the changes to it       |
| `.github/workflows` | CI and the scheduled ingest                     |

<details>
<summary>API endpoints</summary>

| Address                                    | Returns                                                                      |
| ------------------------------------------ | ---------------------------------------------------------------------------- |
| `/health`                                  | The last successful ingest of each station, and the oldest of them           |
| `/stations/:stationNumber/latest`          | The latest observation                                                       |
| `/stations/:stationNumber/range?from=&to=` | Hourly observations. The last 30 days, or up to 31 days with `from` and `to` |
| `/stations/:stationNumber/species`         | The salmon species and the last year at least one fish was counted           |

</details>

## Data sources

| Data                      | Source                                                                                                                                 | How it is updated                                                                          |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Water level and flow rate | Environment and Climate Change Canada (ECCC), [real-time hydrometric data](https://api.weather.gc.ca/collections/hydrometric-realtime) | Automatically. Scheduled every hour, but often runs only every few hours (see Limitations) |
| Salmon counts             | Fisheries and Oceans Canada (DFO), [NuSEDS](https://open.canada.ca/data/en/dataset/c48669a3-045b-400d-b730-48aafe8c5ee6)               | By hand, from a downloaded file                                                            |
| River lines               | [BC Freshwater Atlas](https://catalogue.data.gov.bc.ca/dataset/freshwater-atlas-stream-network), OpenStreetMap for the Cowichan        | Static files in the repository                                                             |
| Water areas               | OpenStreetMap, through OpenFreeMap and OpenMapTiles                                                                                    | Static files in the repository                                                             |
| Terrain                   | [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)                                                                   | Static files in the repository                                                             |

Each river connects one ECCC station with one place in NuSEDS:

| River      | Water station (ECCC)                      | Salmon records (NuSEDS)    |
| ---------- | ----------------------------------------- | -------------------------- |
| Cowichan   | 08HA011, Cowichan River near Duncan       | COWICHAN RIVER, area 18    |
| Nanaimo    | 08HB034, Nanaimo River near Cassidy       | NANAIMO RIVER, area 17     |
| Englishman | 08HB002, Englishman River near Parksville | ENGLISHMAN RIVER, area 14S |
| Capilano   | 08GA031, Capilano River at Canyon         | CAPILANO RIVER, area 28A   |

## Technical decisions

### Data engineering

- **A database between ECCC and the app.** ECCC serves only the last 30 days. Saving the readings keeps the history, and the app does not depend on the ECCC service for each visit.
- **An ingest that is safe to repeat.** Each run asks again for the 24 hours before the newest saved reading and upserts on station and time. A repeated reading replaces itself, and a late one is filled in.
- **Failures stay small and visible.** A station that fails does not stop the others. Every run is recorded, and `/health` shows the last success of each station.
- **Streaming the salmon file.** The NuSEDS CSV is 227 MB with about 421,000 rows. The import reads it row by row and keeps the 1,100 or so that belong to the four rivers.
- **Less data for the chart.** Thirty days of one station is about 8,400 readings. The API keeps the last one of each hour, so the browser gets about 700.

### Geospatial data

- **A custom map style.** The map uses no ready-made basemap. Terrain, water, coast and rivers are its own layers in Mapbox GL JS.
- **Terrain as data, not as a picture.** The slope of the land and the distance from the shore are stored as two greyscale images. The browser colours them from a palette, so Day and Night share the same files.
- **River lines from official data.** The segments of the BC Freshwater Atlas were joined in downstream order and simplified with Douglas-Peucker (5 m). The steps and the query are in [`public/map/README.md`](apps/web/public/map/README.md).

### Data visualization

- **One reading, two explanations.** Standard shows a line chart. Kids turns a change of 10.3 cm into "About 4 hockey pucks stacked up!", and a flow of 34.9 m³/s into the time it would take to fill the pools of the UBC Aquatic Centre. The comparisons are plain functions with unit tests.
- **3D that rests.** The river scene stops drawing when it is off the screen or the tab is hidden. With reduced motion it draws only when something changes. Without WebGL, a 2D canvas draws the scene.

### Data integrity

- **Observations and illustrations are kept apart.** Every reading has its time and source. The scenery is marked "Illustrative watershed · Not to scale" and the fish "Illustrated fish · Not a live count".
- **"Not counted" is not zero.** An empty cell in NuSEDS is never read as a count. The app shows the last year with a count and makes no claim about today. For sockeye in the Capilano River, that year is 1983.
- **Rivers with the same name stay apart.** NuSEDS has a Seymour River in three areas of BC, so records are matched by name and area together.
- **No data from the last river.** Changing the river cancels the old requests, and a late answer never appears under the wrong name.

## Accessibility

- **Keyboard.** Every action has a button, and scrolling is never the only way. When a part of the screen goes away, the focus moves to the part that took its place.
- **Screen readers.** Buttons and regions have names, loading and errors are announced, and the chart has a text summary and a data table.
- **No map needed.** On a very small screen, or when the map cannot load, the rivers are a list of buttons.
- **Motion.** The app follows the reduced motion setting of the system.
- **Text.** Layouts hold with the text spacing of WCAG 1.4.12 and without the web fonts.
- **Plain language.** Short words, a river guide, and Kids mode with the same data.

Checked by hand with VoiceOver and in Safari on an iPhone.

## Getting started

You need Node.js 24, pnpm, a Supabase project and a Mapbox token.

1. Install the packages:

   ```bash
   pnpm install
   ```

2. For a new database, run `supabase/schema.sql` in the Supabase SQL editor.
3. Copy `apps/api/.env.example` to `apps/api/.env`, and `apps/web/.env.example` to `apps/web/.env.local`. Fill in the values:

   | Variable                   | App | What it is                                                       |
   | -------------------------- | --- | ---------------------------------------------------------------- |
   | `SUPABASE_URL`             | API | The address of the Supabase project                              |
   | `SUPABASE_SECRET_KEY`      | API | The secret key. It can write to the database, so keep it private |
   | `CORS_ORIGIN`              | API | The address of the web app. Optional on your computer            |
   | `PORT`                     | API | The port of the API. Optional                                    |
   | `NEXT_PUBLIC_API_BASE_URL` | Web | The address of the API                                           |
   | `NEXT_PUBLIC_MAPBOX_TOKEN` | Web | A public Mapbox token. Restrict it by URL                        |

4. Fetch the readings:

   ```bash
   pnpm --filter api exec tsx --env-file=.env src/ingest/run.ts
   ```

5. Download the "All Areas" file from [NuSEDS](https://open.canada.ca/data/en/dataset/c48669a3-045b-400d-b730-48aafe8c5ee6), unzip it, and import the salmon records:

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

<details>
<summary>Add a river</summary>

1. Check that the ECCC station reports both water level and discharge in real time.
2. Add the station to `apps/api/src/stations.ts`, its NuSEDS names and areas to `apps/api/src/species/nusedsStations.ts`, and a row to the `stations` table.
3. Add the river to `apps/web/src/components/map/atlasData.ts`, and its line to `apps/web/public/map/rivers.json`.
4. Run both imports.

</details>

## Testing

| Level         | What it covers                                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Unit tests    | 149 tests: data mapping, the salmon import, date ranges, API routes, chart periods, Kids comparisons                      |
| Browser tests | 32 tests: the way through the app, keyboard focus, axe in Standard, Kids, Day and Night, and layouts at eight phone sizes |

CI runs both on every pull request, with formatting, types, lint and the web build.

The browser tests run in Chromium with made-up readings and a list in place of the map. They do not cover the Mapbox map or the deployed API. VoiceOver and Safari on an iPhone were checked by hand.

```bash
pnpm -r run test
```

```bash
pnpm --filter web exec playwright install chromium
```

```bash
pnpm --filter web e2e
```

## Limitations

- **Readings can be hours old.** The ingest is scheduled every hour, but GitHub Actions often starts it only every four to eight hours. The app always shows the time of the observation.
- **One station is one point.** A reading describes the water at the station, not the whole river. Water level is the height above a fixed mark, not the depth.
- **The 3D scenes are illustrations.** The valley, the water and the fish do not change with the readings and are not to scale.
- **Salmon records have gaps.** They show when a species was last counted. An old year can mean that nobody counted, not that the fish are gone.
- **Kids comparisons are approximate.** They use rounded sizes of everyday things.

Not for navigation or safety decisions.

## Credits and licences

| What                       | Credit                                                                                             | Licence                                                                                                                                                       |
| -------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Water level and flow rate  | Data Source: Environment and Climate Change Canada                                                 | [Data Server End-use Licence](https://eccc-msc.github.io/open-data/licence/readme_en), [OGL Canada](https://open.canada.ca/en/open-government-licence-canada) |
| Salmon counts              | Fisheries and Oceans Canada, NuSEDS                                                                | [OGL Canada](https://open.canada.ca/en/open-government-licence-canada)                                                                                        |
| River lines                | Province of British Columbia, Freshwater Atlas                                                     | [OGL British Columbia](https://www2.gov.bc.ca/gov/content?id=A519A56BC2BF44E4A008B33FCF527F61)                                                                |
| Water areas, Cowichan line | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), OpenFreeMap, OpenMapTiles | ODbL                                                                                                                                                          |
| Terrain                    | Mapzen Terrain Tiles                                                                               | [Several sources](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)                                                                           |
| Fonts                      | Figtree, Nunito, and Chango for the logo                                                           | SIL Open Font License 1.1                                                                                                                                     |
| Software                   | [Third-party licences](apps/web/public/licenses/THIRD-PARTY-LICENSES.txt)                          | As listed                                                                                                                                                     |

The full credits are in the app, under "Sources and licences".

AI tools were used to assist with design exploration and software development.
