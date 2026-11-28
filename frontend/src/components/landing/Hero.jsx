import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const HERO_EDITORIALS = [
  {
    eyebrow: 'AUTUMN / WINTER COUTURE EDIT',
    title: 'Elegance in Every Detail',
    subtitle: 'Discover pieces that celebrate your individuality and redefine everyday style.',
    primaryCta: 'EXPLORE COLLECTION',
    primaryTo: '/products',
    secondaryCta: 'SHOP THE LOOK',
    secondaryHref: '#shop-the-look',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=85',
    caption: 'Handcrafted Silhouettes & Fine Fabrics',
  },
  {
    eyebrow: 'FESTIVE HERITAGE ATELIER',
    title: 'Timeless Silk & Zari Drapes',
    subtitle: 'Woven with artistry in Varanasi & Jaipur—heirloom textures tailored for modern celebrations.',
    primaryCta: 'SHOP ETHNIC COUTURE',
    primaryTo: "/products?category=Women's%20Ethnic",
    secondaryCta: 'VIEW FESTIVE OFFERS',
    secondaryTo: '/offers/sarees',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1600&q=85',
    caption: 'Royal Banarasi & Embroidered Sets',
  },
  {
    eyebrow: 'MODERN FEMININE TAILORING',
    title: 'Effortless Contemporary Grace',
    subtitle: 'Fluid chiffon, pure French flax linen, and sculpted silhouettes crafted for every hour.',
    primaryCta: 'DISCOVER NEW ARRIVALS',
    primaryHref: '#new-arrivals',
    secondaryCta: 'EXPLORE ALL',
    secondaryTo: '/products',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1600&q=85',
    caption: 'Style That Speaks Louder',
  },
];

const AUTOPLAY_INTERVAL_MS = 4000;

export const Hero = () => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const handleVisibilityChange = () => {
      setIsTabHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.('change', handleChange);
    return () => mq.removeEventListener?.('change', handleChange);
  }, []);

  useEffect(() => {
    if (HERO_EDITORIALS.length <= 1 || isPaused || isTabHidden || prefersReducedMotion) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_EDITORIALS.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [activeSlide, isPaused, isTabHidden, prefersReducedMotion]);

  const current = HERO_EDITORIALS[activeSlide];

  return (
    <section
      id="home"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsPaused(false);
        }
      }}
      className="relative w-full overflow-hidden bg-[#292326]"
    >
      <div className="relative min-h-[540px] sm:min-h-[620px] lg:min-h-[680px] flex items-end sm:items-center">
        {/* Background Editorial Photography */}
        {HERO_EDITORIALS.map((slide, idx) => (
          <img
            key={slide.title}
            src={slide.image}
            alt={slide.title}
            className={`absolute inset-0 w-full h-full object-cover object-center ${
              prefersReducedMotion
                ? 'transition-none'
                : 'transition-all duration-700 ease-out'
            } ${
              idx === activeSlide
                ? 'opacity-100 scale-100'
                : prefersReducedMotion
                  ? 'opacity-0 pointer-events-none'
                  : 'opacity-0 scale-[1.03] pointer-events-none'
            }`}
          />
        ))}

        {/* Refined Editorial Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#292326]/85 via-[#292326]/40 to-[#292326]/15 sm:bg-gradient-to-r sm:from-[#292326]/80 sm:via-[#292326]/45 sm:to-transparent" />

        {/* Editorial Content */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
          <div className="max-w-xl space-y-5 text-white">
            <p className="text-[11px] sm:text-xs tracking-[0.24em] uppercase font-medium text-[#F2D2DD]">
              {current.eyebrow}
            </p>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight leading-[1.05] text-white">
              {current.title}
            </h1>

            <p className="text-sm sm:text-base text-white/85 leading-relaxed font-normal max-w-md">
              {current.subtitle}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              {current.primaryTo ? (
                <Link
                  to={current.primaryTo}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#FCF9F6] hover:bg-[#F9EDEF] text-[#292326] text-xs font-semibold tracking-[0.18em] uppercase transition-all"
                >
                  <span>{current.primaryCta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <a
                  href={current.primaryHref}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#FCF9F6] hover:bg-[#F9EDEF] text-[#292326] text-xs font-semibold tracking-[0.18em] uppercase transition-all"
                >
                  <span>{current.primaryCta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              )}

              {current.secondaryTo ? (
                <Link
                  to={current.secondaryTo}
                  className="inline-flex items-center gap-2 px-6 py-3.5 border border-white/60 hover:border-white hover:bg-white/10 text-white text-xs font-medium tracking-[0.18em] uppercase transition-all"
                >
                  <span>{current.secondaryCta}</span>
                </Link>
              ) : (
                <a
                  href={current.secondaryHref}
                  className="inline-flex items-center gap-2 px-6 py-3.5 border border-white/60 hover:border-white hover:bg-white/10 text-white text-xs font-medium tracking-[0.18em] uppercase transition-all"
                >
                  <span>{current.secondaryCta}</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Slide Controls */}
        <div className="absolute bottom-6 right-6 sm:right-10 z-20 flex items-center gap-3">
          <div className="flex items-center gap-2 mr-2">
            {HERO_EDITORIALS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`Hero slide ${idx + 1}`}
                aria-current={idx === activeSlide ? 'true' : undefined}
                className={`h-1.5 transition-all duration-300 cursor-pointer ${
                  idx === activeSlide ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/75'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setActiveSlide((prev) => (prev - 1 + HERO_EDITORIALS.length) % HERO_EDITORIALS.length)}
            aria-label="Previous hero slide"
            className="w-9 h-9 border border-white/40 bg-black/20 hover:bg-white hover:text-[#292326] text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_EDITORIALS.length)}
            aria-label="Next hero slide"
            className="w-9 h-9 border border-white/40 bg-black/20 hover:bg-white hover:text-[#292326] text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
