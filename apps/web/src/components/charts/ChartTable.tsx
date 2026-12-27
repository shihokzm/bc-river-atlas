import { Icon } from '@/src/components/icons';

type Props = {
  /** Read by screen readers as the name of the table. */
  caption: string;
  head: string[];
  rows: string[][];
};

/** The numbers of the chart. Closed at first. */
export default function ChartTable({ caption, head, rows }: Props) {
  return (
    <details className="group border-t border-line pt-1">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between rounded-sm text-std-body font-bold focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
        Data table
        <Icon name="chevron-down" className="group-open:rotate-180" />
      </summary>
      <table className="w-full text-left text-std-body tabular-nums">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-ink-2">
            {head.map((name) => (
              <th key={name} scope="col" className="py-1 font-bold">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([first, ...values]) => (
            <tr key={first} className="border-b border-line last:border-0">
              <th scope="row" className="py-1 font-[inherit]">
                {first}
              </th>
              {values.map((value, i) => (
                <td key={i} className="py-1">
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
