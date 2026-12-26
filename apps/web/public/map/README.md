# Map data

## rivers.json

One line per river, from upstream to the sea. The `id` matches `RIVERS` in `src/components/map/atlasData.ts`.

| River      | Source                                                                | Licence                                    |
| ---------- | --------------------------------------------------------------------- | ------------------------------------------ |
| Cowichan   | [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors | ODbL                                       |
| Nanaimo    | Freshwater Atlas - Stream Network, Province of British Columbia       | Open Government Licence - British Columbia |
| Englishman | Freshwater Atlas - Stream Network, Province of British Columbia       | Open Government Licence - British Columbia |
| Chemainus  | Freshwater Atlas - Stream Network, Province of British Columbia       | Open Government Licence - British Columbia |

Freshwater Atlas:

- Dataset: https://catalogue.data.gov.bc.ca/dataset/freshwater-atlas-stream-network
- Licence: https://www2.gov.bc.ca/gov/content?id=A519A56BC2BF44E4A008B33FCF527F61
- Contains information licensed under the Open Government Licence – British Columbia.
- Downloaded on 2026-12-26 from this address, with the river's name at the end:

```
https://openmaps.gov.bc.ca/geo/pub/WHSE_BASEMAPPING.FWA_STREAM_NETWORKS_SP/ows?service=WFS&version=2.0.0&request=GetFeature&typeNames=pub:WHSE_BASEMAPPING.FWA_STREAM_NETWORKS_SP&outputFormat=application/json&srsName=EPSG:4326&CQL_FILTER=GNIS_NAME='Nanaimo River'
```

- Changes: the parts were joined in the order of `DOWNSTREAM_ROUTE_MEASURE` and turned to run downstream, rounded to 5 decimals, and simplified (Douglas-Peucker, 5 m). Each name returns one river (`BLUE_LINE_KEY`): Nanaimo 354154938, Englishman 354153615, Chemainus 354154440.

## Station pins

The coordinates in `atlasData.ts` come from the Environment and Climate Change Canada station list: https://api.weather.gc.ca/collections/hydrometric-stations/items?STATION_NUMBER=08HB034&f=json

## Other files

Sources and licences for the water areas and the terrain are in `src/components/dialogs/SourcesPanel.tsx`.
