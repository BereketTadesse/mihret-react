import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import MediaFrame from './MediaFrame';

interface SlideFrameProps {
  images: string[];
  index: number;
  direction: number;
  alt: string;
  imgClassName?: string;
  eager?: boolean;
}

const slide = {
  enter: (direction: number) => ({ x: direction > 0 ? '100%' : '-100%' }),
  center: { x: '0%' },
  exit: (direction: number) => ({ x: direction > 0 ? '-100%' : '100%' }),
};

const fade = { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0 } };

/** Shows one image of a set and slides to the next. The parent must be positioned and have a height. */
export default function SlideFrame({ images, index, direction, alt, imgClassName, eager }: SlideFrameProps) {
  const reduced = useReducedMotion();
  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={index}
          className="absolute inset-0"
          custom={direction}
          variants={reduced ? fade : slide}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: reduced ? 0.2 : 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <MediaFrame eager={eager} src={images[index]} alt={alt} imgClassName={imgClassName} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
