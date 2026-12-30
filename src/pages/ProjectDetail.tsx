import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { useLenis } from 'lenis/react';
import { findProject } from '../data/projects';
import { useSiteContent } from '../content/siteContent';
import RevealOnScroll from '../components/animations/RevealOnScroll';
import Lightbox from '../components/Lightbox';
import BlurText from '../components/animations/BlurText';
import MediaFrame from '../components/MediaFrame';
import SlideFrame from '../components/SlideFrame';
import { useSlideshow } from '../hooks/useSlideshow';

const NO_IMAGES: string[] = [];

/** Remounts per project, so the slideshow always starts at the first photo. */
export default function ProjectDetail() {
  const { categoryId, slug } = useParams<{ categoryId: string; slug: string }>();
  return <ProjectDetailContent key={`${categoryId}/${slug}`} />;
}

function ProjectDetailContent() {
  const { categoryId, slug } = useParams<{ categoryId: string; slug: string }>();
  const navigate = useNavigate();
  const { categories } = useSiteContent();
  const lenis = useLenis();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const result = findProject(categoryId ?? '', slug ?? '', categories);
  const slidesRef = useRef<HTMLDivElement>(null);
  const slides = useSlideshow(slidesRef, result?.project.images ?? NO_IMAGES, {
    interval: 5000,
    hold: lightboxIndex !== null,
  });
  const activeImage = slides.index;

  // Scroll to top every time the project slug changes
  useEffect(() => {
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [slug, lenis]);

  if (!result) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 font-body">
        <span className="material-symbols-outlined text-6xl text-primary">error</span>
        <h1 className="font-headline text-3xl font-bold uppercase">Project not found</h1>
        <Link to="/portfolio" className="text-primary text-sm font-label uppercase tracking-widest hover:underline">
          ← Back to Portfolio
        </Link>
      </div>
    );
  }

  const { category, project } = result;
  const manyStills = project.images.length > 4;

  // Sibling projects (same category, excluding current)
  const siblings = category.projects.filter((p) => p.slug !== project.slug).slice(0, 3);

  return (
    <main className="min-h-screen font-body pb-32">

      {/* ── Hero image ─────────────────────────────────────────────── */}
      <motion.div
        ref={slidesRef}
        className="relative w-full overflow-hidden bg-black pt-[72px] md:pt-24 short:pt-14 touch-pan-y"
        onPanEnd={slides.onPanEnd}
      >
        <div className="relative h-[60vh] md:h-[80vh]">
          <SlideFrame
            eager
            images={project.images}
            index={activeImage}
            direction={slides.direction}
            alt={`${project.title}, still ${activeImage + 1}`}
          />
        </div>
        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/60 via-transparent to-transparent" />

        {/* Back button */}
        <motion.button
          onClick={() => navigate(`/portfolio`)}
          className="absolute z-10 top-24 left-5 md:top-32 md:left-10 short:top-20 flex items-center gap-2 text-[11px] font-label uppercase tracking-[0.2em] text-white bg-black/60 backdrop-blur-md border border-white/25 px-5 py-3 rounded-full hover:bg-primary hover:border-primary transition-all duration-300"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          Portfolio
        </motion.button>

        {/* Category badge */}
        <motion.div
          className="absolute z-10 hidden sm:block top-24 right-5 md:top-32 md:right-10 short:top-20"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.35 }}
        >
          <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r ${category.accent} text-white text-[11px] font-label font-bold uppercase tracking-widest shadow-xl`}>
            <span className="material-symbols-outlined text-sm">{category.icon}</span>
            {category.label}
          </span>
        </motion.div>

        {/* Hero title block */}
        <div className="absolute bottom-0 left-0 right-0 px-6 md:px-20 pb-12 md:pb-16">
          <motion.span
            key={project.slug + '-type'}
            className="font-label text-primary text-[11px] tracking-[0.3em] uppercase mb-4 block"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {project.type}
          </motion.span>
          <div style={{ overflow: 'hidden' }}>
            <BlurText
              key={project.slug + '-title'}
              text={project.title}
              delay={120}
              stepDuration={0.4}
              animateBy="words"
              direction="top"
              className="font-headline text-4xl md:text-6xl lg:text-7xl font-black uppercase tracking-tighter leading-none"
            />
          </div>
        </div>
      </motion.div>

      {/* ── Content ─────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 md:px-20 mt-16 grid grid-cols-1 lg:grid-cols-3 gap-14">

        {/* Left: description */}
        <div className="lg:col-span-2 flex flex-col gap-10">
          <RevealOnScroll key={project.slug + '-desc'}>
            <div className="flex flex-col gap-4">
              <span className="font-label text-[11px] uppercase tracking-[0.3em] text-on-surface-variant/60">About this project</span>
              <h2 className="font-headline text-2xl md:text-3xl font-bold uppercase tracking-tight">
                {project.title}
              </h2>
              <p className="text-on-surface/80 text-base md:text-lg leading-relaxed">
                {project.fullDescription ?? project.description}
              </p>
            </div>
          </RevealOnScroll>

          {/* All images gallery — show all stills */}
          {project.images.length > 1 && (
            <RevealOnScroll key={project.slug + '-gallery'} delay={0.1}>
              <div className="flex flex-col gap-4">
                <span className="font-label text-[11px] uppercase tracking-[0.3em] text-on-surface-variant/60">Production Stills</span>
                {/* Large sets scroll inside this box, so the page stays short and the side panel stays put.
                    data-lenis-prevent hands the wheel to the box instead of the page's smooth scroll. */}
                <div
                  {...(manyStills ? { 'data-lenis-prevent': true } : {})}
                  className={`flex items-start gap-3 md:gap-4 ${manyStills ? 'stills-scroll max-h-[70vh] overflow-y-auto pb-10 pr-2' : ''}`}
                >
                  {/* Two columns filled left, right, left, right, so photos read in order while scrolling */}
                  {[0, 1].map((column) => (
                    <div key={column} className="flex min-w-0 flex-1 flex-col gap-3 md:gap-4">
                      {project.images.map((img, i) => i % 2 === column && (
                        <motion.button
                          type="button"
                          key={i}
                          aria-label={`Open still ${i + 1} fullscreen`}
                          className="group relative block min-h-24 w-full overflow-hidden rounded-2xl bg-black shadow-lg transition-shadow duration-500 hover:shadow-[0_20px_50px_rgba(201,75,28,0.25)]"
                          initial={{ opacity: 0, y: 28 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{ duration: 0.6, delay: column * 0.08, ease: [0.22, 1, 0.36, 1] }}
                          onClick={() => setLightboxIndex(i)}
                        >
                          <img
                            loading="lazy"
                            decoding="async"
                            src={img}
                            alt={`${project.title}, still ${i + 1}`}
                            className="block h-auto w-full transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                          <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                          <span className="absolute bottom-3 right-3 flex h-10 w-10 translate-y-2 items-center justify-center rounded-[50%] bg-primary text-on-primary opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                            <span className="material-symbols-outlined text-xl">fullscreen</span>
                          </span>
                          <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-primary transition-transform duration-500 ease-out group-hover:scale-x-100" />
                        </motion.button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </RevealOnScroll>
          )}
        </div>

        {/* Right: metadata panel */}
        <div className="lg:col-span-1">
          <RevealOnScroll key={project.slug + '-meta'} delay={0.15}>
            <div className="sticky top-28 flex flex-col gap-1">
              {/* Meta card */}
              <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-8 flex flex-col gap-6">
                <span className="font-label text-[11px] uppercase tracking-[0.3em] text-on-surface-variant/60">Project Info</span>

                {[
                  { label: 'Project Type', value: project.type, icon: 'category' },
                  { label: 'Client', value: project.client, icon: 'business' },
                  { label: 'Crew', value: project.crew, icon: 'group' },
                  ...(project.year ? [{ label: 'Year', value: project.year, icon: 'calendar_today' }] : []),
                  ...(project.location ? [{ label: 'Location', value: project.location, icon: 'location_on' }] : []),
                ].map((item) => (
                  <div key={item.label} className="flex items-start gap-4 pb-5 border-b border-outline-variant/15 last:border-0 last:pb-0">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-primary text-[18px]">{item.icon}</span>
                    </div>
                    <div>
                      <p className="font-label text-[11px] uppercase tracking-[0.22em] text-on-surface-variant/50 mb-1">{item.label}</p>
                      <p className="font-body text-sm text-on-surface leading-snug">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Category card */}
              <div className={`mt-4 rounded-2xl bg-gradient-to-br ${category.accent} p-6 flex flex-col gap-3 text-white`}>
                <span className="material-symbols-outlined text-2xl text-white/80">{category.icon}</span>
                <p className="font-label text-[11px] uppercase tracking-[0.25em] text-white/60">{category.label}</p>
                <p className="font-body text-sm leading-relaxed text-white/80">{category.serviceDescription}</p>
              </div>

              {/* CTA */}
              <motion.div className="mt-4" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/contact"
                  className="flex items-center justify-center gap-3 w-full shimmer-btn bg-gradient-to-br from-primary to-primary-container text-on-primary px-8 py-4 font-label font-bold tracking-[0.18em] uppercase text-[11px] shadow-[0_12px_40px_rgba(201,75,28,0.25)]"
                >
                  Start a Similar Project
                  <span className="material-symbols-outlined text-base">arrow_forward</span>
                </Link>
              </motion.div>
            </div>
          </RevealOnScroll>
        </div>
      </div>

      {/* ── Siblings ─────────────────────────────────────────────────── */}
      {siblings.length > 0 && (
        <RevealOnScroll delay={0.1}>
          <section className="max-w-7xl mx-auto px-6 md:px-20 mt-24">
            <div className="flex items-center gap-6 mb-10">
              <div>
                <span className="font-label text-[11px] uppercase tracking-[0.3em] text-on-surface-variant/50 block mb-1">Same Category</span>
                <h3 className="font-headline text-2xl font-bold uppercase tracking-tight">More in {category.label}</h3>
              </div>
              <div className="flex-1 h-px bg-outline-variant/20 hidden md:block" />
              <Link
                to="/portfolio"
                className="hidden md:flex items-center gap-2 py-3 text-[11px] font-label uppercase tracking-widest text-primary hover:underline shrink-0"
              >
                View all <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {siblings.map((sib, i) => (
                <motion.div
                  key={sib.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: i * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    to={`/portfolio/${categoryId}/${sib.slug}`}
                    className="group block rounded-2xl overflow-hidden border border-outline-variant/15 bg-surface-container-lowest hover:border-primary/30 transition-all duration-300"
                  >
                    <div className="aspect-video overflow-hidden relative bg-black">
                      <MediaFrame
                        src={sib.images[0]}
                        alt={sib.title}
                        imgClassName="transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <span className="absolute top-3 left-3 font-label text-[11px] tracking-[0.25em] uppercase text-white bg-black/50 backdrop-blur-sm px-3 py-1 rounded-full">
                        {sib.type}
                      </span>
                    </div>
                    <div className="p-5">
                      <h4 className="font-headline text-lg font-bold uppercase tracking-tight group-hover:text-primary transition-colors duration-300">
                        {sib.title}
                      </h4>
                      <p className="text-on-surface-variant text-sm mt-1 line-clamp-2 font-body">{sib.description}</p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </section>
        </RevealOnScroll>
      )}

      {lightboxIndex !== null && (
        <Lightbox
          images={project.images}
          title={project.title}
          startIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </main>
  );
}
