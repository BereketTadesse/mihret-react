import { useRef, type ReactNode } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

interface ImageRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Shutter-style wipe for images. Visibility is measured on the unclipped outer
 * element: a clipped element never counts as "in view", so it would never open.
 */
export default function ImageReveal({ children, delay = 0, className }: ImageRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });
  const prefersReduced = useReducedMotion();

  if (prefersReduced) return <div className={className}>{children}</div>;

  return (
    <div ref={ref} className={className}>
      <motion.div
        className="h-full w-full"
        initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        animate={{ clipPath: isInView ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)' }}
        transition={{ duration: 1, delay, ease: EASE }}
      >
        <motion.div
          className="h-full w-full"
          initial={{ scale: 1.18 }}
          animate={{ scale: isInView ? 1 : 1.18 }}
          transition={{ duration: 1.3, delay, ease: EASE }}
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}
