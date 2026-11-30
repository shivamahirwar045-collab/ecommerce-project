import React from 'react';
import { Link } from 'react-router-dom';
import {
  Instagram,
  Facebook,
  Youtube,
  Globe,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';
import { LaPrimoraLogo } from '../common/KiaanLogo';
import { useStore } from '../../context/StoreContext';

const isSafeHref = (url = '') => {
  const s = String(url).trim();
  if (!s) return false;
  if (s.startsWith('/') || s.startsWith('#')) return true;
  try {
    const parsed = new URL(s);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
};

const SocialIcon = ({ platform = '' }) => {
  const p = String(platform).toLowerCase();
  if (p.includes('insta')) return <Instagram className="w-4 h-4" />;
  if (p.includes('face')) return <Facebook className="w-4 h-4" />;
  if (p.includes('you')) return <Youtube className="w-4 h-4" />;
  if (p.includes('whats')) return <MessageCircle className="w-4 h-4" />;
  return <Globe className="w-4 h-4" />;
};

export const Footer = () => {
  const { storeSettings } = useStore();

  const brandName = storeSettings?.websiteName || storeSettings?.storeName || 'La Primorà';
  const tagline = storeSettings?.storeTagline || 'Style That Speaks Louder';
  const description =
    storeSettings?.footerDescription ||
    storeSettings?.businessDescription ||
    'La Primorà — Refined silhouettes, authentic Indian craft, and effortless style.';

  const emailToShow = storeSettings?.supportEmail || storeSettings?.officialEmail || 'laprimoraclothing@gmail.com';
  const primaryPhone = storeSettings?.supportPhone;
  const alternatePhone = storeSettings?.alternatePhone;
  const whatsappNumber = storeSettings?.whatsappNumber;
  const supportHours = storeSettings?.supportHours;

  const locationParts = [
    storeSettings?.address,
    storeSettings?.city,
    storeSettings?.state,
    storeSettings?.postalCode,
    storeSettings?.country,
  ]
    .map((v) => String(v || '').trim())
    .filter(Boolean);
  const fullLocation = Array.from(new Set(locationParts)).join(', ');

  const socialsList = Array.isArray(storeSettings?.socials)
    ? storeSettings.socials.filter((s) => s && s.enabled !== false && s.url)
    : [];

  const usefulLinks =
    Array.isArray(storeSettings?.usefulLinks) && storeSettings.usefulLinks.length > 0
      ? storeSettings.usefulLinks.filter((l) => l && l.enabled !== false && l.label && isSafeHref(l.url))
      : [
          { id: 'f-1', label: 'Shop All', url: '/products' },
          { id: 'f-2', label: 'My Account & Orders', url: '/customer' },
          { id: 'f-3', label: 'Returns & Exchanges', url: '/returns' },
          { id: 'f-4', label: 'Care & FAQ', url: '#faq' },
        ];

  const copyrightLine =
    storeSettings?.copyrightText ||
    `© ${new Date().getFullYear()} ${brandName}. ${tagline}. All rights reserved.`;

  return (
    <footer className="bg-[#292326] text-[#FCF9F6] border-t border-white/10 pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-block">
              {storeSettings?.logoUrl ? (
                <img
                  src={storeSettings.logoUrl}
                  alt={brandName}
                  className="h-10 w-auto object-contain rounded"
                />
              ) : (
                <LaPrimoraLogo size="md" variant="dark" />
              )}
            </Link>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              {description}
            </p>
            <div className="space-y-2 text-xs text-white/75">
              {emailToShow && (
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#D85A83] shrink-0" />
                  <a href={`mailto:${emailToShow}`} className="hover:text-white transition-colors">
                    {emailToShow}
                  </a>
                </p>
              )}
              {primaryPhone && (
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#D85A83] shrink-0" />
                  <span>
                    {primaryPhone}
                    {alternatePhone ? ` / ${alternatePhone}` : ''}
                    {supportHours ? ` (${supportHours})` : ''}
                  </span>
                </p>
              )}
              {whatsappNumber && (
                <p className="flex items-center gap-2">
                  <MessageCircle className="w-3.5 h-3.5 text-[#D85A83] shrink-0" />
                  <span>WhatsApp: {whatsappNumber}</span>
                </p>
              )}
              {fullLocation && (
                <p className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#D85A83] shrink-0" />
                  <span>{fullLocation}</span>
                </p>
              )}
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

          {/* Client Services / Useful Links */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#C8A77B]">
              Useful Links
            </h4>
            <ul className="space-y-2.5 text-sm text-white/75">
              {usefulLinks.map((lnk) => (
                <li key={lnk.id || lnk.label}>
                  {lnk.url.startsWith('/') ? (
                    <Link to={lnk.url} className="hover:text-white transition-colors">
                      {lnk.label}
                    </Link>
                  ) : lnk.url.startsWith('#') ? (
                    <a href={lnk.url} className="hover:text-white transition-colors">
                      {lnk.label}
                    </a>
                  ) : (
                    <a
                      href={lnk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors inline-flex items-center gap-1"
                    >
                      <span>{lnk.label}</span>
                      <ExternalLink className="w-3 h-3 opacity-70" />
                    </a>
                  )}
                </li>
              ))}
              <li>
                <Link to="/login" className="hover:text-white transition-colors inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D85A83]" />
                  <span>Sign In / Atelier Portal</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect & Socials */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#C8A77B]">
              Connect With {brandName}
            </h4>
            <p className="text-xs text-white/70 leading-relaxed">
              Official store:{' '}
              <a
                href={isSafeHref(storeSettings?.storeUrl) ? storeSettings.storeUrl : 'https://laprimora.in'}
                className="text-white hover:underline"
              >
                {storeSettings?.storeUrl || 'https://laprimora.in'}
              </a>
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {socialsList.map((soc) => {
                const safeUrl = isSafeHref(soc.url)
                  ? soc.url
                  : String(soc.platform).toLowerCase().includes('whats')
                  ? `https://wa.me/${String(soc.url).replace(/[^\d]/g, '')}`
                  : null;
                if (!safeUrl) return null;
                return (
                  <a
                    key={soc.id || `${soc.platform}-${soc.url}`}
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={soc.label || soc.platform}
                    aria-label={soc.label || soc.platform}
                    className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:bg-white hover:text-[#292326] transition-colors"
                  >
                    <SocialIcon platform={soc.platform} />
                  </a>
                );
              })}
              {emailToShow && (
                <a
                  href={`mailto:${emailToShow}`}
                  className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:bg-white hover:text-[#292326] transition-colors"
                  aria-label="Email Support"
                >
                  <Mail className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-white/60">
          <p>{copyrightLine}</p>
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
