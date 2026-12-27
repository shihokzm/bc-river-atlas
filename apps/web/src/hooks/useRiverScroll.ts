import { useState, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function useRiverScroll(
  riverSection: { current: HTMLElement | null },
  entered: boolean,
) {
  const [scroll, setScroll] = useState(0);
  const reset = () => setScroll(0);

  useEffect(() => {
    if (!entered || !riverSection.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: riverSection.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        setScroll(self.progress);
      },
    });
    return () => trigger.kill();
  }, [entered, riverSection]);

  const progress = scroll < 0.3 ? 0.6 : 0.6 + ((scroll - 0.3) / 0.7) * 0.4; // 3

  return { scroll, progress, reset };
}
