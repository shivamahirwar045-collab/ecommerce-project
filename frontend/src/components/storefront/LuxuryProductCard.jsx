import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  Heart,
  Eye,
  ShoppingBag,
  Star,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatters';

const COLOR_HEX_MAP = {
  burgundy: '#78163B',
  wine: '#78163B',
  'ruby red': '#A71950',
  'crimson red': '#9E1B32',
  red: '#A71950',
  'blush pink': '#E8A4B8',
  'peach pink': '#E8B4A0',
  pink: '#D85A83',
  rose: '#D85A83',
  'royal emerald': '#1D5E47',
  emerald: '#1D5E47',
  'sage floral': '#8BA382',
  'olive green': '#5D6641',
  green: '#2E6B4E',
  'midnight navy': '#1E2A44',
  navy: '#1E2A44',
  'indigo blue': '#304770',
  blue: '#3B5998',
  'charcoal grey': '#3B3638',
  charcoal: '#292326',
  black: '#231F20',
  'ivory white': '#F3ECE6',
  ivory: '#F3ECE6',
  white: '#FFFFFF',
  'gold mustard': '#C8A77B',
  'gold cream': '#DFC69D',
  gold: '#C8A77B',
  champagne: '#C8A77B',
  beige: '#DCCBB8',
  lavender: '#A695B8',
};

const getSwatchColor = (colorName = '') => {
  const lower = colorName.toLowerCase();
  for (const [key, hex] of Object.entries(COLOR_HEX_MAP)) {
    if (lower.includes(key)) return hex;
  }
  return '#A71950';
};

export const LuxuryProductCard = ({ product, onNavigate }) => {
  const { addToCart, setQuickViewProduct, wishlistIds, toggleWishlist } = useCart();

  const prodId = product._id || product.id;
  const isWishlisted = wishlistIds.includes(prodId);

  const variants = Array.isArray(product.variants) ? product.variants : [];
  const uniqueColors = useMemo(
    () => Array.from(new Set(variants.map((v) => v.color).filter(Boolean))),
    [variants]
  );
  const uniqueSizes = useMemo(() => {
    const listed = Array.isArray(product.sizes) ? product.sizes.filter(Boolean) : [];
    const fromVariants = variants.map((v) => v.size).filter(Boolean);
    return Array.from(new Set([...listed, ...fromVariants]));
  }, [product.sizes, variants]);

  const [selectedColor, setSelectedColor] = useState(uniqueColors[0] || '');
  const [showAllColors, setShowAllColors] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [hasInteractedSlider, setHasInteractedSlider] = useState(false);
  const [loadedSrcs, setLoadedSrcs] = useState({});
  const [failedSrcs, setFailedSrcs] = useState({});

  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const didSwipeRef = useRef(false);

  // Sync default color if product prop changes
  useEffect(() => {
    setSelectedColor(uniqueColors[0] || '');
    setActiveImgIdx(0);
    setHasInteractedSlider(false);
    setShowAllColors(false);
  }, [prodId, uniqueColors.join('|')]);

  // Resolve real gallery images (color-specific first if available, then product.images, never duplicating)
  const galleryImages = useMemo(() => {
    const colorMatchedUrls = [];
    if (selectedColor) {
      if (product.colorImages && Array.isArray(product.colorImages[selectedColor])) {
        colorMatchedUrls.push(...product.colorImages[selectedColor]);
      }
      variants.forEach((v) => {
        if (v.color === selectedColor) {
          if (Array.isArray(v.images)) colorMatchedUrls.push(...v.images);
          if (typeof v.image === 'string' && v.image.trim()) colorMatchedUrls.push(v.image);
        }
      });
    }

    const baseImages = Array.isArray(product.images)
      ? product.images
      : product.image
        ? [product.image]
        : [];

    const combined =
      colorMatchedUrls.length > 0 ? colorMatchedUrls : baseImages;

    const deduped = Array.from(
      new Set(combined.filter((src) => typeof src === 'string' && src.trim().length > 0))
    );

    return deduped;
  }, [product.images, product.image, product.colorImages, variants, selectedColor]);

  // Clamp index if gallery length shrinks
  useEffect(() => {
    if (activeImgIdx >= galleryImages.length) {
      setActiveImgIdx(0);
    }
  }, [galleryImages.length, activeImgIdx]);

  const hasMultipleImages = galleryImages.length > 1;
  const displayedIdx =
    !hasInteractedSlider && hovered && hasMultipleImages ? 1 : activeImgIdx;
  const currentImgSrc =
    galleryImages.length === 0
      ? null
      : failedSrcs[galleryImages[displayedIdx]]
        ? galleryImages.find((src) => !failedSrcs[src]) || null
        : galleryImages[displayedIdx];

  const handleNextImage = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!hasMultipleImages) return;
    setHasInteractedSlider(true);
    setActiveImgIdx((displayedIdx + 1) % galleryImages.length);
  };

  const handlePrevImage = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!hasMultipleImages) return;
    setHasInteractedSlider(true);
    setActiveImgIdx((displayedIdx - 1 + galleryImages.length) % galleryImages.length);
  };

  const handleColorSelect = (e, colorName) => {
    e.stopPropagation();
    setSelectedColor(colorName);
    setActiveImgIdx(0);
    setHasInteractedSlider(false);
  };

  const handleTouchStart = (e) => {
    if (!e.touches || e.touches.length === 0) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    didSwipeRef.current = false;
  };

  const handleTouchMove = (e) => {
    if (touchStartX.current === null || !e.touches || e.touches.length === 0) return;
    const dx = Math.abs(e.touches[0].clientX - touchStartX.current);
    const dy = Math.abs(e.touches[0].clientY - touchStartY.current);
    if (dx > 12 && dx > dy) {
      didSwipeRef.current = true;
    }
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || !e.changedTouches || e.changedTouches.length === 0) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = Math.abs(e.changedTouches[0].clientY - touchStartY.current);

    if (hasMultipleImages && Math.abs(deltaX) > 36 && Math.abs(deltaX) > deltaY) {
      didSwipeRef.current = true;
      setHasInteractedSlider(true);
      if (deltaX < 0) {
        setActiveImgIdx((prev) => (prev + 1) % galleryImages.length);
      } else {
        setActiveImgIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
      }
    }

    touchStartX.current = null;
    touchStartY.current = null;
    setTimeout(() => {
      didSwipeRef.current = false;
    }, 150);
  };

  // Stock & Discount calculations strictly from real product fields
  const colorVariants = selectedColor
    ? variants.filter((v) => v.color === selectedColor)
    : variants;
  const availableSizesForColor = colorVariants.filter((v) => Number(v.stock) > 0);
  const effectiveStock =
    colorVariants.length > 0
      ? colorVariants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0)
      : Number(product.stock ?? 10);
  const isOutOfStock = Number(product.stock) === 0 || (variants.length > 0 && effectiveStock <= 0);

  const defaultSize =
    availableSizesForColor[0]?.size ||
    uniqueSizes[0] ||
    product.variants?.[0]?.size ||
    'Free Size';

  const hasDiscount =
    product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price);
  const discountPercent = hasDiscount
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const visibleSwatches = showAllColors ? uniqueColors : uniqueColors.slice(0, 3);
  const hiddenSwatchCount = uniqueColors.length > 3 ? uniqueColors.length - 3 : 0;

  const requiresVariantChoice = uniqueSizes.length > 1 || uniqueColors.length > 1;

  const openQuickViewWithState = () => {
    setQuickViewProduct({
      ...product,
      initialColor: selectedColor || undefined,
      initialSize: defaultSize,
      initialImgIdx: displayedIdx,
    });
  };

  const handleCardClick = () => {
    if (didSwipeRef.current) return;
    if (onNavigate) {
      onNavigate(product, {
        selectedColor: selectedColor || undefined,
        activeImgIdx: displayedIdx,
      });
    } else {
      openQuickViewWithState();
    }
  };

  const handleQuickBuy = (e) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    if (requiresVariantChoice) {
      openQuickViewWithState();
    } else {
      addToCart(product, defaultSize, selectedColor || 'Default', 1);
    }
  };

  const handleGalleryKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      handleNextImage(e);
    } else if (e.key === 'ArrowLeft') {
      handlePrevImage(e);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCardClick();
    }
  };

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group flex flex-col justify-between bg-white border border-surface-border/70 hover:border-brand-300/80 transition-all duration-300"
    >
      <div>
        {/* Portrait Fashion Image Slider Container */}
        <div
          role="button"
          tabIndex={0}
          aria-label={`View ${product.name}`}
          onClick={handleCardClick}
          onKeyDown={handleGalleryKeyDown}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="relative aspect-[3/4] overflow-hidden bg-[#F7F1EC] cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500/40"
        >
          {/* Loading placeholder until image paints */}
          {currentImgSrc && !loadedSrcs[currentImgSrc] && (
            <div className="absolute inset-0 bg-[#F3ECE6] animate-pulse" aria-hidden="true" />
          )}

          {currentImgSrc ? (
            <img
              src={currentImgSrc}
              alt={selectedColor ? `${product.name} in ${selectedColor}` : product.name}
              loading="lazy"
              onLoad={() => setLoadedSrcs((prev) => ({ ...prev, [currentImgSrc]: true }))}
              onError={() => setFailedSrcs((prev) => ({ ...prev, [currentImgSrc]: true }))}
              className={`w-full h-full object-cover object-top transition-all duration-500 ease-out ${
                isOutOfStock ? 'opacity-65 grayscale-[20%]' : 'group-hover:scale-[1.03]'
              }`}
            />
          ) : (
            <div className="w-full h-full bg-[#F7F1EC] flex flex-col items-center justify-center gap-2 text-slateText-muted px-4 text-center">
              <ImageIcon className="w-8 h-8 opacity-45" />
              <span className="text-[11px] font-medium uppercase tracking-wider opacity-70">
                Image Unavailable
              </span>
            </div>
          )}

          {/* Top Left Couture Badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10 pointer-events-none">
            {isOutOfStock ? (
              <span className="px-2 py-0.5 bg-slateText-main text-white text-[9px] font-semibold tracking-[0.12em] uppercase">
                Out of Stock
              </span>
            ) : (
              <>
                {discountPercent > 0 && (
                  <span className="px-2 py-0.5 bg-brand-600 text-white text-[9px] font-semibold tracking-[0.12em] uppercase">
                    -{discountPercent}%
                  </span>
                )}
                {product.badge && (
                  <span className="px-2 py-0.5 bg-white/95 text-slateText-main text-[9px] font-medium tracking-[0.1em] uppercase border border-surface-border">
                    {product.badge}
                  </span>
                )}
              </>
            )}
          </div>

          {/* Top Right Wishlist Heart */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(prodId, product.name);
            }}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slateText-main flex items-center justify-center border border-surface-border/80 transition-transform hover:scale-105 cursor-pointer shadow-xs"
          >
            <Heart
              className={`w-3.5 h-3.5 transition-colors ${
                isWishlisted ? 'fill-brand-500 text-brand-500' : 'text-slateText-main'
              }`}
            />
          </button>

          {/* Left / Right Image Slider Arrows (Only rendered when >1 image exists) */}
          {hasMultipleImages && (
            <>
              <button
                type="button"
                onClick={handlePrevImage}
                aria-label={`Previous image of ${product.name}`}
                className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 hover:bg-white text-slateText-main hover:text-brand-600 border border-surface-border/80 flex items-center justify-center shadow-soft-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 transition-opacity cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextImage}
                aria-label={`Next image of ${product.name}`}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 hover:bg-white text-slateText-main hover:text-brand-600 border border-surface-border/80 flex items-center justify-center shadow-soft-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 transition-opacity cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Subtle GANT-Inspired Mini Thumbnail & Indicator Navigation (Only when >1 image exists) */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="hidden sm:flex items-center gap-1.5 absolute bottom-12 left-2.5 z-20 p-1 bg-white/92 backdrop-blur-xs border border-surface-border shadow-soft-sm opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200"
              >
                {galleryImages.map((thumbSrc, idx) => (
                  <button
                    key={thumbSrc}
                    type="button"
                    onMouseEnter={() => {
                      setHasInteractedSlider(true);
                      setActiveImgIdx(idx);
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setHasInteractedSlider(true);
                      setActiveImgIdx(idx);
                    }}
                    aria-label={`Preview angle ${idx + 1} of ${galleryImages.length}`}
                    className={`w-7 h-9 overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                      displayedIdx === idx
                        ? 'border-brand-600 opacity-100'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    {failedSrcs[thumbSrc] ? (
                      <div className="w-full h-full bg-[#FAF5F4] flex items-center justify-center text-slateText-muted">
                        <ImageIcon className="w-3 h-3 opacity-60" />
                      </div>
                    ) : (
                      <img
                        src={thumbSrc}
                        alt=""
                        aria-hidden="true"
                        onError={() => setFailedSrcs((prev) => ({ ...prev, [thumbSrc]: true }))}
                        className="w-full h-full object-cover object-top"
                      />
                    )}
                  </button>
                ))}
              </div>

              {/* Mobile Indicator Dots & Compact Count Badge */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="flex sm:hidden items-center gap-1 absolute bottom-12 left-1/2 -translate-x-1/2 z-10 px-2 py-1 rounded-full bg-white/85 backdrop-blur-xs border border-surface-border/60"
              >
                {galleryImages.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setHasInteractedSlider(true);
                      setActiveImgIdx(idx);
                    }}
                    aria-label={`View image ${idx + 1} of ${galleryImages.length}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      displayedIdx === idx ? 'w-3.5 bg-brand-600' : 'w-1.5 bg-slateText-muted/40 hover:bg-brand-400'
                    }`}
                  />
                ))}
              </div>
            </>
          )}

          {/* Quick Buy & Quick View Bar (Always clean on mobile/desktop hover) */}
          <div className="absolute inset-x-2.5 bottom-2.5 z-20 flex items-center gap-1.5 opacity-100 sm:opacity-0 sm:translate-y-1.5 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-300">
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleQuickBuy}
              className={`flex-1 py-2 px-2.5 text-[10px] sm:text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors flex items-center justify-center gap-1.5 border shadow-soft-sm ${
                isOutOfStock
                  ? 'bg-white/90 text-slateText-muted border-surface-border cursor-not-allowed'
                  : 'bg-white/95 hover:bg-brand-600 text-slateText-main hover:text-white border-surface-border cursor-pointer'
              }`}
            >
              <ShoppingBag className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {isOutOfStock
                  ? 'Sold Out'
                  : requiresVariantChoice
                    ? 'Quick Buy'
                    : 'Quick Add'}
              </span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openQuickViewWithState();
              }}
              aria-label={`Quick view ${product.name}`}
              className="w-8 h-8 sm:w-9 sm:h-9 bg-white/95 hover:bg-slateText-main text-slateText-main hover:text-white flex items-center justify-center border border-surface-border shadow-soft-sm transition-colors cursor-pointer shrink-0"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Product Info Block */}
        <div className="p-2.5 sm:p-4 space-y-1.5">
          {/* Brand + Real Rating Row */}
          <div className="flex items-center justify-between gap-2 text-[10px] tracking-[0.14em] uppercase text-slateText-muted">
            <span className="truncate">{product.brand || product.category}</span>
            {Number(product.rating) > 0 && (
              <span className="inline-flex items-center gap-1 text-slateText-main font-medium shrink-0">
                <Star className="w-3 h-3 fill-warm-500 text-warm-500" />
                <span>{Number(product.rating).toFixed(1)}</span>
                {Number(product.reviewsCount) > 0 && (
                  <span className="text-slateText-muted font-normal">
                    ({product.reviewsCount})
                  </span>
                )}
              </span>
            )}
          </div>

          {/* Product Title */}
          <h3
            onClick={handleCardClick}
            className="text-xs sm:text-sm font-medium text-slateText-main hover:text-brand-600 transition-colors line-clamp-1 cursor-pointer"
          >
            {product.name}
          </h3>

          {/* Pricing Row */}
          <div className="flex items-baseline flex-wrap gap-1.5 sm:gap-2">
            <span className="text-sm font-semibold text-slateText-main">
              {formatCurrency(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-slateText-muted line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
            {discountPercent > 0 && (
              <span className="text-[10px] font-semibold text-brand-600">
                {discountPercent}% OFF
              </span>
            )}
          </div>

          {/* Interactive Variant Color Swatches (only if real colors exist) */}
          {uniqueColors.length > 0 && (
            <div className="flex items-center flex-wrap gap-1.5 pt-1">
              {visibleSwatches.map((colorName) => {
                const isSelected = selectedColor === colorName;
                return (
                  <button
                    key={colorName}
                    type="button"
                    onClick={(e) => handleColorSelect(e, colorName)}
                    title={colorName}
                    aria-label={`Select color ${colorName}`}
                    aria-pressed={isSelected}
                    className={`w-4 h-4 rounded-full border transition-all cursor-pointer ${
                      isSelected
                        ? 'ring-2 ring-brand-600 ring-offset-1 border-brand-600 scale-105'
                        : 'border-surface-border hover:scale-110'
                    }`}
                    style={{ backgroundColor: getSwatchColor(colorName) }}
                  />
                );
              })}

              {hiddenSwatchCount > 0 && !showAllColors && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowAllColors(true);
                  }}
                  aria-label={`Show ${hiddenSwatchCount} more colors`}
                  className="text-[10px] font-medium text-slateText-muted hover:text-brand-600 px-1 py-0.5 border border-surface-border rounded bg-[#FCF9F6] cursor-pointer"
                >
                  +{hiddenSwatchCount} more
                </button>
              )}

              {selectedColor && (
                <span className="text-[10px] text-slateText-muted truncate max-w-[90px] ml-0.5">
                  {selectedColor}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default LuxuryProductCard;
