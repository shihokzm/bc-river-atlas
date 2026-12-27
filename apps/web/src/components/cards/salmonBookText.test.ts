import { describe, expect, it } from 'vitest';
import { salmonBookText } from './salmonBookText';

describe('salmonBookText', () => {
  it.each([
    [0, 5, 'Tap a salmon to get its stamp.'],
    [1, 5, 'Tap another salmon to get its stamp.'],
    [2, 5, 'Three more stamps to go!'],
    [3, 5, 'Two more stamps to go!'],
    [4, 5, 'One more stamp to go!'],
    [5, 5, 'You met all five kinds of salmon!'],
    [3, 3, 'You met all three kinds of salmon!'],
    [2, 2, 'You met both kinds of salmon!'],
    [1, 1, 'You met the salmon of this river!'],
  ])('%s of %s', (stamps, total, text) => {
    expect(salmonBookText(stamps, total)).toBe(text);
  });
});
