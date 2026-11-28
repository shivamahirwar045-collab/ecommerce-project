import React, { useState, useEffect, useRef } from 'react';
import {
  Store,
  Save,
  UploadCloud,
  Globe,
  Mail,
  Phone,
  Building,
  Clock,
  Instagram,
  Facebook,
  MessageCircle,
  ExternalLink,
  Copy,
  AlertCircle,
  Lock,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { settingsService } from '../../services/settingsService';
import { productService } from '../../services/productService';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { LaPrimoraLogo } from '../../components/common/KiaanLogo';

export const StoreSettings = () => {
  const toast = useToast();
  const { refreshSettings } = useStore();
  const fileInputRef = useRef(null);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [logoUrl, setLogoUrl] = useState(null);

  const [formData, setFormData] = useState({
    storeName: 'La Primorà',
    storeTagline: 'Style That Speaks Louder',
    storeUrl: 'https://laprimora.com',
    supportEmail: 'concierge@laprimora.com',
    supportPhone: '+91 98765 43210',
    supportHours: 'Mon - Sat: 10:00 AM - 8:00 PM IST',
    address: 'Kala Ghoda Atelier, Fort, Mumbai 400001',
    currency: 'INR (₹)',
    timezone: 'Asia/Kolkata (IST - UTC+5:30)',
    gstin: '29AAAAA0000A1Z5',
    pan: 'AAACK9012M',
    returnWindow: '7 Days Instant Exchange',
    freeShippingThreshold: 999,
    storeStatus: 'Online',
    socials: {
      instagram: 'https://instagram.com/laprimoraboutique',
      whatsapp: '+91 98765 43210',
      facebook: 'https://facebook.com/laprimoraboutique',
    }
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await settingsService.getSettings();
        if (res.success && res.data) {
          localStorage.removeItem('kiaan_store_custom_logo');
          if (res.data.logoUrl !== undefined) {
            setLogoUrl(res.data.logoUrl || null);
          }
          setFormData(prev => ({
            ...prev,
            ...res.data,
            socials: { ...prev.socials, ...(res.data.socials || {}) },
            storeName: res.data.storeName || prev.storeName,
            storeTagline: res.data.storeTagline || prev.storeTagline,
          }));
        }
      } catch (err) {
        toast.error('Failed to load store settings');
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setIsDirty(true);
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSocialChange = (key, val) => {
    setIsDirty(true);
    setFormData(prev => ({
      ...prev,
      socials: { ...prev.socials, [key]: val }
    }));
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file (PNG, JPG, WebP)');
      return;
    }
    const res = await productService.uploadImage(file);
    if (res.success && res.url) {
      setLogoUrl(res.url);
      setIsDirty(true);
      toast.success('Official brand logo uploaded. Click Save Settings to persist.');
    } else {
      toast.error(res.message || 'Logo upload failed');
    }
    e.target.value = '';
  };

  const handleResetLogo = () => {
    setLogoUrl(null);
    localStorage.removeItem('kiaan_store_custom_logo');
    if (fileInputRef.current) fileInputRef.current.value = '';
    setIsDirty(true);
    toast.info('Restored official La Primorà logo. Click Save Settings to persist.');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(formData.storeUrl);
    toast.success('Boutique URL copied to clipboard');
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    try {
      setSaving(true);
      const res = await settingsService.updateSettings({
        ...formData,
        logoUrl: logoUrl || null,
      });
      if (res.success) {
        setIsDirty(false);
        await refreshSettings();
        toast.success('Boutique profile & settings saved');
      } else {
        toast.error(res.message || 'Failed to save store settings');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save store settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-7 animate-fade-in pb-12">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleLogoUpload}
        accept="image/png, image/jpeg, image/webp, image/svg+xml"
        className="hidden"
      />

      <PageHeader
        title="Boutique Profile & Settings"
        subtitle="Manage La Primorà identity, contact channels, tax details, and public storefront status"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Settings' }, { label: 'Store Settings' }]}
      >
        <div className="flex items-center gap-2.5">
          {isDirty && (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warm-50 text-warm-700 border border-warm-200 text-xs font-semibold">
              <AlertCircle className="w-3.5 h-3.5" /> Unsaved changes
            </span>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold shadow-brand-glow transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-soft-sm space-y-5">
            <div className="flex items-center justify-between border-b border-surface-border pb-3.5">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-brand-500" />
                <h3 className="text-sm font-bold text-slateText-main">Brand Identity &amp; Visuals</h3>
              </div>
              <span className="text-[10px] font-semibold uppercase text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-full border border-brand-200">
                Live Boutique
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#FCF9F6] border border-surface-border flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="h-14 px-2.5 rounded-xl bg-white flex items-center justify-center border border-surface-border overflow-hidden">
                  {logoUrl ? (
                    <img src={logoUrl} alt="Uploaded Brand Logo" className="h-10 w-auto object-contain" />
                  ) : (
                    <LaPrimoraLogo size="sm" />
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slateText-main flex items-center gap-2">
                    <span>Official Brand Logo</span>
                    {logoUrl && (
                      <span className="px-2 py-0.5 rounded bg-emeraldGreen-50 text-emeraldGreen-700 text-[9px] font-bold">
                        Custom Active
                      </span>
                    )}
                  </h4>
                  <p className="text-[10px] text-slateText-muted mt-0.5">Preserved official La Primorà lockup</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-surface-muted text-slateText-main border border-surface-border text-xs font-semibold shrink-0 cursor-pointer flex items-center gap-1.5"
                >
                  <UploadCloud className="w-3.5 h-3.5 text-brand-500" />
                  <span>Change Logo</span>
                </button>
                {logoUrl && (
                  <button
                    type="button"
                    onClick={handleResetLogo}
                    className="p-1.5 rounded-xl text-slateText-muted hover:text-roseDanger-600 hover:bg-roseDanger-50 cursor-pointer"
                    title="Restore official La Primorà logo"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">
                  Boutique Name *
                </label>
                <input
                  type="text"
                  name="storeName"
                  value={formData.storeName}
                  onChange={handleChange}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs font-semibold outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">
                  Brand Tagline
                </label>
                <input
                  type="text"
                  name="storeTagline"
                  value={formData.storeTagline}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs font-semibold outline-none focus:border-brand-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">
                  Public Storefront Domain
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Globe className="w-3.5 h-3.5 text-slateText-muted absolute left-3.5 top-3" />
                    <input
                      type="text"
                      name="storeUrl"
                      value={formData.storeUrl}
                      onChange={handleChange}
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] text-xs font-mono font-semibold text-slateText-main outline-none focus:border-brand-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="p-2.5 rounded-xl border border-surface-border bg-white hover:bg-surface-muted text-slateText-muted cursor-pointer"
                    title="Copy Store URL"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-soft-sm space-y-5">
            <div className="flex items-center justify-between border-b border-surface-border pb-3.5">
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-emeraldGreen-600" />
                <h3 className="text-sm font-bold text-slateText-main">Legal, Tax &amp; Regional Details</h3>
              </div>
              <span className="text-[10px] font-semibold text-emeraldGreen-700 bg-emeraldGreen-50 px-2.5 py-0.5 rounded-full border border-emeraldGreen-500/20">
                GSTIN Verified
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">GSTIN Number</label>
                <input
                  type="text"
                  name="gstin"
                  value={formData.gstin}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white font-mono text-xs uppercase font-bold text-slateText-main outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Business PAN</label>
                <input
                  type="text"
                  name="pan"
                  value={formData.pan}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white font-mono text-xs uppercase font-bold text-slateText-main outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Store Currency</label>
                <select
                  name="currency"
                  value={formData.currency}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] text-xs font-semibold text-slateText-main outline-none focus:border-brand-500"
                >
                  <option value="INR (₹)">₹ INR — Indian Rupee (Default)</option>
                  <option value="USD ($)">$ USD — US Dollar</option>
                  <option value="EUR (€)">€ EUR — Euro</option>
                  <option value="AED (د.إ)">د.إ AED — UAE Dirham</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Timezone &amp; Locale</label>
                <input
                  type="text"
                  name="timezone"
                  value={formData.timezone}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] text-xs font-semibold text-slateText-main outline-none focus:border-brand-500"
                />
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-soft-sm space-y-5">
            <div className="flex items-center justify-between border-b border-surface-border pb-3.5">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-brand-500" />
                <h3 className="text-sm font-bold text-slateText-main">Client Concierge &amp; Atelier Address</h3>
              </div>
              <span className="text-[10px] font-semibold text-slateText-muted">Public Contact</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Concierge Email</label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slateText-muted absolute left-3.5 top-3" />
                  <input
                    type="email"
                    name="supportEmail"
                    value={formData.supportEmail}
                    onChange={handleChange}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs font-semibold outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Concierge Phone</label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slateText-muted absolute left-3.5 top-3" />
                  <input
                    type="text"
                    name="supportPhone"
                    value={formData.supportPhone}
                    onChange={handleChange}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs font-semibold outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Operating Hours</label>
                <div className="relative">
                  <Clock className="w-3.5 h-3.5 text-slateText-muted absolute left-3.5 top-3" />
                  <input
                    type="text"
                    name="supportHours"
                    value={formData.supportHours}
                    onChange={handleChange}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs font-semibold outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Flagship Atelier Address</label>
                <textarea
                  rows={2}
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs outline-none focus:border-brand-500 leading-relaxed"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-gradient-to-br from-[#420B20] via-[#78163B] to-[#A71950] text-white shadow-soft-md space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase text-[#292326] bg-[#C8A77B] px-2.5 py-1 rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Live Boutique View
              </span>
              <span className="flex items-center gap-1.5 text-xs text-emerald-300 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> {formData.storeStatus}
              </span>
            </div>

            <div className="space-y-1.5 pt-2">
              <h4 className="font-serif text-2xl font-normal text-white">{formData.storeName}</h4>
              <p className="text-xs text-white/80 leading-relaxed">
                {formData.storeTagline}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-white/10">
                <span className="text-[10px] text-[#F2D2DD] uppercase block font-semibold">Free Delivery</span>
                <span className="font-semibold text-white">Above ₹{formData.freeShippingThreshold}</span>
              </div>
              <div className="p-3 rounded-xl bg-white/10">
                <span className="text-[10px] text-[#F2D2DD] uppercase block font-semibold">Exchanges</span>
                <span className="font-semibold text-white">{formData.returnWindow}</span>
              </div>
            </div>

            <div className="pt-2">
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 rounded-xl bg-[#FCF9F6] text-[#292326] font-semibold text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 hover:bg-[#F9EDEF] transition-colors"
              >
                <span>Preview Public Storefront</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-soft-sm space-y-4">
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <div className="flex items-center gap-2">
                <Instagram className="w-4 h-4 text-brand-500" />
                <h3 className="text-sm font-bold text-slateText-main">Social &amp; WhatsApp Channels</h3>
              </div>
              <span className="text-[10px] font-semibold text-slateText-muted">Outreach</span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-slateText-muted mb-1 flex items-center gap-1.5">
                  <Instagram className="w-3.5 h-3.5 text-brand-500" /> Instagram
                </label>
                <input
                  type="text"
                  value={formData.socials.instagram}
                  onChange={(e) => handleSocialChange('instagram', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-surface-border bg-[#FCF9F6] text-xs font-medium outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slateText-muted mb-1 flex items-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-emeraldGreen-600" /> WhatsApp Concierge
                </label>
                <input
                  type="text"
                  value={formData.socials.whatsapp}
                  onChange={(e) => handleSocialChange('whatsapp', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-surface-border bg-[#FCF9F6] text-xs font-medium outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slateText-muted mb-1 flex items-center gap-1.5">
                  <Facebook className="w-3.5 h-3.5 text-brand-600" /> Facebook
                </label>
                <input
                  type="text"
                  value={formData.socials.facebook}
                  onChange={(e) => handleSocialChange('facebook', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-surface-border bg-[#FCF9F6] text-xs font-medium outline-none focus:border-brand-500"
                />
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-soft-sm space-y-4">
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-slateText-main" />
                <h3 className="text-sm font-bold text-slateText-main">Storefront Operating Mode</h3>
              </div>
              <span className="text-[10px] font-semibold text-emeraldGreen-700 bg-emeraldGreen-50 px-2 py-0.5 rounded-full border border-emeraldGreen-500/20">
                Active
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slateText-main mb-1.5">
                Current Status
              </label>
              <select
                name="storeStatus"
                value={formData.storeStatus}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] text-xs font-semibold text-slateText-main outline-none focus:border-brand-500"
              >
                <option value="Online">Online &amp; Accepting Orders</option>
                <option value="Maintenance">Maintenance Mode (Catalog Only)</option>
                <option value="Offline">Boutique Closed / Holiday Notice</option>
              </select>
            </div>
            <p className="text-[11px] text-slateText-muted leading-relaxed">
              When Maintenance Mode is active, clients can browse pieces while payment checkout is safely paused.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoreSettings;
