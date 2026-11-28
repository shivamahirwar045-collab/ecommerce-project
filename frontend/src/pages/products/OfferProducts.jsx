import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Sparkles, ShoppingBag, Tag } from 'lucide-react';
import { productService, toOfferSlug } from '../../services/productService';
import { useToast } from '../../context/ToastContext';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { EmptyState } from '../../components/common/EmptyState';
import { LuxuryProductCard } from '../../components/storefront/LuxuryProductCard';

const formatSlugTitle = (slug = '') =>
  slug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

export const OfferProducts = () => {
  const { category } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [products, setProducts] = useState([]);
  const [categoryLabel, setCategoryLabel] = useState(
    location.state?.categoryName || formatSlugTitle(category)
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const loadOfferProducts = async () => {
      try {
        setLoading(true);
        const [prodRes, catRes] = await Promise.all([
          productService.getProducts({
            offerCategory: category,
            onSale: true,
            status: 'Published',
            sortBy: 'discount',
          }),
          productService.getOfferCategories(),
        ]);

        if (!mounted) return;

        if (prodRes.success) {
          setProducts(prodRes.data || []);
        }

        if (catRes.success && Array.isArray(catRes.data)) {
          const matched = catRes.data.find((c) => c.slug === toOfferSlug(category));
          if (matched?.name) {
            setCategoryLabel(matched.name);
          }
        }
      } catch (err) {
        console.error('Error loading offer products:', err);
        if (mounted) toast.error('Failed to load category offers');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadOfferProducts();
    return () => {
      mounted = false;
    };
  }, [category]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-surface-border shadow-soft-xs">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Boutique</span>
          </button>

          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 text-[10px] font-semibold uppercase tracking-wider border border-brand-200">
              <Sparkles className="w-3 h-3 text-brand-500" />
              Seasonal Privilege Offers
            </span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-slateText-main">
            {categoryLabel} Privilege Edit
          </h1>
          <p className="text-xs sm:text-sm text-slateText-muted">
            Curated {categoryLabel.toLowerCase()} pieces currently featured with seasonal atelier savings
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-blush text-brand-700 font-semibold text-xs border border-brand-200">
            <Tag className="w-3.5 h-3.5" />
            {products.length} {products.length === 1 ? 'Piece' : 'Pieces'} Available
          </span>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-7">
          <SkeletonLoader type="product" count={4} />
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={`No Active Offers in ${categoryLabel}`}
          description="There are currently no discounted pieces in this category. Explore our full couture collection instead."
          actionText="Back to Boutique"
          actionIcon={ArrowLeft}
          onAction={() => navigate('/products')}
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-7">
          {products.map((product) => (
            <LuxuryProductCard
              key={product._id || product.id}
              product={product}
              onNavigate={(p, navState) => navigate(`/products/${p._id || p.id}`, { state: navState })}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default OfferProducts;
