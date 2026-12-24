import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import RevealOnScroll from '../components/animations/RevealOnScroll';
import StaggerChildren from '../components/animations/StaggerChildren';
import BlurText from '../components/animations/BlurText';
import ImageReveal from '../components/animations/ImageReveal';
import Magnetic from '../components/animations/Magnetic';
import { itemVariants, itemVariantsReduced } from '../components/animations/index';
import { useSiteContent } from '../content/siteContent';

export default function Services() {
  const { services } = useSiteContent();
  const [expandedId, setExpandedId] = useState<number | string | null>(null); // phones only: full description
  const prefersReduced = useReducedMotion();
  const iv = prefersReduced ? itemVariantsReduced : itemVariants;

  return (
    <main className="pt-28 md:pt-40 pb-28 md:pb-40 px-4 md:px-6 max-w-7xl mx-auto font-body min-h-screen">
      {/* Hero */}
      <section className="mb-12 md:mb-24 text-left">
        <BlurText
          text="Capabilities"
          delay={30} stepDuration={0.45} animateBy="letters" direction="top"
          className="font-label text-primary tracking-[0.2em] uppercase mb-3 md:mb-4 text-xs font-bold block"
        />
        <div style={{ overflow: 'hidden' }} className="mb-2">
          <h2 className="font-headline text-4xl md:text-5xl lg:text-7xl font-extrabold tracking-[-0.04em] text-on-surface leading-tight flex flex-col gap-0.5 md:gap-1 items-start">
            <span className="flex flex-wrap gap-x-2 md:gap-x-3">
              <BlurText text="CRAFTING" delay={180} stepDuration={0.45} animateBy="words" direction="top" className="inline-flex" />
              <span className="text-primary italic inline-flex">
                <BlurText text="VISIBLE" delay={180} stepDuration={0.45} animateBy="words" direction="top" />
              </span>
            </span>
            <BlurText text="NARRATIVES." delay={180} stepDuration={0.45} animateBy="words" direction="top" className="inline-flex" />
          </h2>
        </div>
      </section>

      {/* Services Grid */}
      <StaggerChildren staggerDelay={0.07} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
        {services.map((svc, i) => (
          <motion.div key={svc.id} variants={iv}
            className="group relative flex flex-col justify-end min-h-[15rem] sm:min-h-[26rem] xl:min-h-0 xl:aspect-[4/5] overflow-hidden rounded-xl bg-surface-container-low shadow-2xl"
            whileHover={{ y: -6, boxShadow: '0 36px 60px rgba(0,0,0,0.28)' }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
            <ImageReveal delay={(i % 3) * 0.1} className="absolute inset-0 z-0">
              <img className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110" alt={svc.title} src={svc.img} />
            </ImageReveal>
            <div className="absolute inset-0 bg-gradient-to-t from-black from-25% via-black/75 via-50% to-transparent z-10" />
            <div className={`absolute inset-0 z-10 bg-black/65 transition-opacity duration-300 sm:hidden ${expandedId === svc.id ? 'opacity-100' : 'opacity-0'}`} />
            <div className="relative z-20 p-5 xl:p-8 flex flex-col">
              <span className="material-symbols-outlined origin-left text-primary-fixed mb-2 md:mb-4 text-2xl md:text-4xl transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-110">{svc.icon}</span>
              <h3 className="font-headline text-lg md:text-3xl font-bold text-white mb-1 md:mb-2 leading-tight">{svc.title}</h3>
              <p className={`text-white/80 text-sm leading-relaxed mb-2 sm:mb-6 sm:line-clamp-none ${expandedId === svc.id ? '' : 'line-clamp-2'}`}>{svc.body}</p>
              <button
                type="button"
                aria-expanded={expandedId === svc.id}
                onClick={() => setExpandedId((id) => (id === svc.id ? null : svc.id))}
                className="mb-2 flex min-h-11 items-center gap-1 self-start text-sm font-bold text-primary-fixed sm:hidden"
              >
                {expandedId === svc.id ? 'Show less' : 'Read more'}
                <span className={`material-symbols-outlined text-lg transition-transform duration-300 ${expandedId === svc.id ? 'rotate-180' : ''}`}>expand_more</span>
              </button>
              <div className="w-8 md:w-12 h-0.5 bg-primary transition-all duration-700 ease-out group-hover:w-full" />
            </div>
          </motion.div>
        ))}
      </StaggerChildren>

      {/* CTA */}
      <RevealOnScroll delay={0.1}>
        <section className="mt-16 md:mt-32 text-center py-14 md:py-20 bg-surface-container-lowest rounded-xl border border-outline-variant/5 px-4">
          <h2 className="font-headline text-3xl md:text-4xl lg:text-5xl font-bold mb-6 md:mb-8 flex flex-wrap justify-center gap-x-3">
            <BlurText text="Ready to bring your" delay={120} stepDuration={0.45} animateBy="words" direction="top" />
            <span className="text-primary italic">
              <BlurText text="Vision" delay={120} stepDuration={0.45} animateBy="words" direction="top" />
            </span>
            <BlurText text="to life?" delay={120} stepDuration={0.45} animateBy="words" direction="top" />
          </h2>
          <Magnetic>
            <motion.div
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}>
              <Link
                to="/contact"
                className="inline-block shimmer-effect px-8 md:px-12 py-4 md:py-5 bg-gradient-to-br from-primary to-primary-container text-on-primary font-headline font-extrabold uppercase tracking-widest text-sm md:text-lg shadow-[0_20px_50px_rgba(201,75,28,0.25)]"
              >
                Start a Project
              </Link>
            </motion.div>
          </Magnetic>
        </section>
      </RevealOnScroll>
    </main>
  );
}
