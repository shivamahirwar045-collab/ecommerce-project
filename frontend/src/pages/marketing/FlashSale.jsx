import React, { useState, useEffect, useMemo } from 'react';
import {
  Zap,
  Clock,
  Plus,
  Flame,
  Trash2,
  Power,
  Tag,
  Image as ImageIcon,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { marketingService } from '../../services/marketingService';
import { productService } from '../../services/productService';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

const getSalePhase = (sale, nowMs) => {
  const start = new Date(sale.startsAt).getTime();
  const end = new Date(sale.endsAt).getTime();
  if (!sale.isActive) return 'Inactive';
  if (nowMs < start) return 'Upcoming';
  if (nowMs > end) return 'Expired';
  return 'Active';
};

const formatCountdown = (targetMs, nowMs) => {
  const diff = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  const hours = Math.floor(diff / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;
  return {
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
};

const FlashSaleThumb = ({ src, alt }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className="w-14 h-14 rounded-xl bg-[#FAF5F4] border border-surface-border flex items-center justify-center text-slateText-muted shrink-0"
        aria-label={alt || 'No product image'}
      >
        <ImageIcon className="w-5 h-5 opacity-55" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className="w-14 h-14 rounded-xl object-cover border border-surface-border shrink-0"
    />
  );
};

export const FlashSale = () => {
  const toast = useToast();
  const [flashSales, setFlashSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedSaleId, setSelectedSaleId] = useState('');
  const [nowMs, setNowMs] = useState(Date.now());

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creatingSale, setCreatingSale] = useState(false);
  const [saleForm, setSaleForm] = useState(() => {
    const start = new Date();
    const end = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return {
      title: '',
      description: '',
      startsAt: start.toISOString().slice(0, 16),
      endsAt: end.toISOString().slice(0, 16),
      isActive: true,
    };
  });

  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [addingItem, setAddingItem] = useState(false);
  const [itemForm, setItemForm] = useState({
    productId: '',
    salePrice: '',
    stockCap: '',
  });

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [fsRes, prodRes] = await Promise.all([
        marketingService.getFlashSales(),
        productService.getProducts({ limit: 100 }),
      ]);
      if (fsRes.success) {
        setFlashSales(fsRes.data);
        if (fsRes.data.length > 0 && !fsRes.data.some((s) => s.id === selectedSaleId)) {
          const activeOne = fsRes.data.find((s) => getSalePhase(s, Date.now()) === 'Active');
          setSelectedSaleId((activeOne || fsRes.data[0]).id);
        } else if (fsRes.data.length === 0) {
          setSelectedSaleId('');
        }
      } else {
        toast.error(fsRes.message || 'Failed to load flash sales');
      }

      if (prodRes.success) {
        setProducts(prodRes.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredSales = useMemo(() => {
    if (statusFilter === 'All') return flashSales;
    return flashSales.filter((s) => getSalePhase(s, nowMs) === statusFilter);
  }, [flashSales, statusFilter, nowMs]);

  const activeBannerSale = useMemo(
    () =>
      flashSales.find((s) => s.id === selectedSaleId) ||
      flashSales.find((s) => getSalePhase(s, nowMs) === 'Active') ||
      flashSales[0] ||
      null,
    [flashSales, selectedSaleId, nowMs]
  );

  const countdown = activeBannerSale
    ? formatCountdown(new Date(activeBannerSale.endsAt).getTime(), nowMs)
    : { hours: '00', minutes: '00', seconds: '00' };

  const handleCreateSale = async (e) => {
    e.preventDefault();
    if (!saleForm.title.trim()) {
      toast.error('Please enter a flash sale title');
      return;
    }
    const startDate = new Date(saleForm.startsAt);
    const endDate = new Date(saleForm.endsAt);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || endDate <= startDate) {
      toast.error('End date/time must be after start date/time');
      return;
    }

    setCreatingSale(true);
    const res = await marketingService.createFlashSale({
      title: saleForm.title.trim(),
      description: saleForm.description.trim() || undefined,
      startsAt: startDate.toISOString(),
      endsAt: endDate.toISOString(),
      isActive: Boolean(saleForm.isActive),
    });
    setCreatingSale(false);

    if (res.success && res.data) {
      toast.success(`Flash sale "${res.data.title}" created`);
      setShowCreateModal(false);
      setSaleForm((prev) => ({ ...prev, title: '', description: '' }));
      setSelectedSaleId(res.data.id);
      await loadData();
    } else {
      toast.error(res.message || 'Failed to create flash sale');
    }
  };

  const handleToggleEventActive = async (sale) => {
    const res = await marketingService.updateFlashSale(sale.id, { isActive: !sale.isActive });
    if (res.success) {
      toast.success(`"${sale.title}" ${!sale.isActive ? 'activated' : 'paused'}`);
      await loadData();
    } else {
      toast.error(res.message || 'Failed to update flash sale');
    }
  };

  const handleDeleteSale = async (sale) => {
    const res = await marketingService.deleteFlashSale(sale.id);
    if (res.success) {
      toast.info(`Deleted flash sale "${sale.title}"`);
      await loadData();
    } else {
      toast.error(res.message || 'Failed to delete flash sale');
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!activeBannerSale?.id || !itemForm.productId) {
      toast.error('Select a product to allocate');
      return;
    }
    const prod = products.find((p) => (p.id || p._id) === itemForm.productId);
    const parsedSalePrice = itemForm.salePrice !== '' ? Number(itemForm.salePrice) : undefined;
    if (parsedSalePrice !== undefined && (parsedSalePrice <= 0 || (prod && parsedSalePrice > Number(prod.price)))) {
      toast.error(`Flash sale price must be positive and not exceed ₹${prod?.price}`);
      return;
    }

    setAddingItem(true);
    const res = await marketingService.addFlashSaleItem(activeBannerSale.id, {
      productId: itemForm.productId,
      ...(parsedSalePrice !== undefined ? { salePrice: parsedSalePrice } : {}),
      ...(itemForm.stockCap !== '' ? { stockCap: Number(itemForm.stockCap) } : {}),
    });
    setAddingItem(false);

    if (res.success) {
      toast.success('Product allocated to flash sale');
      setShowAddItemModal(false);
      setItemForm({ productId: '', salePrice: '', stockCap: '' });
      await loadData();
    } else {
      toast.error(res.message || 'Failed to allocate product');
    }
  };

  const handleRemoveItem = async (productId) => {
    if (!activeBannerSale?.id) return;
    const res = await marketingService.removeFlashSaleItem(activeBannerSale.id, productId);
    if (res.success) {
      toast.info('Product removed from flash sale');
      await loadData();
    } else {
      toast.error(res.message || 'Failed to remove item');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Flash Sale Management"
        subtitle="Manage scheduled flash sale windows, discounted event pricing, and product allocations"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Marketing' }, { label: 'Flash Sale' }]}
        badge={`${flashSales.filter((s) => getSalePhase(s, nowMs) === 'Active').length} Active Events`}
      >
        <Button variant="primary" icon={Plus} onClick={() => setShowCreateModal(true)}>
          New Flash Sale
        </Button>
      </PageHeader>

      {/* Hero Timer Banner from Live FlashSale */}
      <div className="commerce-card p-6 sm:p-8 bg-gradient-to-r from-brand-700 via-brand-500 to-warm-500 text-white shadow-soft-lg">
        {activeBannerSale ? (
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-black uppercase">
                <Flame className="w-3.5 h-3.5 fill-white" />
                <span>{getSalePhase(activeBannerSale, nowMs)} Flash Event</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black">{activeBannerSale.title}</h2>
              <p className="text-xs sm:text-sm text-white/90 font-medium max-w-md">
                {activeBannerSale.description ||
                  `${new Date(activeBannerSale.startsAt).toLocaleString()} — ${new Date(
                    activeBannerSale.endsAt
                  ).toLocaleString()}`}
              </p>
            </div>

            <div className="bg-slateText-main/90 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white/20 text-center">
              <p className="text-[10px] font-extrabold uppercase text-coral-400 tracking-wider mb-2">
                {getSalePhase(activeBannerSale, nowMs) === 'Expired' ? 'Event Ended' : 'Event Closes In:'}
              </p>
              <div className="flex items-center gap-2 font-mono font-black text-2xl text-white">
                <span className="bg-white/20 px-3 py-1 rounded-xl">{countdown.hours}h</span>
                <span>:</span>
                <span className="bg-white/20 px-3 py-1 rounded-xl">{countdown.minutes}m</span>
                <span>:</span>
                <span className="bg-coral-500 px-3 py-1 rounded-xl shadow-coral-glow">
                  {countdown.seconds}s
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-4 space-y-2">
            <Zap className="w-8 h-8 mx-auto opacity-80" />
            <h2 className="text-xl font-black">No Flash Sale Events Scheduled</h2>
            <p className="text-xs text-white/85">Create a timed flash sale event to allocate products and discounts.</p>
          </div>
        )}
      </div>

      {/* Event Filters & Event Selector List */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {['All', 'Active', 'Upcoming', 'Expired', 'Inactive'].map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === tab
                  ? 'bg-brand-500 text-white shadow-soft-sm'
                  : 'bg-white border border-surface-border text-slateText-muted hover:text-slateText-main'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-48 rounded-2xl bg-surface-muted animate-pulse" />
      ) : filteredSales.length === 0 ? (
        <div className="commerce-card p-8 text-center text-sm text-slateText-muted">
          No flash sales found for the selected filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSales.map((sale) => {
            const phase = getSalePhase(sale, nowMs);
            const isSelected = activeBannerSale?.id === sale.id;
            return (
              <div
                key={sale.id}
                onClick={() => setSelectedSaleId(sale.id)}
                className={`commerce-card p-5 cursor-pointer transition-all space-y-3 ${
                  isSelected ? 'ring-2 ring-brand-500 border-brand-400' : 'hover:border-brand-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-extrabold text-slateText-main">{sale.title}</h4>
                    <p className="text-[11px] text-slateText-muted mt-0.5">
                      {sale.items?.length || 0} allocated item(s)
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      phase === 'Active'
                        ? 'bg-emeraldGreen-50 text-emeraldGreen-700'
                        : phase === 'Upcoming'
                        ? 'bg-brand-50 text-brand-700'
                        : 'bg-surface-muted text-slateText-muted'
                    }`}
                  >
                    {phase}
                  </span>
                </div>

                <div className="text-[11px] text-slateText-muted space-y-0.5">
                  <p className="flex items-center gap-1.5">
                    <Clock className="w-3 h-3" />
                    Start: {new Date(sale.startsAt).toLocaleString()}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="w-3 h-3" />
                    End: {new Date(sale.endsAt).toLocaleString()}
                  </p>
                </div>

                <div className="pt-2 border-t border-surface-border flex items-center justify-end gap-2">
                  <Button
                    size="xs"
                    variant="secondary"
                    icon={Power}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleEventActive(sale);
                    }}
                  >
                    {sale.isActive ? 'Pause' : 'Activate'}
                  </Button>
                  <Button
                    size="xs"
                    variant="ghost"
                    icon={Trash2}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSale(sale);
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Event Allocated Items */}
      {activeBannerSale && (
        <div className="commerce-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slateText-main">
                Products in "{activeBannerSale.title}"
              </h3>
              <p className="text-xs text-slateText-muted">
                Event discount pricing and inventory caps stored in backend database
              </p>
            </div>
            <Button
              size="sm"
              variant="primary"
              icon={Tag}
              onClick={() => setShowAddItemModal(true)}
            >
              Allocate Product
            </Button>
          </div>

          {!activeBannerSale.items || activeBannerSale.items.length === 0 ? (
            <p className="py-6 text-center text-xs text-slateText-muted">
              No products allocated to this flash sale yet.
            </p>
          ) : (
            <div className="divide-y divide-surface-border">
              {activeBannerSale.items.map((item) => {
                const p = item.product || {};
                const pId = item.productId || p.id;
                return (
                  <div
                    key={item.id || pId}
                    className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <FlashSaleThumb src={p.images?.[0]} alt={p.name} />
                      <div>
                        <p className="text-xs font-bold text-slateText-main">{p.name}</p>
                        <p className="text-[11px] text-slateText-muted">
                          SKU: {p.sku} {item.stockCap ? `• Cap: ${item.stockCap} units` : ''}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs font-black text-brand-600">
                            {formatCurrency(item.salePrice ?? p.price)}
                          </span>
                          {item.salePrice && p.price && (
                            <span className="text-[10px] text-slateText-muted line-through">
                              {formatCurrency(p.price)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <Button
                      size="xs"
                      variant="secondary"
                      onClick={() => handleRemoveItem(pId)}
                    >
                      Remove
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Create Flash Sale Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Schedule New Flash Sale"
      >
        <form onSubmit={handleCreateSale} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Event Title *</label>
            <input
              type="text"
              value={saleForm.title}
              onChange={(e) => setSaleForm({ ...saleForm, title: e.target.value })}
              placeholder="e.g. Festive Couture Blitz"
              required
              className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none focus:border-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Description</label>
            <textarea
              rows={2}
              value={saleForm.description}
              onChange={(e) => setSaleForm({ ...saleForm, description: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none focus:border-brand-500"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Starts At *</label>
              <input
                type="datetime-local"
                value={saleForm.startsAt}
                onChange={(e) => setSaleForm({ ...saleForm, startsAt: e.target.value })}
                required
                className="w-full px-3 py-2 rounded-xl border border-surface-border text-xs outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Ends At *</label>
              <input
                type="datetime-local"
                value={saleForm.endsAt}
                onChange={(e) => setSaleForm({ ...saleForm, endsAt: e.target.value })}
                required
                className="w-full px-3 py-2 rounded-xl border border-surface-border text-xs outline-none focus:border-brand-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={creatingSale}>
              Create Flash Sale
            </Button>
          </div>
        </form>
      </Modal>

      {/* Allocate Product Modal */}
      <Modal
        isOpen={showAddItemModal}
        onClose={() => setShowAddItemModal(false)}
        title="Allocate Product to Flash Sale"
      >
        <form onSubmit={handleAddItem} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Select Product *</label>
            <select
              value={itemForm.productId}
              onChange={(e) => setItemForm({ ...itemForm, productId: e.target.value })}
              required
              className="w-full px-3 py-2.5 rounded-xl border border-surface-border text-xs font-semibold outline-none focus:border-brand-500 bg-white"
            >
              <option value="">Choose catalog item...</option>
              {products.map((p) => (
                <option key={p.id || p._id} value={p.id || p._id}>
                  {p.name} (Regular ₹{p.price})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Flash Sale Price (₹)</label>
              <input
                type="number"
                min="1"
                value={itemForm.salePrice}
                onChange={(e) => setItemForm({ ...itemForm, salePrice: e.target.value })}
                placeholder="Discounted price"
                className="w-full px-3 py-2 rounded-xl border border-surface-border text-xs outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Stock Cap (optional)</label>
              <input
                type="number"
                min="1"
                value={itemForm.stockCap}
                onChange={(e) => setItemForm({ ...itemForm, stockCap: e.target.value })}
                placeholder="e.g. 20"
                className="w-full px-3 py-2 rounded-xl border border-surface-border text-xs outline-none focus:border-brand-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setShowAddItemModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={addingItem}>
              Allocate Item
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
