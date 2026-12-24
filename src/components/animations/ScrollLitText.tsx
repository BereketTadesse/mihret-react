import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';

function Word({ word, range, progress }: { word: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
}

/** Paragraph whose words light up one after another as it scrolls up the screen. */
export default function ScrollLitText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'end 0.78'] });
  const words = text.split(/\s+/).filter(Boolean);

  return (
    <p ref={ref} className={className}>
      {prefersReduced
        ? text
        : words.map((word, i) => (
            <Word key={i} word={word} range={[i / words.length, (i + 1) / words.length]} progress={scrollYProgress} />
          ))}
    </p>
  );
}
