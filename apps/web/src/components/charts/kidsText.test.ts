import { describe, it, expect } from 'vitest';
import { earlierText, flowChangeText, flowText, levelText } from './kidsText';

describe('earlierText', () => {
  it('shows the real time for 1 hour, and "Yesterday" for 1 day', () => {
    expect(earlierText('1h', 62)).toBe('62 min ago');
    expect(earlierText('1d', 1445)).toBe('Yesterday');
  });
});

describe('levelText', () => {
  // Both ends of ranges in the design, in cm.
  it.each([
    [0, 'No change!'],
    [0.1, 'Just a tiny change!'],
    [0.2, 'As thick as a loonie!'],
    [0.6, 'About 3 loonies stacked up!'],
    [0.9, 'About 5 loonies stacked up!'],
    [1, 'About 5 loonies stacked up!'],
    [1.3, 'Half the width of a loonie!'],
    [6.1, 'About as wide as a tennis ball!'],
    [7.1, 'About as wide as a tennis ball!'],
    [7.2, 'About as wide as a hockey puck!'],
    [11.2, 'About 4 hockey pucks stacked up!'],
    [16.5, 'About as long as a $5 bill!'],
    [16.6, 'About as long as a new pencil!'],
    [53.3, 'About 2 basketballs side by side!'],
    [135.4, 'About as tall as an NHL hockey net!'],
    [220, 'About as tall as a front door!'],
  ])('%s cm, up and down', (cm, text) => {
    expect(levelText(1, 1 + cm / 100).text).toBe(text);
    expect(levelText(3, 3 - cm / 100).text).toBe(text);
  });
  it('shows the centimetres between two ranges and above the last one', () => {
    expect(levelText(1, 1.035)).toEqual({
      changeText: '+3.5 cm',
      icon: 'tape',
      text: 'The water rose by 3.5 cm!',
    });
    expect(levelText(1.035, 1)).toEqual({
      changeText: '-3.5 cm',
      icon: 'tape',
      text: 'The water dropped by 3.5 cm!',
    });
    expect(levelText(1, 3.5).text).toBe('The water rose by 250 cm!');
  });
  it('gives the count to show beside the icon', () => {
    expect(levelText(1, 1.3)).toMatchObject({
      icon: 'five-dollar-bill',
      count: '×2',
    });
  });
});

describe('flowText', () => {
  // The examples in the design, in L/s, then both sides of each limit.
  it.each([
    [0.2, 'bottle', 'a 1 L bottle in about 5 seconds!'],
    [1, 'milk', 'a 4 L milk jug in about 4 seconds!'],
    [5, 'bucket', 'a 10 L bucket in about 2 seconds!'],
    [15, 'bath', 'a 150 L bathtub in about 10 seconds!'],
    [300, 'plane', 'In about 9 seconds, enough water passes for one big scoop'],
    [5000, 'lane', 'a 25 m pool in about 1 minute and 40 seconds!'],
    [15700, 'pool', 'hot tub in about 5 minutes and 12 seconds!'],
    [500000, 'dome', 'dome in about 1 minute and 7 seconds!'],
    [149, 'bath', 'about 1 second!'],
    [150, 'plane', 'about 18 seconds'],
    [2699, 'plane', 'about 1 second,'],
    [2700, 'lane', 'about 3 minutes and 5 seconds!'],
    [10000, 'pool', 'about 8 minutes and 10 seconds!'],
    [100000, 'dome', 'about 5 minutes and 35 seconds!'],
  ])('%s L/s', (litres, icon, text) => {
    const result = flowText(litres / 1000);
    expect(result.icon).toBe(icon);
    expect(result.text).toContain(text);
  });
  it('says 0 litres when no water flows', () => {
    expect(flowText(0)).toEqual({
      icon: 'river',
      text: 'The latest reading is 0 litres per second.',
    });
  });
});

describe('flowChangeText', () => {
  it('says more, less or the same', () => {
    expect(flowChangeText(12.4, 15.7, '1d', 1440)).toEqual({
      icon: 'up',
      text: '3,300 litres more per second than yesterday at this time.',
    });
    expect(flowChangeText(15.7, 12.4, '1d', 1440)).toEqual({
      icon: 'down',
      text: '3,300 litres less per second than yesterday at this time.',
    });
    expect(flowChangeText(15.7, 15.7, '1d', 1440)).toEqual({
      icon: 'steady',
      text: 'The same flow as yesterday at this time.',
    });
  });
  it('uses the real time for 1 hour', () => {
    expect(flowChangeText(12.4, 15.7, '1h', 62).text).toBe(
      '3,300 litres more per second than 62 minutes ago.',
    );
  });
});
