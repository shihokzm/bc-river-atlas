// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RIVERS } from '@/src/components/map/atlasData';
import Home from './page';

// The map and the 3D scene need WebGL. The test only needs the river buttons
// and the names that the scene receives.
vi.mock('@/src/components/map', async () => {
  const { RIVERS } = await import('@/src/components/map/atlasData');
  return {
    RIVERS,
    AtlasMap: ({ onSelectRiver }: { onSelectRiver: (id: string) => void }) =>
      RIVERS.map((r) => (
        <button key={r.id} onClick={() => onSelectRiver(r.id)}>
          pick {r.id}
        </button>
      )),
  };
});
vi.mock('@/src/components/river', () => ({
  RiverScene: ({ landmarkNames }: { landmarkNames: object }) => (
    <p data-testid="names">{Object.values(landmarkNames).join(', ')}</p>
  ),
}));
vi.mock('@/src/hooks/useRiverScroll', () => ({
  useRiverScroll: () => ({ scroll: 0, progress: 0.6, reset: () => {} }),
}));

// Every request waits until the test answers it.
type Call = { url: string; signal: AbortSignal; answer: () => void };
let calls: Call[] = [];
const LEVELS: Record<string, number> = {
  '08HA011': 1.11,
  '08HB034': 2.22,
  '08HB002': 3.33,
  '08HA001': 4.44,
};

function reply(url: string) {
  const [, stationNumber, kind] = url.match(/stations\/(\w+)\/(\w+)$/)!;
  if (kind === 'range') return { stationNumber, points: [] };
  if (kind === 'species') return { stationNumber, species: [] };
  return {
    stationNumber,
    observedAt: '2026-12-26T08:00:00Z',
    level: LEVELS[stationNumber],
    discharge: 10,
    levelSymbol: null,
    dischargeSymbol: null,
  };
}

const callsFor = (station: string) =>
  calls.filter((c) => c.url.includes(`/${station}/`));
const answer = (station: string) =>
  act(async () => callsFor(station).forEach((c) => c.answer()));
const pick = (id: string) => fireEvent.click(screen.getByText(`pick ${id}`));
const enter = () => act(async () => vi.advanceTimersByTime(1400));

describe('choosing a river', () => {
  beforeEach(() => {
    calls = [];
    vi.useFakeTimers();
    vi.stubGlobal('scrollTo', vi.fn());
    vi.stubGlobal(
      'fetch',
      // Answers even after an abort, like a reply that was already on its way.
      vi.fn(
        (url: string, { signal }: { signal: AbortSignal }) =>
          new Promise((resolve) => {
            calls.push({
              url,
              signal,
              answer: () => resolve(Response.json(reply(url))),
            });
          }),
      ),
    );
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it.each(RIVERS.map((r) => [r.name, r] as const))(
    'loads latest, range and species for %s',
    async (name, river) => {
      render(<Home />);
      pick(river.id);
      await answer(river.stationNumber);
      await enter();

      expect(callsFor(river.stationNumber).map((c) => c.url)).toEqual(
        ['latest', 'range', 'species'].map(
          (kind) => `http://api.test/stations/${river.stationNumber}/${kind}`,
        ),
      );
      expect(screen.getByRole('heading', { name })).toBeTruthy();
      expect(
        screen.getByText(String(LEVELS[river.stationNumber])),
      ).toBeTruthy();
    },
  );

  it('shows Cowichan places only for Cowichan', () => {
    render(<Home />);
    pick('cowichan');
    expect(screen.getByTestId('names').textContent).toContain('Cowichan Lake');
    pick('nanaimo');
    expect(screen.getByTestId('names').textContent).toBe('Nanaimo River');
  });

  it('ignores an old answer that arrives after the new one', async () => {
    render(<Home />);
    pick('nanaimo');
    pick('englishman');
    expect(callsFor('08HB034').every((c) => c.signal.aborted)).toBe(true);
    expect(callsFor('08HB002').some((c) => c.signal.aborted)).toBe(false);

    await answer('08HB002');
    await answer('08HB034');
    await enter();
    expect(
      screen.getByRole('heading', { name: 'Englishman River' }),
    ).toBeTruthy();
    expect(screen.getByText('3.33')).toBeTruthy();
    expect(screen.queryByText('2.22')).toBeNull();
  });

  it('never shows the previous river while the new one loads', async () => {
    render(<Home />);
    pick('nanaimo');
    await answer('08HB034');
    await enter();
    expect(screen.getByText('2.22')).toBeTruthy();

    pick('chemainus');
    // Late answers from Nanaimo must not end the loading either.
    await answer('08HB034');
    expect(screen.queryByText('2.22')).toBeNull();
    await answer('08HA001');
    expect(screen.getByText('4.44')).toBeTruthy();
  });

  it('waits again when another river is chosen on the way', async () => {
    render(<Home />);
    pick('nanaimo');
    await act(async () => vi.advanceTimersByTime(1000));
    pick('englishman');
    await act(async () => vi.advanceTimersByTime(1000));
    expect(
      screen.queryByRole('heading', { name: 'Englishman River' }),
    ).toBeNull();
    await act(async () => vi.advanceTimersByTime(400));
    expect(
      screen.getByRole('heading', { name: 'Englishman River' }),
    ).toBeTruthy();
  });
});
