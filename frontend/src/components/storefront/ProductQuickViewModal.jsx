import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Star,
  ShoppingBag,
  Zap,
  Heart,
  Truck,
  RotateCcw,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Image as ImageIcon,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';

export const ProductQuickViewModal = () => {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    setIsCheckoutOpen,
    wishlistIds,
    toggleWishlist,
  } = useCart();
  const toast = useToast();

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [failedImages, setFailedImages] = useState({});
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState(null);

  const product = quickViewProduct;
  const variants = Array.isArray(product?.variants) ? product.variants : [];

  const sizes = useMemo(() => {
    if (!product) return [];
    const listed = Array.isArray(product.sizes) ? product.sizes.filter(Boolean) : [];
    const fromVariants = variants.map((v) => v.size).filter(Boolean);
    return Array.from(new Set([...listed, ...fromVariants]));
  }, [product, variants]);

  const colors = useMemo(() => {
    if (!product) return [];
    return Array.from(new Set(variants.map((v) => v.color).filter(Boolean)));
  }, [product, variants]);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.initialSize || sizes[0] || '');
      setSelectedColor(product.initialColor || colors[0] || '');
      setQuantity(1);
      setActiveImgIdx(Number(product.initialImgIdx) || 0);
      setFailedImages({});
      setPincodeStatus(null);
    }
  }, [product]);

  if (!product) return null;

  const prodId = product._id || product.id;
  const isWishlisted = wishlistIds.includes(prodId);

  const rawImages =
    product.images?.length > 0
      ? product.images
      : product.image
        ? [product.image]
        : [];
  const images = rawImages.filter(
    (u) => typeof u === 'string' && u.trim().length > 0 && !failedImages[u]
  );

  const matchedVariant = variants.find(
    (v) =>
      (!selectedSize || v.size === selectedSize) &&
      (!selectedColor || v.color === selectedColor)
  );

  const availableStock = matchedVariant
    ? Number(matchedVariant.stock ?? 0)
    : Number(product.stock ?? 10);
  const isOutOfStock = Number(product.stock) === 0 || (variants.length > 0 && availableStock <= 0);

  const hasDiscount =
    product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price);
  const discountPercent = hasDiscount
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const handleCheckPincode = (e) => {
    e.preventDefault();
    if (pincode.length === 6) {
      setPincodeStatus({
        success: true,
        message: `Express delivery available by Tomorrow, 4 PM to ${pincode}`,
      });
      toast.success(`Delivery confirmed for pincode ${pincode}`);
    } else {
      setPincodeStatus({
        success: false,
        message: 'Please enter a valid 6-digit Indian pincode',
      });
    }
  };

  const validateSelection = () => {
    if (isOutOfStock) {
      toast.error('This piece is currently out of stock');
      return false;
    }
    if (sizes.length > 0 && !selectedSize) {
      toast.error('Please select a size before adding to bag');
      return false;
    }
    if (colors.length > 0 && !selectedColor) {
      toast.error('Please select a color variant');
      return false;
    }
    return true;
  };

  const handleAddToBag = () => {
    if (!validateSelection()) return;
    addToCart(product, selectedSize || 'Free Size', selectedColor || 'Default', quantity);
    setQuickViewProduct(null);
  };

  const handleBuyNow = async () => {
    if (!validateSelection()) return;
    const updatedCart = await addToCart(
      product,
      selectedSize || 'Free Size',
      selectedColor || 'Default',
      quantity,
      { openCart: false }
    );
    if (updatedCart) {
      setQuickViewProduct(null);
      setIsCheckoutOpen(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slateText-main/60 backdrop-blur-sm flex items-start md:items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-4xl my-auto bg-white rounded-2xl shadow-2xl border border-surface-border overflow-y-auto md:overflow-hidden flex flex-col md:flex-row max-h-[92vh]">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="sticky md:absolute top-3 right-3 sm:top-4 sm:right-4 self-end z-20 w-9 h-9 rounded-full bg-white/95 hover:bg-white border border-surface-border text-slateText-main flex items-center justify-center shadow-soft-sm transition-transform hover:scale-105 cursor-pointer shrink-0 -mb-9 md:mb-0"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Editorial Gallery */}
        <div className="w-full md:w-1/2 p-4 sm:p-6 bg-[#FCF9F6] flex flex-col justify-between border-b md:border-b-0 md:border-r border-surface-border shrink-0">
          <div className="relative aspect-[3/4] max-h-[260px] sm:max-h-[320px] md:max-h-[380px] mx-auto w-full overflow-hidden bg-white border border-surface-border">
            {images.length > 0 ? (
              <img
                src={images[activeImgIdx] || images[0]}
                alt={product.name}
                onError={() => {
                  const broken = images[activeImgIdx] || images[0];
                  if (broken) {
                    setFailedImages((prev) => ({ ...prev, [broken]: true }));
                    setActiveImgIdx(0);
                  }
                }}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-[#FAF5F4] flex flex-col items-center justify-center gap-2 text-slateText-muted">
                <ImageIcon className="w-9 h-9 opacity-45" />
                <span className="text-[11px] font-medium uppercase tracking-wider opacity-70">
                  Image Unavailable
                </span>
              </div>
            )}
            {discountPercent > 0 && (
              <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase bg-brand-600 text-white">
                -{discountPercent}%
              </span>
            )}
            <button
              type="button"
              onClick={() => toggleWishlist(prodId, product.name)}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 flex items-center justify-center text-slateText-main hover:text-brand-600 border border-surface-border transition-colors cursor-pointer"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-brand-500 text-brand-500' : ''}`} />
            </button>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveImgIdx((prev) => (prev - 1 + images.length) % images.length)}
                  aria-label="Previous image"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slateText-main flex items-center justify-center border border-surface-border shadow-soft-sm cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveImgIdx((prev) => (prev + 1) % images.length)}
                  aria-label="Next image"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slateText-main flex items-center justify-center border border-surface-border shadow-soft-sm cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2.5 mt-4 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImgIdx(i)}
                  className={`w-14 h-18 overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                    activeImgIdx === i
                      ? 'border-brand-500'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`View ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-surface-border text-center">
            <div className="p-2 bg-white border border-surface-border">
              <Truck className="w-4 h-4 text-brand-500 mx-auto mb-1" />
              <p className="text-[10px] font-semibold text-slateText-main">Free Delivery</p>
              <p className="text-[9px] text-slateText-muted">Above ₹999</p>
            </div>
            <div className="p-2 bg-white border border-surface-border">
              <RotateCcw className="w-4 h-4 text-brand-500 mx-auto mb-1" />
              <p className="text-[10px] font-semibold text-slateText-main">7-Day Exchange</p>
              <p className="text-[9px] text-slateText-muted">Doorstep Pickup</p>
            </div>
            <div className="p-2 bg-white border border-surface-border">
              <ShieldCheck className="w-4 h-4 text-brand-500 mx-auto mb-1" />
              <p className="text-[10px] font-semibold text-slateText-main">100% Authentic</p>
              <p className="text-[9px] text-slateText-muted">Atelier Verified</p>
            </div>
          </div>
        </div>

        {/* Right: Product Details */}
        <div className="w-full md:w-1/2 p-4 sm:p-6 lg:p-8 md:overflow-y-auto flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-600">
                {product.brand || product.category || 'La Primorà'}
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-slateText-main mt-1 leading-snug">
                {product.name}
              </h2>

              {Number(product.rating) > 0 && (
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-warm-50 text-warm-700 border border-warm-200 text-xs font-semibold">
                    <span>{Number(product.rating).toFixed(1)}</span>
                    <Star className="w-3 h-3 fill-warm-500 text-warm-500" />
                  </div>
                  {Number(product.reviewsCount) > 0 && (
                    <span className="text-xs text-slateText-muted">
                      ({product.reviewsCount} verified reviews)
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-baseline gap-3 p-3.5 bg-[#FCF9F6] border border-surface-border">
              <span className="text-2xl font-bold text-slateText-main">
                {formatCurrency(product.price)}
              </span>
              {hasDiscount && (
                <span className="text-sm text-slateText-muted line-through">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="text-xs font-semibold text-brand-700 bg-brand-50 px-2 py-0.5 border border-brand-200">
                  Save {discountPercent}%
                </span>
              )}
            </div>

            {product.description && (
              <p className="text-xs text-slateText-muted leading-relaxed">
                {product.description}
              </p>
            )}

            {/* Size Selector (only shown if product has sizes) */}
            {sizes.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slateText-main uppercase tracking-[0.14em]">
                    Size: <span className="text-brand-600">{selectedSize}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => toast.info('La Primorà Size Guide: XS (34"), S (36"), M (38"), L (40"), XL (42")')}
                    className="text-xs font-medium text-brand-600 hover:underline cursor-pointer"
                  >
                    Size Guide
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {sizes.map((sz) => {
                    const variantForSize = variants.find(
                      (v) => v.size === sz && (!selectedColor || v.color === selectedColor)
                    );
                    const sizeOut = variantForSize ? Number(variantForSize.stock) <= 0 : false;
                    return (
                      <button
                        key={sz}
                        type="button"
                        disabled={sizeOut}
                        onClick={() => {
                          setSelectedSize(sz);
                          setQuantity(1);
                        }}
                        className={`min-w-[44px] px-3 h-10 text-xs font-semibold transition-all border ${
                          sizeOut
                            ? 'bg-surface-muted text-slateText-muted border-surface-border line-through opacity-50 cursor-not-allowed'
                            : selectedSize === sz
                              ? 'bg-brand-500 text-white border-brand-500 cursor-pointer'
                              : 'bg-white text-slateText-main hover:border-brand-400 border-surface-border cursor-pointer'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Color Selection (only shown when real color variants exist) */}
            {colors.length > 0 && (
              <div className="space-y-2">
                <span className="text-[11px] font-semibold text-slateText-main uppercase tracking-[0.14em]">
                  Shade: <span className="text-slateText-muted font-normal">{selectedColor}</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setSelectedColor(c);
                        setQuantity(1);
                      }}
                      className={`px-3 py-1.5 text-xs font-medium transition-all border cursor-pointer ${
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

            {/* Quantity & Availability */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-semibold text-slateText-main uppercase tracking-[0.14em]">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-surface-border bg-white">
                  <button
                    type="button"
                    disabled={quantity <= 1 || isOutOfStock}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-8 h-8 flex items-center justify-center text-slateText-main hover:bg-[#FCF9F6] disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-xs font-semibold text-slateText-main">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={isOutOfStock || quantity >= Math.max(1, availableStock)}
                    onClick={() =>
                      setQuantity((q) => Math.min(Math.max(1, availableStock), q + 1))
                    }
                    aria-label="Increase quantity"
                    className="w-8 h-8 flex items-center justify-center text-slateText-main hover:bg-[#FCF9F6] disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <span
                className={`text-xs font-medium ${
                  isOutOfStock
                    ? 'text-roseDanger-600'
                    : availableStock <= 5
                      ? 'text-warm-700'
                      : 'text-emeraldGreen-700'
                }`}
              >
                {isOutOfStock
                  ? 'Out of Stock'
                  : availableStock <= 5
                    ? `Only ${availableStock} left`
                    : 'In Stock'}
              </span>
            </div>

            {/* Pincode Checker */}
            <form onSubmit={handleCheckPincode} className="space-y-1.5 pt-1">
              <span className="text-[11px] font-semibold text-slateText-main uppercase tracking-[0.14em]">
                Delivery Estimate
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-Digit Pincode (e.g. 400001)"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  className="flex-1 px-3 py-2 bg-[#FCF9F6] border border-surface-border text-xs font-medium outline-none focus:bg-white focus:border-brand-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-slateText-main hover:bg-brand-600 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                >
                  Check
                </button>
              </div>
              {pincodeStatus && (
                <p
                  className={`text-xs font-medium ${
                    pincodeStatus.success ? 'text-emeraldGreen-600' : 'text-roseDanger-500'
                  }`}
                >
                  {pincodeStatus.message}
                </p>
              )}
            </form>
          </div>

          <div className="pt-4 border-t border-surface-border grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAddToBag}
              className="w-full py-3.5 px-4 border border-brand-500 text-brand-600 hover:bg-brand-50 disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-xs tracking-[0.14em] uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{isOutOfStock ? 'Out of Stock' : 'Add to Bag'}</span>
            </button>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleBuyNow}
              className="w-full py-3.5 px-4 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs tracking-[0.14em] uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>Buy Now</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductQuickViewModal;
