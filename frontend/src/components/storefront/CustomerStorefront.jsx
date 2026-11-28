import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  RotateCcw,
  Truck,
  ShieldCheck,
  Clock,
  Tag,
} from 'lucide-react';
import { productService } from '../../services/productService';
import { HeroBannerCarousel } from './HeroBannerCarousel';
import { LuxuryProductCard } from './LuxuryProductCard';

export const CustomerStorefront = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [priceRange, setPriceRange] = useState('all');

  useEffect(() => {
    Promise.all([
      productService.getProducts({ status: 'Published' }),
      productService.getCategories(),
    ])
      .then(([prodRes, catRes]) => {
        if (prodRes.success) setProducts(prodRes.data || []);
        if (catRes.success) setCategories(catRes.data || []);
      })
      .catch(() => {});
  }, []);

  const [timeLeft, setTimeLeft] = useState({ hours: 4, minutes: 28, seconds: 45 });
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 4, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const filteredProducts = products
    .filter((product) => {
      const matchCategory =
        selectedCategory === 'All' ||
        product.category?.toLowerCase() === selectedCategory.toLowerCase();
      const matchSearch =
        product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchPrice =
        priceRange === 'all'
          ? true
          : priceRange === 'under1000'
          ? product.price < 1000
          : priceRange === '1000-3000'
          ? product.price >= 1000 && product.price <= 3000
          : product.price > 3000;

      return matchCategory && matchSearch && matchPrice;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'rating') return (Number(b.rating) || 0) - (Number(a.rating) || 0);
      return (b.salesCount || 0) - (a.salesCount || 0);
    });

  return (
    <div className="space-y-8 pb-12 animate-fade-in">
      {/* 1. Editorial Hero Carousel */}
      <HeroBannerCarousel onSelectCategory={(cat) => setSelectedCategory(cat)} />

      {/* 2. Shop By Category Strip */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl sm:text-2xl font-medium text-slateText-main flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-500" /> Shop by Category
          </h3>
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`text-xs font-semibold tracking-wider uppercase cursor-pointer ${
              selectedCategory === 'All' ? 'text-brand-600' : 'text-slateText-muted hover:text-slateText-main'
            }`}
          >
            View All
          </button>
        </div>

        <div className="flex gap-3.5 overflow-x-auto pb-2 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`flex flex-col items-center gap-2 shrink-0 p-3 rounded-xl transition-all cursor-pointer border ${
              selectedCategory === 'All'
                ? 'bg-brand-50 border-brand-500 shadow-soft-sm'
                : 'bg-white border-surface-border hover:border-brand-300'
            }`}
          >
            <div className="w-14 h-14 rounded-full bg-brand-500 text-white flex items-center justify-center font-serif text-sm font-semibold">
              ALL
            </div>
            <span className="text-xs font-semibold text-slateText-main">All Boutique</span>
          </button>

          {categories.map((cat) => {
            const isSelected = selectedCategory.toLowerCase() === cat.name.toLowerCase();
            return (
              <button
                key={cat._id}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                className={`flex flex-col items-center gap-2 shrink-0 p-3 rounded-xl transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-brand-50 border-brand-500 shadow-soft-sm'
                    : 'bg-white border-surface-border hover:border-brand-300'
                }`}
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-14 h-14 rounded-full object-cover ring-1 ring-surface-border"
                />
                <span className="text-xs font-semibold text-slateText-main">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Private Privilege Event Bar */}
      <div className="bg-gradient-to-r from-[#78163B] via-[#8E1544] to-[#A71950] rounded-2xl p-4 sm:p-5 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-soft-md">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Tag className="w-5 h-5 text-[#C8A77B]" />
          </div>
          <div>
            <h4 className="text-sm font-semibold flex flex-wrap items-center gap-2">
              <span>Seasonal Couture Privilege — Extra 20% Off</span>
              <span className="px-2 py-0.5 bg-[#FCF9F6] text-[#78163B] text-[10px] font-bold tracking-wider uppercase">
                Code: FESTIVE20
              </span>
            </h4>
            <p className="text-xs text-white/80">Curated festive &amp; evening silhouettes at celebratory value</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-black/25 px-4 py-2 rounded-xl">
          <Clock className="w-4 h-4 text-[#C8A77B]" />
          <span className="text-xs text-white/85">Ends in:</span>
          <span className="px-2 py-1 rounded bg-black/35 text-xs font-bold text-[#F2D2DD] font-mono">
            0{timeLeft.hours}h
          </span>
          <span>:</span>
          <span className="px-2 py-1 rounded bg-black/35 text-xs font-bold text-[#F2D2DD] font-mono">
            {timeLeft.minutes < 10 ? `0${timeLeft.minutes}` : timeLeft.minutes}m
          </span>
          <span>:</span>
          <span className="px-2 py-1 rounded bg-black/35 text-xs font-bold text-[#F2D2DD] font-mono">
            {timeLeft.seconds < 10 ? `0${timeLeft.seconds}` : timeLeft.seconds}s
          </span>
        </div>
      </div>

      {/* 4. Filter & Sort Bar */}
      <div className="bg-white p-4 rounded-2xl border border-surface-border shadow-soft-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slateText-muted absolute left-3.5 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search sarees, dresses, kurtas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-bg border border-surface-border text-xs font-medium outline-none focus:bg-white focus:border-brand-500"
          />
        </div>

        <div className="flex flex-wrap gap-3 w-full md:w-auto items-center">
          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            className="px-3 py-2 rounded-xl bg-surface-bg border border-surface-border text-xs font-semibold text-slateText-main outline-none focus:border-brand-500"
          >
            <option value="all">All Prices</option>
            <option value="under1000">Under ₹1,000</option>
            <option value="1000-3000">₹1,000 - ₹3,000</option>
            <option value="above3000">Above ₹3,000</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 rounded-xl bg-surface-bg border border-surface-border text-xs font-semibold text-slateText-main outline-none focus:border-brand-500"
          >
            <option value="popular">Popularity</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>

          <span className="text-xs text-slateText-muted">
            Showing <strong className="text-slateText-main">{filteredProducts.length}</strong> pieces
          </span>
        </div>
      </div>

      {/* 5. Luxury Product Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-7">
        {filteredProducts.map((product) => (
          <LuxuryProductCard
            key={product._id || product.id}
            product={product}
            onNavigate={(p, navState) => navigate(`/products/${p._id || p.id}`, { state: navState })}
          />
        ))}
      </div>

      {/* 6. Boutique Guarantees */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
        <div className="p-4 rounded-xl bg-white border border-surface-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h5 className="text-xs font-bold text-slateText-main">Complimentary Express</h5>
            <p className="text-[11px] text-slateText-muted">On all orders above ₹999</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-surface-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-warm-50 text-warm-700 flex items-center justify-center shrink-0">
            <RotateCcw className="w-5 h-5" />
          </div>
          <div>
            <h5 className="text-xs font-bold text-slateText-main">7-Day Size Exchange</h5>
            <p className="text-[11px] text-slateText-muted">Complimentary doorstep pickup</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-surface-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emeraldGreen-50 text-emeraldGreen-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h5 className="text-xs font-bold text-slateText-main">100% Authentic Craft</h5>
            <p className="text-[11px] text-slateText-muted">Verified handloom &amp; fine fabrics</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-surface-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-surface-blush text-brand-700 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h5 className="text-xs font-bold text-slateText-main">Secure UPI &amp; COD</h5>
            <p className="text-[11px] text-slateText-muted">Cards, GPay, PhonePe &amp; COD</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerStorefront;
