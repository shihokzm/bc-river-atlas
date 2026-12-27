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
    AtlasMap: ({
      onSelectRiver,
      onPreviewRiver,
    }: {
      onSelectRiver: (id: string) => void;
      onPreviewRiver: (id: string | null) => void;
    }) =>
      RIVERS.map((r) => (
        <button
          key={r.id}
          data-river={r.id}
          onClick={() => onSelectRiver(r.id)}
          onMouseEnter={() => onPreviewRiver(r.id)}
          onMouseLeave={() => onPreviewRiver(null)}
        >
          pick {r.id}
        </button>
      )),
  };
});
vi.mock('@/src/components/river', () => ({
  RiverScene: (props: {
    landmarkNames: object;
    selectedSpecies: string | null;
    reducedMotion: boolean;
  }) => (
    <>
      <p data-testid="names">{Object.values(props.landmarkNames).join(', ')}</p>
      <p data-testid="fish">{props.selectedSpecies ?? 'none'}</p>
      <p data-testid="motion">{props.reducedMotion ? 'reduced' : 'full'}</p>
    </>
  ),
}));
// Where the visitor is: at the surface, or under water.
const SURFACE = { scroll: 0, progress: 0.6 };
const UNDERWATER = { scroll: 1, progress: 1 };
let position = SURFACE;
vi.mock('@/src/hooks/useRiverScroll', () => ({
  useRiverScroll: () => ({ ...position, reset: () => {} }),
}));

// Every request waits until the test answers it.
type Call = { url: string; signal: AbortSignal; answer: () => void };
let calls: Call[] = [];
// The kinds of request that fail: "latest", "range" or "species".
let broken: string[] = [];
let reduceMotion = false;
const LEVELS: Record<string, number> = {
  '08HA011': 1.11,
  '08HB034': 2.22,
  '08HB002': 3.33,
  '08GA031': 4.44,
};

function reply(url: string) {
  const [, stationNumber, kind] = url.match(/stations\/(\w+)\/(\w+)$/)!;
  if (kind === 'range') return { stationNumber, points: [] };
  if (kind === 'species')
    return {
      stationNumber,
      species: ['Chum', 'Coho'].map((species) => ({
        species,
        latestCountedYear: 2024,
      })),
    };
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
const turnOnKids = () =>
  fireEvent.click(screen.getByRole('switch', { name: 'Kids mode' }));
const enter = () => act(async () => vi.advanceTimersByTime(240));

beforeEach(() => {
  calls = [];
  broken = [];
  reduceMotion = false;
  position = SURFACE;
  vi.useFakeTimers({ now: new Date('2026-12-26T09:00:00Z') });
  vi.stubGlobal('matchMedia', () => ({
    matches: reduceMotion,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal('scrollTo', vi.fn());
  window.history.replaceState(null, '', '/');
  localStorage.clear();
  vi.stubGlobal(
    'fetch',
    // Answers even after an abort, like a reply that was already on its way.
    vi.fn(
      (url: string, { signal }: { signal: AbortSignal }) =>
        new Promise((resolve) => {
          calls.push({
            url,
            signal,
            answer: () =>
              resolve(
                broken.some((kind) => url.endsWith(kind))
                  ? new Response(null, { status: 500 })
                  : Response.json(reply(url)),
              ),
          });
        }),
    ),
  );
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('choosing a river', () => {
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

    pick('capilano');
    // Late answers from Nanaimo must not end the loading either.
    await answer('08HB034');
    expect(screen.queryByText('2.22')).toBeNull();
    await answer('08GA031');
    expect(screen.getByText('4.44')).toBeTruthy();
  });

  it('waits again when another river is chosen on the way', async () => {
    render(<Home />);
    pick('nanaimo');
    await act(async () => vi.advanceTimersByTime(200));
    pick('englishman');
    await act(async () => vi.advanceTimersByTime(200));
    expect(
      screen.queryByRole('heading', { name: 'Englishman River' }),
    ).toBeNull();
    await act(async () => vi.advanceTimersByTime(40));
    expect(
      screen.getByRole('heading', { name: 'Englishman River' }),
    ).toBeTruthy();
  });
});

describe('when a request fails', () => {
  // The hook logs every failure.
  beforeEach(
    () => void vi.spyOn(console, 'error').mockImplementation(() => {}),
  );

  it.each(['Standard', 'Kids'])(
    'says that the chart could not load, in %s',
    async (mode) => {
      broken = ['range'];
      render(<Home />);
      if (mode === 'Kids') turnOnKids();
      pick('nanaimo');
      await answer('08HB034');
      await enter();
      expect(screen.getByText('2.22')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /30-day trends/ }));
      expect(screen.getByRole('alert').textContent).toContain(
        "Can't load the chart",
      );

      broken = [];
      fireEvent.click(screen.getByText('Try again'));
      await answer('08HB034');
      expect(screen.queryByRole('alert')).toBeNull();
      expect(screen.getByLabelText('River trends')).toBeTruthy();
    },
  );

  it('says that the salmon records could not load', async () => {
    broken = ['species'];
    position = UNDERWATER;
    render(<Home />);
    pick('nanaimo');
    await answer('08HB034');
    await enter();
    expect(screen.getByRole('alert').textContent).toContain(
      "Can't load the salmon records.",
    );
    expect(screen.getByTestId('fish').textContent).toBe('none');

    broken = [];
    fireEvent.click(screen.getByText('Try again'));
    expect(screen.getByText('Loading salmon records…')).toBeTruthy();
    await answer('08HB034');
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Chum salmon' })).toBeTruthy();
  });
});

describe('the salmon', () => {
  const fish = () => screen.getByTestId('fish').textContent;

  it('starts with one selected, and again for the next river', async () => {
    position = UNDERWATER;
    render(<Home />);
    pick('nanaimo');
    await answer('08HB034');
    await enter();
    expect(fish()).toBe('Chum');

    fireEvent.click(screen.getByRole('button', { name: 'Coho' }));
    expect(fish()).toBe('Coho');
    pick('capilano');
    await answer('08GA031');
    expect(fish()).toBe('Chum');
  });

  it('can be turned off', async () => {
    position = UNDERWATER;
    render(<Home />);
    pick('nanaimo');
    await answer('08HB034');
    await enter();
    fireEvent.click(screen.getByRole('button', { name: 'Chum' }));
    expect(fish()).toBe('none');
  });
});

describe("the browser's address", () => {
  const river = () => screen.queryByRole('heading', { name: /River$/ });
  const visit = (hash: string) =>
    act(async () => {
      window.history.replaceState(null, '', hash);
      window.dispatchEvent(new PopStateEvent('popstate'));
    });

  it('names the river, and back leads to the map', async () => {
    render(<Home />);
    pick('nanaimo');
    await enter();
    expect(window.location.hash).toBe('#nanaimo');
    await visit('/');
    expect(river()).toBeNull();
    await visit('#nanaimo');
    expect(river()?.textContent).toBe('Nanaimo River');
  });

  it('opens the river of a link, and Map stays on the site', async () => {
    window.history.replaceState(null, '', '#capilano');
    const back = vi.spyOn(window.history, 'back');
    render(<Home />);
    await act(async () => vi.advanceTimersByTime(1));
    expect(river()?.textContent).toBe('Capilano River');
    fireEvent.click(screen.getByRole('button', { name: 'Back to map' }));
    expect(river()).toBeNull();
    expect(window.location.hash).toBe('');
    expect(back).not.toHaveBeenCalled();
  });

  it('shows the map for a river that does not exist', async () => {
    window.history.replaceState(null, '', '#amazon');
    render(<Home />);
    await act(async () => vi.advanceTimersByTime(1));
    expect(river()).toBeNull();
  });
});

describe('Kids mode', () => {
  const kids = () =>
    screen
      .getByRole('switch', { name: 'Kids mode' })
      .getAttribute('aria-checked');

  it('is kept for the next visit, on and off', () => {
    render(<Home />);
    expect(kids()).toBe('false');
    turnOnKids();
    cleanup();
    render(<Home />);
    expect(kids()).toBe('true');
    turnOnKids();
    cleanup();
    render(<Home />);
    expect(kids()).toBe('false');
  });

  it('works when the browser blocks storage', () => {
    const blocked = () => {
      throw new Error('blocked');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
    render(<Home />);
    turnOnKids();
    expect(kids()).toBe('true');
  });

  it('opens the Cowichan River from the first picture', async () => {
    render(<Home />);
    turnOnKids();
    fireEvent.click(
      screen.getByRole('button', { name: 'Open Cowichan River' }),
    );
    await enter();
    expect(window.location.hash).toBe('#cowichan');
  });
});

describe('where the keyboard is', () => {
  const focused = () => document.activeElement;
  const open = async (id: string, station: string) => {
    pick(id);
    await answer(station);
    await enter();
  };

  it('goes to the river, and back to its name on the map', async () => {
    render(<Home />);
    await open('nanaimo', '08HB034');
    expect(focused()?.textContent).toBe('Nanaimo River');
    expect(focused()?.tagName).toBe('H1');
    fireEvent.click(screen.getByRole('button', { name: 'Back to map' }));
    expect(focused()?.getAttribute('data-river')).toBe('nanaimo');
  });

  it('goes to the chart, and back to the button that opened it', async () => {
    render(<Home />);
    await open('nanaimo', '08HB034');
    const button = screen.getByRole('button', { name: /30-day trends/ });
    button.focus();
    fireEvent.click(button);
    expect(focused()?.getAttribute('aria-label')).toBe('River trends');
    const close = screen.getByRole('button', { name: 'Close chart' });
    close.focus();
    fireEvent.click(close);
    expect(focused()).toBe(button);
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it('stays on the switch when Kids mode changes an open chart', async () => {
    render(<Home />);
    await open('nanaimo', '08HB034');
    fireEvent.click(screen.getByRole('button', { name: /30-day trends/ }));
    screen.getByRole('switch', { name: 'Kids mode' }).focus();
    turnOnKids();
    expect(focused()?.getAttribute('role')).toBe('switch');
  });
});

describe('the chart', () => {
  it('is closed when the next river opens', async () => {
    render(<Home />);
    pick('nanaimo');
    await answer('08HB034');
    await enter();
    fireEvent.click(screen.getByRole('button', { name: /30-day trends/ }));
    expect(screen.getByLabelText('River trends')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Back to map' }));
    pick('englishman');
    await answer('08HB002');
    await enter();
    expect(screen.queryByLabelText('River trends')).toBeNull();
  });
});

describe('day and night', () => {
  const theme = () => document.documentElement.dataset.theme;
  const at = (time: string) => vi.setSystemTime(new Date(time));
  const minute = () => act(async () => vi.advanceTimersByTime(60_000));

  it('follows the sun in BC', async () => {
    at('2026-12-26T12:00:00-08:00');
    render(<Home />);
    expect(theme()).toBe('day');
    at('2026-12-26T18:00:00-08:00');
    await minute();
    expect(theme()).toBe('night');
    at('2026-12-27T10:00:00-08:00');
    await minute();
    expect(theme()).toBe('day');
  });

  it('keeps what the visitor chose', async () => {
    at('2026-12-26T12:00:00-08:00');
    render(<Home />);
    fireEvent.click(screen.getByRole('button', { name: 'Switch to night' }));
    expect(theme()).toBe('night');
    await minute();
    expect(theme()).toBe('night');
  });
});

describe('pointing at a river name on the map', () => {
  const wait = (ms: number) => act(async () => vi.advanceTimersByTime(ms));
  const point = (id: string) =>
    fireEvent.mouseEnter(screen.getByText(`pick ${id}`));
  const leave = (id: string) =>
    fireEvent.mouseLeave(screen.getByText(`pick ${id}`));

  it('shows the readings of that river, never those of another', async () => {
    render(<Home />);
    await answer('08HA011');
    point('nanaimo');
    const preview = screen.getByRole('region', { name: /Nanaimo River/ });
    expect(preview.textContent).toContain('Loading');
    expect(preview.textContent).not.toContain('1.11');
    await wait(150);
    await answer('08HB034');
    expect(preview.textContent).toContain('2.22');

    leave('nanaimo');
    await wait(150);
    expect(screen.queryByRole('region', { name: /Nanaimo/ })).toBeNull();
  });

  it('asks for nothing when the pointer only passes over a name', async () => {
    render(<Home />);
    point('nanaimo');
    leave('nanaimo');
    await wait(1000);
    expect(callsFor('08HB034')).toEqual([]);
  });

  it('says so when the readings could not load', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    broken = ['latest'];
    render(<Home />);
    await answer('08HA011');
    point('cowichan');
    expect(
      screen.getByRole('region', { name: /Cowichan River/ }).textContent,
    ).toContain('Could not load the readings.');
  });
});

describe('the salmon book in Kids', () => {
  it('gives a stamp for every salmon, and keeps them in the next river', async () => {
    position = UNDERWATER;
    render(<Home />);
    turnOnKids();
    pick('nanaimo');
    await answer('08HB034');
    await enter();
    expect(screen.getByRole('status').textContent).toBe(
      'Tap another salmon to get its stamp.',
    );
    expect(screen.getByText(/of 2 stamps/).textContent).toBe('1 of 2 stamps');

    fireEvent.click(screen.getByRole('button', { name: 'Coho' }));
    expect(screen.getByText(/of 2 stamps/).textContent).toBe('2 of 2 stamps');
    expect(screen.getByRole('status').textContent).toBe(
      'You met both kinds of salmon!',
    );

    // Turning the fish off does not take the stamp away.
    fireEvent.click(
      screen.getByRole('button', { name: 'Coho, stamp collected' }),
    );
    expect(screen.getByTestId('fish').textContent).toBe('none');
    expect(screen.getByText(/of 2 stamps/).textContent).toBe('2 of 2 stamps');

    pick('capilano');
    await answer('08GA031');
    expect(screen.getByText(/of 2 stamps/).textContent).toBe('2 of 2 stamps');
  });

  it('goes away when Kids mode is turned off', async () => {
    position = UNDERWATER;
    render(<Home />);
    pick('nanaimo');
    await answer('08HB034');
    await enter();
    turnOnKids();
    expect(screen.getByText('My salmon book')).toBeTruthy();
    const kids = screen.getByRole('switch', { name: 'Kids mode' });
    expect(kids.getAttribute('aria-checked')).toBe('true');
    fireEvent.click(kids);
    expect(kids.getAttribute('aria-checked')).toBe('false');
    expect(screen.queryByText('My salmon book')).toBeNull();
  });

  it('is not in Standard', async () => {
    position = UNDERWATER;
    render(<Home />);
    pick('nanaimo');
    await answer('08HB034');
    await enter();
    expect(screen.queryByText('My salmon book')).toBeNull();
  });
});

describe('the reading', () => {
  it('says how old it is after three hours', async () => {
    render(<Home />);
    pick('nanaimo');
    await answer('08HB034');
    await enter();
    expect(screen.queryByText(/Last reading/)).toBeNull();

    await act(async () => vi.advanceTimersByTime(2 * 60 * 60 * 1000));
    expect(screen.getByText('Last reading 3 hours ago')).toBeTruthy();
  });
});

it('passes the reduced motion setting to the scene', () => {
  reduceMotion = true;
  render(<Home />);
  expect(screen.getByTestId('motion').textContent).toBe('reduced');
});
