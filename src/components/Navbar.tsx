import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import ThemeToggle from './ThemeToggle';
import { useTheme } from './ThemeProvider';

const LINKS = [
  { to: '/', label: 'HOME' },
  { to: '/services', label: 'SERVICES' },
  { to: '/portfolio', label: 'PORTFOLIO' },
  { to: '/about', label: 'OUR TEAM' },
  { to: '/contact', label: 'CONTACT' },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const { theme } = useTheme();
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });
  const [scrolled, setScrolled] = useState(() => window.scrollY > 40);
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 40));

  // The home hero is always dark, so the bar floating over it uses the dark palette too.
  const overHero = pathname === '/' && !scrolled;
  const logoSrc = overHero || theme === 'dark' ? '/m1x1 black.png' : '/m1x1 white.png';
  const isActive = (to: string) => pathname === to || (to !== '/' && pathname.startsWith(`${to}/`));

  return (
    <header
      className={`fixed top-0 z-50 flex w-full items-center justify-between border-b px-6 transition-all duration-500 md:px-8 ${
        overHero
          ? 'dark border-transparent bg-gradient-to-b from-black/90 via-black/60 to-transparent bg-clip-padding'
          : 'border-outline-variant/10 bg-background/80 shadow-[0_10px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl'
      } ${scrolled ? 'py-2.5 md:py-3' : 'py-4 md:py-5'} short:py-1.5`}
    >
      <Link to="/" aria-label="Mihret home" className="group flex items-center gap-4">
        <img
          src={logoSrc}
          alt=""
          className={`w-auto object-contain transition-all duration-500 group-hover:scale-105 ${scrolled ? 'h-9 md:h-10' : 'h-10 sm:h-12 md:h-14'} short:h-9`}
        />
        <span className="font-headline uppercase leading-none text-primary">
          <span className="block text-xl font-black tracking-[0.22em] sm:text-2xl">MIHRET</span>
          <span className="block text-[0.68rem] font-bold tracking-[0.4em] sm:text-xs">MULTIMEDIA</span>
        </span>
      </Link>

      <nav className="hidden items-center gap-6 md:flex lg:gap-12">
        {LINKS.map(({ to, label }) => {
          const active = isActive(to);
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? 'page' : undefined}
              className={`group relative py-2 font-headline text-sm font-semibold uppercase tracking-tight transition-colors duration-300 lg:text-base ${
                active ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {label}
              {active ? (
                <motion.span
                  layoutId="nav-underline"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-primary"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              ) : (
                <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-on-surface/40 transition-transform duration-300 group-hover:scale-x-100" />
              )}
            </Link>
          );
        })}
      </nav>

      <ThemeToggle />

      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-primary"
        style={{ scaleX: progress }}
      />
    </header>
  );
}
