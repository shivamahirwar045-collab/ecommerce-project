import React, { useState, useEffect } from 'react';
import { CreditCard, ShieldCheck, CheckCircle2, Save } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { settingsService } from '../../services/settingsService';
import { useToast } from '../../context/ToastContext';

export const PaymentSettings = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [gateways, setGateways] = useState({
    razorpay: { enabled: true, mode: 'test', keyId: '', secretConfigured: false },
    stripe: { enabled: false, mode: 'test', publicKey: '' },
    cod: { enabled: true, minOrderAmount: 0, maxOrderAmount: 10000, extraFee: 0 },
    upiDirect: { enabled: true, vpa: '' },
  });

  useEffect(() => {
    const loadSettings = async () => {
      setLoading(true);
      const res = await settingsService.getPaymentSettings();
      if (res.success && res.data) {
        setGateways((prev) => ({
          ...prev,
          razorpay: { ...prev.razorpay, ...(res.data.razorpay || {}) },
          stripe: { ...prev.stripe, ...(res.data.stripe || {}) },
          cod: { ...prev.cod, ...(res.data.cod || {}) },
          upiDirect: { ...prev.upiDirect, ...(res.data.upiDirect || {}) },
        }));
      } else if (!res.success) {
        toast.error(res.message || 'Failed to load payment settings');
      }
      setLoading(false);
    };
    loadSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const payload = {
      razorpay: {
        enabled: Boolean(gateways.razorpay.enabled),
        mode: gateways.razorpay.mode === 'live' ? 'live' : 'test',
        keyId: gateways.razorpay.keyId || '',
      },
      stripe: {
        enabled: Boolean(gateways.stripe.enabled),
        mode: gateways.stripe.mode === 'live' ? 'live' : 'test',
        publicKey: gateways.stripe.publicKey || '',
      },
      cod: {
        enabled: Boolean(gateways.cod.enabled),
        minOrderAmount: Number(gateways.cod.minOrderAmount || 0),
        maxOrderAmount: Number(gateways.cod.maxOrderAmount || 0),
        extraFee: Number(gateways.cod.extraFee || 0),
      },
      upiDirect: {
        enabled: Boolean(gateways.upiDirect.enabled),
        vpa: gateways.upiDirect.vpa || '',
      },
    };
    const res = await settingsService.updatePaymentSettings(payload);
    setSaving(false);
    if (res.success && res.data) {
      setGateways((prev) => ({
        ...prev,
        razorpay: { ...prev.razorpay, ...(res.data.razorpay || {}) },
        stripe: { ...prev.stripe, ...(res.data.stripe || {}) },
        cod: { ...prev.cod, ...(res.data.cod || {}) },
        upiDirect: { ...prev.upiDirect, ...(res.data.upiDirect || {}) },
      }));
      toast.success('Payment gateway configurations updated successfully!');
    } else {
      toast.error(res.message || 'Failed to save payment settings');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Payment Gateways"
        subtitle="Configure checkout processors, UPI settlement, and Cash on Delivery rules"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Settings' }, { label: 'Payment Gateways' }]}
      >
        <Button variant="primary" icon={Save} onClick={handleSave} loading={saving} disabled={loading}>
          Save Gateway Config
        </Button>
      </PageHeader>

      <div className="space-y-6">
        <div className="commerce-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-surface-border pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center font-black">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slateText-main">Razorpay India</h3>
                <p className="text-xs text-slateText-muted">Cards, Netbanking, UPI, Wallets (INR Settlements)</p>
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-xs font-bold text-slateText-main">{gateways.razorpay.enabled ? 'Active' : 'Disabled'}</span>
              <input
                type="checkbox"
                checked={gateways.razorpay.enabled}
                onChange={(e) => setGateways({ ...gateways, razorpay: { ...gateways.razorpay, enabled: e.target.checked } })}
                className="w-5 h-5 accent-brand-500 rounded cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Razorpay Key ID (Public)</label>
              <input
                type="text"
                value={gateways.razorpay.keyId || ''}
                onChange={(e) => setGateways({ ...gateways, razorpay: { ...gateways.razorpay, keyId: e.target.value } })}
                placeholder="rzp_test_..."
                className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm font-mono outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Environment Mode &amp; Secret Status</label>
              <div className="flex items-center gap-2">
                <select
                  value={gateways.razorpay.mode || 'test'}
                  onChange={(e) => setGateways({ ...gateways, razorpay: { ...gateways.razorpay, mode: e.target.value } })}
                  className="px-3 py-2.5 rounded-xl border border-surface-border text-sm font-bold outline-none focus:border-brand-500 bg-white"
                >
                  <option value="test">Test Mode</option>
                  <option value="live">Live Mode</option>
                </select>
                <span
                  className={`flex-1 px-3 py-2.5 rounded-xl text-xs font-semibold border ${
                    gateways.razorpay.secretConfigured
                      ? 'bg-emeraldGreen-50 text-emeraldGreen-700 border-emeraldGreen-500/20'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {gateways.razorpay.secretConfigured
                    ? 'Server Secret Configured'
                    : 'Set RAZORPAY_KEY_SECRET in .env'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slateText-muted font-medium bg-surface-bg p-3 rounded-xl border border-surface-border">
            <ShieldCheck className="w-4 h-4 text-emeraldGreen-600 shrink-0" />
            <span>Gateway secret keys remain server-only in environment variables and are never sent to browser clients.</span>
          </div>
        </div>

        <div className="commerce-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-surface-border pb-4">
            <div>
              <h3 className="text-lg font-extrabold text-slateText-main">UPI Direct Settlement</h3>
              <p className="text-xs text-slateText-muted">Configure boutique VPA handle for UPI payments</p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-xs font-bold text-slateText-main">{gateways.upiDirect.enabled ? 'Enabled' : 'Disabled'}</span>
              <input
                type="checkbox"
                checked={gateways.upiDirect.enabled}
                onChange={(e) => setGateways({ ...gateways, upiDirect: { ...gateways.upiDirect, enabled: e.target.checked } })}
                className="w-5 h-5 accent-brand-500 rounded cursor-pointer"
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Merchant UPI VPA</label>
            <input
              type="text"
              value={gateways.upiDirect.vpa || ''}
              onChange={(e) => setGateways({ ...gateways, upiDirect: { ...gateways.upiDirect, vpa: e.target.value } })}
              placeholder="merchant@upi"
              className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm font-mono outline-none focus:border-brand-500"
            />
          </div>
        </div>

        <div className="commerce-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-surface-border pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-warm-50 text-warm-600 flex items-center justify-center font-black">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slateText-main">Cash on Delivery (COD)</h3>
                <p className="text-xs text-slateText-muted">Pay by cash or UPI on doorstep arrival</p>
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-xs font-bold text-slateText-main">{gateways.cod.enabled ? 'Enabled' : 'Disabled'}</span>
              <input
                type="checkbox"
                checked={gateways.cod.enabled}
                onChange={(e) => setGateways({ ...gateways, cod: { ...gateways.cod, enabled: e.target.checked } })}
                className="w-5 h-5 accent-brand-500 rounded cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Min COD Order (₹)</label>
              <input
                type="number"
                min="0"
                value={gateways.cod.minOrderAmount ?? 0}
                onChange={(e) => setGateways({ ...gateways, cod: { ...gateways.cod, minOrderAmount: Number(e.target.value) } })}
                className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm font-bold outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Max COD Order Limit (₹)</label>
              <input
                type="number"
                min="0"
                value={gateways.cod.maxOrderAmount ?? 10000}
                onChange={(e) => setGateways({ ...gateways, cod: { ...gateways.cod, maxOrderAmount: Number(e.target.value) } })}
                className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm font-bold outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">COD Handling Fee (₹)</label>
              <input
                type="number"
                min="0"
                value={gateways.cod.extraFee ?? 0}
                onChange={(e) => setGateways({ ...gateways, cod: { ...gateways.cod, extraFee: Number(e.target.value) } })}
                className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm font-bold outline-none focus:border-brand-500"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
