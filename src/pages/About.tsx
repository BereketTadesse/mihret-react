import { useState } from 'react';
import { motion, useReducedMotion, type PanInfo } from 'framer-motion';
import RevealOnScroll from '../components/animations/RevealOnScroll';
import BlurText from '../components/animations/BlurText';
import { useSiteContent } from '../content/siteContent';

export default function About() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const prefersReduced = useReducedMotion();

  const { team } = useSiteContent();

  const getWrappedIndex = (index: number) => (index + team.length) % team.length;
  const activeMember = team[activeIndex % Math.max(team.length, 1)];
  if (!activeMember) return null;

  // On mobile: show 1, on sm: show 2, on xl: show 4
  const visibleMembers = [
    activeMember,
    team[getWrappedIndex(activeIndex + 1)],
    team[getWrappedIndex(activeIndex + 2)],
    team[getWrappedIndex(activeIndex + 3)],
  ];

  const goTo = (index: number, dir: number) => {
    setDirection(dir);
    setActiveIndex(getWrappedIndex(index));
  };
  const goPrevious = () => goTo(activeIndex - 1, -1);
  const goNext = () => goTo(activeIndex + 1, 1);

  const onPanEnd = (_: PointerEvent, { offset }: PanInfo) => {
    if (Math.abs(offset.x) < 50 || Math.abs(offset.x) < Math.abs(offset.y)) return;
    if (offset.x < 0) goNext();
    else goPrevious();
  };

  return (
    <div className="min-h-screen font-body overflow-x-hidden pt-28 md:pt-36 pb-32 md:pb-40">
      <section className="px-4 md:px-6 lg:px-16 max-w-7xl mx-auto">
        <RevealOnScroll>
          <div className="relative rounded-[1.5rem] md:rounded-[2rem] border border-outline-variant/20 bg-[linear-gradient(180deg,rgba(255,255,255,0.88),rgba(255,255,255,0.78))] dark:bg-[linear-gradient(180deg,rgba(36,30,26,0.92),rgba(24,20,18,0.94))] shadow-[0_30px_80px_rgba(201,75,28,0.12)] p-4 md:p-8 lg:p-10">
            <div className="absolute inset-0 rounded-[1.5rem] md:rounded-[2rem] bg-[radial-gradient(circle_at_bottom_left,rgba(201,75,28,0.14),transparent_32%),radial-gradient(circle_at_top_right,rgba(240,120,80,0.12),transparent_28%)]" />

            {/* Header */}
            <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6 md:mb-8">
              <div className="max-w-xl">
                <BlurText
                  text="Our Team"
                  delay={30} stepDuration={0.45} animateBy="letters" direction="top"
                  className="w-fit rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-primary mb-3 md:mb-4 justify-center"
                />
                <div style={{ overflow: 'hidden' }} className="mb-2">
                  <h1 className="text-3xl md:text-5xl lg:text-6xl font-headline font-extrabold tracking-in-tight text-on-surface leading-tight flex flex-wrap gap-x-2 md:gap-x-3 items-center">
                    <BlurText text="MEET THE" delay={180} stepDuration={0.45} animateBy="words" direction="top" />
                    <span className="text-primary">
                      <BlurText text="CREATIVES" delay={180} stepDuration={0.45} animateBy="words" direction="top" />
                    </span>
                  </h1>
                </div>
                <BlurText
                  text="The visionary minds shaping each Mihret production."
                  delay={60} stepDuration={0.45} animateBy="words" direction="bottom"
                  className="text-on-surface-variant text-sm md:text-base mt-2 leading-relaxed"
                />
              </div>
            </div>

            {/* Cards Grid — 1 col on mobile, 2 on sm, 4 on xl */}
            <motion.div
              className="relative z-10 grid touch-pan-y grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 xl:grid-cols-4"
              onPanEnd={onPanEnd}
            >
              {visibleMembers.map((member, index) => {
                const isActive = index === 0;
                const visibilityClass = index === 0 ? '' : index === 1 ? 'hidden sm:block' : 'hidden xl:block';
                return (
                  <motion.article key={`${activeIndex}-${index}`}
                    onTap={isActive ? undefined : () => goTo(activeIndex + index, 1)}
                    className={`group relative overflow-hidden rounded-[1.1rem] md:rounded-[1.35rem] border transition-colors duration-300 ${visibilityClass} ${isActive ? '' : 'cursor-pointer'} ${isActive ? 'border-primary/35 bg-gradient-to-b from-primary to-primary-container text-on-primary shadow-[0_24px_50px_rgba(201,75,28,0.25)]' : 'border-outline-variant/20 bg-surface text-on-surface shadow-[0_14px_28px_rgba(17,17,17,0.08)]'}`}
                    initial={{ opacity: 0, x: prefersReduced ? 0 : direction * 48 }}
                    animate={{ opacity: 1, x: 0, transition: { duration: 0.5, delay: (direction > 0 ? index : 3 - index) * 0.06, ease: [0.22, 1, 0.36, 1] } }}
                    whileHover={{ y: -6, transition: { type: 'spring', stiffness: 300, damping: 22 } }}>
                    <div className={`absolute inset-0 ${isActive ? 'bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.24),transparent_28%)]' : ''}`} />
                    <div className="relative z-10 p-2.5 md:p-3">
                      <div className={`relative overflow-hidden rounded-[0.85rem] md:rounded-[1rem] ${isActive ? 'bg-black/10' : 'bg-primary/5'}`}
                        style={{ height: isActive ? '280px' : '240px' }}>
                        <img loading="lazy" decoding="async" draggable={false} src={member.photo} alt={member.name} className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105" />
                        <div className={`absolute inset-0 ${isActive ? 'bg-gradient-to-t from-black/30 to-transparent' : 'bg-gradient-to-t from-black/20 to-transparent'}`} />
                        <div className="absolute top-2.5 right-2.5 md:top-3 md:right-3 flex h-7 w-7 md:h-8 md:w-8 items-center justify-center rounded-full border border-white/25 bg-white/15 backdrop-blur-md">
                          <span className={`material-symbols-outlined text-[13px] md:text-[15px] ${isActive ? 'text-white' : 'text-on-surface'}`}>north_east</span>
                        </div>
                      </div>
                    </div>
                    <div className="relative z-10 px-3 md:px-4 pb-3 md:pb-4">
                      <div className="mb-2 md:mb-3 flex items-center gap-1">
                        {[...Array(5)].map((_, si) => (
                          <span key={si} className={`material-symbols-outlined text-[12px] md:text-[14px] ${isActive ? 'text-white/90' : 'text-primary'}`} style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                        ))}
                      </div>
                      <h3 className="text-base md:text-lg font-headline font-bold tracking-tight">{member.name}</h3>
                      <p className={`text-[11px] md:text-xs mt-1 ${isActive ? 'text-white/80' : 'text-on-surface-variant'}`}>{member.role}</p>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>

            {/* Navigation */}
            <div className="relative z-10 mt-6 md:mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              <motion.button type="button" onClick={goPrevious} aria-label="Previous"
                className="flex items-center justify-center h-12 w-12 rounded-full border border-outline-variant/20 bg-background/70 text-on-surface hover:border-primary/40 hover:text-primary transition-colors active:scale-90"
                whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}>
                <span className="material-symbols-outlined text-[22px] md:text-[18px]">chevron_left</span>
              </motion.button>

              <div className="order-first flex w-full items-center justify-center sm:order-none sm:w-auto">
                {team.map((member, index) => (
                  <button key={member.id} type="button" onClick={() => goTo(index, index >= activeIndex ? 1 : -1)} aria-label={`Show ${member.name}`}
                    aria-current={index === activeIndex}
                    className="group flex h-10 min-w-6 items-center justify-center px-1">
                    <span className={`h-1.5 rounded-full transition-all duration-300 ${index === activeIndex ? 'w-8 md:w-10 bg-primary' : 'w-4 bg-outline-variant/50 group-hover:bg-primary/60'}`} />
                  </button>
                ))}
              </div>

              <motion.button type="button" onClick={goNext} aria-label="Next"
                className="flex items-center justify-center h-12 w-12 rounded-full border border-outline-variant/20 bg-background/70 text-on-surface hover:border-primary/40 hover:text-primary transition-colors active:scale-90"
                whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}>
                <span className="material-symbols-outlined text-[22px] md:text-[18px]">chevron_right</span>
              </motion.button>
            </div>

            {/* Active member detail */}
            <div className="relative z-10 mt-5 rounded-xl border border-outline-variant/15 bg-surface p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-primary mb-1">{activeMember.accent}</p>
              <h4 className="font-headline text-base font-bold text-on-surface mb-1">{activeMember.name}</h4>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">{activeMember.role}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {/^\d/.test(activeMember.experience) && (
                  <span className="text-[11px] border border-outline-variant/20 rounded-full px-2 py-1 text-on-surface-variant">
                    {activeMember.experience} experience
                  </span>
                )}
                <span className="text-[11px] border border-primary/20 rounded-full px-2 py-1 text-primary bg-primary/5">
                  {activeMember.focus}
                </span>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </section>
    </div>
  );
}
