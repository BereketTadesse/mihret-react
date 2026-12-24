import { motion, useReducedMotion } from 'framer-motion';
import { useLocation } from 'react-router-dom';

/** A shutter that lifts off the new page after each navigation (not on first load). */
export default function PageTransition() {
  const { pathname, key } = useLocation();
  const prefersReduced = useReducedMotion();
  if (key === 'default' || prefersReduced) return null;

  return (
    <motion.div
      key={pathname}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 border-b-4 border-primary bg-background"
      initial={{ y: '0%' }}
      animate={{ y: '-101%' }}
      transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
    />
  );
}
