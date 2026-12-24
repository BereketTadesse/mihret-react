import { useState, useEffect, useRef, type PointerEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  AnimatedHeading,
  ImageReveal,
  Magnetic,
  Parallax,
  RevealOnScroll,
  ScrollLitText,
  StaggerChildren,
  TextMarquee,
} from '../components/animations';
import BlurText from '../components/animations/BlurText';
import ProjectTile from '../components/ProjectTile';
import Viewfinder from '../components/Viewfinder';
import { itemVariants, itemVariantsReduced } from '../components/animations/index';
import { useSiteContent } from '../content/siteContent';

export default function Home() {
  const navigate = useNavigate();
  const { categories, clients, home } = useSiteContent();
  const youtubeId = home.showreelYoutubeId;
  const [isPlaying, setIsPlaying] = useState(false);
  const playerRef = useRef<any>(null);

  // Load YouTube IFrame API and create player when video starts
  useEffect(() => {
    if (!isPlaying) return;

    const initPlayer = () => {
      playerRef.current = new (window as any).YT.Player('yt-player', {
        videoId: youtubeId,
        playerVars: { autoplay: 1, rel: 0, modestbranding: 1 },
        events: {
          onStateChange: (event: any) => {
            // YT.PlayerState.ENDED === 0
            if (event.data === 0) {
              setIsPlaying(false);
            }
          },
        },
      });
    };

    if ((window as any).YT && (window as any).YT.Player) {
      initPlayer();
    } else {
      // Script not loaded yet — inject it
      if (!document.getElementById('yt-api-script')) {
        const tag = document.createElement('script');
        tag.id = 'yt-api-script';
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
      }
      (window as any).onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      // Destroy player on cleanup to avoid memory leaks
      if (playerRef.current?.destroy) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [isPlaying, youtubeId]);
  const allProjects = categories.flatMap(c => c.projects.map(p => ({ ...p, categoryId: c.id })));
  const homeFeatured = allProjects.filter(p => p.featured);
  const displayProjects = homeFeatured.length >= 3 ? homeFeatured.slice(0, 3) : allProjects.slice(0, 3);
  const [mainProject, ...sideProjects] = displayProjects;
  const prefersReduced = useReducedMotion();
  const btsClass = 'w-full h-full object-cover grayscale touch:grayscale-0 transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0';
  const iv = prefersReduced ? itemVariantsReduced : itemVariants;
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const tiltXRaw = useMotionValue(0);
  const tiltYRaw = useMotionValue(0);
  const tiltX = useSpring(tiltXRaw, { stiffness: 240, damping: 26, mass: 0.8 });
  const tiltY = useSpring(tiltYRaw, { stiffness: 240, damping: 26, mass: 0.8 });
  const glareLayer = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(201,75,28,0.34), rgba(201,75,28,0.18) 16%, rgba(201,75,28,0.08) 30%, transparent 62%)`;
  const sheenLayer = useMotionTemplate`linear-gradient(135deg, transparent 18%, rgba(255,255,255,0.08) 48%, transparent 74%)`;

  // Hero: the photo sinks and the text lifts away as the page scrolls.
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroImageY = useTransform(heroProgress, [0, 1], prefersReduced ? ['0%', '0%'] : ['0%', '22%']);
  const heroTextY = useTransform(heroProgress, [0, 1], prefersReduced ? [0, 0] : [0, -90]);
  const heroTextOpacity = useTransform(heroProgress, [0, 0.75], prefersReduced ? [1, 1] : [1, 0]);

  // Showreel: grows to full width as it enters the screen.
  const reelRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: reelProgress } = useScroll({ target: reelRef, offset: ['start end', 'center center'] });
  const reelScale = useTransform(reelProgress, [0, 1], prefersReduced ? [1, 1] : [0.8, 1]);

  const updateGlare = (event: PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;

    glareX.set(x * 100);
    glareY.set(y * 100);
    tiltXRaw.set((0.5 - y) * 8);
    tiltYRaw.set((x - 0.5) * 10);
  };

  const resetGlare = () => {
    glareX.set(50);
    glareY.set(50);
    tiltXRaw.set(0);
    tiltYRaw.set(0);
  };

  return (
    <>
      {/* ── Hero Section ─────────────────────────────────────────────── */}
      <main ref={heroRef} className="dark relative min-h-[100svh] w-full bg-background text-on-surface flex items-center justify-start overflow-hidden pt-24 pb-32 md:pt-32 md:pb-28 short:pt-20 short:pb-24">
        <motion.div className="absolute inset-0 z-0" style={{ y: heroImageY }}>
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/50 to-transparent z-10"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10"></div>
          <img
            className="animate-slow-zoom w-full h-full object-cover"
            alt="Wide cinematic shot of a professional film set at night"
            src={home.heroImage}
          />
        </motion.div>

        <Viewfinder />

        <motion.div className="relative z-20 w-full px-6 md:px-24 short:px-6 short:md:px-16" style={{ y: heroTextY, opacity: heroTextOpacity }}>

          {/* Hero heading — blur reveal */}
          <div style={{ overflow: 'hidden' }} className="mb-4 md:mb-6">
            <h2 className="hero-title font-black tracking-tight md:tracking-tighter leading-[0.9] font-headline uppercase flex flex-col gap-0.5 sm:gap-2 items-start short:flex-row short:flex-wrap short:gap-x-3">
              <BlurText text="MIHRET" delay={180} stepDuration={0.45} animateBy="words" direction="top" />
              <span className="text-primary">
                <BlurText text="MULTIMEDIA" delay={180} stepDuration={0.45} animateBy="words" direction="top" />
              </span>
              <BlurText text="AND" delay={180} stepDuration={0.45} animateBy="words" direction="top" />
              <BlurText text="FILM PRODUCTION" delay={180} stepDuration={0.45} animateBy="words" direction="top" />
            </h2>
          </div>

          {/* Paragraph */}
          <BlurText
            text={home.heroText}
            delay={60}
            stepDuration={0.45}
            animateBy="words"
            direction="bottom"
            className="text-sm sm:text-lg md:text-xl text-on-surface/80 max-w-xl mb-6 md:mb-10 short:mb-5 short:text-base leading-relaxed font-body"
          />

          {/* CTA Buttons — staggered */}
          <motion.div
            className="flex flex-wrap gap-4 md:gap-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <Magnetic>
              <motion.button
                type="button"
                className="shimmer-btn group relative px-6 md:px-10 py-3.5 md:py-5 bg-gradient-to-br from-primary to-primary-container text-on-primary font-bold tracking-widest uppercase text-xs md:text-sm flex items-center gap-2 md:gap-3"
                onClick={() => { const el = document.getElementById('showreel-embed'); el?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                WATCH SHOWREEL
                <span className="material-symbols-outlined text-sm md:text-base" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
              </motion.button>
            </Magnetic>
            <Magnetic>
              <motion.button
                type="button"
                className="px-6 md:px-10 py-3.5 md:py-5 border border-white/30 text-on-surface font-bold tracking-widest uppercase text-xs md:text-sm hover:bg-white/10 hover:border-white/60 transition-colors"
                onClick={() => navigate('/portfolio')}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                VIEW PORTFOLIO
              </motion.button>
            </Magnetic>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-24 md:bottom-10 left-1/2 -translate-x-1/2 z-20 hidden tall:flex flex-col items-center gap-3 md:gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ delay: 1.1, duration: 0.6 }}
        >
          <span className="label-md tracking-widest uppercase text-xs">Scroll</span>
          <div className="relative h-16 w-px overflow-hidden bg-white/20">
            <motion.div
              className="absolute inset-x-0 top-0 h-1/2 bg-primary"
              animate={{ y: ['-100%', '200%'] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: [0.65, 0, 0.35, 1] }}
            />
          </div>
        </motion.div>
      </main>

      <TextMarquee items={categories.map((c) => c.label)} />

      {/* ── Who We Are Section ───────────────────────────────────────── */}
      <section className="bg-surface px-6 py-20 md:px-24 md:py-28 font-body relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(201,75,28,0.12),transparent_34%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(0,0,0,0))]" />
        <div className="absolute top-0 left-1/2 h-px w-[min(720px,82vw)] -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/35 to-transparent" />

        <div className="relative z-10 mx-auto max-w-4xl text-center" style={{ perspective: 1200 }}>
          <motion.div
            className="group relative overflow-hidden rounded-[2rem] border border-outline-variant/30 bg-[linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0.015))] px-6 py-12 shadow-[0_24px_80px_rgba(0,0,0,0.14)] transition-colors sm:px-10 md:px-16 md:py-16"
            initial={{ opacity: 0, y: 72, scale: 0.94, filter: 'blur(14px)' }}
            whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ scale: 1.01, y: -4 }}
            whileTap={{ scale: 0.995 }}
            onPointerMove={updateGlare}
            onPointerLeave={resetGlare}
            onPointerCancel={resetGlare}
            style={{
              rotateX: tiltX,
              rotateY: tiltY,
              transformStyle: 'preserve-3d',
            }}
          >
            <motion.div
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-active:opacity-100"
              style={{ background: glareLayer }}
            />
            <motion.div
              className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-500 group-hover:opacity-100 group-active:opacity-100"
              style={{ background: sheenLayer }}
            />
            <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-active:opacity-100">
              <div className="absolute left-[-8%] top-[-12%] h-40 w-40 rounded-full bg-primary/20 blur-3xl md:h-56 md:w-56" />
              <div className="absolute bottom-[-18%] right-[-8%] h-44 w-44 rounded-full bg-primary/15 blur-3xl md:h-64 md:w-64" />
              <div className="absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl" />
            </div>

            <div className="pointer-events-none absolute inset-[1px] rounded-[calc(2rem-1px)] border border-primary/0 transition-colors duration-500 group-hover:border-primary/20 group-active:border-primary/20" />
            <h3 className="font-headline text-4xl font-black uppercase tracking-tight md:tracking-[-0.05em] text-primary sm:text-5xl md:text-6xl">
              WHO WE ARE
            </h3>

            <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.38em] text-primary/75 sm:text-[11px]">
              MIHRET MULTIMEDIA AND FILM PRODUCTION
            </p>

            <div className="mx-auto mt-6 h-px w-24 bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

            {home.aboutParagraphs.filter(Boolean).map((paragraph, i) => (
              <ScrollLitText
                key={i}
                text={paragraph}
                className={`mx-auto ${i === 0 ? 'mt-8' : 'mt-4'} max-w-3xl text-base leading-7 text-on-surface sm:leading-8 md:text-lg`}
              />
            ))}

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <span className="rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.22em] text-primary">
                {home.established}
              </span>
              <span className="rounded-full border border-outline-variant/40 bg-surface-container px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-on-surface/75">
                {home.location}
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Showreel Section ─────────────────────────────────────────── */}
      <section className="bg-surface px-5 py-12 md:px-12 lg:px-24 md:py-16 font-body">
        <motion.div ref={reelRef} style={{ scale: reelScale }}>
          <div className="mx-auto max-w-7xl">
            {/* Section label */}
            <div className="mb-6 flex items-center gap-4">
              <span className="font-label text-[11px] uppercase tracking-[0.3em] text-primary">Our Showreel</span>
              <div className="h-px flex-1 bg-gradient-to-r from-primary/30 to-transparent" />
            </div>
            {/* Click-to-play embed */}
            <div
              id="showreel-embed"
              className="relative w-full overflow-hidden rounded-[2rem] border border-outline-variant/20 bg-[#16130f] shadow-[0_30px_90px_rgba(0,0,0,0.40)]"
            >
              {isPlaying ? (
                <div className="aspect-video w-full bg-black">
                  <div id="yt-player" className="w-full h-full" />
                </div>
              ) : (
                <button
                  type="button"
                  aria-label="Play showreel"
                  className="group relative block w-full overflow-hidden text-left"
                  onClick={() => setIsPlaying(true)}
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_30%),linear-gradient(180deg,rgba(0,0,0,0.18),rgba(0,0,0,0.68))] z-10" />
                  <div className="absolute inset-y-0 left-0 w-[18%] bg-gradient-to-r from-black/80 via-black/45 to-transparent z-10" />
                  <div className="absolute inset-y-0 right-0 w-[18%] bg-gradient-to-l from-black/80 via-black/45 to-transparent z-10" />
                  <div className="absolute inset-y-[8%] left-[7%] w-[12%] rounded-t-[999px] border border-white/10 bg-gradient-to-b from-white/10 via-black/35 to-black/55 shadow-[inset_0_0_35px_rgba(255,255,255,0.05)] z-10" />
                  <div className="absolute inset-y-[8%] right-[7%] w-[12%] rounded-t-[999px] border border-white/10 bg-gradient-to-b from-white/10 via-black/35 to-black/55 shadow-[inset_0_0_35px_rgba(255,255,255,0.05)] z-10" />
                  <img loading="lazy" decoding="async"
                    className="h-[380px] w-full object-cover opacity-75 transition-transform duration-700 group-hover:scale-105 md:h-[520px]"
                    alt="Showreel preview backdrop"
                    src={home.showreelImage}
                  />
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
                    <div className="relative mb-6">
                    <span className="animate-ring absolute inset-0 rounded-2xl border border-[#f3c856]/60" />
                    <span className="animate-ring absolute inset-0 rounded-2xl border border-[#f3c856]/60 [animation-delay:1.3s]" />
                    <motion.div
                      className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-[#f3c856]/40 bg-[#f3c856]/12 text-[#f3c856] shadow-[0_0_35px_rgba(243,200,86,0.16)] group-hover:bg-[#f3c856]/25 transition-colors duration-300"
                      whileHover={{ scale: 1.15 }}
                      transition={{ type: 'spring', stiffness: 350, damping: 18 }}
                    >
                      <span className="material-symbols-outlined text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                        play_arrow
                      </span>
                    </motion.div>
                    </div>
                    <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-black/25 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.32em] text-primary">
                      Available Now
                    </span>
                    <h2 className="max-w-4xl text-4xl font-black uppercase tracking-[-0.06em] text-white drop-shadow-[0_6px_20px_rgba(0,0,0,0.55)] sm:text-5xl md:text-7xl">
                      THE SHOWREEL
                    </h2>
                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 md:text-base">
                      A quick look into Mihret Multimedia&apos;s cinematic direction, production energy, and visual storytelling.
                    </p>
                  </div>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Projects Section ─────────────────────────────────────────── */}
      <section className="py-20 md:py-32 px-5 md:px-12 lg:px-24 bg-surface-container-lowest relative font-body">
        <RevealOnScroll className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 md:mb-20 gap-4 md:gap-8">
          <div className="space-y-4">
            <span className="label-md tracking-widest text-primary uppercase font-bold text-xs">LATEST PRODUCTIONS</span>
            <h3 className="text-4xl md:text-6xl font-black tracking-tight md:tracking-tighter font-headline uppercase">FEATURED WORKS</h3>
          </div>
          <p className="text-on-surface-variant max-w-sm md:text-right font-medium">
            Our portfolio spans commercial high-fashion, narrative features, and documentary storytelling.
          </p>
        </RevealOnScroll>

        <StaggerChildren
          staggerDelay={0.1}
          className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 h-auto md:h-[560px] lg:h-[760px]"
        >
          {mainProject && (
            <motion.div variants={iv} className="md:col-span-8">
              <ProjectTile large project={mainProject} categoryId={mainProject.categoryId} className="h-[300px] md:h-full" />
            </motion.div>
          )}

          <motion.div variants={iv} className="md:col-span-4 flex flex-row md:flex-col gap-3 md:gap-6">
            {sideProjects.map((project) => (
              <ProjectTile key={project.slug} project={project} categoryId={project.categoryId} className="min-h-[190px] flex-1 md:min-h-0" />
            ))}
          </motion.div>
        </StaggerChildren>
      </section>

      {/* ── Clients Section ──────────────────────────────────────────── */}
      <section className="py-24 px-8 md:px-24 bg-surface-container-lowest border-y border-outline-variant/15 font-body relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(201,75,28,0.10),transparent_28%)]" />
        <div className="relative z-10 max-w-7xl mx-auto">
          <RevealOnScroll className="mb-14 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4">
              <span className="label-md tracking-widest text-primary uppercase font-bold text-xs">Trusted By</span>
              <h3 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight md:tracking-tighter font-headline uppercase">
                OUR <span className="text-primary">CLIENTS</span>
              </h3>
            </div>
            <p className="text-on-surface-variant max-w-md text-sm md:text-base leading-relaxed">
              A curated wall of brands, studios, and organisations with each company name clearly shown beneath its mark.
            </p>
          </RevealOnScroll>

          <div className="relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-14 md:w-24 bg-gradient-to-r from-surface-container-lowest to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-14 md:w-24 bg-gradient-to-l from-surface-container-lowest to-transparent z-10 pointer-events-none" />
            <div className="flex overflow-hidden">
              <div className="animate-marquee flex gap-4 pr-4 md:gap-5 md:pr-5 shrink-0 py-2">
                {[...clients, ...clients].map((client, index) => (
                  <article
                    key={`${client.name}-${index}`}
                    className="group relative w-[220px] md:w-[260px] min-h-[150px] md:min-h-[170px] border border-outline-variant/20 bg-surface-container-low hover:border-primary/40 transition-all duration-300 overflow-hidden shrink-0"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="relative z-10 h-full flex flex-col items-center justify-center gap-4 p-5 md:p-6">
                      <div className="h-16 md:h-20 w-full flex items-center justify-center">
                        <img loading="lazy" decoding="async"
                          src={client.logo}
                          alt={`${client.name} logo`}
                          className="max-h-full max-w-full object-contain transition-all duration-300"
                        />
                      </div>
                      <div className="w-full text-center">
                        <div className="mx-auto mb-3 h-px w-10 bg-outline-variant/40 group-hover:w-16 group-hover:bg-primary transition-all duration-300" />
                        <p className="text-[11px] md:text-xs font-bold uppercase tracking-[0.18em] text-on-surface-variant group-hover:text-on-surface transition-colors duration-300">
                          {client.name}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Services Section ─────────────────────────────────────────── */}
      <section className="py-16 md:py-32 px-5 md:px-12 lg:px-24 bg-surface font-body overflow-x-hidden">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-10 md:gap-20 items-center">
          <div className="lg:w-1/2 relative">
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-primary/10 blur-[100px]"></div>
            <div className="mb-12">
              <AnimatedHeading
                as="h3"
                className="pb-2 text-5xl md:text-7xl font-black tracking-tight md:tracking-tighter font-headline uppercase leading-none"
              >
                CRAFTING THE <br /><span className="text-primary italic">VISION</span>
              </AnimatedHeading>
            </div>
            <StaggerChildren staggerDelay={0.1} containerDelay={0.1}>
              {home.highlights.map((service) => (
                <motion.div key={service.title} variants={iv} className="flex gap-5 sm:gap-8 group mb-12 last:mb-0">
                  <div className="flex-shrink-0 w-16 h-16 border border-primary/20 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-colors duration-500">
                    <span className="material-symbols-outlined text-3xl">{service.icon}</span>
                  </div>
                  <div className="space-y-2">
                    <h5 className="text-xl font-bold font-headline uppercase tracking-tight">{service.title}</h5>
                    <p className="text-on-surface-variant leading-relaxed">{service.body}</p>
                  </div>
                </motion.div>
              ))}
            </StaggerChildren>
          </div>
 
          <div className="w-full lg:w-1/2 grid grid-cols-2 gap-3 md:gap-4">
            <Parallax offset={24}>
              <ImageReveal className="h-64 sm:h-80 md:h-[600px] group overflow-hidden rounded-sm">
                <img loading="lazy" decoding="async" className={btsClass} alt="Mihret crew behind the scenes" src={home.btsImages[0]} />
              </ImageReveal>
            </Parallax>
            <Parallax offset={-24} className="mt-8 md:mt-12">
              <div className="flex flex-col gap-3 md:gap-4">
                {home.btsImages.slice(1, 3).map((src, i) => (
                  <ImageReveal key={src} delay={0.15 + i * 0.15} className="h-32 sm:h-40 md:h-[292px] group overflow-hidden rounded-sm">
                    <img loading="lazy" decoding="async" className={btsClass} alt="Mihret crew behind the scenes" src={src} />
                  </ImageReveal>
                ))}
              </div>
            </Parallax>
          </div>
        </div>
      </section>
    </>
  );
}
