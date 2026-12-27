import { describe, expect, it } from 'vitest';
import { olderText } from './olderText';

const now = Date.parse('2026-12-26T12:00:00Z');

describe('olderText', () => {
  it('says nothing for a recent reading', () => {
    expect(olderText('2026-12-26T09:00:01Z', now)).toBeUndefined();
  });

  it('starts at three hours', () => {
    expect(olderText('2026-12-26T09:00:00Z', now)).toBe(
      'Last reading 3 hours ago',
    );
  });

  it('counts whole hours for the first two days', () => {
    expect(olderText('2026-12-24T12:30:00Z', now)).toBe(
      'Last reading 47 hours ago',
    );
  });

  it('then counts days', () => {
    expect(olderText('2026-12-23T11:00:00Z', now)).toBe(
      'Last reading 3 days ago',
    );
  });

  it('says nothing when the clock of the device is behind', () => {
    expect(olderText('2026-12-26T13:00:00Z', now)).toBeUndefined();
  });
});
