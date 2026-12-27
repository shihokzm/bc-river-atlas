import { useId, type ReactNode } from 'react';
import { Icon } from '@/src/components/icons';
import Panel from '@/src/components/ui/Panel';
import PanelIconButton from '@/src/components/ui/PanelIconButton';

type Props = { onClose: () => void };

const OGL = 'https://open.canada.ca/en/open-government-licence-canada';
const OGL_BC =
  'https://www2.gov.bc.ca/gov/content?id=A519A56BC2BF44E4A008B33FCF527F61';
const box = 'rounded-md bg-surface-2 p-4 kids:border-2 kids:border-kids-line';

function Source({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-bold text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {children}
      <Icon name="external-link" size={12} className="ml-1 inline" />
    </a>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-2 text-std-meta text-ink-2 kids:text-kids-meta">
      <h3 className="text-std-body font-bold text-ink">{title}</h3>
      {children}
    </div>
  );
}

/** The credits. The wording is the same as in the map's own dialog. */
export default function SourcesPanel({ onClose }: Props) {
  const id = useId();
  return (
    <Panel size="wide" aria-labelledby={id}>
      <div className="flex items-center justify-between gap-2">
        <h2 id={id} className="text-std-heading kids:text-kids-heading">
          Sources and licences
        </h2>
        <PanelIconButton icon="close" label="Close" onClick={onClose} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className={box}>
          <Part title="Water level and flow rate">
            <p>Data Source: Environment and Climate Change Canada</p>
            <p>
              Contains information licenced under the{' '}
              <Source href="https://eccc-msc.github.io/open-data/licence/readme_en">
                Data Server End-use Licence
              </Source>{' '}
              of Environment and Climate Change Canada. Contains information
              licensed under the{' '}
              <Source href={OGL}>Open Government Licence – Canada</Source>.
            </p>
          </Part>
        </div>
        <div className={box}>
          <Part title="Salmon records">
            <p>Salmon counts: Fisheries and Oceans Canada.</p>
            <p>
              <Source href="https://open.canada.ca/data/en/dataset/c48669a3-045b-400d-b730-48aafe8c5ee6">
                NuSEDS
              </Source>
            </p>
            <p>
              Contains information licensed under the{' '}
              <Source href={OGL}>Open Government Licence – Canada</Source>.
            </p>
          </Part>
        </div>
      </div>

      <div
        className={`${box} grid divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0 *:first:pb-4 *:last:pt-4 sm:*:first:pr-4 sm:*:first:pb-0 sm:*:last:pt-0 sm:*:last:pl-4`}
      >
        <Part title="Map">
          <p>
            ©{' '}
            <Source href="https://www.openstreetmap.org/copyright">
              OpenStreetMap contributors
            </Source>{' '}
            via <Source href="https://openfreemap.org">OpenFreeMap</Source> and{' '}
            <Source href="https://openmaptiles.org">OpenMapTiles</Source>{' '}
            (ODbL).
          </p>
          <p>
            Water areas: OpenFreeMap. Cowichan River line: OpenStreetMap
            contributors (ODbL).
          </p>
          <p>
            Other river lines:{' '}
            <Source href="https://catalogue.data.gov.bc.ca/dataset/freshwater-atlas-stream-network">
              BC Freshwater Atlas
            </Source>
            . Contains information licensed under the{' '}
            <Source href={OGL_BC}>
              Open Government Licence – British Columbia
            </Source>
            .
          </p>
          <p>
            Water marks are illustrative. Coastal colour indicates distance from
            shore, not water depth.
          </p>
        </Part>
        <Part title="Elevation">
          <p>
            Terrain:{' '}
            <Source href="https://registry.opendata.aws/terrain-tiles/">
              Mapzen Terrain Tiles
            </Source>
            . Terrain facets are derived from elevation data.
          </p>
          <p>
            Contains information licensed under the{' '}
            <Source href={OGL}>Open Government Licence – Canada</Source>{' '}
            (Natural Resources Canada, CDEM). SRTM and GMTED2010 data courtesy
            of the U.S. Geological Survey. Global ETOPO1 terrain data U.S.
            National Oceanic and Atmospheric Administration. Not for navigation.
          </p>
          <p>
            <Source href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">
              Attribution details
            </Source>
          </p>
        </Part>
      </div>

      <div className={box}>
        <Part title="Software">
          <p>
            <Source href="/licenses/THIRD-PARTY-LICENSES.txt">
              Third-party licenses
            </Source>
          </p>
        </Part>
      </div>
    </Panel>
  );
}
