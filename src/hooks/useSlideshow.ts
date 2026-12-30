import { useCallback, useEffect, useState, type RefObject } from 'react';
import { useInView, useReducedMotion, type PanInfo } from 'framer-motion';

interface SlideshowOptions {
  /** How long each photo stays, in ms. */
  interval?: number;
  /** Temporarily hold the slideshow, e.g. while a dialog is open. */
  hold?: boolean;
}

/**
 * Steps through images automatically while `ref` is on screen. Waits for the
 * next photo to load before moving, and stays still for reduced-motion users.
 */
export function useSlideshow(
  ref: RefObject<HTMLElement | null>,
  images: string[],
  { interval = 4500, hold = false }: SlideshowOptions = {},
) {
  const inView = useInView(ref, { amount: 0.3 });
  const reduced = useReducedMotion();
  const [{ position, direction }, setSlide] = useState({ position: 0, direction: 1 });

  const count = images.length;
  const index = count ? position % count : 0;
  const nextIndex = count ? (index + 1) % count : 0;
  const nextSrc = images[nextIndex];
  const playing = count > 1 && !reduced && inView && !hold;

  const go = useCallback(
    (step: number) => {
      if (count < 2) return;
      setSlide((s) => ({ position: ((s.position % count) + step + count) % count, direction: step }));
    },
    [count],
  );

  useEffect(() => {
    if (!playing) return;
    const next = new Image();
    next.src = nextSrc;
    const timer = setTimeout(() => {
      if (next.complete) go(1);
      else next.onload = next.onerror = () => go(1);
    }, interval);
    return () => {
      clearTimeout(timer);
      next.onload = next.onerror = null;
    };
  }, [playing, index, nextSrc, interval, go]);

  /** Swipe on touch screens; ignored for the mouse so clicks keep working. */
  const onPanEnd = (event: PointerEvent, { offset }: PanInfo) => {
    if (event.pointerType === 'mouse') return;
    if (Math.abs(offset.x) < 50 || Math.abs(offset.x) < Math.abs(offset.y)) return;
    go(offset.x < 0 ? 1 : -1);
  };

  return {
    index,
    nextIndex,
    direction,
    interval,
    playing,
    go,
    onPanEnd,
  };
}
