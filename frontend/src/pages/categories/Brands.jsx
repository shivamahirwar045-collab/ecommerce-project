import React, { useState, useEffect, useRef } from 'react';
import { Plus, UploadCloud, Trash2 } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { productService } from '../../services/productService';
import { useToast } from '../../context/ToastContext';

const DEFAULT_BRAND_LOGO =
  'https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&w=200&q=80';

export const Brands = () => {
  const toast = useToast();
  const fileInputRef = useRef(null);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [newBrand, setNewBrand] = useState({
    name: '',
    logo: '',
    description: '',
  });

  const fetchBrands = async () => {
    try {
      setLoading(true);
      const res = await productService.getBrands();
      if (res.success) {
        setBrands(res.data || []);
      } else {
        toast.error(res.message || 'Failed to load brands');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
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
      setNewBrand((prev) => ({ ...prev, logo: res.url }));
      toast.success('Brand logo uploaded!');
    } else {
      toast.error(res.message || 'Failed to upload logo');
    }
    e.target.value = '';
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newBrand.name.trim()) {
      toast.warning('Please enter a brand name');
      return;
    }

    try {
      setSubmitting(true);
      const res = await productService.createBrand({
        name: newBrand.name.trim(),
        logo: newBrand.logo.trim() || DEFAULT_BRAND_LOGO,
        description: newBrand.description.trim() || undefined,
      });

      if (res.success) {
        toast.success(`Brand "${newBrand.name.trim()}" registered successfully!`);
        setShowModal(false);
        setNewBrand({ name: '', logo: '', description: '' });
        await fetchBrands();
      } else {
        toast.error(res.message || 'Failed to register brand');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    const res = await productService.deleteBrand(id);
    if (res.success) {
      toast.info(`Brand "${name}" removed`);
      await fetchBrands();
    } else {
      toast.error(res.message || 'Failed to remove brand');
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
        title="Brands & Labels"
        subtitle="Manage licensed merchant brands, in-house labels, and manufacturer accounts"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Brands' }]}
        badge={`${brands.length} Verified Brands`}
      >
        <Button variant="primary" icon={Plus} onClick={() => setShowModal(true)}>
          Register Brand
        </Button>
      </PageHeader>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-surface-muted animate-pulse" />
          ))}
        </div>
      ) : brands.length === 0 ? (
        <div className="commerce-card p-10 text-center text-sm text-slateText-muted">
          No brands registered yet. Click &ldquo;Register Brand&rdquo; to create your first label.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {brands.map((b) => {
            const bid = b._id || b.id;
            return (
              <div key={bid} className="commerce-card p-6 flex items-center justify-between group relative">
                <div className="flex items-center gap-4">
                  <img
                    src={b.logo || DEFAULT_BRAND_LOGO}
                    alt={b.name}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = DEFAULT_BRAND_LOGO;
                    }}
                    className="w-14 h-14 rounded-2xl object-cover border border-surface-border group-hover:scale-105 transition-transform"
                  />
                  <div>
                    <h3 className="text-base font-bold text-slateText-main">{b.name}</h3>
                    <p className="text-xs text-slateText-muted mt-0.5">
                      {b.productsCount ?? b._count?.products ?? 0} Products Listed
                    </p>
                    <span className="inline-block text-[10px] font-bold text-emeraldGreen-600 bg-emeraldGreen-50 px-2 py-0.5 rounded-full mt-1.5">
                      ● Verified Merchant
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(bid, b.name)}
                  className="absolute top-3 right-3 p-1.5 rounded-lg text-roseDanger-500 hover:bg-roseDanger-50 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Delete Brand"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Register Brand Label">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Brand Name *</label>
            <input
              type="text"
              value={newBrand.name}
              onChange={(e) => setNewBrand({ ...newBrand, name: e.target.value })}
              placeholder="e.g. Zenith Stride, Footwear House..."
              required
              className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Brand Logo</label>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="mb-2 p-3 border border-dashed border-brand-300 hover:border-brand-500 bg-brand-50/40 rounded-xl text-center cursor-pointer flex items-center justify-center gap-2 group transition-all"
            >
              <UploadCloud className="w-4 h-4 text-brand-600 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-brand-600">Upload logo from computer</span>
            </div>

            {newBrand.logo && (
              <div className="mt-2 flex items-center gap-3 p-2 border rounded-xl bg-surface-muted">
                <img src={newBrand.logo} alt="Preview" className="w-10 h-10 rounded-lg object-cover" />
                <span className="text-xs font-medium text-slateText-muted">Logo uploaded</span>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-surface-border">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit" loading={submitting}>Register Brand</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
