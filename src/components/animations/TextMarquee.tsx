import { useRef } from 'react';
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from 'framer-motion';

/** Endless strip of large type that speeds up with, and follows the direction of, the scroll. */
export default function TextMarquee({ items, speed = 2 }: { items: string[]; speed?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref);
  const prefersReduced = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(velocity, [-2000, 0, 2000], [-5, 0, 5]);
  const base = useMotionValue(0);
  const x = useTransform(base, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (prefersReduced || !isInView) return;
    const push = boost.get();
    const direction = push < -0.1 ? 1 : -1;
    // Cap delta so the strip doesn't jump after the tab was in the background.
    base.set(base.get() + direction * speed * (1 + Math.abs(push)) * (Math.min(delta, 64) / 1000));
  });

  if (items.length === 0) return null;
  // Two identical halves, each repeated enough to be wider than any screen.
  const half = Array.from({ length: Math.ceil(8 / items.length) }, () => items).flat();

  return (
    <div ref={ref} aria-hidden="true" className="overflow-hidden border-y border-outline-variant/15 bg-surface-container-lowest py-5 md:py-7">
      <motion.div style={{ x }} className="flex w-max will-change-transform">
        {[...half, ...half].map((item, i) => (
          <span key={i} className="flex shrink-0 items-center font-headline text-2xl font-black uppercase tracking-tight md:text-5xl">
            <span className={i % 2 ? 'text-outlined' : 'text-on-surface'}>{item}</span>
            <span className="mx-6 h-2 w-2 rotate-45 bg-primary md:mx-10 md:h-3 md:w-3" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}
