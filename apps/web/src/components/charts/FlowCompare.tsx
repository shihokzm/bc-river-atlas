import CompareSentence from './CompareSentence';

type Props = {
  /** For example "62 min ago" or "Yesterday". */
  earlierLabel: string;
  /** "Now" or "Today". */
  nowLabel: string;
  /** Flow rates in m³/s. Shown in litres. */
  earlier: number;
  now: number;
  /** For example "At this rate, the river could fill about one Olympic pool every 51 seconds." */
  sentence: string;
};

const number = new Intl.NumberFormat('en-CA', { maximumFractionDigits: 0 });

const stripe = (colour: string) =>
  `repeating-linear-gradient(135deg, color-mix(in srgb, var(${colour}) 16%, transparent) 0 8px, transparent 8px 16px)`;

export default function FlowCompare({
  earlierLabel,
  nowLabel,
  earlier,
  now,
  sentence,
}: Props) {
  const highest = Math.max(earlier, now);
  const bars = [
    {
      label: earlierLabel,
      flow: earlier,
      look: 'border-r-3 border-accent bg-accent-bg',
      stripe: stripe('--color-accent'),
    },
    {
      label: nowLabel,
      flow: now,
      look: 'bg-accent',
      stripe: stripe('--color-on-accent'),
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-kids-title">
        How much water flows by in one second?
      </h3>
      <dl className="flex flex-col gap-3">
        {bars.map((bar) => (
          <div key={bar.label}>
            <dt className="text-kids-small text-ink-2">{bar.label}</dt>
            <dd className="text-kids-compare text-ink tabular-nums">
              {number.format(bar.flow * 1000)} L
              <div
                className={`h-6 ${bar.look}`}
                style={{
                  width: highest > 0 ? `${(bar.flow / highest) * 100}%` : 0,
                  backgroundImage: bar.stripe,
                }}
              />
            </dd>
          </div>
        ))}
      </dl>
      <CompareSentence icon="pool">{sentence}</CompareSentence>
    </div>
  );
}
