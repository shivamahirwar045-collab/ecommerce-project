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
  ExternalLink,
  Copy,
  AlertCircle,
  Lock,
  RotateCcw,
  Sparkles,
  Plus,
  Trash2,
  Link2,
  Bell,
  Megaphone,
  CheckCircle2,
  X,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { settingsService } from '../../services/settingsService';
import { productService } from '../../services/productService';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { LaPrimoraLogo } from '../../components/common/KiaanLogo';

const SOCIAL_PLATFORMS = [
  'Instagram',
  'Facebook',
  'YouTube',
  'Pinterest',
  'WhatsApp',
  'X (Twitter)',
  'Other',
];

const EMAIL_PREF_OPTIONS = [
  { key: 'welcomeEmail', label: 'Customer Welcome Email', desc: 'Sent after successful customer registration' },
  { key: 'orderConfirmation', label: 'Order Confirmation Email', desc: 'Sent when an order is created with items & payable total' },
  { key: 'paymentConfirmation', label: 'Payment Verification Email', desc: 'Sent only after genuine Razorpay capture or Admin UPI verification' },
  { key: 'orderCancellation', label: 'Order Cancellation Email', desc: 'Sent when an order is cancelled' },
  { key: 'returnRefund', label: 'Return & Refund Emails', desc: 'Sent on return approval/rejection/completion and confirmed refunds' },
];

const EMPTY_FORM = {
  storeName: 'La Primorà',
  websiteName: 'La Primorà',
  storeTagline: 'Style That Speaks Louder',
  businessDescription: '',
  storeUrl: 'https://laprimora.in',
  logoUrl: null,
  faviconUrl: null,
  officialEmail: 'laprimoraclothing@gmail.com',
  supportEmail: '',
  supportPhone: '',
  alternatePhone: '',
  whatsappNumber: '',
  supportHours: '',
  supportInfo: '',
  country: 'India',
  state: '',
  city: '',
  postalCode: '',
  address: '',
  currency: 'INR',
  timezone: 'Asia/Kolkata',
  gstin: '',
  pan: '',
  returnWindow: '7 Days Instant Exchange',
  freeShippingThreshold: 999,
  storeStatus: 'Online',
  announcementText: '',
  maintenanceMessage: '',
  footerDescription: '',
  copyrightText: '',
  socials: [],
  usefulLinks: [],
  emailPreferences: {
    welcomeEmail: true,
    orderConfirmation: true,
    paymentConfirmation: true,
    orderCancellation: true,
    returnRefund: true,
  },
};

export const StoreSettings = () => {
  const toast = useToast();
  const { refreshSettings } = useStore();
  const logoInputRef = useRef(null);
  const faviconInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [emailConfigStatus, setEmailConfigStatus] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const res = await settingsService.getSettings();
        if (res.success && res.data) {
          const d = res.data;
          setEmailConfigStatus(d.emailConfigStatus || null);
          setFormData({
            ...EMPTY_FORM,
            ...d,
            websiteName: d.websiteName || d.storeName || 'La Primorà',
            storeUrl: d.storeUrl || 'https://laprimora.in',
            officialEmail: d.officialEmail || 'laprimoraclothing@gmail.com',
            supportEmail: d.supportEmail || '',
            supportPhone: d.supportPhone || '',
            alternatePhone: d.alternatePhone || '',
            whatsappNumber: d.whatsappNumber || '',
            supportHours: d.supportHours || '',
            supportInfo: d.supportInfo || '',
            businessDescription: d.businessDescription || '',
            country: d.country || 'India',
            state: d.state || '',
            city: d.city || '',
            postalCode: d.postalCode || '',
            address: d.address || '',
            gstin: d.gstin || '',
            pan: d.pan || '',
            announcementText: d.announcementText || '',
            maintenanceMessage: d.maintenanceMessage || '',
            footerDescription: d.footerDescription || '',
            copyrightText: d.copyrightText || '',
            logoUrl: d.logoUrl || null,
            faviconUrl: d.faviconUrl || null,
            socials: Array.isArray(d.socials) ? d.socials : [],
            usefulLinks: Array.isArray(d.usefulLinks) ? d.usefulLinks : [],
            emailPreferences: {
              ...EMPTY_FORM.emailPreferences,
              ...(d.emailPreferences || {}),
            },
          });
        } else if (!res.success) {
          toast.error(res.message || 'Failed to load store settings');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setIsDirty(true);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const clearOptionalField = (fieldName) => {
    setIsDirty(true);
    setFormData((prev) => ({ ...prev, [fieldName]: fieldName === 'logoUrl' || fieldName === 'faviconUrl' ? null : '' }));
  };

  const handleImageUpload = async (e, targetField) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file (PNG, JPG, WebP)');
      e.target.value = '';
      return;
    }
    const res = await productService.uploadImage(file);
    if (res.success && res.url) {
      setFormData((prev) => ({ ...prev, [targetField]: res.url }));
      setIsDirty(true);
      toast.success('Image uploaded. Click Save Settings to apply.');
    } else {
      toast.error(res.message || 'Image upload failed');
    }
    e.target.value = '';
  };

  // Dynamic Social Media Entries
  const handleAddSocial = () => {
    setIsDirty(true);
    setFormData((prev) => ({
      ...prev,
      socials: [
        ...prev.socials,
        { id: `soc-${Date.now()}`, platform: 'Instagram', label: 'Instagram', url: '', enabled: true },
      ],
    }));
  };

  const handleUpdateSocial = (idx, key, val) => {
    setIsDirty(true);
    setFormData((prev) => ({
      ...prev,
      socials: prev.socials.map((item, i) => (i === idx ? { ...item, [key]: val } : item)),
    }));
  };

  const handleRemoveSocial = (idx) => {
    setIsDirty(true);
    setFormData((prev) => ({
      ...prev,
      socials: prev.socials.filter((_, i) => i !== idx),
    }));
  };

  // Dynamic Useful Links Entries
  const handleAddUsefulLink = () => {
    setIsDirty(true);
    setFormData((prev) => ({
      ...prev,
      usefulLinks: [
        ...prev.usefulLinks,
        { id: `lnk-${Date.now()}`, label: '', url: '/', enabled: true },
      ],
    }));
  };

  const handleUpdateUsefulLink = (idx, key, val) => {
    setIsDirty(true);
    setFormData((prev) => ({
      ...prev,
      usefulLinks: prev.usefulLinks.map((item, i) => (i === idx ? { ...item, [key]: val } : item)),
    }));
  };

  const handleRemoveUsefulLink = (idx) => {
    setIsDirty(true);
    setFormData((prev) => ({
      ...prev,
      usefulLinks: prev.usefulLinks.filter((_, i) => i !== idx),
    }));
  };

  const handleToggleEmailPref = (key) => {
    setIsDirty(true);
    setFormData((prev) => ({
      ...prev,
      emailPreferences: {
        ...prev.emailPreferences,
        [key]: !prev.emailPreferences[key],
      },
    }));
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(formData.storeUrl || 'https://laprimora.in');
    toast.success('Official URL copied to clipboard');
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!formData.storeName?.trim() || formData.storeName.trim().length < 2) {
      toast.error('Business / Store Name must be at least 2 characters.');
      return;
    }

    const cleanSocials = (formData.socials || []).filter((s) => s.url?.trim());
    const cleanLinks = (formData.usefulLinks || []).filter((l) => l.label?.trim() && l.url?.trim());

    try {
      setSaving(true);
      const payload = {
        storeName: formData.storeName.trim(),
        websiteName: formData.websiteName?.trim() || null,
        storeTagline: formData.storeTagline?.trim() || null,
        businessDescription: formData.businessDescription?.trim() || null,
        storeUrl: formData.storeUrl?.trim() || null,
        logoUrl: formData.logoUrl || null,
        faviconUrl: formData.faviconUrl || null,
        officialEmail: formData.officialEmail?.trim() || null,
        supportEmail: formData.supportEmail?.trim() || null,
        supportPhone: formData.supportPhone?.trim() || null,
        alternatePhone: formData.alternatePhone?.trim() || null,
        whatsappNumber: formData.whatsappNumber?.trim() || null,
        supportHours: formData.supportHours?.trim() || null,
        supportInfo: formData.supportInfo?.trim() || null,
        country: formData.country?.trim() || null,
        state: formData.state?.trim() || null,
        city: formData.city?.trim() || null,
        postalCode: formData.postalCode?.trim() || null,
        address: formData.address?.trim() || null,
        currency: formData.currency || 'INR',
        timezone: formData.timezone || 'Asia/Kolkata',
        gstin: formData.gstin?.trim() || null,
        pan: formData.pan?.trim() || null,
        returnWindow: formData.returnWindow?.trim() || null,
        freeShippingThreshold: Number(formData.freeShippingThreshold || 0),
        storeStatus: formData.storeStatus || 'Online',
        announcementText: formData.announcementText?.trim() || null,
        maintenanceMessage: formData.maintenanceMessage?.trim() || null,
        footerDescription: formData.footerDescription?.trim() || null,
        copyrightText: formData.copyrightText?.trim() || null,
        socials: cleanSocials,
        usefulLinks: cleanLinks,
        emailPreferences: formData.emailPreferences,
      };

      const res = await settingsService.updateSettings(payload);
      if (res.success && res.data) {
        setIsDirty(false);
        setFormData((prev) => ({
          ...prev,
          socials: res.data.socials || cleanSocials,
          usefulLinks: res.data.usefulLinks || cleanLinks,
        }));
        if (res.data.emailConfigStatus) {
          setEmailConfigStatus(res.data.emailConfigStatus);
        }
        await refreshSettings();
        toast.success('Business information & store settings saved');
      } else {
        toast.error(res.message || 'Failed to save store settings');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-7 animate-fade-in pb-12">
      <input
        type="file"
        ref={logoInputRef}
        onChange={(e) => handleImageUpload(e, 'logoUrl')}
        accept="image/png, image/jpeg, image/webp, image/svg+xml"
        className="hidden"
      />
      <input
        type="file"
        ref={faviconInputRef}
        onChange={(e) => handleImageUpload(e, 'faviconUrl')}
        accept="image/png, image/jpeg, image/webp, image/x-icon, image/svg+xml"
        className="hidden"
      />

      <PageHeader
        title="Business Info & Store Settings"
        subtitle="Add, update, enable, or remove domain, contact, address, social, footer, and notification details"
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
            disabled={saving || loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold shadow-brand-glow transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
          </button>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. General Business Information & Branding */}
          <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-soft-sm space-y-5">
            <div className="flex items-center justify-between border-b border-surface-border pb-3.5">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-brand-500" />
                <h3 className="text-sm font-bold text-slateText-main">1. General Business &amp; Domain Info</h3>
              </div>
              <span className="text-[10px] font-semibold uppercase text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-full border border-brand-200">
                Branding
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-[#FCF9F6] border border-surface-border flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-12 px-2 rounded-lg bg-white flex items-center justify-center border border-surface-border overflow-hidden shrink-0">
                    {formData.logoUrl ? (
                      <img src={formData.logoUrl} alt="Logo" className="h-9 w-auto object-contain" />
                    ) : (
                      <LaPrimoraLogo size="sm" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slateText-main">Brand Logo</p>
                    <p className="text-[10px] text-slateText-muted truncate">
                      {formData.logoUrl ? 'Custom image active' : 'Default La Primorà lockup'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-surface-border hover:bg-surface-muted text-[11px] font-semibold cursor-pointer flex items-center gap-1"
                  >
                    <UploadCloud className="w-3.5 h-3.5 text-brand-500" />
                    <span>Upload</span>
                  </button>
                  {formData.logoUrl && (
                    <button
                      type="button"
                      onClick={() => clearOptionalField('logoUrl')}
                      className="p-1.5 rounded-lg text-roseDanger-600 hover:bg-roseDanger-50 cursor-pointer"
                      title="Remove custom logo"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FCF9F6] border border-surface-border flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-12 w-12 rounded-lg bg-white flex items-center justify-center border border-surface-border overflow-hidden shrink-0">
                    <img
                      src={formData.faviconUrl || '/images/la-primora-logo.jpg'}
                      alt="Favicon"
                      className="h-8 w-8 object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slateText-main">Site Favicon</p>
                    <p className="text-[10px] text-slateText-muted truncate">
                      {formData.faviconUrl ? 'Custom favicon' : 'Default icon'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => faviconInputRef.current?.click()}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-surface-border hover:bg-surface-muted text-[11px] font-semibold cursor-pointer flex items-center gap-1"
                  >
                    <UploadCloud className="w-3.5 h-3.5 text-brand-500" />
                    <span>Upload</span>
                  </button>
                  {formData.faviconUrl && (
                    <button
                      type="button"
                      onClick={() => clearOptionalField('faviconUrl')}
                      className="p-1.5 rounded-lg text-roseDanger-600 hover:bg-roseDanger-50 cursor-pointer"
                      title="Remove custom favicon"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Business / Store Name *</label>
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
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Website Name</label>
                <input
                  type="text"
                  name="websiteName"
                  value={formData.websiteName}
                  onChange={handleChange}
                  placeholder="La Primorà"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs font-semibold outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Official Domain URL</label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Globe className="w-3.5 h-3.5 text-slateText-muted absolute left-3.5 top-3" />
                    <input
                      type="text"
                      name="storeUrl"
                      value={formData.storeUrl}
                      onChange={handleChange}
                      placeholder="https://laprimora.in"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] text-xs font-mono font-semibold text-slateText-main outline-none focus:border-brand-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="p-2.5 rounded-xl border border-surface-border bg-white hover:bg-surface-muted text-slateText-muted cursor-pointer"
                    title="Copy URL"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Brand Tagline</label>
                <input
                  type="text"
                  name="storeTagline"
                  value={formData.storeTagline}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs font-semibold outline-none focus:border-brand-500"
                />
              </div>

              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slateText-main">Business Description</label>
                  {formData.businessDescription && (
                    <button
                      type="button"
                      onClick={() => clearOptionalField('businessDescription')}
                      className="text-[11px] text-roseDanger-600 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <textarea
                  rows={2}
                  name="businessDescription"
                  value={formData.businessDescription}
                  onChange={handleChange}
                  placeholder="Describe your brand story for SEO and storefront..."
                  className="w-full px-3.5 py-2 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs outline-none focus:border-brand-500"
                />
              </div>
            </div>
          </div>

          {/* 2. Contact & Support Information */}
          <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-soft-sm space-y-5">
            <div className="flex items-center justify-between border-b border-surface-border pb-3.5">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-brand-500" />
                <h3 className="text-sm font-bold text-slateText-main">2. Contact &amp; Customer Support Details</h3>
              </div>
              <span className="text-[10px] font-semibold text-slateText-muted">Leave optional fields empty to hide</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Official Business Email</label>
                <input
                  type="email"
                  name="officialEmail"
                  value={formData.officialEmail}
                  onChange={handleChange}
                  placeholder="laprimoraclothing@gmail.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs font-semibold outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slateText-main">Customer Support Email</label>
                  {formData.supportEmail && (
                    <button type="button" onClick={() => clearOptionalField('supportEmail')} className="text-[10px] text-roseDanger-600 hover:underline cursor-pointer">
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="email"
                  name="supportEmail"
                  value={formData.supportEmail}
                  onChange={handleChange}
                  placeholder="laprimoraclothing@gmail.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs font-semibold outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slateText-main">Primary Contact Number</label>
                  {formData.supportPhone && (
                    <button type="button" onClick={() => clearOptionalField('supportPhone')} className="text-[10px] text-roseDanger-600 hover:underline cursor-pointer">
                      Remove
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slateText-muted absolute left-3.5 top-3" />
                  <input
                    type="text"
                    name="supportPhone"
                    value={formData.supportPhone}
                    onChange={handleChange}
                    placeholder="Optional contact number"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs font-semibold outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slateText-main">Alternate Phone</label>
                  {formData.alternatePhone && (
                    <button type="button" onClick={() => clearOptionalField('alternatePhone')} className="text-[10px] text-roseDanger-600 hover:underline cursor-pointer">
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  name="alternatePhone"
                  value={formData.alternatePhone}
                  onChange={handleChange}
                  placeholder="Optional alternate number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs font-semibold outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slateText-main">WhatsApp Number</label>
                  {formData.whatsappNumber && (
                    <button type="button" onClick={() => clearOptionalField('whatsappNumber')} className="text-[10px] text-roseDanger-600 hover:underline cursor-pointer">
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  name="whatsappNumber"
                  value={formData.whatsappNumber}
                  onChange={handleChange}
                  placeholder="Optional WhatsApp number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs font-semibold outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slateText-main">Support Availability Hours</label>
                  {formData.supportHours && (
                    <button type="button" onClick={() => clearOptionalField('supportHours')} className="text-[10px] text-roseDanger-600 hover:underline cursor-pointer">
                      Remove
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Clock className="w-3.5 h-3.5 text-slateText-muted absolute left-3.5 top-3" />
                  <input
                    type="text"
                    name="supportHours"
                    value={formData.supportHours}
                    onChange={handleChange}
                    placeholder="e.g. Mon - Sat, 10 AM - 7 PM IST"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs font-semibold outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slateText-main">Additional Customer Support Info</label>
                  {formData.supportInfo && (
                    <button type="button" onClick={() => clearOptionalField('supportInfo')} className="text-[10px] text-roseDanger-600 hover:underline cursor-pointer">
                      Remove
                    </button>
                  )}
                </div>
                <textarea
                  rows={2}
                  name="supportInfo"
                  value={formData.supportInfo}
                  onChange={handleChange}
                  placeholder="Optional instructions shown inside Client Concierge..."
                  className="w-full px-3.5 py-2 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs outline-none focus:border-brand-500"
                />
              </div>
            </div>
          </div>

          {/* 3. Business Address & Tax / Regional */}
          <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-soft-sm space-y-5">
            <div className="flex items-center justify-between border-b border-surface-border pb-3.5">
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-emeraldGreen-600" />
                <h3 className="text-sm font-bold text-slateText-main">3. Business Address, Legal &amp; Regional</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsDirty(true);
                  setFormData((prev) => ({ ...prev, address: '', city: '', state: '', postalCode: '' }));
                }}
                className="text-[11px] font-semibold text-roseDanger-600 hover:underline cursor-pointer"
              >
                Clear Address
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Country</label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] text-xs font-semibold outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">State</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="Optional state"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] text-xs font-semibold outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Optional city"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] text-xs font-semibold outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Postal Code</label>
                <input
                  type="text"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleChange}
                  placeholder="Optional PIN code"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] text-xs font-semibold outline-none focus:border-brand-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Full Business Address</label>
                <textarea
                  rows={2}
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Leave blank if storefront operates online without a public street address"
                  className="w-full px-3.5 py-2 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">GSTIN (Optional)</label>
                <input
                  type="text"
                  name="gstin"
                  value={formData.gstin}
                  onChange={handleChange}
                  placeholder="Optional GSTIN"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] font-mono text-xs uppercase font-bold outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Business PAN (Optional)</label>
                <input
                  type="text"
                  name="pan"
                  value={formData.pan}
                  onChange={handleChange}
                  placeholder="Optional PAN"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] font-mono text-xs uppercase font-bold outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Currency</label>
                <select
                  name="currency"
                  value={formData.currency}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] text-xs font-semibold outline-none focus:border-brand-500"
                >
                  <option value="INR">₹ INR — Indian Rupee (India)</option>
                  <option value="USD">$ USD — US Dollar</option>
                  <option value="EUR">€ EUR — Euro</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">Timezone</label>
                <input
                  type="text"
                  name="timezone"
                  value={formData.timezone}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] text-xs font-semibold outline-none focus:border-brand-500"
                />
              </div>
            </div>
          </div>

          {/* 4. Dynamic Footer Information & Useful Links */}
          <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-soft-sm space-y-5">
            <div className="flex items-center justify-between border-b border-surface-border pb-3.5">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-brand-500" />
                <h3 className="text-sm font-bold text-slateText-main">4. Footer Information &amp; Useful Links</h3>
              </div>
              <button
                type="button"
                onClick={handleAddUsefulLink}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 border border-brand-200 text-xs font-semibold cursor-pointer hover:bg-brand-100"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Link</span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slateText-main">Footer Description</label>
                  {formData.footerDescription && (
                    <button type="button" onClick={() => clearOptionalField('footerDescription')} className="text-[10px] text-roseDanger-600 hover:underline cursor-pointer">
                      Remove
                    </button>
                  )}
                </div>
                <textarea
                  rows={2}
                  name="footerDescription"
                  value={formData.footerDescription}
                  onChange={handleChange}
                  placeholder="Short brand description displayed in website footer..."
                  className="w-full px-3.5 py-2 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slateText-main">Copyright Text</label>
                  {formData.copyrightText && (
                    <button type="button" onClick={() => clearOptionalField('copyrightText')} className="text-[10px] text-roseDanger-600 hover:underline cursor-pointer">
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  name="copyrightText"
                  value={formData.copyrightText}
                  onChange={handleChange}
                  placeholder={`© ${new Date().getFullYear()} La Primorà. All rights reserved.`}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-xs font-medium outline-none focus:border-brand-500"
                />
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slateText-main">Footer Useful Links</p>
                {formData.usefulLinks.length === 0 ? (
                  <p className="text-xs text-slateText-muted bg-[#FCF9F6] p-3 rounded-xl border border-surface-border">
                    No custom footer links added. Click &ldquo;Add Link&rdquo; above to add links.
                  </p>
                ) : (
                  formData.usefulLinks.map((lnk, idx) => (
                    <div key={lnk.id || idx} className="grid grid-cols-12 gap-2 items-center bg-[#FCF9F6] p-2.5 rounded-xl border border-surface-border">
                      <input
                        type="text"
                        value={lnk.label}
                        onChange={(e) => handleUpdateUsefulLink(idx, 'label', e.target.value)}
                        placeholder="Label (e.g. Track Order)"
                        className="col-span-4 px-2.5 py-1.5 rounded-lg bg-white border border-surface-border text-xs outline-none focus:border-brand-500"
                      />
                      <input
                        type="text"
                        value={lnk.url}
                        onChange={(e) => handleUpdateUsefulLink(idx, 'url', e.target.value)}
                        placeholder="/products or https://..."
                        className="col-span-5 px-2.5 py-1.5 rounded-lg bg-white border border-surface-border text-xs font-mono outline-none focus:border-brand-500"
                      />
                      <label className="col-span-2 flex items-center justify-center gap-1 text-[11px] font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={lnk.enabled !== false}
                          onChange={(e) => handleUpdateUsefulLink(idx, 'enabled', e.target.checked)}
                          className="accent-brand-500"
                        />
                        <span>Show</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleRemoveUsefulLink(idx)}
                        className="col-span-1 p-1.5 rounded-lg text-roseDanger-600 hover:bg-roseDanger-50 flex items-center justify-center cursor-pointer"
                        title="Delete link"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-5 space-y-6">
          {/* Live Domain Card */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-[#420B20] via-[#78163B] to-[#A71950] text-white shadow-soft-md space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase text-[#292326] bg-[#C8A77B] px-2.5 py-1 rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Live Store Summary
              </span>
              <span className="flex items-center gap-1.5 text-xs text-emerald-300 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> {formData.storeStatus}
              </span>
            </div>

            <div className="space-y-1 pt-1">
              <h4 className="font-serif text-2xl font-normal text-white">{formData.websiteName || formData.storeName}</h4>
              <p className="text-xs text-white/80 font-mono">{formData.storeUrl || 'https://laprimora.in'}</p>
              <p className="text-xs text-white/80">{formData.officialEmail || 'laprimoraclothing@gmail.com'}</p>
            </div>

            <div className="pt-1">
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

          {/* 5. Dynamic Social Media Links */}
          <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-soft-sm space-y-4">
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <div className="flex items-center gap-2">
                <Instagram className="w-4 h-4 text-brand-500" />
                <h3 className="text-sm font-bold text-slateText-main">5. Social Media Links</h3>
              </div>
              <button
                type="button"
                onClick={handleAddSocial}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 border border-brand-200 text-[11px] font-semibold cursor-pointer hover:bg-brand-100"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Social</span>
              </button>
            </div>

            {formData.socials.length === 0 ? (
              <p className="text-xs text-slateText-muted bg-[#FCF9F6] p-3.5 rounded-xl border border-surface-border">
                No social media profiles added yet. Add Instagram, Facebook, YouTube, Pinterest, or WhatsApp when ready.
              </p>
            ) : (
              <div className="space-y-3">
                {formData.socials.map((soc, idx) => (
                  <div key={soc.id || idx} className="p-3 rounded-xl bg-[#FCF9F6] border border-surface-border space-y-2">
                    <div className="flex items-center gap-2">
                      <select
                        value={soc.platform}
                        onChange={(e) => handleUpdateSocial(idx, 'platform', e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-surface-border text-xs font-semibold outline-none focus:border-brand-500"
                      >
                        {SOCIAL_PLATFORMS.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={soc.label || ''}
                        onChange={(e) => handleUpdateSocial(idx, 'label', e.target.value)}
                        placeholder="Label"
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-surface-border text-xs outline-none focus:border-brand-500"
                      />
                      <label className="flex items-center gap-1 text-[11px] font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={soc.enabled !== false}
                          onChange={(e) => handleUpdateSocial(idx, 'enabled', e.target.checked)}
                          className="accent-brand-500"
                        />
                        <span>Active</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleRemoveSocial(idx)}
                        className="p-1.5 rounded-lg text-roseDanger-600 hover:bg-roseDanger-50 cursor-pointer"
                        title="Delete social link"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={soc.url}
                      onChange={(e) => handleUpdateSocial(idx, 'url', e.target.value)}
                      placeholder="https://instagram.com/..."
                      className="w-full px-3 py-1.5 rounded-lg bg-white border border-surface-border text-xs font-mono outline-none focus:border-brand-500"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 6. Email Notifications & SMTP Configuration Status */}
          <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-soft-sm space-y-4">
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-brand-500" />
                <h3 className="text-sm font-bold text-slateText-main">6. Customer Email Notifications</h3>
              </div>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                  emailConfigStatus?.configured
                    ? 'bg-emeraldGreen-50 text-emeraldGreen-700 border-emeraldGreen-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {emailConfigStatus?.configured ? 'SMTP Configured' : 'SMTP Pending'}
              </span>
            </div>

            <div
              className={`p-3 rounded-xl border text-xs space-y-1 ${
                emailConfigStatus?.configured
                  ? 'bg-emeraldGreen-50 border-emeraldGreen-200 text-emeraldGreen-800'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              <div className="flex items-center gap-1.5 font-semibold">
                {emailConfigStatus?.configured ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>
                  Sender Identity: {emailConfigStatus?.fromEmail || formData.officialEmail || 'laprimoraclothing@gmail.com'}
                </span>
              </div>
              <p className="text-[11px] opacity-90">
                {emailConfigStatus?.configured
                  ? `SMTP server active (${emailConfigStatus.host}:${emailConfigStatus.port}). Server credentials stay strictly in backend .env.`
                  : 'Set EMAIL_HOST, EMAIL_PORT, EMAIL_USER, and EMAIL_PASSWORD (e.g., Gmail App Password) in backend/.env to enable live email delivery.'}
              </p>
            </div>

            <div className="space-y-2.5">
              {EMAIL_PREF_OPTIONS.map((pref) => (
                <label
                  key={pref.key}
                  className="flex items-start justify-between gap-3 p-2.5 rounded-xl bg-[#FCF9F6] border border-surface-border cursor-pointer hover:border-brand-200"
                >
                  <div>
                    <p className="text-xs font-semibold text-slateText-main">{pref.label}</p>
                    <p className="text-[10px] text-slateText-muted">{pref.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.emailPreferences?.[pref.key] !== false}
                    onChange={() => handleToggleEmailPref(pref.key)}
                    className="w-4 h-4 accent-brand-500 mt-0.5 shrink-0 cursor-pointer"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* 7. Website Announcement & Operating Mode */}
          <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-soft-sm space-y-4">
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-slateText-main" />
                <h3 className="text-sm font-bold text-slateText-main">7. Website Announcement &amp; Mode</h3>
              </div>
              <Lock className="w-3.5 h-3.5 text-slateText-muted" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slateText-main">Top Announcement Banner</label>
                {formData.announcementText && (
                  <button type="button" onClick={() => clearOptionalField('announcementText')} className="text-[10px] text-roseDanger-600 hover:underline flex items-center gap-0.5 cursor-pointer">
                    <X className="w-3 h-3" /> Clear
                  </button>
                )}
              </div>
              <input
                type="text"
                name="announcementText"
                value={formData.announcementText}
                onChange={handleChange}
                placeholder="Optional top announcement text..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] text-xs outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slateText-main mb-1.5">Storefront Status</label>
              <select
                name="storeStatus"
                value={formData.storeStatus}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] text-xs font-semibold text-slateText-main outline-none focus:border-brand-500"
              >
                <option value="Online">Online &amp; Accepting Orders</option>
                <option value="Maintenance">Maintenance Mode (Catalog Only)</option>
                <option value="Offline">Store Temporarily Closed</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slateText-main">Maintenance / Notice Message</label>
                {formData.maintenanceMessage && (
                  <button type="button" onClick={() => clearOptionalField('maintenanceMessage')} className="text-[10px] text-roseDanger-600 hover:underline cursor-pointer">
                    Clear
                  </button>
                )}
              </div>
              <input
                type="text"
                name="maintenanceMessage"
                value={formData.maintenanceMessage}
                onChange={handleChange}
                placeholder="Optional maintenance or store notice banner..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] text-xs outline-none focus:border-brand-500"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoreSettings;
