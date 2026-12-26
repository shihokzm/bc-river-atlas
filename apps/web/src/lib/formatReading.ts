const number = new Intl.NumberFormat('en-CA', { maximumFractionDigits: 2 });

export const formatReading = (value: number) => number.format(value);

/** "Dec 22 · 10:00 am PT" */
export function formatTime(value: string) {
  const date = new Date(value);
  const timeZone = 'America/Vancouver';
  const day = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone,
  });
  const time = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone,
  });
  return `${day} · ${time.toLowerCase()} PT`;
}
