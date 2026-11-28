import React, { useState, useEffect, useRef } from 'react';
import { Plus, Calendar, ArrowUpRight, Trash2, UploadCloud } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { marketingService } from '../../services/marketingService';
import { productService } from '../../services/productService';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const DEFAULT_CAMPAIGN_BANNER =
  'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=600&q=80';

const PRESET_BANNERS = [
  { label: '🎉 Festive Blitz', url: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=600&q=80' },
  { label: '☀️ Summer Linen', url: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=600&q=80' },
  { label: '⚡ Weekend Steal', url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&q=80' },
];

export const Campaigns = () => {
  const toast = useToast();
  const fileInputRef = useRef(null);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [newCampaign, setNewCampaign] = useState({
    name: '',
    description: '',
    runTime: 'Next 7 Days',
    productsCount: 150,
    banner: '',
  });

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const res = await marketingService.getCampaigns();
      if (res.success) {
        setCampaigns(res.data || []);
      } else {
        toast.error(res.message || 'Failed to load campaigns');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    const res = await productService.uploadImage(file);
    if (res.success && res.url) {
      setNewCampaign((prev) => ({ ...prev, banner: res.url }));
      toast.success('Campaign banner uploaded successfully!');
    } else {
      toast.error(res.message || 'Failed to upload banner');
    }
    e.target.value = '';
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newCampaign.name.trim()) {
      toast.warning('Please enter a campaign title');
      return;
    }

    try {
      setSubmitting(true);
      const res = await marketingService.createCampaign({
        name: newCampaign.name.trim(),
        description:
          newCampaign.description.trim() || 'Exclusive seasonal storefront promotion & discounts.',
        runTime: newCampaign.runTime.trim() || 'Next 7 Days',
        productsCount: Number(newCampaign.productsCount) || 0,
        status: 'Active',
        banner: newCampaign.banner.trim() || DEFAULT_CAMPAIGN_BANNER,
      });

      if (res.success) {
        toast.success(`Campaign "${newCampaign.name.trim()}" launched successfully!`);
        setShowModal(false);
        setNewCampaign({
          name: '',
          description: '',
          runTime: 'Next 7 Days',
          productsCount: 150,
          banner: '',
        });
        await fetchCampaigns();
      } else {
        toast.error(res.message || 'Failed to launch campaign');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    const res = await marketingService.deleteCampaign(id);
    if (res.success) {
      toast.info(`Campaign "${name}" removed`);
      await fetchCampaigns();
    } else {
      toast.error(res.message || 'Failed to remove campaign');
    }
  };

  return (
    <div className="space-y-6">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept="image/*"
        className="hidden"
      />

      <PageHeader
        title="Promotional Campaigns"
        subtitle="Manage seasonal sales, flash event blitzes, conversion banners, and ROAS performance"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Marketing' }, { label: 'Campaigns' }]}
        badge={`${campaigns.length} Active Campaigns`}
      >
        <Button variant="coral" icon={Plus} onClick={() => setShowModal(true)}>
          New Campaign
        </Button>
      </PageHeader>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 rounded-2xl bg-surface-muted animate-pulse" />
          ))}
        </div>
      ) : campaigns.length === 0 ? (
        <div className="commerce-card p-10 text-center text-sm text-slateText-muted">
          No promotional campaigns created yet. Launch your first seasonal campaign above.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((cmp) => {
            const cid = cmp._id || cmp.id;
            return (
              <div key={cid} className="commerce-card overflow-hidden group flex flex-col justify-between relative shadow-soft-sm hover:shadow-soft-md transition-all">
                <div>
                  <div className="relative aspect-[16/9] overflow-hidden bg-surface-muted">
                    <img
                      src={cmp.banner || DEFAULT_CAMPAIGN_BANNER}
                      alt={cmp.name}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = DEFAULT_CAMPAIGN_BANNER;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                    <div className="absolute top-3 right-3 flex items-center gap-2">
                      <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider ${
                        cmp.status === 'Active'
                          ? 'bg-emeraldGreen-500 text-white shadow-soft-sm'
                          : cmp.status === 'Scheduled'
                          ? 'bg-warm-500 text-white'
                          : 'bg-gray-700 text-white'
                      }`}>
                        {cmp.status}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleDelete(cid, cmp.name)}
                        className="p-1.5 rounded-lg bg-roseDanger-500 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Delete Campaign"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="absolute bottom-3 left-4 right-4">
                      <h3 className="text-lg font-black text-white">{cmp.name}</h3>
                      <p className="text-xs text-white/80 line-clamp-1">{cmp.description}</p>
                    </div>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="grid grid-cols-2 gap-3 p-3 bg-surface-muted/50 rounded-xl border border-surface-border text-xs">
                      <div>
                        <span className="text-[10px] font-bold text-slateText-muted uppercase">Revenue</span>
                        <p className="font-black text-brand-600 text-sm mt-0.5">{formatCurrency(cmp.revenue || 0)}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slateText-muted uppercase">Orders Driven</span>
                        <p className="font-black text-slateText-main text-sm mt-0.5">{formatNumber(cmp.orders || 0)}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slateText-muted uppercase">ROAS</span>
                        <p className="font-black text-emeraldGreen-600 text-sm mt-0.5">
                          {Number(cmp.roas) > 0 ? `${cmp.roas}x` : 'N/A'}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slateText-muted uppercase">Products</span>
                        <p className="font-black text-slateText-main text-sm mt-0.5">{cmp.productsCount || 0} SKUs</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slateText-muted font-medium">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Run Schedule: <strong className="text-slateText-main">{cmp.runTime || 'Flexible'}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-surface-muted/40 border-t border-surface-border flex items-center justify-between">
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() => toast.info(`Campaign "${cmp.name}": ${formatCurrency(cmp.revenue || 0)} revenue across ${cmp.orders || 0} orders`)}
                  >
                    <span>Analytics Breakdown</span>
                    <ArrowUpRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create Marketing Campaign">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Campaign Title *</label>
            <input
              type="text"
              value={newCampaign.name}
              onChange={(e) => setNewCampaign({ ...newCampaign, name: e.target.value })}
              placeholder="e.g. Festive Diwali Grand Utsav"
              required
              className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none font-semibold focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Promo Tagline / Offer</label>
            <input
              type="text"
              value={newCampaign.description}
              onChange={(e) => setNewCampaign({ ...newCampaign, description: e.target.value })}
              placeholder="e.g. Flat 50% Off + Extra 10% on UPI"
              className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Campaign Banner Photo</label>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="mb-2 p-3.5 border border-dashed border-brand-300 hover:border-brand-500 bg-brand-50/40 hover:bg-brand-50 rounded-xl text-center cursor-pointer flex items-center justify-center gap-2 group transition-all"
            >
              <UploadCloud className="w-4 h-4 text-brand-600 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-brand-600">Click to upload banner photo from computer</span>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-2">
              {PRESET_BANNERS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setNewCampaign({ ...newCampaign, banner: preset.url })}
                  className="px-2.5 py-1 rounded-lg bg-surface-muted hover:bg-brand-50 text-[11px] font-bold text-slateText-main hover:text-brand-600 transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {newCampaign.banner && (
              <div className="mt-3 relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-surface-border shadow-soft-sm">
                <img src={newCampaign.banner} alt="Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setNewCampaign({ ...newCampaign, banner: '' })}
                  className="absolute top-2 right-2 p-1 rounded-lg bg-roseDanger-500 text-white hover:bg-roseDanger-600"
                  title="Remove Image"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Run Window</label>
            <input
              type="text"
              value={newCampaign.runTime}
              onChange={(e) => setNewCampaign({ ...newCampaign, runTime: e.target.value })}
              placeholder="e.g. 01 Jun - 10 Jun"
              className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none focus:border-brand-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-surface-border">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="coral" type="submit" loading={submitting}>Launch Campaign</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
