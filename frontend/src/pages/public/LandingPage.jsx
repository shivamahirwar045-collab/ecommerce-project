import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles, Truck, RotateCcw, ShieldCheck, Check, ShoppingBag } from 'lucide-react';
import { Navbar } from '../../components/landing/Navbar';
import { Hero } from '../../components/landing/Hero';
import { Testimonials } from '../../components/landing/Testimonials';
import { FAQ } from '../../components/landing/FAQ';
import { Footer } from '../../components/landing/Footer';
import { LuxuryProductCard } from '../../components/storefront/LuxuryProductCard';
import { productService } from '../../services/productService';
import { settingsService } from '../../services/settingsService';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';

export const LandingPage = () => {
  const navigate = useNavigate();
  const { addToCart, setQuickViewProduct } = useCart();
  const { storeSettings } = useStore();
  const toast = useToast();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeArrivalTab, setActiveArrivalTab] = useState('All');
  const [activeLookIndex, setActiveLookIndex] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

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

  const arrivalFilters = ['All', "Women's Ethnic", "Women's Western", "Men's Formals", 'Festive & Winter'];

  const newArrivals = products
    .filter((p) => activeArrivalTab === 'All' || p.category === activeArrivalTab)
    .slice(0, 4);

  const bestSellers = [...products]
    .sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0))
    .slice(0, 4);

  const featuredCollectionProducts = products.slice(0, 3);

  const lookbookLooks = [
    {
      title: 'The Heritage Silk Ensemble',
      subtitle: 'Curated for evening receptions and intimate festive gatherings.',
      image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85',
      items: products.filter((p) => ['prd_001', 'prd_003', 'prd_012'].includes(p._id)).slice(0, 2),
    },
    {
      title: 'Riviera Linen & Chiffon',
      subtitle: 'Light-as-air silhouettes crafted for sunlit brunches and resort escapes.',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85',
      items: products.filter((p) => ['prd_005', 'prd_009'].includes(p._id)).slice(0, 2),
    },
  ];

  const activeLook = lookbookLooks[activeLookIndex] || lookbookLooks[0];
  const resolvedLookItems = activeLook.items.length > 0 ? activeLook.items : products.slice(0, 2);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    const res = await settingsService.subscribeNewsletter(newsletterEmail.trim());
    if (res.success) {
      setSubscribed(true);
      setNewsletterEmail('');
      toast.success(res.message || 'Welcome to La Primorà Privé.');
    } else {
      toast.error(res.message || 'Unable to subscribe right now.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FCF9F6] text-[#292326] font-sans selection:bg-brand-100 selection:text-brand-700 overflow-x-hidden">
      {/* 1 & 2. Announcement Bar + Premium Header */}
      <Navbar />

      <main>
        {/* 3. Large Editorial Hero Banner */}
        <Hero />

        {/* Subtle Boutique Service Ribbon */}
        <section className="bg-white border-b border-surface-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-3">
              <Truck className="w-4 h-4 text-brand-500 shrink-0" />
              <span className="text-xs tracking-[0.12em] uppercase text-slateText-main font-medium">
                Complimentary Express Delivery Above ₹999
              </span>
            </div>
            <div className="flex items-center justify-center gap-3">
              <RotateCcw className="w-4 h-4 text-brand-500 shrink-0" />
              <span className="text-xs tracking-[0.12em] uppercase text-slateText-main font-medium">
                7-Day Effortless Doorstep Exchanges
              </span>
            </div>
            <div className="flex items-center justify-center sm:justify-end gap-3">
              <ShieldCheck className="w-4 h-4 text-brand-500 shrink-0" />
              <span className="text-xs tracking-[0.12em] uppercase text-slateText-main font-medium">
                Certified Authentic Handloom &amp; Fine Textiles
              </span>
            </div>
          </div>
        </section>

        {/* 4. New Arrivals Section */}
        <section id="new-arrivals" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-[11px] tracking-[0.22em] uppercase font-semibold text-brand-600 mb-2">
                Fresh From The Atelier
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-slateText-main tracking-tight">
                New Arrivals
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {arrivalFilters.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveArrivalTab(tab)}
                  className={`px-4 py-2 text-[11px] tracking-[0.14em] uppercase font-medium transition-colors border cursor-pointer ${
                    activeArrivalTab === tab
                      ? 'bg-brand-500 text-white border-brand-500'
                      : 'bg-white text-slateText-muted border-surface-border hover:border-brand-300 hover:text-slateText-main'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-7">
            {newArrivals.map((product) => (
              <LuxuryProductCard
                key={product._id}
                product={product}
                onNavigate={(p, navState) => navigate(`/products/${p._id || p.id}`, { state: navState })}
              />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/products"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 border border-slateText-main hover:bg-brand-500 hover:border-brand-500 hover:text-white text-slateText-main text-xs font-semibold tracking-[0.18em] uppercase transition-all"
            >
              <span>View All Pieces</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>

        {/* 5. Shop By Category */}
        <section className="py-16 sm:py-24 bg-white border-y border-surface-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-[11px] tracking-[0.22em] uppercase font-semibold text-brand-600 mb-2">
                  Curated Silos
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal text-slateText-main tracking-tight">
                  Shop by Category
                </h2>
              </div>
              <Link
                to="/products"
                className="text-xs tracking-[0.16em] uppercase font-semibold text-brand-600 hover:underline inline-flex items-center gap-1.5"
              >
                <span>Browse Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/products?category=${encodeURIComponent(cat.name)}`}
                  className="group block"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-surface-muted border border-surface-border">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#292326]/75 via-[#292326]/10 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <h3 className="font-serif text-lg font-medium leading-tight">{cat.name}</h3>
                      <p className="text-[10px] tracking-[0.14em] uppercase text-white/80 mt-0.5">
                        Explore
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Featured Collection */}
        <section id="featured-collections" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-[11px] tracking-[0.22em] uppercase font-semibold text-brand-600">
                Featured Collection
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-slateText-main leading-tight">
                The Royal Silk &amp; Zari Edit
              </h2>
              <p className="text-sm sm:text-base text-slateText-muted leading-relaxed">
                Luminous Banarasi weaves, hand-embroidered Anarkali sets, and Chanderi silhouettes celebrating timeless Indian artistry with a modern feminine poise.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/offers/sarees"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold tracking-[0.16em] uppercase transition-colors"
                >
                  <span>Explore Festive Edit</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/products?category=Women%27s%20Ethnic"
                  className="inline-flex items-center gap-2 px-6 py-3 border border-surface-border bg-white hover:border-brand-500 text-slateText-main text-xs font-semibold tracking-[0.16em] uppercase transition-colors"
                >
                  <span>Shop Ethnic</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
              {featuredCollectionProducts.map((product) => (
                <LuxuryProductCard
                  key={product._id}
                  product={product}
                  onNavigate={(p, navState) => navigate(`/products/${p._id || p.id}`, { state: navState })}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 7. Homepage Campaign Banner / Editorial Story */}
        <section id="brand-story" className="bg-[#F9EDEF]/50 border-y border-surface-border py-10 sm:py-14 lg:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 flex items-center justify-center">
              <div className="w-full max-w-[460px] sm:max-w-[500px] mx-auto bg-white border border-surface-border shadow-soft-lg overflow-hidden">
                <img
                  src="/images/la-primora-homepage-category-banner.jpg"
                  alt="La Primorà — Fashion for Every You — Women, Men & Kids Campaign"
                  className="w-full h-auto block object-contain"
                />
              </div>
            </div>

            <div className="lg:col-span-6 sm:p-4 lg:p-8 flex flex-col justify-center space-y-6">
              <p className="text-[11px] tracking-[0.22em] uppercase font-semibold text-brand-600">
                The Maison Philosophy
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-slateText-main leading-tight">
                Style That Speaks Louder
              </h2>
              <p className="text-sm sm:text-base text-slateText-muted leading-relaxed">
                Born from a reverence for quiet luxury and expressive femininity, La Primorà brings together master textile artisans and contemporary tailoring. Every silhouette is cut to flatter, move with ease, and linger in memory long after you leave the room.
              </p>
              <div className="grid grid-cols-3 gap-2.5 sm:gap-4 pt-2 border-t border-surface-border">
                <div>
                  <p className="font-serif text-xl sm:text-3xl font-semibold text-brand-600">100%</p>
                  <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-slateText-muted mt-1">Pure Natural Fibers</p>
                </div>
                <div>
                  <p className="font-serif text-xl sm:text-3xl font-semibold text-brand-600">24h</p>
                  <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-slateText-muted mt-1">Atelier Dispatch</p>
                </div>
                <div>
                  <p className="font-serif text-xl sm:text-3xl font-semibold text-brand-600">4.8★</p>
                  <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-slateText-muted mt-1">Client Rating</p>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-brand-600 hover:text-brand-700 border-b border-brand-500 pb-1"
                >
                  <span>Discover Our Craft</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Best Sellers */}
        <section id="best-sellers" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] tracking-[0.22em] uppercase font-semibold text-brand-600 mb-2">
                Most Coveted
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-slateText-main tracking-tight">
                Best Sellers
              </h2>
            </div>
            <Link
              to="/products"
              className="text-xs tracking-[0.16em] uppercase font-semibold text-brand-600 hover:underline inline-flex items-center gap-1.5"
            >
              <span>Shop All Bestsellers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-7">
            {bestSellers.map((product) => (
              <LuxuryProductCard
                key={product._id}
                product={product}
                onNavigate={(p, navState) => navigate(`/products/${p._id || p.id}`, { state: navState })}
              />
            ))}
          </div>
        </section>

        {/* 9. Lookbook / Shop the Look */}
        <section id="shop-the-look" className="py-16 sm:py-24 bg-white border-y border-surface-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-[11px] tracking-[0.22em] uppercase font-semibold text-brand-600 mb-2">
                  Editorial Lookbook
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal text-slateText-main tracking-tight">
                  Shop the Look
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {lookbookLooks.map((lk, idx) => (
                  <button
                    key={lk.title}
                    type="button"
                    onClick={() => setActiveLookIndex(idx)}
                    className={`px-4 py-2 text-[11px] tracking-[0.14em] uppercase font-medium border transition-colors cursor-pointer ${
                      activeLookIndex === idx
                        ? 'bg-slateText-main text-white border-slateText-main'
                        : 'bg-surface-bg text-slateText-muted border-surface-border hover:border-slateText-main'
                    }`}
                  >
                    Look 0{idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Lookbook Portrait */}
              <div className="lg:col-span-6 relative aspect-[4/5] overflow-hidden bg-surface-muted border border-surface-border">
                <img
                  src={activeLook.image}
                  alt={activeLook.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-4 left-4 right-4 bg-white/92 backdrop-blur-sm p-4 border border-surface-border">
                  <p className="text-[10px] tracking-[0.18em] uppercase font-semibold text-brand-600">
                    Styled By La Primorà
                  </p>
                  <h3 className="font-serif text-xl font-medium text-slateText-main mt-0.5">
                    {activeLook.title}
                  </h3>
                  <p className="text-xs text-slateText-muted mt-0.5">{activeLook.subtitle}</p>
                </div>
              </div>

              {/* Right Shoppable Pieces */}
              <div className="lg:col-span-6 space-y-5">
                <p className="text-xs tracking-[0.16em] uppercase font-semibold text-slateText-muted">
                  Featured Pieces in This Look
                </p>

                <div className="space-y-4">
                  {resolvedLookItems.map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center gap-4 sm:gap-5 p-4 border border-surface-border bg-[#FCF9F6] hover:border-brand-300 transition-colors"
                    >
                      <img
                        src={item.images?.[0]}
                        alt={item.name}
                        onClick={() => setQuickViewProduct(item)}
                        className="w-20 h-24 sm:w-24 sm:h-28 object-cover border border-surface-border cursor-pointer shrink-0"
                      />
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <p className="text-[10px] tracking-[0.16em] uppercase text-brand-600 font-semibold">
                          {item.brand || item.category}
                        </p>
                        <h4
                          onClick={() => setQuickViewProduct(item)}
                          className="font-serif text-lg sm:text-xl font-medium text-slateText-main hover:text-brand-600 cursor-pointer truncate"
                        >
                          {item.name}
                        </h4>
                        <div className="flex items-baseline gap-2">
                          <span className="text-sm font-semibold text-slateText-main">
                            {formatCurrency(item.price)}
                          </span>
                          {item.compareAtPrice && (
                            <span className="text-xs text-slateText-muted line-through">
                              {formatCurrency(item.compareAtPrice)}
                            </span>
                          )}
                        </div>
                        <div className="pt-1 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => addToCart(item, item.sizes?.[0] || 'M', item.variants?.[0]?.color || 'Default', 1)}
                            className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-[10px] font-semibold tracking-[0.14em] uppercase inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <ShoppingBag className="w-3 h-3" />
                            <span>Add to Bag</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setQuickViewProduct(item)}
                            className="px-3.5 py-2 border border-surface-border bg-white hover:border-brand-500 text-slateText-main text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer"
                          >
                            Quick View
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 10. Promotional Image Tiles */}
        <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link
              to="/offers/sarees"
              className="group relative aspect-[4/3] sm:aspect-[16/10] overflow-hidden border border-surface-border block"
            >
              <img
                src="https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1000&q=80"
                alt="Festive Silk Archive"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#292326]/80 via-[#292326]/20 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#F2D2DD] font-semibold">
                  Seasonal Privilege • Up to 50% Off
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl font-normal">
                  Varanasi Silk &amp; Festive Drapes
                </h3>
                <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.16em] uppercase border-b border-white/60 pb-0.5">
                  Shop Festive Offers <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>

            <Link
              to="/products?category=Women%27s%20Western"
              className="group relative aspect-[4/3] sm:aspect-[16/10] overflow-hidden border border-surface-border block"
            >
              <img
                src="https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=1000&q=80"
                alt="Modern Resort & Evening"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#292326]/80 via-[#292326]/20 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#F2D2DD] font-semibold">
                  Modern Wardrobe Edit
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl font-normal">
                  Chiffon Maxis &amp; Resort Co-ords
                </h3>
                <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.16em] uppercase border-b border-white/60 pb-0.5">
                  Explore Contemporary <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          </div>
        </section>

        {/* 11. Customer Testimonials */}
        <Testimonials />

        {/* 12. Atelier Style Gallery */}
        <section id="social-gallery" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-[11px] tracking-[0.22em] uppercase font-semibold text-brand-600 mb-2">
              {storeSettings?.websiteName || storeSettings?.storeName || 'La Primorà'}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-slateText-main">
              Worn With Confidence
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
            {[
              { img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80', label: 'Chanderi Grace' },
              { img: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=600&q=80', label: 'Evening Silhouette' },
              { img: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80', label: 'Pure French Linen' },
              { img: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80', label: 'Tailored Suiting' },
            ].map((tile) => (
              <Link
                key={tile.label}
                to="/products"
                className="group relative aspect-square overflow-hidden bg-surface-muted border border-surface-border"
              >
                <img
                  src={tile.img}
                  alt={tile.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-[#292326]/0 group-hover:bg-[#292326]/35 transition-colors flex items-end p-4">
                  <span className="text-xs tracking-[0.14em] uppercase text-white font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    {tile.label} →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <FAQ />

        {/* 13. Newsletter Subscription */}
        <section className="py-16 sm:py-20 bg-white border-b border-surface-border">
          <div className="max-w-xl mx-auto px-4 sm:px-6 text-center space-y-5">
            <Sparkles className="w-5 h-5 text-brand-500 mx-auto" />
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-slateText-main">
              Join the La Primorà List
            </h2>
            <p className="text-sm text-slateText-muted">
              Receive private invitations to seasonal drops, atelier lookbooks, and a 10% welcome privilege on your first order.
            </p>

            {subscribed ? (
              <div className="inline-flex items-center gap-2 px-5 py-3 bg-emeraldGreen-50 text-emeraldGreen-700 border border-emeraldGreen-500/20 text-xs font-semibold tracking-wide">
                <Check className="w-4 h-4" />
                <span>You&apos;re on the list — Use code WELCOME10 at checkout.</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 px-4 py-3.5 bg-[#FCF9F6] border border-surface-border focus:border-brand-500 text-sm text-slateText-main outline-none"
                />
                <button
                  type="submit"
                  className="px-7 py-3.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold tracking-[0.18em] uppercase transition-colors cursor-pointer shrink-0"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      {/* 14. Premium Footer */}
      <Footer />
    </div>
  );
};
