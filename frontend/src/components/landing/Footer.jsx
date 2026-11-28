import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';
import { LaPrimoraLogo } from '../common/KiaanLogo';

export const Footer = () => {
  return (
    <footer className="bg-[#292326] text-[#FCF9F6] border-t border-white/10 pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-block">
              <LaPrimoraLogo size="md" variant="dark" />
            </Link>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              La Primorà is a contemporary luxury fashion house celebrating refined craftsmanship, luminous textiles, and style that speaks louder.
            </p>
            <div className="space-y-2 text-xs text-white/75">
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#D85A83]" />
                <a href="mailto:concierge@laprimora.com" className="hover:text-white transition-colors">
                  concierge@laprimora.com
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#D85A83]" />
                <span>+91 98765 43210 (Mon – Sat, 10 AM – 8 PM)</span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#D85A83]" />
                <span>Kala Ghoda Atelier, Fort, Mumbai 400001</span>
              </p>
            </div>
          </div>

          {/* Shop Links */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#C8A77B]">
              Boutique
            </h4>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li><a href="#new-arrivals" className="hover:text-white transition-colors">New Arrivals</a></li>
              <li><Link to="/products" className="hover:text-white transition-colors">Shop All</Link></li>
              <li><Link to="/products?category=Women%27s%20Ethnic" className="hover:text-white transition-colors">Ethnic Couture</Link></li>
              <li><Link to="/products?category=Women%27s%20Western" className="hover:text-white transition-colors">Western Silhouettes</Link></li>
              <li><Link to="/offers/sarees" className="hover:text-white transition-colors">Seasonal Offers</Link></li>
            </ul>
          </div>

          {/* Maison Links */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#C8A77B]">
              Client Services
            </h4>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li><Link to="/customer" className="hover:text-white transition-colors">My Account &amp; Orders</Link></li>
              <li><Link to="/returns" className="hover:text-white transition-colors">Returns &amp; Exchanges</Link></li>
              <li><a href="#faq" className="hover:text-white transition-colors">Care &amp; Sizing Guide</a></li>
              <li><a href="#brand-story" className="hover:text-white transition-colors">Our Atelier Story</a></li>
              <li><Link to="/login" className="hover:text-white transition-colors inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#D85A83]" />
                <span>Sign In / Atelier Portal</span>
              </Link></li>
            </ul>
          </div>

          {/* Atelier Promise */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#C8A77B]">
              Follow the Maison
            </h4>
            <p className="text-xs text-white/70 leading-relaxed">
              Tag <strong className="text-white">#LaPrimoraStyle</strong> to be featured in our seasonal lookbook gallery.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="#social-gallery"
                className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:bg-white hover:text-[#292326] transition-colors"
                aria-label="Instagram Gallery"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="mailto:concierge@laprimora.com"
                className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:bg-white hover:text-[#292326] transition-colors"
                aria-label="Email Concierge"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-white/60">
          <p>&copy; {new Date().getFullYear()} La Primorà. Style That Speaks Louder. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#faq" className="hover:text-white transition-colors">Shipping Policy</a>
            <a href="#faq" className="hover:text-white transition-colors">Returns &amp; Care</a>
            <Link to="/login" className="hover:text-white transition-colors">Account</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
