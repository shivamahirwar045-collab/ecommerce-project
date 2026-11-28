import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, ShoppingBag, RotateCcw } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { EmptyState } from '../../components/common/EmptyState';
import { LuxuryProductCard } from '../../components/storefront/LuxuryProductCard';
import { productService } from '../../services/productService';
import { useAuth } from '../../context/AuthContext';

export const CategoryDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isCustomer = user?.role === 'Customer';

  const [products, setProducts] = useState([]);
  const [sortBy, setSortBy] = useState('featured');
  const [loading, setLoading] = useState(true);

  const formattedCategoryName = (slug || 'Category')
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  const displayCategoryName = products[0]?.category || formattedCategoryName;

  useEffect(() => {
    setLoading(true);
    productService
      .getProducts({
        category: slug,
        status: isCustomer ? 'Published' : undefined,
        sortBy,
      })
      .then((res) => {
        if (res.success) setProducts(res.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug, sortBy, isCustomer]);

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto pb-16">
      <PageHeader
        title={`${displayCategoryName} Collection`}
        subtitle={`Explore curated pieces in ${displayCategoryName}`}
        breadcrumbs={[
          { label: 'Home', path: '/' },
          { label: 'Categories', path: '/categories' },
          { label: displayCategoryName },
        ]}
        badge={`${products.length} ${products.length === 1 ? 'Piece' : 'Pieces'}`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort category products"
            className="px-3 py-2 bg-white border border-surface-border text-xs font-semibold text-slateText-main outline-none focus:border-brand-500 cursor-pointer"
          >
            <option value="featured">Featured Atelier</option>
            <option value="popular">Best Selling</option>
            <option value="newest">New Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="discount">Discount: High to Low</option>
          </select>

          <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate('/categories')}>
            Back
          </Button>
          {!isCustomer && user?.role !== 'Staff' && (
            <Button variant="primary" icon={Plus} onClick={() => navigate('/products/add')}>
              Add Product
            </Button>
          )}
        </div>
      </PageHeader>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          <SkeletonLoader type="product" count={8} />
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={`No Pieces in ${displayCategoryName}`}
          description="No boutique items match this category right now. Explore the complete collection instead."
          actionText="Explore Collection"
          actionIcon={RotateCcw}
          onAction={() => navigate('/products')}
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {products.map((p) => (
            <LuxuryProductCard
              key={p._id || p.id}
              product={p}
              onNavigate={(prod, navState) =>
                navigate(`/products/${prod._id || prod.id}`, { state: navState })
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoryDetails;
