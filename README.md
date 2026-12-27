# BC River Atlas

**Making public environmental data accessible, interactive, and engaging for everyone.**

An interactive 3D experience that brings British Columbia's rivers to life through real-world hydrometric data, historical salmon records, and inclusive design.

**[Open the live demo](https://bc-river-atlas.vercel.app/)**

![A river screen with its 30-day chart, then Kids mode, which compares the change in water level with four hockey pucks and the flow with the UBC Aquatic Centre, and the way down to the salmon under water](docs/demo.gif)

_The river screen, recorded with real readings for the Englishman River (26 December 2026) and its salmon records._

## Overview

Canada publishes river levels and salmon counts as open data, but mostly as tables and large files made for specialists. BC River Atlas turns them into a place to explore: choose a river on the map, read its latest water level and flow, look back over 30 days, and go under water to meet its salmon.

The project has three parts of equal weight:

- **Engineering.** One path from public data to the screen: scheduled collection, a database, an API and a web app.
- **Data visualization.** A 3D river, charts and everyday comparisons that make the numbers easier to picture.
- **Inclusive design.** One set of data for children and adults, for mouse, touch and keyboard, and for devices that cannot show the map.

It covers four rivers:

| River      | Water station (ECCC)                      | Salmon records (NuSEDS)    |
| ---------- | ----------------------------------------- | -------------------------- |
| Cowichan   | 08HA011, Cowichan River near Duncan       | COWICHAN RIVER, area 18    |
| Nanaimo    | 08HB034, Nanaimo River near Cassidy       | NANAIMO RIVER, area 17     |
| Englishman | 08HB002, Englishman River near Parksville | ENGLISHMAN RIVER, area 14S |
| Capilano   | 08GA031, Capilano River at Canyon         | CAPILANO RIVER, area 28A   |

## Features

- **Map of rivers** with a faceted, low-poly terrain made from elevation data.
- **Latest observation** of water level and flow rate, always with the time it was observed.
- **Trends** over 24 hours, 7 days or 30 days, with the lowest and highest reading and a data table.
- **3D river and underwater scene**, connected by one scroll or one button.
- **Salmon records**: each species with the last year at least one fish was counted.
- **Standard and Kids mode.** Kids compares the water with everyday things, such as a stack of hockey pucks, and has a salmon book with stamps.
- **Day and Night** that follow the sunrise and sunset in BC, with a button to change them.
- **River guide** that explains water level, flow rate and salmon records in plain words.

|             Standard             |                                         Kids                                          |
| :------------------------------: | :-----------------------------------------------------------------------------------: |
| ![Line chart](docs/standard.jpg) | ![The water dropped 10.3 cm in a day, about 4 hockey pucks stacked up](docs/kids.jpg) |

The scenery and the fish are illustrations, and the app says so on the screen.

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

## System architecture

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

  eccc -->|hourly schedule, GitHub Actions| ingest
  nuseds -->|by hand, for a new release| import
  ingest --> db
  import --> db
  db --> rest
  rest -->|JSON| next
  next --> map
  next --> scene
  next --> charts
```

The browser never talks to the database. Row level security is on, and only the API and the imports hold the key that can read and write.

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

## Data pipeline

```mermaid
flowchart TB
  subgraph water[Water level and flow, scheduled every hour]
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

When the app asks for a period, the API reads the observations and keeps the last one of each hour. For one station, 30 days is about 8,400 readings, and the chart gets about 700 points.

## Technical challenges and solutions

**Collecting data that can arrive late, twice or not at all.**
Each run asks again for the 24 hours before the newest saved reading and upserts on station and time. A repeated reading replaces itself, and a late one is filled in. A station that fails does not stop the others, every run is recorded, and `/health` shows how old the data of each station is.

**Different rivers with the same name.**
NuSEDS has a Seymour River in three areas of BC. Matching by name alone would mix their salmon, so the import matches the name and the area together. Tests cover this, and longer names such as "Nanaimo River - Upper".

**"Not counted" is not zero.**
An empty cell in NuSEDS means nobody has a count, not that there were no fish. The import reads the two differently, and the app shows the last year with a count instead of a claim about today. For the Capilano River, for example, the last counted sockeye is from 1983.

**A 227 MB file.**
The NuSEDS file has about 421,000 rows, and around 1,100 of them belong to these four rivers. The import streams it row by row and keeps only the rows it needs.

**Fast switching between rivers.**
A slow answer for the last river could replace the data of the new one. Changing the river aborts the old requests, and the interface only accepts data that carries the number of the chosen station. If one of the three requests fails, the other two are still shown.

**3D without wasting the battery.**
The river scene stops drawing when it is off the screen or the tab is hidden, and with reduced motion it draws only when something changes. Without WebGL, a 2D canvas draws the scene.

**Layouts that depend on the text.**
On small phones a button was placed at a fixed distance from a panel, and it overlapped when the fonts had a different width. The two now share one layout, so the button follows the real size of the panel. Browser tests compare their edges at several screen sizes, without the web fonts, and with the text spacing of WCAG 1.4.12.

## Accessibility

- **Keyboard.** Everything can be reached without a mouse. When a part of the screen goes away, the focus moves to the part that took its place.
- **No map needed.** On a very small screen, or when the map cannot load, the rivers are a list of buttons.
- **More than one way.** The way under water is a scroll or a button.
- **Numbers, not only a picture.** The chart has its lowest and highest reading in text, and a table.
- **Reduced motion.** The app follows the setting of the system.
- **Plain language.** Short words, a river guide, and a Kids mode with the same data.

Playwright goes through the app with the keyboard, and axe checks the main screens in Standard, Kids, Day and Night.

Automated checks do not find everything. Not tested yet: a screen reader, and Safari on a real phone.

## Testing and CI

| Level         | What it covers                                                                                           |
| ------------- | -------------------------------------------------------------------------------------------------------- |
| Unit tests    | 149 tests: data mapping, the salmon import, date ranges, API routes, chart periods, Kids comparisons     |
| Browser tests | 32 tests: the way through the app, keyboard focus, axe, and that nothing is covered at eight phone sizes |
| Every PR      | Formatting, types, lint, unit tests, the web build and the browser tests                                 |

The browser tests need no keys. They use made-up readings and the list of rivers, so they do not cover the Mapbox map or the deployed API.

## Local development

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

<details>
<summary>Run the checks</summary>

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

The browser tests build the app themselves. Install the browser once:

```bash
pnpm --filter web exec playwright install chromium
```

```bash
pnpm --filter web e2e
```

</details>

<details>
<summary>Add a river</summary>

1. Check that the ECCC station reports both water level and discharge in real time.
2. Add the station to `apps/api/src/stations.ts`, its NuSEDS names and areas to `apps/api/src/species/nusedsStations.ts`, and a row to the `stations` table.
3. Add the river to `apps/web/src/components/map/atlasData.ts`, and its line to `apps/web/public/map/rivers.json`. `apps/web/public/map/README.md` says where the lines come from.
4. Run both imports.

</details>

## Data sources and licences

| Data                      | Source                                                                                                                                          | Licence                                                                                                                                                       |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Water level and flow rate | Data Source: Environment and Climate Change Canada                                                                                              | [Data Server End-use Licence](https://eccc-msc.github.io/open-data/licence/readme_en), [OGL Canada](https://open.canada.ca/en/open-government-licence-canada) |
| Salmon counts             | Fisheries and Oceans Canada, [NuSEDS](https://open.canada.ca/data/en/dataset/c48669a3-045b-400d-b730-48aafe8c5ee6)                              | [OGL Canada](https://open.canada.ca/en/open-government-licence-canada)                                                                                        |
| Water areas               | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), via OpenFreeMap and OpenMapTiles                                       | ODbL                                                                                                                                                          |
| River lines               | OpenStreetMap contributors (Cowichan), [BC Freshwater Atlas](https://catalogue.data.gov.bc.ca/dataset/freshwater-atlas-stream-network) (others) | ODbL, [OGL British Columbia](https://www2.gov.bc.ca/gov/content?id=A519A56BC2BF44E4A008B33FCF527F61)                                                          |
| Elevation                 | [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)                                                                            | [Several sources](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)                                                                           |

The full credits are in the app, under "Sources and licences". The software licences are in [`THIRD-PARTY-LICENSES.txt`](apps/web/public/licenses/THIRD-PARTY-LICENSES.txt).

Not for navigation or safety decisions.

## Use of AI

I built this project to learn, and used Claude Code as a coding partner.

- **My part.** I chose the idea, the data sources and the direction of the design. I built the first version of the project: the water ingest, the database, the API, the salmon import and the first web app. In the redesign I connected the new screens to the data and wrote the data loading, the settings and the chart periods.
- **With Claude Code.** In the redesign it wrote most of the interface components from the design, and the growth from one river to four, the focus handling, the browser tests and much of this README.
- **How to check.** Commits written by Claude Code carry a `Co-Authored-By` line. Its working rules, and who writes what, are in [`apps/web/CLAUDE.md`](apps/web/CLAUDE.md).
