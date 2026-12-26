import { describe, it, expect } from 'vitest';
import { earlierText, flowText, levelText } from './kidsText';

describe('earlierText', () => {
  it('shows the real time for 1 hour, and "Yesterday" for 1 day', () => {
    expect(earlierText('1h', 62)).toBe('62 min ago');
    expect(earlierText('1d', 1445)).toBe('Yesterday');
  });
});

describe('levelText', () => {
  it('says how much the water rose', () => {
    expect(levelText(1.058, 1.24, '1d', 1440)).toEqual({
      changeText: '+18.2 cm',
      sentence: 'The water rose by 18.2 cm in the last day!',
    });
  });
  it('says how much the water fell', () => {
    expect(levelText(1.24, 0.9, '1h', 62)).toEqual({
      changeText: '-34 cm',
      sentence: 'The water fell by 34 cm in the last 62 minutes!',
    });
  });
  it('says when the water stayed the same', () => {
    expect(levelText(1.24, 1.24, '1d', 1440)).toEqual({
      changeText: 'Same',
      sentence: 'The water stayed the same in the last day.',
    });
  });
});

describe('flowText', () => {
  it('uses seconds under a minute, then minutes and seconds', () => {
    expect(flowText(50)).toContain('every 50 seconds.');
    expect(flowText(20)).toContain('every 2 min 5 s.');
  });
  it('does not divide by zero', () => {
    expect(flowText(0)).toBe('No water is flowing by right now.');
  });
});
