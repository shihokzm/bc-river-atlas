type Props = { stationNumber: string };

/** The credit that ECCC requires, linked to the station page. */
export default function SourceLink({ stationNumber }: Props) {
  return (
    <a
      href={`https://wateroffice.ec.gc.ca/report/real_time_e.html?stn=${stationNumber}`}
      target="_blank"
      rel="noopener noreferrer"
      className="text-right text-std-meta text-ink-3 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent kids:text-kids-meta"
    >
      Data Source: Environment and Climate Change Canada
    </a>
  );
}
