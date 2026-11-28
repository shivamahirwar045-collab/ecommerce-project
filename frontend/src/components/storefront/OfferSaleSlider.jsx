import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Tag } from 'lucide-react';
import { productService } from '../../services/productService';

export const OfferSaleSlider = () => {
  const navigate = useNavigate();
  const [slides, setSlides] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onVisibilityChange = () => setIsTabHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    let mounted = true;
    const loadOfferSlides = async () => {
      try {
        const res = await productService.getOfferCategories();
        if (mounted && res.success) {
          setSlides(res.data || []);
        }
      } catch (err) {
        console.error('Failed to load offer slides:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadOfferSlides();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (slides.length <= 1 || isPaused || isTabHidden || prefersReducedMotion) return undefined;
    const timer = setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearTimeout(timer);
  }, [activeIndex, slides.length, isPaused, isTabHidden, prefersReducedMotion]);

  if (loading) {
    return (
      <div className="h-48 sm:h-56 rounded-2xl bg-surface-muted animate-pulse border border-surface-border" />
    );
  }

  if (slides.length === 0) {
    return null;
  }

  const currentSlide = slides[activeIndex] || slides[0];

  const handlePrev = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const handleSlideClick = () => {
    navigate(`/offers/${currentSlide.slug}`, {
      state: { categoryName: currentSlide.name },
    });
  };

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsPaused(false);
        }
      }}
      onClick={handleSlideClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleSlideClick();
        }
      }}
      className="relative rounded-2xl overflow-hidden shadow-soft-md border border-surface-border cursor-pointer group select-none"
      aria-label={`View active offers for ${currentSlide.name}`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide.slug}
          initial={prefersReducedMotion ? false : { opacity: 0.4, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0.4, x: -16 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.5, ease: 'easeOut' }}
          className="bg-gradient-to-r from-[#420B20] via-[#78163B] to-[#A71950] text-white px-7 pt-5 pb-8 sm:p-8 min-h-[210px] flex flex-row items-center justify-between gap-4 sm:gap-6 relative"
        >
          <div className="relative z-10 flex-1 min-w-0 space-y-2.5 text-left">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/15 text-white text-[10px] font-semibold uppercase tracking-[0.16em] border border-white/25">
                <Sparkles className="w-3 h-3 text-[#C8A77B]" />
                {currentSlide.badge}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#C8A77B] text-[#292326] text-[10px] font-bold uppercase tracking-wider">
                <Tag className="w-3 h-3" />
                Up to {currentSlide.maxDiscount}% Off
              </span>
              <span className="hidden sm:inline-flex items-center px-2.5 py-1 bg-black/25 text-white/90 text-[10px] font-medium">
                {currentSlide.count} {currentSlide.count === 1 ? 'Piece' : 'Pieces'}
              </span>
            </div>

            <div>
              <h2 className="font-serif text-xl sm:text-3xl font-normal tracking-tight text-white line-clamp-2 sm:line-clamp-none">
                {currentSlide.title}
              </h2>
              <p className="text-xs sm:text-sm text-white/85 mt-1 max-w-xl line-clamp-2 sm:line-clamp-none">
                {currentSlide.subtitle}
              </p>
            </div>

            <div className="pt-1">
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-[#FCF9F6] text-[#292326] font-semibold text-xs tracking-[0.14em] uppercase group-hover:bg-[#F9EDEF] transition-colors">
                <span>Explore {currentSlide.name} Offers</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </div>

          <div className="relative z-10 shrink-0 flex items-center justify-center">
            <div className="w-24 h-32 sm:w-36 sm:h-40 overflow-hidden border border-white/30 shadow-xl bg-white/10">
              <img
                src={currentSlide.image}
                alt={currentSlide.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous offer slide"
            className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/35 hover:bg-black/60 text-white flex items-center justify-center transition-all opacity-80 group-hover:opacity-100 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next offer slide"
            className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/35 hover:bg-black/60 text-white flex items-center justify-center transition-all opacity-80 group-hover:opacity-100 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-black/25 px-2.5 py-1 rounded-full">
            {slides.map((slide, idx) => (
              <button
                key={slide.slug}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex(idx);
                }}
                aria-label={`Go to ${slide.name} offer slide`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default OfferSaleSlider;
