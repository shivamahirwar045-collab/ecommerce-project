import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Plus,
  LayoutGrid,
  List,
  Eye,
  Edit3,
  Trash2,
  Tag,
  Star,
  ArrowUpDown,
  ShoppingBag,
  Sparkles,
  Flame,
  X,
  SlidersHorizontal,
  RotateCcw,
  Image as ImageIcon,
  UploadCloud,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { SearchBar } from '../../components/common/SearchBar';
import { FilterBar } from '../../components/common/FilterBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { EmptyState } from '../../components/common/EmptyState';
import { Pagination } from '../../components/common/Pagination';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { productService } from '../../services/productService';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import { PRODUCT_CATEGORIES, PRODUCT_BRANDS } from '../../utils/constants';
import { OfferSaleSlider } from '../../components/storefront/OfferSaleSlider';
import { LuxuryProductCard } from '../../components/storefront/LuxuryProductCard';
import { CollectionFilterPanel } from '../../components/storefront/CollectionFilterPanel';

const COLLECTION_DESCRIPTIONS = {
  All: 'Discover tailored silhouettes, handwoven silks, and contemporary couture crafted for effortless poise.',
  "Women's Ethnic": 'Heirloom Banarasi weaves, chanderi drapes, and embroidered ethnic silhouettes for luminous occasions.',
  "Women's Western": 'Fluid satin slip dresses, sculpted resortwear, and effortless daytime tailoring.',
  "Men's Casuals": 'Relaxed indigo weaves, tailored street silhouettes, and breathable everyday textures.',
  "Men's Formals": 'Crisp Italian linens, slim-fit cotton shirting, and structured wardrobe staples.',
  'Festive & Winter': 'Ceremonial sherwanis, velvet accents, and artisanal weaves designed for celebratory evenings.',
  'Kids Collection': 'Playful handloom silhouettes and festive ensembles crafted with breathable comfort.',
};

const AdminProductImage = ({ images = [], alt, className = '' }) => {
  const [imgIdx, setImgIdx] = useState(0);
  const validList = Array.isArray(images)
    ? images.filter((u) => typeof u === 'string' && u.trim().length > 0)
    : [];
  const src = validList[imgIdx] || null;

  useEffect(() => {
    setImgIdx(0);
  }, [images]);

  if (!src) {
    return (
      <div
        className={`${className} bg-[#FAF5F4] flex flex-col items-center justify-center gap-1 text-slateText-muted text-center`}
        aria-label={alt || 'No product image'}
      >
        <ImageIcon className="w-5 h-5 opacity-55 shrink-0" />
        <span className="text-[10px] font-medium leading-tight opacity-75 truncate max-w-full px-1">
          No Image
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => {
        if (imgIdx < validList.length) {
          setImgIdx((prev) => prev + 1);
        }
      }}
      className={className}
    />
  );
};

export const Products = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const toast = useToast();
  const { user } = useAuth();

  const isCustomer = user?.role === 'Customer';

  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({ totalProducts: 0, inStock: 0, lowStock: 0, outOfStock: 0 });
  const [viewMode, setViewMode] = useState('grid');
  const [showSortModal, setShowSortModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);

  useEffect(() => {
    if (showFilterModal || showSortModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showFilterModal, showSortModal]);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [catalogFacets, setCatalogFacets] = useState({});
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || 'All',
    selectedCategories: [],
    selectedGenders: [],
    selectedFabrics: [],
    selectedFits: [],
    brand: 'All',
    status: 'All',
    stockStatus: 'All',
    availability: 'all',
    sortBy: 'featured',
    sortOrder: 'desc',
    priceMin: '',
    priceMax: '',
    selectedSizes: [],
    selectedColors: [],
    selectedBrands: [],
    minRating: '',
    minDiscount: '',
  });

  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramSearch = searchParams.get('search');
    if (paramCat !== null) {
      setFilters((prev) => ({ ...prev, category: paramCat || 'All', selectedCategories: [] }));
    }
    if (paramSearch !== null) {
      setSearch(paramSearch);
    }
  }, [searchParams]);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [deleteProductItem, setDeleteProductItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 12,
        search: search || undefined,
        category: filters.category !== 'All' ? filters.category : undefined,
        selectedCategories: filters.selectedCategories?.length ? filters.selectedCategories : undefined,
        selectedGenders: filters.selectedGenders?.length ? filters.selectedGenders : undefined,
        selectedFabrics: filters.selectedFabrics?.length ? filters.selectedFabrics : undefined,
        selectedFits: filters.selectedFits?.length ? filters.selectedFits : undefined,
        brand: filters.brand !== 'All' ? filters.brand : undefined,
        status: isCustomer ? 'Published' : filters.status !== 'All' ? filters.status : undefined,
        stockStatus: isCustomer
          ? undefined
          : filters.stockStatus !== 'All'
            ? filters.stockStatus
            : undefined,
        availability: isCustomer && filters.availability !== 'all' ? filters.availability : undefined,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
        priceMin: filters.priceMin || undefined,
        priceMax: filters.priceMax || undefined,
        selectedSizes: filters.selectedSizes?.length ? filters.selectedSizes : undefined,
        selectedColors: filters.selectedColors?.length ? filters.selectedColors : undefined,
        selectedBrands: filters.selectedBrands?.length ? filters.selectedBrands : undefined,
        minRating: filters.minRating || undefined,
        minDiscount: filters.minDiscount || undefined,
      };

      const res = await productService.getProducts(params);
      if (res.success) {
        setProducts(res.data);
        setTotalCount(res.total);
        setTotalPages(res.totalPages);
        if (res.facets) {
          const genderOrder = ['Women', 'Men', 'Kids', 'Unisex'];
          setCatalogFacets((prev) => ({
            ...res.facets,
            genders: Array.from(
              new Set([...(prev?.genders || []), ...(res.facets.genders || [])])
            ).sort((a, b) => genderOrder.indexOf(a) - genderOrder.indexOf(b)),
          }));
        }
        if (res.stats) setStats(res.stats);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Failed to load catalog');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [filters, search, currentPage]);

  const handleFilterChange = (key, val) => {
    setFilters((prev) => ({
      ...prev,
      [key]: val,
      ...(key === 'category' ? { selectedCategories: [] } : {}),
    }));
    setCurrentPage(1);
  };

  const handleToggleCategory = (cat) => {
    setFilters((prev) => {
      // Merge active category pill into selectedCategories so multi-select stays unified
      const base =
        prev.selectedCategories.length > 0
          ? prev.selectedCategories
          : prev.category !== 'All'
            ? [prev.category]
            : [];
      const updated = base.includes(cat) ? base.filter((c) => c !== cat) : [...base, cat];
      return {
        ...prev,
        category: updated.length === 1 ? updated[0] : 'All',
        selectedCategories: updated.length > 1 ? updated : [],
      };
    });
    setCurrentPage(1);
  };

  const toggleArrayFilter = (key, value) => {
    setFilters((prev) => {
      const current = prev[key] || [];
      const updated = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      return { ...prev, [key]: updated };
    });
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setFilters({
      category: 'All',
      selectedCategories: [],
      selectedGenders: [],
      selectedFabrics: [],
      selectedFits: [],
      brand: 'All',
      status: 'All',
      stockStatus: 'All',
      availability: 'all',
      sortBy: 'featured',
      sortOrder: 'desc',
      priceMin: '',
      priceMax: '',
      selectedSizes: [],
      selectedColors: [],
      selectedBrands: [],
      minRating: '',
      minDiscount: '',
    });
    setCurrentPage(1);
    toast.info('All filters cleared');
  };

  const handleDeleteConfirm = async () => {
    if (!deleteProductItem) return;
    try {
      setDeleting(true);
      const res = await productService.deleteProduct(deleteProductItem._id);
      if (res.success) {
        toast.success(`Product "${deleteProductItem.name}" deleted`);
        setDeleteProductItem(null);
        fetchProducts();
      }
    } catch (error) {
      toast.error('Error deleting product');
    } finally {
      setDeleting(false);
    }
  };

  const SORT_OPTIONS = [
    { label: 'Featured Atelier', value: 'featured', icon: Sparkles, desc: 'Curated editorial edit' },
    { label: 'Best Selling', value: 'popular', icon: Sparkles, desc: 'Most coveted silhouettes' },
    { label: 'New Arrivals', value: 'newest', icon: Tag, desc: 'Latest seasonal drops' },
    { label: 'Price: Low to High', value: 'price_asc', icon: ArrowUpDown, desc: 'Accessible luxury first' },
    { label: 'Price: High to Low', value: 'price_desc', icon: ArrowUpDown, desc: 'Signature couture first' },
    { label: 'Discount: High to Low', value: 'discount', icon: Flame, desc: 'Highest savings first' },
    { label: 'Highest Rated', value: 'rating', icon: Star, desc: 'Top-rated by collectors' },
  ];

  const activeFiltersCount = [
    filters.priceMin || filters.priceMax ? 1 : 0,
    filters.selectedCategories?.length || 0,
    filters.selectedGenders?.length || 0,
    filters.selectedSizes?.length || 0,
    filters.selectedColors?.length || 0,
    filters.selectedFabrics?.length || 0,
    filters.selectedFits?.length || 0,
    filters.selectedBrands?.length || 0,
    filters.minRating ? 1 : 0,
    filters.minDiscount ? 1 : 0,
    filters.availability && filters.availability !== 'all' ? 1 : 0,
    filters.category !== 'All' ? 1 : 0,
    search ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const activeChips = [];
  if (filters.category !== 'All') {
    activeChips.push({
      key: 'cat-tab',
      label: filters.category,
      onRemove: () => handleFilterChange('category', 'All'),
    });
  }
  filters.selectedCategories.forEach((cat) =>
    activeChips.push({
      key: `cat-${cat}`,
      label: cat,
      onRemove: () => toggleArrayFilter('selectedCategories', cat),
    })
  );
  filters.selectedGenders.forEach((g) =>
    activeChips.push({
      key: `gender-${g}`,
      label: g,
      onRemove: () => toggleArrayFilter('selectedGenders', g),
    })
  );
  if (filters.availability === 'inStock') {
    activeChips.push({
      key: 'avail',
      label: 'In Stock Only',
      onRemove: () => handleFilterChange('availability', 'all'),
    });
  } else if (filters.availability === 'outOfStock') {
    activeChips.push({
      key: 'avail',
      label: 'Out of Stock',
      onRemove: () => handleFilterChange('availability', 'all'),
    });
  }
  if (filters.priceMin || filters.priceMax) {
    activeChips.push({
      key: 'price',
      label: `₹${filters.priceMin || '0'} – ₹${filters.priceMax || 'Any'}`,
      onRemove: () => {
        handleFilterChange('priceMin', '');
        handleFilterChange('priceMax', '');
      },
    });
  }
  filters.selectedSizes.forEach((sz) =>
    activeChips.push({
      key: `size-${sz}`,
      label: `Size ${sz}`,
      onRemove: () => toggleArrayFilter('selectedSizes', sz),
    })
  );
  filters.selectedColors.forEach((col) =>
    activeChips.push({
      key: `col-${col}`,
      label: col,
      onRemove: () => toggleArrayFilter('selectedColors', col),
    })
  );
  filters.selectedFabrics.forEach((fab) =>
    activeChips.push({
      key: `fab-${fab}`,
      label: fab,
      onRemove: () => toggleArrayFilter('selectedFabrics', fab),
    })
  );
  filters.selectedFits.forEach((ft) =>
    activeChips.push({
      key: `fit-${ft}`,
      label: ft,
      onRemove: () => toggleArrayFilter('selectedFits', ft),
    })
  );
  filters.selectedBrands.forEach((b) =>
    activeChips.push({
      key: `brand-${b}`,
      label: b,
      onRemove: () => toggleArrayFilter('selectedBrands', b),
    })
  );
  if (filters.minDiscount) {
    activeChips.push({
      key: 'disc',
      label: `${filters.minDiscount}%+ Off`,
      onRemove: () => handleFilterChange('minDiscount', ''),
    });
  }
  if (filters.minRating) {
    activeChips.push({
      key: 'rate',
      label: `${filters.minRating}★ & Above`,
      onRemove: () => handleFilterChange('minRating', ''),
    });
  }
  if (search) {
    activeChips.push({
      key: 'search',
      label: `"${search}"`,
      onRemove: () => setSearch(''),
    });
  }

  const customerQuickCategories = [
    { label: 'All Pieces', value: 'All' },
    { label: "Women's Ethnic", value: "Women's Ethnic" },
    { label: "Women's Western", value: "Women's Western" },
    { label: "Men's Formals", value: "Men's Formals" },
    { label: 'Festive & Winter', value: 'Festive & Winter' },
    { label: 'Kids Collection', value: 'Kids Collection' },
  ];

  const handleCardNavigate = (p, navState) => {
    navigate(`/products/${p._id || p.id}`, { state: navState });
  };

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto pb-16">
      {/* 1. Collection Header / Admin Header */}
      {isCustomer ? (
        <div className="space-y-4">
          <OfferSaleSlider />
          <div className="bg-white border border-surface-border px-5 py-6 sm:px-8 sm:py-7 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-[11px] tracking-[0.22em] uppercase font-semibold text-brand-600">
                La Primorà Boutique Collection
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-normal text-slateText-main">
                {filters.category === 'All' ? 'The Complete Collection' : filters.category}
              </h1>
              <p className="text-xs sm:text-sm text-slateText-muted leading-relaxed">
                {COLLECTION_DESCRIPTIONS[filters.category] || COLLECTION_DESCRIPTIONS.All}
              </p>
            </div>
            <div className="text-xs text-slateText-muted shrink-0">
              Showing <strong className="text-slateText-main font-semibold">{totalCount}</strong>{' '}
              {totalCount === 1 ? 'curated piece' : 'curated pieces'}
            </div>
          </div>

          {/* Quick Subcategory Links */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {customerQuickCategories.map((cat) => {
              const isActive = filters.category === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => handleFilterChange('category', cat.value)}
                  className={`px-4 py-2 text-xs font-semibold tracking-wide transition-all shrink-0 cursor-pointer border ${
                    isActive
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-white text-slateText-main hover:border-brand-300 border-surface-border'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          <PageHeader
            title="Products Catalog"
            subtitle="Manage boutique inventory, pricing, variations, and storefront listings"
            breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Products' }]}
            badge={`${totalCount} Active SKUs`}
          >
            {user?.role === 'Admin' && (
              <Button
                variant="outline"
                icon={UploadCloud}
                onClick={() => navigate('/products/bulk-upload')}
              >
                Bulk Upload Products
              </Button>
            )}
            {user?.role !== 'Staff' && (
              <Button variant="primary" icon={Plus} onClick={() => navigate('/products/add')}>
                Add Product
              </Button>
            )}
          </PageHeader>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            <div
              onClick={() => handleFilterChange('stockStatus', 'All')}
              className={`p-3 sm:p-4 rounded-xl border cursor-pointer transition-all ${
                filters.stockStatus === 'All'
                  ? 'bg-brand-50/70 border-brand-300 shadow-soft-sm'
                  : 'bg-white border-surface-border hover:bg-surface-bg'
              }`}
            >
              <p className="text-[10px] sm:text-[11px] font-bold text-slateText-muted uppercase truncate">
                Total Catalog
              </p>
              <p className="text-lg sm:text-xl font-bold text-slateText-main mt-0.5">
                {stats.totalProducts || products.length}
              </p>
            </div>

            <div
              onClick={() => handleFilterChange('stockStatus', 'inStock')}
              className={`p-3 sm:p-4 rounded-xl border cursor-pointer transition-all ${
                filters.stockStatus === 'inStock'
                  ? 'bg-emeraldGreen-50 border-emeraldGreen-500/40 shadow-soft-sm'
                  : 'bg-white border-surface-border hover:bg-surface-bg'
              }`}
            >
              <p className="text-[10px] sm:text-[11px] font-bold text-emeraldGreen-600 uppercase truncate">
                In Stock
              </p>
              <p className="text-lg sm:text-xl font-bold text-slateText-main mt-0.5">{stats.inStock}</p>
            </div>

            <div
              onClick={() => handleFilterChange('stockStatus', 'lowStock')}
              className={`p-3 sm:p-4 rounded-xl border cursor-pointer transition-all ${
                filters.stockStatus === 'lowStock'
                  ? 'bg-warm-50 border-warm-300 shadow-soft-sm'
                  : 'bg-white border-surface-border hover:bg-surface-bg'
              }`}
            >
              <p className="text-[10px] sm:text-[11px] font-bold text-warm-700 uppercase truncate">
                Low Stock Alert
              </p>
              <p className="text-lg sm:text-xl font-bold text-warm-700 mt-0.5">{stats.lowStock}</p>
            </div>

            <div
              onClick={() => handleFilterChange('stockStatus', 'outOfStock')}
              className={`p-3 sm:p-4 rounded-xl border cursor-pointer transition-all ${
                filters.stockStatus === 'outOfStock'
                  ? 'bg-roseDanger-50 border-roseDanger-500/40 shadow-soft-sm'
                  : 'bg-white border-surface-border hover:bg-surface-bg'
              }`}
            >
              <p className="text-[10px] sm:text-[11px] font-bold text-roseDanger-500 uppercase truncate">
                Out of Stock
              </p>
              <p className="text-lg sm:text-xl font-bold text-roseDanger-500 mt-0.5">{stats.outOfStock}</p>
            </div>
          </div>
        </>
      )}

      {/* 2. Collection Toolbar / Admin Filter Controls */}
      {isCustomer ? (
        <div className="space-y-3">
          <div className="bg-white border border-surface-border px-3.5 py-3 sm:px-5 flex flex-wrap items-center justify-between gap-3">
            {/* Left: Filter Trigger + Search */}
            <div className="flex items-center gap-2 sm:gap-2.5 flex-1 min-w-0 w-full sm:w-auto">
              {/* Mobile/Tablet Filter Drawer Button */}
              <button
                type="button"
                onClick={() => setShowFilterModal(true)}
                className={`lg:hidden px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.1em] flex items-center gap-1.5 border cursor-pointer shrink-0 ${
                  activeFiltersCount > 0
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-[#FCF9F6] text-slateText-main border-surface-border hover:border-brand-400'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters</span>
                {activeFiltersCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-white text-brand-700 text-[10px] font-bold">
                    {activeFiltersCount}
                  </span>
                )}
              </button>

              {/* Desktop Sidebar Collapse Toggle */}
              <button
                type="button"
                onClick={() => setDesktopSidebarOpen((prev) => !prev)}
                className="hidden lg:inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] border border-surface-border bg-[#FCF9F6] hover:border-brand-400 text-slateText-main cursor-pointer shrink-0"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-brand-600" />
                <span>{desktopSidebarOpen ? 'Hide Filters' : 'Show Filters'}</span>
                {activeFiltersCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-brand-600 text-white text-[10px] font-bold">
                    {activeFiltersCount}
                  </span>
                )}
              </button>

              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Search sarees, dresses, kurtas, linen..."
                className="flex-1 min-w-0"
              />
            </div>

            {/* Right: Count + Sort */}
            <div className="flex items-center gap-3 shrink-0 ml-auto">
              <span className="hidden sm:inline text-xs text-slateText-muted">
                <strong className="text-slateText-main">{totalCount}</strong> products
              </span>

              {/* Desktop Sort Select */}
              <div className="hidden sm:flex items-center gap-2">
                <label
                  htmlFor="collection-sort"
                  className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slateText-muted"
                >
                  Sort by:
                </label>
                <select
                  id="collection-sort"
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="px-3 py-2 bg-[#FCF9F6] border border-surface-border text-xs font-semibold text-slateText-main outline-none focus:border-brand-500 cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Mobile Sort Trigger */}
              <button
                type="button"
                onClick={() => setShowSortModal(true)}
                className="sm:hidden px-3 py-2 bg-[#FCF9F6] border border-surface-border text-slateText-main font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-brand-600" />
                <span>Sort</span>
              </button>
            </div>
          </div>

          {/* Active Filter Chips */}
          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slateText-muted mr-1">
                Active:
              </span>
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.onRemove}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-surface-border hover:border-brand-400 text-xs font-medium text-slateText-main cursor-pointer"
                >
                  <span>{chip.label}</span>
                  <X className="w-3 h-3 text-slateText-muted hover:text-brand-600" />
                </button>
              ))}
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-brand-600 hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear All</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search by name, SKU, or brand..."
              className="flex-1 min-w-0"
            />

            <div className="flex items-center bg-surface-muted p-1 rounded-xl border border-surface-border shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 sm:p-2 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-brand-600 shadow-soft-sm'
                    : 'text-slateText-muted hover:text-slateText-main'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 sm:p-2 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white text-brand-600 shadow-soft-sm'
                    : 'text-slateText-muted hover:text-slateText-main'
                }`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          <FilterBar
            filters={filters}
            options={{
              category: PRODUCT_CATEGORIES,
              brand: PRODUCT_BRANDS,
              status: ['All', 'Published', 'Draft', 'Archived'],
              sortBy: ['featured', 'popular', 'newest', 'price_asc', 'price_desc', 'rating'],
            }}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            activeFiltersCount={activeFiltersCount}
          />
        </div>
      )}

      {/* 3. Main Content: Customer Left Filter Sidebar + Responsive Grid OR Admin Views */}
      {isCustomer ? (
        <div className="flex flex-col lg:flex-row gap-6 xl:gap-8 items-start">
          {/* Desktop Persistent Left Filter Sidebar */}
          {desktopSidebarOpen && (
            <aside className="hidden lg:block w-64 xl:w-72 shrink-0 sticky top-24 bg-white border border-surface-border p-5 max-h-[calc(100vh-7rem)] overflow-y-auto">
              <CollectionFilterPanel
                filters={filters}
                facets={catalogFacets}
                onFilterChange={handleFilterChange}
                onToggleCategory={handleToggleCategory}
                onToggleArrayFilter={toggleArrayFilter}
                onResetFilters={handleResetFilters}
                activeFiltersCount={activeFiltersCount}
              />
            </aside>
          )}

          {/* Right Product Grid Area */}
          <div className="flex-1 min-w-0 w-full">
            {loading ? (
              <div
                className={`grid grid-cols-2 md:grid-cols-3 ${
                  desktopSidebarOpen ? 'xl:grid-cols-4' : 'lg:grid-cols-4'
                } gap-3 sm:gap-5`}
              >
                <SkeletonLoader type="product" count={8} />
              </div>
            ) : products.length === 0 ? (
              <EmptyState
                icon={ShoppingBag}
                title="No Pieces Found"
                description="We couldn't find any garments matching your active filters. Try clearing filters or adjusting your search."
                actionText="Reset All Filters"
                actionIcon={RotateCcw}
                onAction={handleResetFilters}
              />
            ) : (
              <div
                className={`grid grid-cols-2 md:grid-cols-3 ${
                  desktopSidebarOpen ? 'xl:grid-cols-4' : 'lg:grid-cols-4'
                } gap-3 sm:gap-5`}
              >
                {products.map((product) => (
                  <LuxuryProductCard
                    key={product._id || product.id}
                    product={product}
                    onNavigate={handleCardNavigate}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
          <SkeletonLoader type="product" count={8} />
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No Pieces Found"
          description="We couldn't find any garments matching your active filters. Try clearing filters or adjusting your search."
          actionText="Reset All Filters"
          actionIcon={RotateCcw}
          onAction={handleResetFilters}
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {products.map((product) => {
            const prodId = product._id || product.id;
            const discountPercent = product.compareAtPrice
              ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
              : null;

            return (
              <div
                key={prodId}
                className="group commerce-card p-3 sm:p-4 rounded-2xl flex flex-col justify-between relative overflow-hidden"
              >
                <div>
                  <div
                    className="relative rounded-xl overflow-hidden aspect-[4/5] bg-surface-muted mb-3 cursor-pointer"
                    onClick={() => navigate(`/products/${prodId}`)}
                  >
                    <AdminProductImage
                      images={product.images}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {discountPercent && discountPercent > 0 && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-brand-600 text-white font-bold text-[10px]">
                        {discountPercent}% OFF
                      </span>
                    )}

                    <div className="absolute inset-0 bg-slateText-main/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/products/${prodId}`);
                        }}
                        className="w-9 h-9 rounded-xl bg-white text-slateText-main flex items-center justify-center hover:bg-brand-50 hover:text-brand-600 shadow-soft-md transition-colors cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/products/edit/${prodId}`);
                        }}
                        className="w-9 h-9 rounded-xl bg-white text-slateText-main flex items-center justify-center hover:bg-brand-50 hover:text-brand-600 shadow-soft-md transition-colors cursor-pointer"
                        title="Edit Product"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteProductItem(product);
                        }}
                        className="w-9 h-9 rounded-xl bg-white text-roseDanger-500 flex items-center justify-center hover:bg-roseDanger-50 shadow-soft-md transition-colors cursor-pointer"
                        title="Delete Product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-semibold text-slateText-muted mb-1">
                    <span className="uppercase text-brand-600 font-bold">{product.brand}</span>
                    <span>{product.category}</span>
                  </div>

                  <h4
                    onClick={() => navigate(`/products/${prodId}`)}
                    className="text-xs sm:text-sm font-bold text-slateText-main line-clamp-1 cursor-pointer hover:text-brand-600 transition-colors"
                  >
                    {product.name}
                  </h4>

                  <div className="flex items-baseline gap-2 mt-1.5">
                    <span className="text-sm sm:text-base font-bold text-slateText-main">
                      {formatCurrency(product.price)}
                    </span>
                    {product.compareAtPrice && (
                      <span className="text-[11px] text-slateText-muted line-through">
                        {formatCurrency(product.compareAtPrice)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-surface-border gap-2 min-w-0">
                  <div className="flex items-center gap-1 text-xs font-semibold text-warm-700 shrink-0">
                    <Star className="w-3.5 h-3.5 fill-warm-500 text-warm-500" />
                    <span>{product.rating}</span>
                    <span className="text-[10px] text-slateText-muted font-normal">
                      ({product.reviewsCount})
                    </span>
                  </div>
                  <StatusBadge status={product.status} size="sm" className="shrink-0" />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="block sm:hidden space-y-2.5">
            {products.map((product) => (
              <div
                key={product._id}
                onClick={() => navigate(`/products/${product._id}`)}
                className="commerce-card p-3 rounded-2xl flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <AdminProductImage
                    images={product.images}
                    alt={product.name}
                    className="w-12 h-14 rounded-xl object-cover border border-surface-border shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slateText-main truncate">{product.name}</p>
                    <p className="text-[10px] text-slateText-muted">
                      {product.brand} • {product.category}
                    </p>
                    <p className="text-xs font-bold text-slateText-main mt-0.5">
                      {formatCurrency(product.price)}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <StatusBadge status={product.status} size="sm" />
                  <span className="text-[10px] font-semibold text-slateText-muted">
                    {product.stock} in stock
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden sm:block commerce-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-surface-border text-[11px] font-bold text-slateText-muted uppercase bg-surface-bg">
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Category / Brand</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Stock</th>
                    <th className="py-3 px-4">Sales</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border text-sm font-medium">
                  {products.map((product) => (
                    <tr key={product._id} className="hover:bg-brand-50/30 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <AdminProductImage
                            images={product.images}
                            alt={product.name}
                            className="w-12 h-14 rounded-xl object-cover border border-surface-border"
                          />
                          <div>
                            <p
                              onClick={() => navigate(`/products/${product._id}`)}
                              className="font-bold text-slateText-main hover:text-brand-600 cursor-pointer"
                            >
                              {product.name}
                            </p>
                            <p className="text-xs font-mono text-slateText-muted">SKU: {product.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-slateText-muted">
                        <p className="text-slateText-main">{product.category}</p>
                        <p className="text-[11px]">{product.brand}</p>
                      </td>
                      <td className="py-3 px-4 font-bold text-slateText-main">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                            product.stock <= product.lowStockThreshold
                              ? 'bg-roseDanger-50 text-roseDanger-500'
                              : 'bg-emeraldGreen-50 text-emeraldGreen-600'
                          }`}
                        >
                          {product.stock} in stock
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs font-bold text-slateText-main">
                        {formatNumber(product.salesCount)} units
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={product.status} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => navigate(`/products/${product._id}`)}
                            className="p-1.5 rounded-lg text-slateText-muted hover:text-brand-600 hover:bg-brand-50 transition-colors cursor-pointer"
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/products/edit/${product._id}`)}
                            className="p-1.5 rounded-lg text-slateText-muted hover:text-brand-600 hover:bg-brand-50 transition-colors cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteProductItem(product)}
                            className="p-1.5 rounded-lg text-slateText-muted hover:text-roseDanger-600 hover:bg-roseDanger-50 transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={totalCount}
          itemsPerPage={12}
        />
      )}

      {/* Mobile Filter Slide-Out Drawer */}
      {showFilterModal && (
        <div
          className="fixed inset-0 z-50 overflow-hidden bg-slateText-main/55 backdrop-blur-xs animate-fade-in flex items-end sm:items-stretch sm:justify-start"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowFilterModal(false);
          }}
        >
          <div
            className="w-full sm:w-[380px] bg-white rounded-t-2xl sm:rounded-none shadow-2xl border-t sm:border-t-0 sm:border-r border-surface-border overflow-hidden flex flex-col h-[88vh] sm:h-full justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-5 border-b border-surface-border bg-[#FCF9F6] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-brand-600 text-white flex items-center justify-center">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-medium text-slateText-main">
                    Refine Collection
                  </h3>
                  <p className="text-[11px] text-slateText-muted">
                    {totalCount} pieces match your selection
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowFilterModal(false)}
                aria-label="Close filters"
                className="w-8 h-8 bg-white border border-surface-border hover:bg-surface-muted text-slateText-main flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <CollectionFilterPanel
                filters={filters}
                facets={catalogFacets}
                onFilterChange={handleFilterChange}
                onToggleCategory={handleToggleCategory}
                onToggleArrayFilter={toggleArrayFilter}
                onResetFilters={handleResetFilters}
                activeFiltersCount={activeFiltersCount}
              />
            </div>

            <div className="p-4 border-t border-surface-border bg-[#FCF9F6] flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-3 border border-surface-border bg-white text-xs font-semibold uppercase tracking-wider text-slateText-main cursor-pointer"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setShowFilterModal(false)}
                className="flex-1 py-3 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
              >
                View {totalCount} Pieces
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Sort Sheet */}
      {showSortModal && (
        <div
          className="fixed inset-0 z-50 overflow-hidden bg-slateText-main/55 backdrop-blur-xs animate-fade-in flex items-end sm:items-stretch sm:justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSortModal(false);
          }}
        >
          <div
            className="w-full sm:w-[420px] bg-white rounded-t-2xl sm:rounded-none shadow-2xl border-t sm:border-t-0 sm:border-l border-surface-border overflow-hidden flex flex-col max-h-[85vh] sm:max-h-full sm:h-full justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-5 border-b border-surface-border bg-[#FCF9F6] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-brand-50 text-brand-600 flex items-center justify-center">
                  <ArrowUpDown className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-medium text-slateText-main">
                    Sort Collection
                  </h3>
                  <p className="text-[11px] text-slateText-muted">Select sorting preference</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowSortModal(false)}
                className="w-8 h-8 bg-white border border-surface-border text-slateText-main flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 sm:p-4 space-y-1.5 overflow-y-auto divide-y divide-surface-border">
              {SORT_OPTIONS.map((opt) => {
                const isSelected = filters.sortBy === opt.value;
                const IconComponent = opt.icon;
                return (
                  <label
                    key={opt.value}
                    onClick={() => {
                      handleFilterChange('sortBy', opt.value);
                      setShowSortModal(false);
                    }}
                    className={`py-3 px-3 flex items-center justify-between cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-brand-50 text-brand-700 font-semibold'
                        : 'hover:bg-surface-bg text-slateText-main'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 flex items-center justify-center ${
                          isSelected
                            ? 'bg-brand-600 text-white'
                            : 'bg-surface-muted text-slateText-muted'
                        }`}
                      >
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold">{opt.label}</p>
                        <p className="text-[10px] text-slateText-muted mt-0.5">{opt.desc}</p>
                      </div>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isSelected ? 'border-brand-600 bg-brand-600' : 'border-surface-border'
                      }`}
                    >
                      {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {!isCustomer && (
        <ConfirmDialog
          isOpen={!!deleteProductItem}
          title="Delete Product"
          message={`Are you sure you want to delete "${deleteProductItem?.name}"? This action cannot be undone.`}
          confirmText="Delete Product"
          cancelText="Cancel"
          variant="danger"
          loading={deleting}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteProductItem(null)}
        />
      )}
    </div>
  );
};

export default Products;
