import React, { useState, useEffect } from 'react';
import { Truck, MapPin, PackageCheck, Save } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { settingsService } from '../../services/settingsService';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';

export const ShippingSettings = () => {
  const toast = useToast();
  const { refreshSettings } = useStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [shipping, setShipping] = useState({
    freeShippingMinOrder: 999,
    standardDeliveryFee: 50,
    expressDeliveryFee: 120,
    estimatedDays: '2 - 4 Business Days',
    partners: [],
  });

  useEffect(() => {
    const loadShipping = async () => {
      setLoading(true);
      const res = await settingsService.getShippingSettings();
      if (res.success && res.data) {
        const list = Array.isArray(res.data.couriers)
          ? res.data.couriers.map((c) => ({
              id: c.id,
              code: c.code,
              name: c.name,
              active: Boolean(c.isActive ?? c.active),
              trackingPrefix: `${c.code}-`,
            }))
          : Array.isArray(res.data.partners)
          ? res.data.partners
          : [];

        setShipping({
          freeShippingMinOrder: Number(
            res.data.freeShippingThreshold ?? res.data.freeShippingMinOrder ?? 999
          ),
          standardDeliveryFee: Number(
            res.data.standardRate ?? res.data.defaultShippingCharge ?? 50
          ),
          expressDeliveryFee: Number(
            res.data.expressRate ?? res.data.expressShippingCharge ?? 120
          ),
          estimatedDays:
            res.data.estimatedDays ?? res.data.estimatedDeliveryDays ?? '2 - 4 Business Days',
          partners: list,
        });
      } else if (!res.success) {
        toast.error(res.message || 'Failed to load shipping settings');
      }
      setLoading(false);
    };
    loadShipping();
  }, []);

  const togglePartner = (id) => {
    setShipping((prev) => ({
      ...prev,
      partners: prev.partners.map((p) => (p.id === id ? { ...p, active: !p.active } : p)),
    }));
  };

  const handleSave = async () => {
    if (
      Number(shipping.freeShippingMinOrder) < 0 ||
      Number(shipping.standardDeliveryFee) < 0 ||
      Number(shipping.expressDeliveryFee) < 0
    ) {
      toast.error('Shipping charges and thresholds cannot be negative');
      return;
    }

    setSaving(true);
    const res = await settingsService.updateShippingSettings({
      freeShippingThreshold: Number(shipping.freeShippingMinOrder),
      standardRate: Number(shipping.standardDeliveryFee),
      expressRate: Number(shipping.expressDeliveryFee),
      estimatedDays: String(shipping.estimatedDays || '2 - 4 Business Days').trim(),
      couriers: shipping.partners.map((p) => ({ id: p.id, isActive: Boolean(p.active) })),
    });
    setSaving(false);
    if (res.success && res.data) {
      await refreshSettings();
      const updatedCouriers = Array.isArray(res.data.couriers)
        ? res.data.couriers.map((c) => ({
            id: c.id,
            code: c.code,
            name: c.name,
            active: Boolean(c.isActive ?? c.active),
            trackingPrefix: `${c.code}-`,
          }))
        : shipping.partners;
      setShipping({
        freeShippingMinOrder: Number(res.data.freeShippingThreshold ?? shipping.freeShippingMinOrder),
        standardDeliveryFee: Number(res.data.standardRate ?? shipping.standardDeliveryFee),
        expressDeliveryFee: Number(res.data.expressRate ?? shipping.expressDeliveryFee),
        estimatedDays: res.data.estimatedDays ?? shipping.estimatedDays,
        partners: updatedCouriers,
      });
      toast.success('Shipping rules & courier configuration updated!');
    } else {
      toast.error(res.message || 'Failed to update shipping rules');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Shipping & Delivery Rules"
        subtitle="Set delivery charges, free-shipping thresholds, and integrated logistics couriers"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Settings' }, { label: 'Shipping Rules' }]}
      >
        <Button variant="primary" icon={Save} onClick={handleSave} loading={saving} disabled={loading}>
          Save Shipping Rules
        </Button>
      </PageHeader>

      <div className="commerce-card p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-surface-border pb-3">
          <PackageCheck className="w-5 h-5 text-brand-500" />
          <h3 className="text-base font-extrabold text-slateText-main">Delivery Pricing &amp; Thresholds</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Free Shipping Min (₹)</label>
            <input
              type="number"
              min="0"
              value={shipping.freeShippingMinOrder}
              onChange={(e) => setShipping({ ...shipping, freeShippingMinOrder: Number(e.target.value) })}
              className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm font-bold text-emeraldGreen-600 outline-none focus:border-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Standard Shipping Fee (₹)</label>
            <input
              type="number"
              min="0"
              value={shipping.standardDeliveryFee}
              onChange={(e) => setShipping({ ...shipping, standardDeliveryFee: Number(e.target.value) })}
              className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm font-bold outline-none focus:border-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Express Next-Day Fee (₹)</label>
            <input
              type="number"
              min="0"
              value={shipping.expressDeliveryFee}
              onChange={(e) => setShipping({ ...shipping, expressDeliveryFee: Number(e.target.value) })}
              className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm font-bold text-coral-600 outline-none focus:border-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Estimated Delivery Window</label>
            <input
              type="text"
              value={shipping.estimatedDays}
              onChange={(e) => setShipping({ ...shipping, estimatedDays: e.target.value })}
              placeholder="2 - 4 Business Days"
              className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm font-medium outline-none focus:border-brand-500"
            />
          </div>
        </div>
      </div>

      <div className="commerce-card p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-surface-border pb-3">
          <Truck className="w-5 h-5 text-coral-500" />
          <h3 className="text-base font-extrabold text-slateText-main">Integrated Courier Partners</h3>
        </div>

        <div className="divide-y divide-surface-border">
          {shipping.partners.length === 0 ? (
            <p className="py-6 text-center text-xs text-slateText-muted">
              No courier partners configured in database yet.
            </p>
          ) : (
            shipping.partners.map((partner) => (
            <div key={partner.id} className="py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-surface-muted flex items-center justify-center text-slateText-main font-bold">
                  <MapPin className="w-4 h-4 text-brand-500" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slateText-main">{partner.name}</h4>
                  <p className="text-xs text-slateText-muted">AWB Prefix: <span className="font-mono text-[11px] font-bold">{partner.trackingPrefix}</span></p>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <span className={`text-xs font-bold ${partner.active ? 'text-emeraldGreen-600' : 'text-slateText-muted'}`}>
                  {partner.active ? 'Enabled' : 'Disabled'}
                </span>
                <input
                  type="checkbox"
                  checked={partner.active}
                  onChange={() => togglePartner(partner.id)}
                  className="w-5 h-5 accent-brand-500 rounded cursor-pointer"
                />
              </label>
            </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
