type Props = { stationNumber: string };

/** The credit that ECCC requires, linked to the station page. */
export default function SourceLink({ stationNumber }: Props) {
  return (
    <a
      href={`https://wateroffice.ec.gc.ca/report/real_time_e.html?stn=${stationNumber}`}
      target="_blank"
      rel="noopener noreferrer"
      className="text-right text-std-meta text-ink-3 underline max-sm:text-[11px] max-sm:leading-[14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent kids:text-kids-meta max-sm:kids:text-[11px] max-sm:kids:leading-[14px]"
    >
      Data Source: Environment and Climate Change Canada
    </a>
  );
}
