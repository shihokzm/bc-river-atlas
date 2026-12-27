import { useEffect, useRef, type RefObject } from 'react';

type Screen = {
  /** The river on the screen. Null on the map. */
  riverId: string | null;
  atSurface: boolean;
  underwater: boolean;
  chartShown: boolean;
  salmonOpen: boolean;
  loading: boolean;
};

const focusOn = (element: HTMLElement | null | undefined) =>
  element?.focus({ preventScroll: true });

/**
 * The parts of the river screen come and go. When the part with the focus goes,
 * the browser drops the focus, and the keyboard starts again at the top of the
 * page. This hook moves it to the part that took its place.
 */
export function useScreenFocus(
  root: RefObject<HTMLElement | null>,
  /** True from the press on a button that scrolls until the page is there. */
  travellingRef: RefObject<boolean>,
  screen: Screen,
) {
  const { riverId, atSurface, underwater, chartShown, salmonOpen, loading } =
    screen;
  const lastRiver = useRef<string | null>(null);

  // The map and a river: the name of the river, on both.
  useEffect(() => {
    const find = (selector: string) =>
      root.current?.querySelector<HTMLElement>(selector);
    if (riverId) {
      lastRiver.current = riverId;
      travellingRef.current = false;
      focusOn(find('[data-river-title]'));
    } else if (lastRiver.current) {
      // The name is on the map and in the list. Only one of them is visible.
      const names = [
        ...root.current!.querySelectorAll<HTMLElement>(
          `[data-river="${lastRiver.current}"]`,
        ),
      ];
      const name = names.find((n) => n.offsetParent) ?? names[0];
      focusOn(name);
      if (document.activeElement !== name) focusOn(find('[data-map-title]'));
      lastRiver.current = null;
    }
  }, [root, travellingRef, riverId]);

  // The surface, the way down and the salmon.
  useEffect(() => {
    if (!riverId) return;
    const find = (selector: string) =>
      root.current?.querySelector<HTMLElement>(selector);
    const title = find('[data-river-title]');
    if (document.activeElement === document.body) focusOn(title);
    if (!travellingRef.current || document.activeElement !== title) return;
    const target = underwater
      ? find('[data-salmon] section, [data-salmon] button')
      : atSurface
        ? find('[data-dive]')
        : null;
    if (!target) return;
    travellingRef.current = false;
    focusOn(target);
  }, [root, travellingRef, riverId, atSurface, underwater, loading]);

  // The chart, and the button that opened it.
  useEffect(() => {
    const now = document.activeElement;
    const button = root.current?.querySelector<HTMLElement>('[data-trends]');
    if (
      now !== document.body &&
      now !== button &&
      !now?.matches('[data-river-title]')
    )
      return;
    if (chartShown) {
      focusOn(
        root.current?.querySelector<HTMLElement>('[aria-label="River trends"]'),
      );
    } else if (now === document.body) {
      focusOn(button);
    }
  }, [root, chartShown]);

  // "Hide salmon" and the button that shows them again take each other's place.
  useEffect(() => {
    if (document.activeElement === document.body)
      focusOn(root.current?.querySelector<HTMLElement>('[data-salmon] button'));
  }, [root, salmonOpen]);
}
