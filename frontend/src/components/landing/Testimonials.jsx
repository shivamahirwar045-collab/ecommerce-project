import React, { useState, useEffect } from 'react';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';

export const Testimonials = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const testimonials = [
    {
      name: 'Meera Kapoor',
      location: 'Mumbai',
      piece: 'Royal Banarasi Silk Zari Woven Saree',
      text: 'The weave, drape, and subtle gold zari work exceeded every expectation. It arrived impeccably boxed and felt truly couture from the first touch.',
    },
    {
      name: 'Rhea Malhotra',
      location: 'New Delhi',
      piece: 'Embroidered Anarkali Kurta Set',
      text: 'La Primorà captures effortless femininity. The rayon falls with such grace and the needlework around the neckline is genuinely heirloom quality.',
    },
    {
      name: 'Aisha Deshmukh',
      location: 'Bengaluru',
      piece: 'Floral Tiered Bohemian Chiffon Maxi Dress',
      text: 'Breathable cotton lining, luminous chiffon, and a silhouette that moves beautifully. Easily my most complimented piece this season.',
    },
    {
      name: 'Naina Singhania',
      location: 'Jaipur',
      piece: 'Kanjivaram Pure Zari Festive Silk Saree',
      text: 'Authentic craftsmanship with modern restraint. Customer concierge helped me choose the perfect shade over WhatsApp in minutes.',
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  const current = testimonials[currentIndex];

  return (
    <section className="py-16 sm:py-24 bg-[#F9EDEF]/60 border-y border-surface-border">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-[11px] tracking-[0.22em] uppercase font-semibold text-brand-600 mb-3">
          Client Reflections
        </p>

        <div className="flex justify-center gap-1 mb-6">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} className="w-4 h-4 fill-warm-500 text-warm-500" />
          ))}
        </div>

        <blockquote className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal text-slateText-main leading-snug italic min-h-[120px] flex items-center justify-center">
          &ldquo;{current.text}&rdquo;
        </blockquote>

        <div className="mt-6 space-y-1">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-slateText-main">
            {current.name} — {current.location}
          </p>
          <p className="text-xs text-slateText-muted">
            Verified Collector • {current.piece}
          </p>
        </div>

        <div className="flex items-center justify-center gap-4 mt-8">
          <button
            type="button"
            onClick={() => setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)}
            aria-label="Previous testimonial"
            className="w-9 h-9 border border-surface-border bg-white hover:border-brand-500 text-slateText-main flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Testimonial ${idx + 1}`}
                className={`h-1.5 transition-all cursor-pointer ${
                  idx === currentIndex ? 'w-6 bg-brand-500' : 'w-1.5 bg-surface-border'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCurrentIndex((prev) => (prev + 1) % testimonials.length)}
            aria-label="Next testimonial"
            className="w-9 h-9 border border-surface-border bg-white hover:border-brand-500 text-slateText-main flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
