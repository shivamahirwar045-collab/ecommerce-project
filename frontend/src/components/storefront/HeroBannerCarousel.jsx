import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Tag,
  ArrowRight,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const HeroBannerCarousel = ({ onSelectCategory }) => {
  const toast = useToast();

  const bannerSlides = [
    {
      id: 1,
      tag: 'FESTIVE COUTURE EDIT',
      title: 'The Royal Silk & Zari Celebration',
      subtitle: 'Handwoven Banarasi silk sarees, embroidered Anarkali sets, and luminous festive drapes.',
      couponCode: 'FESTIVE20',
      discountBadge: '20% PRIVILEGE',
      ctaText: "Shop Women's Ethnic",
      category: "Women's Ethnic",
      bgGradient: 'from-[#420B20] via-[#78163B] to-[#A71950]',
      image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=85',
    },
    {
      id: 2,
      tag: 'CONTEMPORARY SILHOUETTES',
      title: 'Fluid Chiffon & Resort Co-ords',
      subtitle: 'Effortless summer-to-evening maxi dresses and ribbed knit co-ord sets designed for poise.',
      couponCode: 'WELCOME10',
      discountBadge: 'NEW SEASON',
      ctaText: "Explore Women's Western",
      category: "Women's Western",
      bgGradient: 'from-[#292326] via-[#4A2535] to-[#78163B]',
      image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=700&q=85',
    },
    {
      id: 3,
      tag: 'HERITAGE TAILORING',
      title: 'Italian Fit Blazers & Pure Linen',
      subtitle: 'Structured wool-blend blazers, crisp French flax shirts, and ceremonial Nehru ensembles.',
      couponCode: 'FLAT500',
      discountBadge: 'FLAT ₹500 OFF',
      ctaText: "Shop Men's Formals",
      category: "Men's Formals",
      bgGradient: 'from-[#1F1A1C] via-[#3A282E] to-[#6B4A35]',
      image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=700&q=85',
    },
    {
      id: 4,
      tag: 'LA PRIMORÀ PRIVÉ',
      title: 'Style That Speaks Louder',
      subtitle: 'Complimentary express courier shipping above ₹999 plus priority early access to atelier drops.',
      couponCode: 'FREESHIP',
      discountBadge: 'COMPLIMENTARY SHIP',
      ctaText: 'Explore Full Catalog',
      category: 'All',
      bgGradient: 'from-[#78163B] via-[#8E1544] to-[#BD426B]',
      image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=700&q=85',
    }
  ];

  const extendedSlides = [...bannerSlides, { ...bannerSlides[0], id: 'clone-0' }];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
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
    const onVisibilityChange = () => setIsTabHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.('change', handleChange);
    return () => mq.removeEventListener?.('change', handleChange);
  }, []);

  const handleNext = () => {
    setIsTransitioning(!prefersReducedMotion);
    setCurrentSlide((prev) =>
      prefersReducedMotion ? (prev + 1) % bannerSlides.length : Math.min(prev + 1, bannerSlides.length)
    );
  };

  const handlePrev = () => {
    setIsTransitioning(!prefersReducedMotion);
    setCurrentSlide((prev) => (prev <= 0 ? bannerSlides.length - 1 : prev - 1));
  };

  useEffect(() => {
    if (isPaused || isTabHidden || prefersReducedMotion || bannerSlides.length <= 1) {
      return undefined;
    }
    const timer = setTimeout(() => {
      handleNext();
    }, 4000);
    return () => clearTimeout(timer);
  }, [currentSlide, isPaused, isTabHidden, prefersReducedMotion, bannerSlides.length]);

  useEffect(() => {
    if (currentSlide === bannerSlides.length) {
      const timer = setTimeout(() => {
        setIsTransitioning(false);
        setCurrentSlide(0);
      }, 600);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [currentSlide, bannerSlides.length]);

  const handleCopyCoupon = (code) => {
    navigator.clipboard?.writeText(code);
    toast.success(`Privilege code "${code}" copied for checkout.`);
  };

  const activeDotIndex = currentSlide % bannerSlides.length;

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
      className="relative overflow-hidden rounded-2xl border border-surface-border shadow-soft-lg group"
    >
      <div
        className={`flex will-change-transform ${
          isTransitioning && !prefersReducedMotion
            ? 'transition-transform duration-[600ms] ease-out'
            : 'transition-none'
        }`}
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {extendedSlides.map((slide, idx) => (
          <div
            key={`${slide.id}-${idx}`}
            className={`w-full shrink-0 relative p-6 sm:p-10 text-white bg-gradient-to-r ${slide.bgGradient} min-h-[300px] sm:min-h-[360px] flex flex-col justify-between overflow-hidden`}
          >
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center flex-1">
              <div className="md:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-3 py-1 bg-white/15 backdrop-blur-md text-[10px] font-semibold tracking-[0.18em] uppercase border border-white/25">
                    {slide.tag}
                  </span>
                  <span className="px-2.5 py-1 bg-[#C8A77B] text-[#292326] text-[10px] font-bold tracking-[0.14em] uppercase">
                    {slide.discountBadge}
                  </span>
                </div>

                <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight leading-tight">
                  {slide.title}
                </h2>

                <p className="text-xs sm:text-sm md:text-base text-white/85 max-w-xl leading-relaxed">
                  {slide.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (onSelectCategory) onSelectCategory(slide.category);
                      toast.success(`Showing ${slide.ctaText}`);
                    }}
                    className="px-6 py-3 bg-[#FCF9F6] hover:bg-[#F9EDEF] text-[#292326] font-semibold text-xs tracking-[0.16em] uppercase transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <span>{slide.ctaText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyCoupon(slide.couponCode)}
                    className="px-4 py-3 bg-black/25 hover:bg-black/40 border border-white/30 text-white font-mono text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
                    title="Copy privilege code"
                  >
                    <Tag className="w-3.5 h-3.5 text-[#C8A77B]" />
                    <span>{slide.couponCode}</span>
                  </button>
                </div>
              </div>

              <div className="hidden md:flex md:col-span-4 justify-end">
                <div className="relative w-52 h-64 lg:w-60 lg:h-72 overflow-hidden shadow-2xl border border-white/25 bg-black/20">
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-center pt-5 mt-4 border-t border-white/15">
              <div className="flex items-center gap-2">
                {bannerSlides.map((_, dotIdx) => (
                  <button
                    key={dotIdx}
                    type="button"
                    onClick={() => {
                      setIsTransitioning(true);
                      setCurrentSlide(dotIdx);
                    }}
                    className={`h-1.5 transition-all duration-300 cursor-pointer ${
                      activeDotIndex === dotIdx ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
                    }`}
                    aria-label={`Go to slide ${dotIdx + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handlePrev}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 hover:bg-white text-slateText-main flex items-center justify-center shadow-soft-md opacity-0 group-hover:opacity-100 transition-all z-20 cursor-pointer"
        aria-label="Previous Slide"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={handleNext}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 hover:bg-white text-slateText-main flex items-center justify-center shadow-soft-md opacity-0 group-hover:opacity-100 transition-all z-20 cursor-pointer"
        aria-label="Next Slide"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};

export default HeroBannerCarousel;
