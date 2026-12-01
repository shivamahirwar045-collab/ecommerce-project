import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  Plus,
  Trash2,
  Image as ImageIcon,
  CheckCircle2,
  Sparkles,
  Info,
  DollarSign,
  Layers,
  Truck,
  Eye,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { productService } from '../../services/productService';
import { resolveMediaUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PRODUCT_CATEGORIES, PRODUCT_BRANDS } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';

export const AddProduct = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState('basic'); // 'basic' | 'media' | 'pricing' | 'variants' | 'shipping'
  const [submitting, setSubmitting] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [categoryOptions, setCategoryOptions] = useState(PRODUCT_CATEGORIES.filter((c) => c !== 'All'));
  const [brandOptions, setBrandOptions] = useState(PRODUCT_BRANDS.filter((b) => b !== 'All'));

  const initialSkuRef = useRef(`SKU-${Math.floor(100000 + Math.random() * 900000)}`);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    category: "Women's Ethnic",
    brand: 'Kaira Ethnic',
    description: '',
    badge: 'New Arrival',
    status: 'Published',
    price: 1899,
    compareAtPrice: 2999,
    costPrice: 650,
    taxPercent: 5,
    sku: initialSkuRef.current,
    stock: 50,
    lowStockThreshold: 10,
    weight: '0.45 kg',
    dimensions: '30x20x5 cm',
    deliveryDays: '2-4 Days',
    flashSale: false,
    freeShipping: true,
    tags: 'ethnic, festive, trending',
    images: [],
    variants: [
      { size: 'S', color: 'Midnight Ruby', stock: 15, sku: `${initialSkuRef.current}-S` },
      { size: 'M', color: 'Midnight Ruby', stock: 20, sku: `${initialSkuRef.current}-M` },
      { size: 'L', color: 'Midnight Ruby', stock: 15, sku: `${initialSkuRef.current}-L` },
    ],
  });

  useEffect(() => {
    let mounted = true;
    Promise.all([productService.getCategories(), productService.getBrands()])
      .then(([catRes, brandRes]) => {
        if (!mounted) return;
        if (catRes.success && Array.isArray(catRes.data) && catRes.data.length > 0) {
          const dbCats = catRes.data.map((c) => c.name).filter(Boolean);
          const merged = Array.from(new Set([...dbCats, ...PRODUCT_CATEGORIES.filter((c) => c !== 'All')]));
          setCategoryOptions(merged);
          setFormData((prev) => ({
            ...prev,
            category: dbCats.includes(prev.category) ? prev.category : dbCats[0],
          }));
        }
        if (brandRes.success && Array.isArray(brandRes.data) && brandRes.data.length > 0) {
          const dbBrands = brandRes.data.map((b) => b.name).filter(Boolean);
          const merged = Array.from(new Set([...dbBrands, ...PRODUCT_BRANDS.filter((b) => b !== 'All')]));
          setBrandOptions(merged);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const [imageUrlInput, setImageUrlInput] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Add Image via URL or trigger File Selection if empty
  const handleAddImage = () => {
    if (imageUrlInput.trim()) {
      const normalized = resolveMediaUrl(imageUrlInput.trim());
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, normalized],
      }));
      setImageUrlInput('');
      toast.success('Image URL added to gallery!');
    } else if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const uploadedMetaRef = useRef({});

  // File Upload Handler (uploads image(s) to centralized backend storage: Cloudinary or local fallback)
  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const validFiles = [];
    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not an image file.`);
      } else {
        validFiles.push(file);
      }
    }

    if (validFiles.length === 1) {
      const file = validFiles[0];
      const res = await productService.uploadImage(file);
      if (res.success && res.url) {
        uploadedMetaRef.current[res.url] = {
          publicId: res.publicId || null,
          storageProvider: res.storageProvider || null,
        };
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, res.url],
        }));
        toast.success(`Image "${file.name}" uploaded successfully!`);
      } else {
        toast.error(res.message || `Failed to upload ${file.name}`);
      }
    } else if (validFiles.length > 1) {
      const res = await productService.uploadMultipleImages(validFiles);
      if (res.success && Array.isArray(res.files) && res.files.length > 0) {
        const urls = [];
        for (const f of res.files) {
          if (f.url) {
            uploadedMetaRef.current[f.url] = {
              publicId: f.publicId || null,
              storageProvider: f.storageProvider || null,
            };
            urls.push(f.url);
          }
        }
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, ...urls],
        }));
        toast.success(`Uploaded ${urls.length} images successfully!`);
      } else {
        toast.error(res.message || 'Failed to upload selected images');
      }
    }
    e.target.value = '';
  };

  const handleRemoveImage = async (idx) => {
    const targetUrl = formData.images[idx];
    const meta = targetUrl ? uploadedMetaRef.current[targetUrl] : null;
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
    if (meta?.publicId) {
      delete uploadedMetaRef.current[targetUrl];
      await productService.deleteUploadedImage({
        publicId: meta.publicId,
        url: targetUrl,
        storageProvider: meta.storageProvider,
      });
    }
    toast.info('Image removed');
  };

  const handleMakePrimaryImage = (idx) => {
    if (idx === 0) return;
    setFormData(prev => {
      const newImages = [...prev.images];
      const [selected] = newImages.splice(idx, 1);
      newImages.unshift(selected);
      return { ...prev, images: newImages };
    });
    toast.success('Primary cover image updated!');
  };

  const handleAddVariant = () => {
    setFormData(prev => ({
      ...prev,
      variants: [
        ...prev.variants,
        { size: 'XL', color: 'Classic Noir', stock: 10, sku: `VAR-${Date.now().toString().slice(-4)}` }
      ]
    }));
    toast.success('New variant added!');
  };

  const handleVariantChange = (index, field, value) => {
    const updated = [...formData.variants];
    updated[index][field] = value;
    setFormData(prev => ({ ...prev, variants: updated }));
  };

  const handleRemoveVariant = (index) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (statusOverride = null) => {
    const trimmedName = formData.name.trim();
    const trimmedSku = String(formData.sku || '').trim();
    if (trimmedName.length < 2) {
      toast.warning('Please enter a product title (at least 2 characters).');
      setActiveTab('basic');
      return;
    }
    if (!trimmedSku) {
      toast.warning('Please enter a valid Master SKU.');
      setActiveTab('variants');
      return;
    }
    if (formData.price === '' || !Number.isFinite(Number(formData.price)) || Number(formData.price) < 0) {
      toast.warning('Please enter a valid non-negative selling price.');
      setActiveTab('pricing');
      return;
    }

    try {
      setSubmitting(true);
      const parseOptionalPrice = (val) => {
        if (val === '' || val === null || val === undefined) return null;
        const n = Number(val);
        return Number.isFinite(n) ? n : null;
      };

      const payload = {
        ...formData,
        name: trimmedName,
        sku: trimmedSku,
        brand: formData.brand?.trim() || '',
        status: statusOverride || formData.status,
        tags:
          typeof formData.tags === 'string'
            ? formData.tags.split(',').map((t) => t.trim()).filter(Boolean)
            : formData.tags,
        price: Number(formData.price),
        compareAtPrice: parseOptionalPrice(formData.compareAtPrice),
        costPrice: parseOptionalPrice(formData.costPrice),
        taxPercent: formData.taxPercent === '' ? 5 : Number(formData.taxPercent),
        lowStockThreshold: formData.lowStockThreshold === '' ? 10 : Number(formData.lowStockThreshold),
        stock: Number(formData.stock || 0),
        images: (formData.images || []).map((imgUrl) => {
          const meta = uploadedMetaRef.current[imgUrl];
          return meta?.publicId
            ? {
                url: imgUrl,
                publicId: meta.publicId,
                storageProvider: meta.storageProvider,
              }
            : imgUrl;
        }),
        variants: (formData.variants || []).map((v, idx) => ({
          ...v,
          sku: String(v.sku || '').trim() || `${trimmedSku}-V${idx + 1}`,
          size: v.size?.trim() || 'Free Size',
          color: v.color?.trim() || 'Default',
          stock: Number(v.stock || 0),
          ...(v.price !== undefined ? { price: parseOptionalPrice(v.price) } : {}),
        })),
      };

      const res = await productService.createProduct(payload);
      if (res.success) {
        toast.success(`Product "${payload.name}" published to catalog!`);
        navigate('/products');
      } else {
        toast.error(res.message || 'Failed to create product');
      }
    } catch (error) {
      toast.error('Failed to create product: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const tabs = [
    { id: 'basic', label: 'Basic Info', icon: Info },
    { id: 'media', label: 'Media & Gallery', icon: ImageIcon },
    { id: 'pricing', label: 'Pricing & Cost', icon: DollarSign },
    { id: 'variants', label: 'Variants & Stock', icon: Layers },
    { id: 'shipping', label: 'Shipping & Delivery', icon: Truck },
  ];

  const presets = [
    { name: '+ Linen Shirt', url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80', color: 'bg-brand-50 text-brand-600 hover:bg-brand-100' },
    { name: '+ Crimson Sneakers', url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80', color: 'bg-coral-50 text-coral-600 hover:bg-coral-100' },
    { name: '+ Leather Tote', url: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=600&q=80', color: 'bg-warm-50 text-warm-700 hover:bg-warm-100' },
    { name: '+ Silk Anarkali', url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80', color: 'bg-brand-50 text-brand-600 hover:bg-brand-100' },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Hidden File Input for Image Upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept="image/*"
        multiple
        className="hidden"
      />

      {/* Page Header */}
      <PageHeader
        title="Add New Product"
        subtitle="Create a new catalog item with images, variants, and pricing rules"
        breadcrumbs={[
          { label: 'Home', path: '/' },
          { label: 'Products', path: '/products' },
          { label: 'Add Product' },
        ]}
      >
        <Button variant="secondary" onClick={() => setShowPreviewModal(true)} icon={Eye}>
          Preview
        </Button>
        <Button variant="outline" onClick={() => handleSubmit('Draft')} disabled={submitting}>
          Save as Draft
        </Button>
        <Button variant="primary" onClick={() => handleSubmit('Published')} loading={submitting}>
          Publish Product
        </Button>
      </PageHeader>

      {/* Multi-Step Tab Bar */}
      <div className="flex overflow-x-auto gap-2 p-1.5 bg-white border border-surface-border rounded-2xl shadow-soft-sm">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-brand-500 text-white shadow-brand-glow'
                  : 'text-slateText-muted hover:text-slateText-main hover:bg-surface-muted'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels Container */}
      <div className="commerce-card p-6 sm:p-8">
        {/* TAB 1: BASIC INFO */}
        {activeTab === 'basic' && (
          <div className="space-y-5 animate-fade-in">
            <h3 className="text-base font-bold text-slateText-main border-b pb-3">
              Basic Product Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slateText-main mb-1.5">
                  Product Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Embroidered Anarkali Kurta Set"
                  className="w-full px-4 py-2.5 rounded-xl border border-surface-border bg-surface-muted/40 focus:bg-white text-sm focus:border-brand-500 outline-none transition-all font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slateText-main mb-1.5">
                  Category
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-surface-border bg-surface-muted/40 text-sm focus:border-brand-500 outline-none font-medium"
                >
                  {categoryOptions.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slateText-main mb-1.5">
                  Brand Name
                </label>
                <select
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-surface-border bg-surface-muted/40 text-sm focus:border-brand-500 outline-none font-medium"
                >
                  <option value="">Unbranded / Atelier In-House</option>
                  {brandOptions.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slateText-main mb-1.5">
                  Product Description
                </label>
                <textarea
                  name="description"
                  rows={4}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe material, fit, wash care, craftsmanship and styling tips..."
                  className="w-full px-4 py-2.5 rounded-xl border border-surface-border bg-surface-muted/40 focus:bg-white text-sm focus:border-brand-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slateText-main mb-1.5">
                  Product Highlight Badge
                </label>
                <input
                  type="text"
                  name="badge"
                  value={formData.badge}
                  onChange={handleChange}
                  placeholder="e.g. Bestseller, Trending, 60% Off"
                  className="w-full px-4 py-2.5 rounded-xl border border-surface-border bg-surface-muted/40 text-sm outline-none font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slateText-main mb-1.5">
                  Search & SEO Tags (comma separated)
                </label>
                <input
                  type="text"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  placeholder="ethnic, festive, kurta, summer"
                  className="w-full px-4 py-2.5 rounded-xl border border-surface-border bg-surface-muted/40 text-sm outline-none font-medium"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MEDIA & GALLERY */}
        {activeTab === 'media' && (
          <div className="space-y-6 animate-fade-in">
            <h3 className="text-base font-bold text-slateText-main border-b pb-3">
              Product Images & Visual Assets
            </h3>

            {/* Drag & Drop / Click Upload Area */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-brand-300 hover:border-brand-500 bg-brand-50/40 hover:bg-brand-50/80 rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 group"
            >
              <div className="w-12 h-12 rounded-full bg-brand-100 group-hover:scale-110 transition-transform flex items-center justify-center text-brand-600">
                <UploadCloud className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-slateText-main">
                  Click here to Upload photo from your computer
                </p>
                <p className="text-xs text-slateText-muted mt-0.5">
                  Supports JPG, PNG, WEBP high-resolution photos
                </p>
              </div>
            </div>

            {/* URL Input Bar & Add Button */}
            <div className="flex gap-2">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Or paste high-res image URL (e.g. Unsplash photo link)..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-surface-border bg-surface-muted/40 text-sm focus:border-brand-500 outline-none"
              />
              <Button variant="primary" icon={Plus} onClick={handleAddImage}>
                Add Image
              </Button>
            </div>

            {/* Quick Demo Image Presets */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slateText-muted">
              <span className="font-bold">Quick Demo Presets:</span>
              {presets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setFormData(prev => ({
                      ...prev,
                      images: [...prev.images, preset.url]
                    }));
                    toast.success(`Added ${preset.name.replace('+ ', '')}`);
                  }}
                  className={`px-2.5 py-1 rounded-lg ${preset.color} font-semibold transition-all cursor-pointer` }
                >
                  {preset.name}
                </button>
              ))}
            </div>

            {/* Gallery Grid */}
            <div>
              <p className="text-xs font-bold text-slateText-main mb-3">
                Uploaded Gallery ({formData.images.length} images):
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {formData.images.map((url, idx) => (
                  <div key={idx} className="relative group rounded-2xl overflow-hidden aspect-square border border-surface-border bg-surface-muted shadow-soft-sm">
                    <img src={resolveMediaUrl(url)} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slateText-main/80 backdrop-blur-sm text-white text-[10px] font-bold">
                      {idx === 0 ? 'Primary Cover' : `#${idx + 1}`}
                    </div>

                    <div className="absolute inset-0 bg-slateText-main/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      {idx !== 0 && (
                        <button
                          type="button"
                          onClick={() => handleMakePrimaryImage(idx)}
                          className="px-2 py-1 bg-white text-slateText-main rounded-lg text-[10px] font-bold shadow hover:bg-brand-50"
                        >
                          Make Cover
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        className="p-1.5 rounded-lg bg-roseDanger-500 text-white hover:bg-roseDanger-600 transition-colors"
                        title="Remove Image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PRICING & COST */}
        {activeTab === 'pricing' && (
          <div className="space-y-5 animate-fade-in">
            <h3 className="text-base font-bold text-slateText-main border-b pb-3">
              Pricing Strategy & Margins
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-bold text-slateText-main mb-1.5">
                  Selling Price (₹) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm font-bold focus:border-brand-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slateText-main mb-1.5">
                  Compare-at Price (₹ MRP)
                </label>
                <input
                  type="number"
                  name="compareAtPrice"
                  value={formData.compareAtPrice}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slateText-main mb-1.5">
                  Cost per Item (₹ COGS)
                </label>
                <input
                  type="number"
                  name="costPrice"
                  value={formData.costPrice}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none"
                />
              </div>
            </div>

            {/* Profit Margin Calculator Card */}
            <div className="p-4 rounded-2xl bg-brand-50 border border-brand-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-brand-700 uppercase">Estimated Gross Profit</p>
                <p className="text-2xl font-black text-brand-900 mt-0.5">
                  {formatCurrency(Number(formData.price) - Number(formData.costPrice))}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold text-brand-700 uppercase">Margin Percentage</p>
                <p className="text-2xl font-black text-emeraldGreen-500 mt-0.5">
                  {formData.price > 0 ? Math.round(((formData.price - formData.costPrice) / formData.price) * 100) : 0}%
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="flashSale"
                  name="flashSale"
                  checked={formData.flashSale}
                  onChange={handleChange}
                  className="w-4 h-4 rounded text-coral-500 accent-coral-500 cursor-pointer"
                />
                <label htmlFor="flashSale" className="text-xs font-bold text-slateText-main cursor-pointer">
                  Feature in Flash Sale Section
                </label>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: VARIANTS & STOCK */}
        {activeTab === 'variants' && (
          <div className="space-y-5 animate-fade-in">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-slateText-main">
                Variants, Sizes & Inventory Count
              </h3>
              <Button variant="secondary" size="sm" icon={Plus} onClick={handleAddVariant}>
                Add Variant
              </Button>
            </div>

            <div className="space-y-3">
              {formData.variants.map((variant, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-4 rounded-xl border border-surface-border bg-surface-muted/30 items-center"
                >
                  <div>
                    <label className="text-[10px] font-bold text-slateText-muted uppercase">Size</label>
                    <input
                      type="text"
                      value={variant.size}
                      onChange={(e) => handleVariantChange(idx, 'size', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs font-bold rounded-lg border border-surface-border bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slateText-muted uppercase">Color</label>
                    <input
                      type="text"
                      value={variant.color}
                      onChange={(e) => handleVariantChange(idx, 'color', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs font-bold rounded-lg border border-surface-border bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slateText-muted uppercase">Stock Count</label>
                    <input
                      type="number"
                      value={variant.stock}
                      onChange={(e) => handleVariantChange(idx, 'stock', Number(e.target.value))}
                      className="w-full px-3 py-1.5 text-xs font-bold rounded-lg border border-surface-border bg-white"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex-1">
                      <label className="text-[10px] font-bold text-slateText-muted uppercase">Variant SKU</label>
                      <input
                        type="text"
                        value={variant.sku}
                        onChange={(e) => handleVariantChange(idx, 'sku', e.target.value)}
                        className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-surface-border bg-white"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(idx)}
                      className="mt-4 p-1.5 rounded-lg text-roseDanger-500 hover:bg-roseDanger-50"
                      title="Delete Variant"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t">
              <div>
                <label className="block text-xs font-bold text-slateText-main mb-1.5">
                  Master SKU
                </label>
                <input
                  type="text"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-surface-border font-mono text-sm bg-surface-muted/40 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slateText-main mb-1.5">
                  Low Stock Alert Threshold
                </label>
                <input
                  type="number"
                  name="lowStockThreshold"
                  value={formData.lowStockThreshold}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm bg-surface-muted/40 outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: SHIPPING & DELIVERY */}
        {activeTab === 'shipping' && (
          <div className="space-y-5 animate-fade-in">
            <h3 className="text-base font-bold text-slateText-main border-b pb-3">
              Shipping & Logistics Parameters
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-bold text-slateText-main mb-1.5">
                  Package Weight
                </label>
                <input
                  type="text"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  placeholder="e.g. 0.5 kg"
                  className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slateText-main mb-1.5">
                  Dimensions (L x W x H)
                </label>
                <input
                  type="text"
                  name="dimensions"
                  value={formData.dimensions}
                  onChange={handleChange}
                  placeholder="e.g. 30x20x5 cm"
                  className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slateText-main mb-1.5">
                  Estimated Delivery Time
                </label>
                <input
                  type="text"
                  name="deliveryDays"
                  value={formData.deliveryDays}
                  onChange={handleChange}
                  placeholder="e.g. 2-4 Days"
                  className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="freeShipping"
                name="freeShipping"
                checked={formData.freeShipping}
                onChange={handleChange}
                className="w-4 h-4 rounded text-brand-500 accent-brand-500 cursor-pointer"
              />
              <label htmlFor="freeShipping" className="text-xs font-bold text-slateText-main cursor-pointer">
                Eligible for Free Standard Express Shipping
              </label>
            </div>
          </div>
        )}

        {/* Form Bottom Navigation Footer */}
        <div className="flex items-center justify-between pt-6 mt-6 border-t border-surface-border">
          <Button
            variant="secondary"
            onClick={() => {
              const idx = tabs.findIndex(t => t.id === activeTab);
              if (idx > 0) setActiveTab(tabs[idx - 1].id);
            }}
            disabled={activeTab === tabs[0].id}
          >
            Previous Tab
          </Button>

          {activeTab !== tabs[tabs.length - 1].id ? (
            <Button
              variant="primary"
              onClick={() => {
                const idx = tabs.findIndex(t => t.id === activeTab);
                if (idx < tabs.length - 1) setActiveTab(tabs[idx + 1].id);
              }}
            >
              Next Step →
            </Button>
          ) : (
            <Button
              variant="primary"
              onClick={() => handleSubmit('Published')}
              loading={submitting}
            >
              Finish & Publish
            </Button>
          )}
        </div>
      </div>

      {/* Live Preview Modal */}
      <Modal
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        title="Storefront Product Card Preview"
      >
        <div className="max-w-xs mx-auto commerce-card p-4 rounded-2xl">
          <div className="relative aspect-[4/5] rounded-xl overflow-hidden mb-3">
            {formData.images[0] ? (
              <img src={resolveMediaUrl(formData.images[0])} alt="preview" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-[#FAF5F4] flex flex-col items-center justify-center gap-2 text-slateText-muted">
                <ImageIcon className="w-8 h-8 opacity-45" />
                <span className="text-xs font-medium opacity-75">No Cover Image</span>
              </div>
            )}
            {formData.badge && (
              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-brand-500 text-white font-extrabold text-[10px]">
                {formData.badge}
              </span>
            )}
          </div>
          <p className="text-[10px] font-bold text-brand-600 uppercase">{formData.brand}</p>
          <h4 className="text-sm font-bold text-slateText-main truncate">{formData.name || 'Untitled Product'}</h4>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-base font-black text-slateText-main">{formatCurrency(formData.price)}</span>
            {formData.compareAtPrice > 0 && (
              <span className="text-xs text-slateText-muted line-through">{formatCurrency(formData.compareAtPrice)}</span>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};
