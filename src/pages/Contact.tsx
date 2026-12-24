import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import RevealOnScroll from '../components/animations/RevealOnScroll';
import StaggerChildren from '../components/animations/StaggerChildren';
import BlurText from '../components/animations/BlurText';
import { itemVariants } from '../components/animations/index';
import { useSiteContent } from '../content/siteContent';
import { api } from '../content/api';
import { ApiError } from '../content/utils';

// `website` is a spam trap: hidden from people, and the backend drops messages where a bot filled it in.
const EMPTY_FORM = { name: '', email: '', message: '', website: '' };

function errorMessage(err: unknown) {
  if (err instanceof ApiError && err.status === 429) return 'You have sent several messages already. Please wait a few minutes and try again.';
  if (err instanceof ApiError && err.status === 400) return err.message;
  return 'Failed to send message. Please try again or use direct contact methods.';
}

export default function Contact() {
  const { site } = useSiteContent();
  const contactDetails = [
    { icon: 'call', label: 'Phone', value: site.phone, href: `tel:${site.phone.replace(/\s+/g, '')}` },
    { icon: 'mail', label: 'Email', value: site.email, href: `mailto:${site.email}` },
    { icon: 'location_on', label: 'Location', value: site.address, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address.replace(/\n/g, ' '))}` },
  ].filter((item) => item.value);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const [errorText, setErrorText] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      // Without a backend the demo API only saves in the visitor's own browser: never call that "sent" on the live site.
      if (import.meta.env.PROD && api.mode === 'mock') throw new Error('No backend configured');
      await api.messages.create({ ...formData, createdAt: new Date().toISOString(), read: false });
      setSubmitStatus('success');
      setFormData(EMPTY_FORM);
    } catch (err) {
      setErrorText(errorMessage(err));
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen pt-28 md:pt-40 pb-32 md:pb-40 px-4 md:px-6 max-w-7xl mx-auto font-body">

      {/* Hero */}
      <section className="mb-10 md:mb-20">
        <BlurText
          text="Studio Contact"
          delay={30} stepDuration={0.45} animateBy="letters" direction="top"
          className="font-label text-primary tracking-[0.25em] uppercase text-xs font-bold mb-3 md:mb-4 block"
        />
        <div style={{ overflow: 'hidden' }} className="mb-3 md:mb-4">
          <h1 className="font-headline font-bold text-4xl md:text-5xl lg:text-7xl tracking-[-0.04em] text-on-surface flex flex-wrap gap-x-3 items-center">
            <BlurText text="GET IN" delay={180} stepDuration={0.45} animateBy="words" direction="top" />
            <span className="text-primary">
              <BlurText text="TOUCH" delay={180} stepDuration={0.45} animateBy="words" direction="top" />
            </span>
          </h1>
        </div>
        <BlurText
          text="Elevate your cinematic vision. Our studio doors are open for auteurs, creators, and visionaries ready to redefine multimedia."
          delay={60} stepDuration={0.45} animateBy="words" direction="bottom"
          className="font-body text-on-surface/60 text-sm md:text-xl max-w-xl leading-relaxed"
        />
      </section>

      {/* Quick contact chips — mobile only */}
      <div className="flex gap-3 mb-8 md:hidden">
        <a href={`tel:${site.phone.replace(/\s+/g, '')}`} className="flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-5 py-3 text-primary text-xs font-bold uppercase tracking-wider active:scale-95 transition-transform">
          <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>call</span>
          Call Us
        </a>
        <a href={`mailto:${site.email}`} className="flex items-center gap-2 bg-surface-container-low border border-outline-variant/20 rounded-full px-5 py-3 text-on-surface-variant text-xs font-bold uppercase tracking-wider active:scale-95 transition-transform">
          <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>mail</span>
          Email
        </a>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-12 xl:gap-24 items-start [&>*]:min-w-0">

        {/* Left — Contact Details */}
        <RevealOnScroll delay={0.1}>
          <div className="space-y-6 md:space-y-12">
            <div className="bg-surface-variant/40 backdrop-blur-2xl p-5 md:p-10 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.16)] transition-colors duration-500 hover:border-primary/30 border border-outline-variant/15">
              <StaggerChildren staggerDelay={0.1} containerDelay={0.05}>
                {contactDetails.map((item) => (
                  <motion.div key={item.label} variants={itemVariants} className="group flex items-start gap-4 md:gap-6 mb-6 md:mb-10 last:mb-0">
                    <div className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-primary/10 text-primary rounded-lg flex-shrink-0 transition-all duration-300 group-hover:bg-primary group-hover:text-on-primary group-hover:-rotate-6">
                      <span className="material-symbols-outlined text-lg md:text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>{item.icon}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-label text-primary uppercase tracking-[0.1em] text-[11px] md:text-xs mb-1">{item.label}</p>
                      <a
                        href={item.href}
                        {...(item.icon === 'location_on' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        className="block py-1.5 text-base md:text-xl font-headline font-semibold whitespace-pre-line [overflow-wrap:anywhere] transition-colors hover:text-primary active:text-primary"
                      >
                        {item.value}
                      </a>
                    </div>
                  </motion.div>
                ))}
              </StaggerChildren>
            </div>

            {/* Decorative image */}
            <div className="hidden lg:block h-64 w-full rounded-xl overflow-hidden relative">
              <img loading="lazy" decoding="async"
                className="w-full h-full object-cover opacity-40 grayscale hover:grayscale-0 transition-all duration-700"
                alt="Abstract cinematic light leaks"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCA3T1p39m-UqxpGamiTg5xCNm2AYg0E0r6907cBph5jOXVbX0b6lXTFPWAVAhlrC7534JTRRkLCGqOTMOmqGcUwiuOIxldSv9E8dh2iskQfUFDSHYU8LPFrm8xtdQFuqLwV63ZdOc3yB1fPDF1zRYUJuV8XPIVsAYJEGxfDAeX1vc3Oazm9mG-cap790UqDd4snTXGlJytPpnPZy95cwPawrxtg1BMgmZ7Q6hHbtkNk5ZohoE_2-vN3JoofS8Y7-pVpgU8Et0Gd7Iw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
            </div>
          </div>
        </RevealOnScroll>

        {/* Right — Form */}
        <RevealOnScroll delay={0.2}>
          <div className="bg-surface-variant/40 backdrop-blur-2xl p-5 md:p-10 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.16)] transition-colors duration-500 hover:border-primary/30 border border-outline-variant/15">
            <form className="space-y-6 md:space-y-8" onSubmit={handleSubmit}>
              <input
                type="text"
                name="website"
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={formData.website}
                onChange={(e) => setFormData((prev) => ({ ...prev, website: e.target.value }))}
              />
              {[
                { label: 'Full Name', placeholder: 'John Doe', type: 'text', name: 'name' as const, maxLength: 120 },
                { label: 'Email Address', placeholder: 'john@multimedia.com', type: 'email', name: 'email' as const, maxLength: 190 },
              ].map((field, i) => (
                <motion.div
                  key={field.label}
                  className="group space-y-2"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.55 + i * 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                >
                  <label htmlFor={`contact-${field.name}`} className="block font-label text-xs uppercase tracking-[0.2em] text-on-surface/70 transition-colors duration-300 group-focus-within:text-primary">{field.label}</label>
                  <input
                    id={`contact-${field.name}`}
                    className="w-full bg-transparent field-line py-2.5 md:py-3 px-0 font-headline text-base md:text-lg placeholder:text-on-surface/40 outline-none"
                    placeholder={field.placeholder}
                    type={field.type}
                    maxLength={field.maxLength}
                    value={formData[field.name]}
                    onChange={(e) => setFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
                    required
                  />
                </motion.div>
              ))}
              <motion.div
                className="group space-y-2"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.75, ease: [0.25, 0.1, 0.25, 1] }}
              >
                <label htmlFor="contact-message" className="block font-label text-xs uppercase tracking-[0.2em] text-on-surface/70 transition-colors duration-300 group-focus-within:text-primary">Message</label>
                <textarea
                  id="contact-message"
                  className="w-full bg-transparent field-line py-2.5 md:py-3 px-0 font-headline text-base md:text-lg placeholder:text-on-surface/40 resize-none outline-none"
                  placeholder="Briefly describe your production or project..."
                  rows={4}
                  maxLength={5000}
                  value={formData.message}
                  onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                  required
                />
              </motion.div>

              <AnimatePresence mode="wait">
                {submitStatus === 'success' && (
                  <motion.div
                    key="success" role="status"
                    initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="text-[#4ade80] text-sm text-center font-body bg-[#4ade80]/10 py-3 rounded-md border border-[#4ade80]/20"
                  >
                    Message sent successfully! We will get back to you soon.
                  </motion.div>
                )}
                {submitStatus === 'error' && (
                  <motion.div
                    key="error" role="alert"
                    initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="text-[#f87171] text-sm text-center font-body bg-[#f87171]/10 py-3 rounded-md border border-[#f87171]/20"
                  >
                    {errorText}
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                className="shimmer-effect w-full py-4 md:py-5 bg-gradient-to-br from-primary to-primary-container text-on-primary font-headline font-bold uppercase tracking-widest text-sm rounded-sm shadow-[0_10px_30px_rgba(201,75,28,0.25)] disabled:opacity-70 disabled:cursor-not-allowed"
                type="submit"
                disabled={isSubmitting}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.88, ease: [0.25, 0.1, 0.25, 1] }}
                whileHover={isSubmitting ? {} : { scale: 1.02 }}
                whileTap={isSubmitting ? {} : { scale: 0.97 }}
              >
                {isSubmitting ? 'Sending...' : 'Initialize Project'}
              </motion.button>
            </form>
          </div>
        </RevealOnScroll>
      </div>
    </main>
  );
}
