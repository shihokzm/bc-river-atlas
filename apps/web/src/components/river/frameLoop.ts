/**
 * One instance-local RAF, with an active-time clock. Visibility loss cancels
 * pending work; reduced motion renders only on invalidation. No DOM dependencies.
 */
interface FrameLoopOptions {
  request: (callback: (ms: number) => void) => number;
  cancel: (id: number) => void;
  isReduced: () => boolean;
  draw: (ms: number, seconds: number, dirty: boolean) => void;
}
export function createFrameLoop(options: FrameLoopOptions) {
  let active = false;
  let disposed = false;
  let pending: number | null = null;
  let dirty = true;
  let previous: number | null = null;
  let elapsed = 0;
  function schedule() {
    if (disposed || !active || pending !== null) return;
    if (!dirty && options.isReduced()) return;
    pending = options.request(tick);
  }
  function tick(ms: number) {
    pending = null;
    if (!active || disposed) return;
    const reduced = options.isReduced();
    if (!reduced && previous !== null)
      elapsed += Math.max(0, ms - previous) / 1000;
    previous = reduced ? null : ms;
    const needsDraw = dirty;
    dirty = false;
    if (!reduced || needsDraw)
      options.draw(ms, reduced ? 0 : elapsed, needsDraw);
    schedule();
  }
  function invalidate() {
    dirty = true;
    schedule();
  }
  function setActive(value: boolean) {
    if (disposed || active === value) return;
    active = value;
    previous = null;
    if (!active && pending !== null) {
      options.cancel(pending);
      pending = null;
    }
    if (active) invalidate();
  }
  function dispose() {
    disposed = true;
    active = false;
    if (pending !== null) options.cancel(pending);
    pending = null;
  }
  return { invalidate, setActive, dispose };
}
