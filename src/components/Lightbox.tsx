import { useEffect, useRef, useState } from 'react';
import { motion, type PanInfo } from 'framer-motion';
import { useLenis } from 'lenis/react';

interface LightboxProps {
  images: string[];
  title: string;
  startIndex: number;
  onClose: () => void;
}

const BUTTON =
  'flex h-12 w-12 items-center justify-center rounded-[50%] border border-white/25 bg-black/60 text-white transition-colors hover:border-primary hover:bg-primary active:bg-primary';

/** Fullscreen photo viewer: swipe on touch, arrow keys on keyboard, Esc or a tap outside closes. */
export default function Lightbox({ images, title, startIndex, onClose }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(startIndex);
  const [direction, setDirection] = useState(0);
  const lenis = useLenis();
  const many = images.length > 1;

  // A native modal dialog traps focus and returns it to the photo that was opened.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      dialog?.close();
      lenis?.start();
      document.documentElement.style.overflow = '';
    };
  }, [lenis]);

  const go = (step: number) => {
    if (!many) return;
    setDirection(step);
    setIndex((i) => (i + step + images.length) % images.length);
  };

  const onPanEnd = (_: PointerEvent, { offset, velocity }: PanInfo) => {
    if (Math.abs(offset.x) < Math.abs(offset.y)) return;
    if (offset.x < -50 || velocity.x < -500) go(1);
    else if (offset.x > 50 || velocity.x > 500) go(-1);
  };

  // Next to the photo on wide screens, over its edges on phones where there is no room beside it.
  const arrow = (step: 1 | -1) =>
    many && (
      <button
        type="button"
        aria-label={step < 0 ? 'Previous photo' : 'Next photo'}
        onClick={() => go(step)}
        className={`${BUTTON} absolute top-1/2 z-10 shrink-0 -translate-y-1/2 md:static md:translate-y-0 ${step < 0 ? 'left-3' : 'right-3'}`}
      >
        <span className="material-symbols-outlined">{step < 0 ? 'chevron_left' : 'chevron_right'}</span>
      </button>
    );

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${title}, photo ${index + 1} of ${images.length}`}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-screen max-w-none overflow-hidden bg-black/95 p-0 text-white"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1);
        if (e.key === 'ArrowLeft') go(-1);
      }}
    >
      <motion.div
        className="flex h-full w-full touch-none select-none items-center justify-center p-4 md:gap-6 md:p-16"
        onPanEnd={onPanEnd}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        {arrow(-1)}
        <motion.img
          key={index}
          src={images[index]}
          alt={`${title}, still ${index + 1}`}
          draggable={false}
          className="max-h-full min-w-0 max-w-full object-contain"
          initial={{ opacity: 0, x: direction * 80 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        />
        {arrow(1)}
      </motion.div>

      <button type="button" aria-label="Close" onClick={onClose} className={`${BUTTON} absolute right-4 top-4`}>
        <span className="material-symbols-outlined">close</span>
      </button>
      {many && (
        <span className="pointer-events-none absolute inset-x-0 bottom-5 text-center font-label text-sm font-bold tabular-nums">
          {index + 1} / {images.length}
        </span>
      )}
    </dialog>
  );
}
