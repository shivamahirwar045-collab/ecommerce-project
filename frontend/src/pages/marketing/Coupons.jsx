import React, { useState, useEffect } from 'react';
import { Ticket, Plus, Copy, Check } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { marketingService } from '../../services/marketingService';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';

export const Coupons = () => {
  const toast = useToast();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');

  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: 15,
    minOrderAmount: 999,
    usageLimit: 500,
    expiryDate: '2026-12-31',
    description: '',
  });

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const res = await marketingService.getCoupons();
      if (res.success) {
        setCoupons(res.data || []);
      } else {
        toast.error(res.message || 'Failed to load coupons');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    toast.success(`Coupon "${code}" copied!`);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newCoupon.code.trim()) {
      toast.warning('Coupon code is required');
      return;
    }

    try {
      setSubmitting(true);
      const res = await marketingService.createCoupon({
        code: newCoupon.code.toUpperCase().trim(),
        discountType: newCoupon.discountType,
        discountValue: Number(newCoupon.discountValue) || 10,
        minOrderAmount: Number(newCoupon.minOrderAmount) || 0,
        usageLimit: Number(newCoupon.usageLimit) || 100,
        expiresAt: newCoupon.expiryDate ? new Date(newCoupon.expiryDate).toISOString() : undefined,
        description: newCoupon.description.trim() || 'Special promotional discount code',
      });

      if (res.success) {
        toast.success(`Coupon "${newCoupon.code.toUpperCase().trim()}" created successfully!`);
        setShowModal(false);
        setNewCoupon({
          code: '',
          discountType: 'percentage',
          discountValue: 15,
          minOrderAmount: 999,
          usageLimit: 500,
          expiryDate: '2026-12-31',
          description: '',
        });
        await fetchCoupons();
      } else {
        toast.error(res.message || 'Failed to create coupon');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, code) => {
    const res = await marketingService.deleteCoupon(id);
    if (res.success) {
      toast.info(`Coupon "${code}" deleted`);
      await fetchCoupons();
    } else {
      toast.error(res.message || 'Failed to delete coupon');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Promo Coupons & Discounts"
        subtitle="Create discount codes, cart triggers, and limited time voucher codes"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Coupons' }]}
        badge={`${coupons.length} Active Coupons`}
      >
        <Button variant="primary" icon={Plus} onClick={() => setShowModal(true)}>
          Create Coupon
        </Button>
      </PageHeader>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-52 rounded-2xl bg-surface-muted animate-pulse" />
          ))}
        </div>
      ) : coupons.length === 0 ? (
        <div className="commerce-card p-10 text-center text-sm text-slateText-muted">
          No promo coupons created yet. Click &ldquo;Create Coupon&rdquo; to launch your first privilege code.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {coupons.map((coupon) => {
            const cid = coupon._id || coupon.id;
            const expiryText = coupon.expiresAt
              ? new Date(coupon.expiresAt).toLocaleDateString()
              : coupon.expiryDate || 'No Expiry';
            return (
              <div key={cid} className="commerce-card p-6 flex flex-col justify-between group relative">
                <div>
                  <div className="flex items-center justify-between border-b border-surface-border pb-4 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold">
                        <Ticket className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-black text-slateText-main tracking-wide">{coupon.code}</h3>
                        <p className="text-[11px] text-slateText-muted font-medium">
                          Min Order: {formatCurrency(coupon.minOrderAmount || 0)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(coupon.code)}
                      className="p-2 rounded-xl bg-surface-muted hover:bg-brand-50 text-slateText-muted hover:text-brand-600 transition-colors"
                      title="Copy Code"
                    >
                      {copiedCode === coupon.code ? <Check className="w-4 h-4 text-emeraldGreen-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slateText-muted font-medium">Discount Offer:</span>
                      <span className="font-extrabold text-brand-600">
                        {coupon.discountType === 'percentage'
                          ? `${coupon.discountValue}% OFF`
                          : formatCurrency(coupon.discountValue)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slateText-muted font-medium">Redemptions:</span>
                      <span className="font-bold text-slateText-main">
                        {coupon.usedCount || 0} / {coupon.usageLimit || 0} Used
                      </span>
                    </div>

                    <p className="text-xs text-slateText-muted pt-2 border-t border-surface-border font-medium">
                      {coupon.description || 'Promotional boutique code'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 mt-4 border-t border-surface-border text-xs">
                  <span className="text-slateText-muted font-medium">Expires: {expiryText}</span>
                  <button
                    type="button"
                    onClick={() => handleDelete(cid, coupon.code)}
                    className="text-roseDanger-500 hover:text-roseDanger-600 font-bold p-1 hover:bg-roseDanger-50 rounded-lg"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create Discount Coupon">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Coupon Code *</label>
            <input
              type="text"
              value={newCoupon.code}
              onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
              placeholder="e.g. SUMMER50, FESTIVE30"
              required
              className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm uppercase font-mono font-bold outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Discount Type</label>
              <select
                value={newCoupon.discountType}
                onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat Amount (₹)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Discount Value</label>
              <input
                type="number"
                value={newCoupon.discountValue}
                onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Min Order Value (₹)</label>
              <input
                type="number"
                value={newCoupon.minOrderAmount}
                onChange={(e) => setNewCoupon({ ...newCoupon, minOrderAmount: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Total Usage Limit</label>
              <input
                type="number"
                value={newCoupon.usageLimit}
                onChange={(e) => setNewCoupon({ ...newCoupon, usageLimit: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Description</label>
            <input
              type="text"
              value={newCoupon.description}
              onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })}
              placeholder="e.g. Applicable on all festive ethnic wear products..."
              className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-surface-border">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit" loading={submitting}>Create Coupon</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
