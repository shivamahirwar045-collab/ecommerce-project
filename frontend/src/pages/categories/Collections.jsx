import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ArrowRight, UploadCloud, Trash2 } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { productService } from '../../services/productService';
import { useToast } from '../../context/ToastContext';

const DEFAULT_BANNER =
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80';

const PRESET_COLLECTION_IMAGES = [
  { label: '👟 Shoes & Footwear', url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80', badge: 'Footwear Drop' },
  { label: '👗 Ethnic & Festive', url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80', badge: 'Festive Wear' },
  { label: '👜 Bags & Accessories', url: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=600&q=80', badge: 'Luxury Goods' },
  { label: '👕 Casual Linen', url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80', badge: 'Summer Essentials' },
];

export const Collections = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    badge: 'Trending Edit',
    banner: '',
    description: '',
  });

  const fetchCollections = async () => {
    try {
      setLoading(true);
      const res = await productService.getCollections();
      if (res.success) {
        setCollections(res.data || []);
      } else {
        toast.error(res.message || 'Failed to load collections');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollections();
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
      setFormData((prev) => ({ ...prev, banner: res.url }));
      toast.success('Collection cover image uploaded successfully!');
    } else {
      toast.error(res.message || 'Failed to upload cover image');
    }
    e.target.value = '';
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.warning('Please enter a collection title');
      return;
    }

    try {
      setSubmitting(true);
      const res = await productService.createCollection({
        title: formData.title.trim(),
        badge: formData.badge.trim() || 'New Collection',
        banner: formData.banner.trim() || DEFAULT_BANNER,
        description:
          formData.description.trim() || 'Curated seasonal lookbook and storefront showcase.',
      });

      if (res.success) {
        toast.success(`Collection "${formData.title.trim()}" created successfully!`);
        setShowModal(false);
        setFormData({ title: '', badge: 'Trending Edit', banner: '', description: '' });
        await fetchCollections();
      } else {
        toast.error(res.message || 'Failed to create collection');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, title) => {
    const res = await productService.deleteCollection(id);
    if (res.success) {
      toast.info(`Collection "${title}" removed`);
      await fetchCollections();
    } else {
      toast.error(res.message || 'Failed to remove collection');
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
        title="Curated Collections"
        subtitle="Seasonal edits, influencer lookbooks, and thematic storefront showcases"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Collections' }]}
        badge={`${collections.length} Collections Active`}
      >
        <Button variant="primary" icon={Plus} onClick={() => setShowModal(true)}>
          New Collection
        </Button>
      </PageHeader>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-2xl bg-surface-muted animate-pulse" />
          ))}
        </div>
      ) : collections.length === 0 ? (
        <div className="commerce-card p-10 text-center text-sm text-slateText-muted">
          No curated collections created yet. Click &ldquo;New Collection&rdquo; to launch your first edit.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((col) => {
            const cid = col._id || col.id;
            return (
              <div
                key={cid}
                onClick={() => navigate('/products')}
                className="commerce-card overflow-hidden group flex flex-col justify-between shadow-soft-sm hover:shadow-soft-md transition-shadow cursor-pointer"
              >
                <div>
                  <div className="relative aspect-[16/9] overflow-hidden bg-surface-muted">
                    <img
                      src={col.banner || DEFAULT_BANNER}
                      alt={col.title}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = DEFAULT_BANNER;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-brand-500 text-white text-[10px] font-black shadow-soft-sm uppercase tracking-wider">
                      {col.badge}
                    </span>
                    <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-white text-[10px] font-bold">
                      {col.productsCount ?? col._count?.products ?? 0} Products
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(cid, col.title);
                      }}
                      className="absolute top-3 right-3 p-1.5 rounded-lg bg-roseDanger-500 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Delete Collection"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-extrabold text-slateText-main group-hover:text-brand-600 transition-colors">
                      {col.title}
                    </h3>
                    <p className="text-xs text-slateText-muted mt-1.5 leading-relaxed font-medium">
                      {col.description}
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-surface-muted/40 border-t border-surface-border flex items-center justify-between text-xs font-bold text-brand-600 group-hover:text-brand-700">
                  <span>Explore Collection</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Create New Collection"
        subtitle="Add a thematic showcase with custom cover image and category badge"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">
              Collection Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Footwear & Shoes Edition, Winter Velvet Couture..."
              required
              className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none focus:border-brand-500 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">
              Collection Type / Badge Name
            </label>
            <input
              type="text"
              value={formData.badge}
              onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
              placeholder="e.g. Shoes Special, Trending, Festive Edit, Bestsellers..."
              className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none focus:border-brand-500 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">
              Cover Image
            </label>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="mb-2 p-3.5 border border-dashed border-brand-300 hover:border-brand-500 bg-brand-50/40 hover:bg-brand-50 rounded-xl text-center cursor-pointer flex items-center justify-center gap-2 group transition-all"
            >
              <UploadCloud className="w-4 h-4 text-brand-600 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-brand-600">Click to upload photo from your computer</span>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-2">
              {PRESET_COLLECTION_IMAGES.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setFormData({ ...formData, banner: preset.url, badge: preset.badge })}
                  className="px-2.5 py-1 rounded-lg bg-surface-muted hover:bg-brand-50 text-[11px] font-bold text-slateText-main hover:text-brand-600 transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {formData.banner && (
              <div className="mt-3 relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-surface-border shadow-soft-sm">
                <img src={formData.banner} alt="Preview" className="w-full h-full object-cover" />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-brand-500 text-white text-[10px] font-bold">
                  {formData.badge}
                </span>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, banner: '' })}
                  className="absolute top-2 right-2 p-1 rounded-lg bg-roseDanger-500 text-white hover:bg-roseDanger-600"
                  title="Remove Image"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">
              Collection Description
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe what type of products are in this collection..."
              className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-sm outline-none focus:border-brand-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-surface-border">
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={submitting}>
              Create Collection
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
