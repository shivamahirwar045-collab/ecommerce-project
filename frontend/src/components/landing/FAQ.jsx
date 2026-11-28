import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

export const FAQ = () => {
  const faqs = [
    {
      q: 'How long does express delivery take across India?',
      a: 'All orders are thoughtfully inspected and dispatched within 24 hours. Metropolitan deliveries arrive within 1–2 business days, and other Indian cities within 3–4 business days via BlueDart & Delhivery Express.',
    },
    {
      q: 'What is La Primorà’s 7-day exchange & return policy?',
      a: 'We offer complimentary 7-day doorstep exchanges and returns on unworn garments with original atelier tags intact. Simply initiate a request from your Account Hub.',
    },
    {
      q: 'How should I care for Banarasi silk and embroidered pieces?',
      a: 'We recommend dry cleaning only for pure silk, zari weaves, and delicate hand-embroidered silhouettes, and storing them folded inside breathable muslin garment bags.',
    },
    {
      q: 'Do you offer complimentary shipping and Cash on Delivery?',
      a: 'Yes — enjoy complimentary express shipping on all orders above ₹999, along with secure UPI, credit/debit cards, and Cash on Delivery.',
    },
  ];

  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="py-16 sm:py-24 bg-[#FCF9F6] border-b border-surface-border">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 sm:mb-14">
          <p className="text-[11px] tracking-[0.22em] uppercase font-semibold text-brand-600 mb-2">
            Client Care
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-slateText-main tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="divide-y divide-surface-border border-y border-surface-border bg-white px-5 sm:px-8">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={i} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : i)}
                  className="w-full text-left flex items-center justify-between gap-4 text-slateText-main cursor-pointer"
                >
                  <span className="font-serif text-lg sm:text-xl font-medium">{faq.q}</span>
                  <span className="w-7 h-7 flex items-center justify-center text-brand-600 shrink-0">
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>

                {isOpen && (
                  <p className="mt-3 text-sm text-slateText-muted leading-relaxed pr-8 animate-fade-in">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
