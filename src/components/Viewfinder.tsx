import { motion, useScroll, useTransform } from 'framer-motion';

const FPS = 24;
const pad = (n: number) => String(n).padStart(2, '0');

/** Camera-viewfinder frame for the hero. Scrolling the page rolls the timecode. */
export default function Viewfinder() {
  const { scrollY } = useScroll();
  const timecode = useTransform(scrollY, (px) => {
    const frames = Math.max(0, Math.floor(px / 4));
    const seconds = Math.floor(frames / FPS);
    return `00:${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}:${pad(frames % FPS)}`;
  });
  const corner = 'absolute h-8 w-8 border-white/40';

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-6 bottom-8 top-28 z-20 hidden md:inset-x-10 md:block short:hidden"
      initial={{ opacity: 0, scale: 1.04 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.2, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className={`${corner} left-0 top-0 border-l-2 border-t-2`} />
      <span className={`${corner} right-0 top-0 border-r-2 border-t-2`} />
      <span className={`${corner} bottom-0 left-0 border-b-2 border-l-2`} />
      <span className={`${corner} bottom-0 right-0 border-b-2 border-r-2`} />
      <div className="absolute bottom-5 right-6 flex items-center gap-3 font-label text-sm font-bold text-white/80">
        <span className="h-2.5 w-2.5 animate-pulse rounded-[50%] bg-primary" />
        <motion.span className="tabular-nums tracking-widest">{timecode}</motion.span>
      </div>
    </motion.div>
  );
}
