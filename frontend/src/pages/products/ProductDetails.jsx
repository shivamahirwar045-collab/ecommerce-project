import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Edit3,
  TrendingUp,
  ShoppingBag,
  Layers,
  Share2,
  Heart,
  Truck,
  RotateCcw,
  ShieldCheck,
  Zap,
  Plus,
  Minus,
  ChevronDown,
  Image as ImageIcon,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { RatingStars } from '../../components/common/RatingStars';
import { LuxuryProductCard } from '../../components/storefront/LuxuryProductCard';
import { productService } from '../../services/productService';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { user } = useAuth();
  const { addToCart, setIsCheckoutOpen, wishlistIds, toggleWishlist } = useCart();

  const isCustomer = user?.role === 'Customer';

  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('Default');
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState('details');
  const [failedImages, setFailedImages] = useState({});

  useEffect(() => {
    setFailedImages({});
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const [res, allRes] = await Promise.all([
          productService.getProductById(id),
          productService.getProducts({ status: 'Published' }),
        ]);
        if (res.success && res.data) {
          setProduct(res.data);
          setSelectedSize(res.data.sizes?.[0] || 'M');
          const availColors = Array.from(
            new Set((res.data.variants || []).map((v) => v.color).filter(Boolean))
          );
          const passedColor = location.state?.selectedColor;
          const initialColor =
            passedColor && availColors.includes(passedColor)
              ? passedColor
              : availColors[0] || 'Default';
          setSelectedColor(initialColor);
          const passedImgIdx = Number(location.state?.activeImgIdx);
          const maxImgIdx = Math.max(0, (res.data.images?.length || 1) - 1);
          setActiveImageIdx(
            Number.isFinite(passedImgIdx) && passedImgIdx >= 0
              ? Math.min(passedImgIdx, maxImgIdx)
              : 0
          );
          if (allRes.success) {
            const related = (allRes.data || [])
              .filter((p) => p._id !== res.data._id)
              .slice(0, 4);
            setRelatedProducts(related);
          }
        }
      } catch (err) {
        toast.error('Failed to load product details');
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading || !product) {
    return <div className="h-96 rounded-2xl bg-surface-muted animate-pulse" />;
  }

  const prodId = product._id || product.id;
  const isWishlisted = wishlistIds.includes(prodId);
  const rawImages = Array.isArray(product.images)
    ? product.images.filter((u) => typeof u === 'string' && u.trim().length > 0)
    : [];
  const images = rawImages.filter((img) => !failedImages[img]);
  const displayImages = images;
  const sizes = product.sizes || ['S', 'M', 'L', 'XL'];
  const colors = Array.from(new Set((product.variants || []).map((v) => v.color).filter(Boolean)));
  const resolvedColors = colors;

  const discountPercent = product.compareAtPrice && product.compareAtPrice > product.price
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : null;

  const salesHistory =
    Array.isArray(product.salesHistory) && product.salesHistory.length > 0
      ? product.salesHistory
      : [{ month: 'Current', units: Number(product.salesCount || 0) }];

  // ==========================================
  // CUSTOMER LUXURY BOUTIQUE DETAIL VIEW
  // ==========================================
  if (isCustomer) {
    return (
      <div className="space-y-12 max-w-7xl mx-auto pb-16 animate-fade-in">
        {/* Top Breadcrumb */}
        <div className="flex items-center justify-between border-b border-surface-border pb-4">
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-slateText-muted hover:text-brand-600 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Collection</span>
          </button>

          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              toast.success('Piece link copied to share');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slateText-muted hover:text-brand-600 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
        </div>

        {/* Main Gallery + Buy Box */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left 6 cols: Large Portrait Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div
              onClick={() => images.length > 0 && setIsZoomed(!isZoomed)}
              className={`relative aspect-[3/4] overflow-hidden bg-white border border-surface-border group ${
                images.length > 0 ? 'cursor-zoom-in' : ''
              }`}
            >
              {images.length > 0 ? (
                <img
                  src={images[activeImageIdx] || images[0]}
                  alt={product.name}
                  onError={() => {
                    const broken = images[activeImageIdx] || images[0];
                    if (broken) {
                      setFailedImages((prev) => ({ ...prev, [broken]: true }));
                      setActiveImageIdx(0);
                    }
                  }}
                  className={`w-full h-full object-cover transition-transform duration-500 ${
                    isZoomed ? 'scale-125 cursor-zoom-out' : 'group-hover:scale-105'
                  }`}
                />
              ) : (
                <div className="w-full h-full bg-[#FAF5F4] flex flex-col items-center justify-center gap-2 text-slateText-muted">
                  <ImageIcon className="w-10 h-10 opacity-45" />
                  <span className="text-xs font-medium uppercase tracking-wider opacity-70">
                    Image Unavailable
                  </span>
                </div>
              )}
              {discountPercent && (
                <span className="absolute top-4 left-4 px-3 py-1 bg-brand-600 text-white text-[11px] font-semibold tracking-[0.14em] uppercase">
                  -{discountPercent}%
                </span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWishlist(prodId, product.name);
                }}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 border border-surface-border flex items-center justify-center text-slateText-main hover:text-brand-600 cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-brand-500 text-brand-500' : ''}`} />
              </button>
              {images.length > 0 && (
                <span className="absolute bottom-3 right-3 px-2.5 py-1 bg-white/90 text-[10px] tracking-wider uppercase text-slateText-muted border border-surface-border">
                  {isZoomed ? 'Click to Reset Zoom' : 'Click to Zoom'}
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setActiveImageIdx(idx);
                      setIsZoomed(false);
                    }}
                    className={`w-20 h-24 overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                      activeImageIdx === idx ? 'border-brand-500' : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="thumb" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right 6 cols: Editorial Details */}
          <div className="lg:col-span-6 space-y-6 bg-white p-4 sm:p-6 lg:p-8 border border-surface-border">
            <div className="space-y-2 border-b border-surface-border pb-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-brand-600">
                  {product.brand || 'La Primorà'} • {product.category}
                </span>
                <span className="text-xs font-medium text-emeraldGreen-600">
                  {product.stock > 0 ? `In Stock (${product.stock} left)` : 'Sold Out'}
                </span>
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal text-slateText-main leading-tight">
                {product.name}
              </h1>

              <div className="flex items-center gap-3 pt-1">
                <RatingStars rating={product.rating} reviewsCount={product.reviewsCount} size="sm" />
                <span className="text-xs text-slateText-muted">• SKU {product.sku}</span>
              </div>
            </div>

            {/* Pricing */}
            <div className="flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-bold text-slateText-main">
                {formatCurrency(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-base text-slateText-muted line-through">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
              {discountPercent && (
                <span className="text-xs font-semibold text-brand-700 bg-brand-50 px-2.5 py-0.5 border border-brand-200">
                  Save {discountPercent}%
                </span>
              )}
            </div>

            <p className="text-sm text-slateText-muted leading-relaxed">
              {product.description}
            </p>

            {/* Color Selection */}
            {resolvedColors.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slateText-main">
                  Color: <span className="text-brand-600 font-normal">{selectedColor}</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {resolvedColors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                        selectedColor === c
                          ? 'bg-brand-50 text-brand-700 border-brand-500'
                          : 'bg-white text-slateText-main border-surface-border hover:border-brand-300'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slateText-main">
                  Size: <span className="text-brand-600">{selectedSize}</span>
                </span>
                <button
                  type="button"
                  onClick={() => toast.info('Standard Fit: S (36"), M (38"), L (40"), XL (42")')}
                  className="text-xs font-medium text-brand-600 hover:underline cursor-pointer"
                >
                  Size Guide
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`min-w-[48px] px-3.5 h-11 text-xs font-semibold border transition-colors cursor-pointer ${
                      selectedSize === sz
                        ? 'bg-brand-500 text-white border-brand-500'
                        : 'bg-white text-slateText-main border-surface-border hover:border-brand-400'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & Purchase CTAs */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-4">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slateText-main">
                  Quantity
                </span>
                <div className="flex items-center border border-surface-border bg-[#FCF9F6]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 text-slateText-main hover:bg-white cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-4 text-xs font-bold text-slateText-main">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="px-3 py-2 text-slateText-main hover:bg-white cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => addToCart(product, selectedSize, selectedColor, quantity)}
                  className="w-full py-4 px-5 border border-brand-500 text-brand-700 hover:bg-brand-50 text-xs font-semibold tracking-[0.18em] uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const updatedCart = await addToCart(
                      product,
                      selectedSize,
                      selectedColor,
                      quantity,
                      { openCart: false }
                    );
                    if (updatedCart) {
                      setIsCheckoutOpen(true);
                    }
                  }}
                  className="w-full py-4 px-5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold tracking-[0.18em] uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Buy Now</span>
                </button>
              </div>
            </div>

            {/* Service & Care Accordion */}
            <div className="divide-y divide-surface-border border-t border-surface-border pt-2 text-xs">
              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'details' ? '' : 'details')}
                  className="w-full py-3.5 flex items-center justify-between font-semibold uppercase tracking-[0.14em] text-slateText-main cursor-pointer"
                >
                  <span>Fabric &amp; Craftsmanship</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === 'details' ? 'rotate-180' : ''}`} />
                </button>
                {openAccordion === 'details' && (
                  <p className="pb-3.5 text-slateText-muted leading-relaxed">
                    Crafted with certified natural textiles by {product.brand || 'La Primorà Atelier'}. Dry clean or gentle cold wash recommended to preserve embroidery and color depth.
                  </p>
                )}
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'shipping' ? '' : 'shipping')}
                  className="w-full py-3.5 flex items-center justify-between font-semibold uppercase tracking-[0.14em] text-slateText-main cursor-pointer"
                >
                  <span>Complimentary Delivery &amp; 7-Day Returns</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === 'shipping' ? 'rotate-180' : ''}`} />
                </button>
                {openAccordion === 'shipping' && (
                  <div className="pb-3.5 space-y-1.5 text-slateText-muted">
                    <p className="flex items-center gap-2"><Truck className="w-3.5 h-3.5 text-brand-500" /> Complimentary Express Delivery on orders above ₹999.</p>
                    <p className="flex items-center gap-2"><RotateCcw className="w-3.5 h-3.5 text-brand-500" /> 7-day complimentary doorstep exchange &amp; return pickup.</p>
                    <p className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-brand-500" /> 100% Authentic La Primorà Atelier Quality Guarantee.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Pieces */}
        {relatedProducts.length > 0 && (
          <div className="pt-8 border-t border-surface-border space-y-6">
            <div>
              <p className="text-[11px] tracking-[0.2em] uppercase font-semibold text-brand-600">You May Also Adore</p>
              <h2 className="font-serif text-3xl font-normal text-slateText-main mt-1">Complementary Silhouettes</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-7">
              {relatedProducts.map((item) => (
                <LuxuryProductCard
                  key={item._id}
                  product={item}
                  onNavigate={(p, navState) =>
                    navigate(`/products/${p._id || p.id}`, { state: navState })
                  }
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // ADMIN / MERCHANT PRODUCT DETAILS VIEW
  // ==========================================
  return (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto">
      <PageHeader
        title={product.name}
        subtitle={`Brand: ${product.brand} • SKU: ${product.sku}`}
        breadcrumbs={[
          { label: 'Products', path: '/products' },
          { label: product.name },
        ]}
      >
        <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate('/products')}>
          Back
        </Button>
        <Button
          variant="outline"
          icon={Share2}
          onClick={() => {
            navigator.clipboard?.writeText(window.location.href);
            toast.success('Product link copied to clipboard');
          }}
        >
          Share
        </Button>
        <Button
          variant="primary"
          icon={Edit3}
          onClick={() => navigate(`/products/edit/${product._id}`)}
        >
          Edit Product
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-surface-muted border border-surface-border shadow-soft-md">
            {displayImages.length > 0 ? (
              <img
                src={displayImages[activeImageIdx] || displayImages[0]}
                alt={product.name}
                onError={() => {
                  const broken = displayImages[activeImageIdx] || displayImages[0];
                  if (broken) {
                    setFailedImages((prev) => ({ ...prev, [broken]: true }));
                    setActiveImageIdx(0);
                  }
                }}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-[#FAF5F4] flex flex-col items-center justify-center gap-2 text-slateText-muted">
                <ImageIcon className="w-10 h-10 opacity-45" />
                <span className="text-xs font-medium uppercase tracking-wider opacity-70">
                  Image Unavailable
                </span>
              </div>
            )}
            {product.badge && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-lg bg-brand-500 text-white font-semibold text-xs">
                {product.badge}
              </span>
            )}
            {discountPercent && (
              <span className="absolute top-4 right-4 px-3 py-1 rounded-lg bg-coral-500 text-white font-semibold text-xs">
                {discountPercent}% OFF
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                    activeImageIdx === idx
                      ? 'border-brand-500 ring-2 ring-brand-100'
                      : 'border-surface-border opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="thumb" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="commerce-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-border pb-4">
              <div>
                <span className="text-xs font-bold uppercase text-brand-600 tracking-wider">
                  {product.category}
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-slateText-main mt-0.5">
                  {product.name}
                </h2>
              </div>
              <StatusBadge status={product.status} size="lg" />
            </div>

            <div className="flex items-center gap-4">
              <RatingStars rating={product.rating} reviewsCount={product.reviewsCount} size="md" />
              <span className="text-slateText-muted text-xs font-semibold">
                • {formatNumber(product.salesCount)} Units Sold
              </span>
            </div>

            <div className="p-4 rounded-xl bg-surface-bg border border-surface-border flex flex-wrap items-baseline gap-4">
              <span className="text-3xl font-bold text-slateText-main">
                {formatCurrency(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-lg text-slateText-muted line-through font-medium">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
              {product.costPrice && (
                <span className="text-xs font-semibold text-emeraldGreen-600 bg-emeraldGreen-50 px-2.5 py-1 rounded-lg">
                  Margin: {Math.round(((product.price - product.costPrice) / product.price) * 100)}% (₹{product.price - product.costPrice} profit/item)
                </span>
              )}
            </div>

            <div>
              <h4 className="text-xs font-bold text-slateText-muted uppercase tracking-wider mb-2">
                Overview &amp; Description
              </h4>
              <p className="text-sm text-slateText-main leading-relaxed">
                {product.description || 'Crafted silhouette tailored for effortless luxury.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-xl border border-surface-border bg-white text-center">
                <p className="text-[10px] font-bold text-slateText-muted uppercase">Gross Revenue</p>
                <p className="text-base font-bold text-brand-600 mt-0.5">
                  {formatCurrency(product.revenue || product.salesCount * product.price)}
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-surface-border bg-white text-center">
                <p className="text-[10px] font-bold text-slateText-muted uppercase">Available Stock</p>
                <p className={`text-base font-bold mt-0.5 ${product.stock <= product.lowStockThreshold ? 'text-roseDanger-500' : 'text-slateText-main'}`}>
                  {product.stock} units
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-surface-border bg-white text-center">
                <p className="text-[10px] font-bold text-slateText-muted uppercase">Flash Sale Status</p>
                <p className="text-xs font-bold text-brand-600 mt-1">
                  {product.flashSale ? 'Active' : 'Off'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 commerce-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slateText-main flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-500" />
              <span>SKU Variations</span>
            </h3>
            <span className="text-xs text-slateText-muted font-semibold">
              {product.variants?.length || 0} active variants
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-surface-border text-slateText-muted font-bold uppercase text-[10px]">
                  <th className="pb-2">Size</th>
                  <th className="pb-2">Color</th>
                  <th className="pb-2">Stock</th>
                  <th className="pb-2 text-right">Variant SKU</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border font-medium">
                {product.variants?.map((v, i) => (
                  <tr key={i}>
                    <td className="py-2.5 font-bold text-slateText-main">{v.size}</td>
                    <td className="py-2.5">{v.color}</td>
                    <td className="py-2.5 font-bold text-emeraldGreen-600">{v.stock}</td>
                    <td className="py-2.5 font-mono text-slateText-muted text-right">{v.sku}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-6 commerce-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slateText-main flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emeraldGreen-500" />
              <span>Monthly Sales Trajectory</span>
            </h3>
            <span className="text-xs font-bold text-emeraldGreen-600 bg-emeraldGreen-50 px-2.5 py-0.5 rounded-full">
              +42% Growth
            </span>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesHistory}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A71950" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#A71950" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value) => [formatNumber(value) + ' units', 'Sales']} />
                <Area type="monotone" dataKey="units" stroke="#A71950" strokeWidth={2.5} fill="url(#salesGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
