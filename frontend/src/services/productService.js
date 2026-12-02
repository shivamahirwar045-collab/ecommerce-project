import api, { resolveMediaUrl } from './api';
import { extractApiErrorMessage } from './authService';

export const toOfferSlug = (name = '') =>
  String(name)
    .toLowerCase()
    .replace(/&/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const inferOfferCategory = (product = {}) => {
  if (product.offerCategory) return product.offerCategory;
  const text = `${product.name || ''} ${product.category || ''} ${product.description || ''}`.toLowerCase();
  if (text.includes('saree')) return 'Sarees';
  if (text.includes('jogger')) return 'Joggers';
  if (text.includes('jacket') || text.includes('nehru')) return 'Jackets';
  if (text.includes('frock')) return 'Frocks';
  if (text.includes('pant') || text.includes('trouser') || text.includes('cargo')) return 'Pants';
  if (text.includes('t-shirt') || text.includes('tee')) return 'T-Shirts';
  if (text.includes('kurta') || text.includes('kurti') || text.includes('lehenga') || text.includes('sherwani')) return 'Kurtis & Ethnic';
  if (text.includes('blazer')) return 'Blazers';
  if (text.includes('dress')) return 'Dresses';
  if (text.includes('shirt')) return 'Shirts';
  return product.category || 'Fashion';
};

export const isProductOnOffer = (product) => {
  if (!product || product.onSale === false) return false;
  const hasDiscount = Number(product.compareAtPrice) > Number(product.price);
  return Boolean(product.onSale === true || product.flashSale === true || hasDiscount);
};

const FABRIC_KEYWORDS = [
  { label: 'Cotton', pattern: /\b(cotton|chanderi|handloom|terry cotton)\b/i },
  { label: 'Silk', pattern: /\b(silk|banarasi|kanjivaram|jacquard)\b/i },
  { label: 'Linen', pattern: /\b(linen|flax)\b/i },
  { label: 'Chiffon', pattern: /\bchiffon\b/i },
  { label: 'Georgette', pattern: /\bgeorgette\b/i },
  { label: 'Satin', pattern: /\bsatin\b/i },
  { label: 'Denim', pattern: /\bdenim\b/i },
  { label: 'Rayon', pattern: /\brayon\b/i },
  { label: 'Wool', pattern: /\bwool\b/i },
  { label: 'Polyester', pattern: /\bpolyester\b/i },
  { label: 'Net', pattern: /\bnet\b/i },
  { label: 'Velvet', pattern: /\bvelvet\b/i },
];

const FIT_KEYWORDS = [
  { label: 'Slim Fit', pattern: /\bslim\s*fit\b/i },
  { label: 'Regular Fit', pattern: /\bregular[\s-]*fit\b/i },
  { label: 'Relaxed Fit', pattern: /\brelaxed\s*fit\b/i },
  { label: 'Oversized', pattern: /\boversized\b/i },
  { label: 'Tapered', pattern: /\btapered\b/i },
  { label: 'Flared', pattern: /\bflared\b/i },
];

export const extractProductFabrics = (product = {}) => {
  const found = new Set();
  const explicit = product.fabric || product.material;
  if (typeof explicit === 'string' && explicit.trim()) {
    found.add(explicit.trim());
  }
  const text = `${product.name || ''} ${product.description || ''} ${product.fabric || ''} ${product.material || ''}`;
  FABRIC_KEYWORDS.forEach(({ label, pattern }) => {
    if (pattern.test(text)) found.add(label);
  });
  return Array.from(found);
};

export const extractProductFits = (product = {}) => {
  const found = new Set();
  if (typeof product.fit === 'string' && product.fit.trim()) {
    found.add(product.fit.trim());
  }
  const text = `${product.name || ''} ${product.description || ''} ${product.fit || ''}`;
  FIT_KEYWORDS.forEach(({ label, pattern }) => {
    if (pattern.test(text)) found.add(label);
  });
  return Array.from(found);
};

const SIZE_RANK_ORDER = [
  'XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size',
  '30', '32', '34', '36', '38', '38R', '40', '40R', '42', '42R', '44', '44R',
  '1-2 Y', '2-3 Y', '3-4 Y', '4-5 Y', '5-6 Y', '6-7 Y', '7-8 Y', '8-9 Y', '9-10 Y',
];

const sortSizesNaturally = (a, b) => {
  const idxA = SIZE_RANK_ORDER.indexOf(a);
  const idxB = SIZE_RANK_ORDER.indexOf(b);
  if (idxA !== -1 && idxB !== -1) return idxA - idxB;
  if (idxA !== -1) return -1;
  if (idxB !== -1) return 1;
  return String(a).localeCompare(String(b));
};

const COLOR_HEX_FALLBACK = {
  burgundy: '#78163B',
  'ruby red': '#A71950',
  'crimson red': '#9E1B32',
  'blush pink': '#E8A4B8',
  'peach pink': '#E8B4A0',
  'royal emerald': '#1D5E47',
  'sage floral': '#8BA382',
  'sage green': '#7C9473',
  'olive green': '#5D6641',
  'midnight navy': '#1E2A44',
  'indigo blue': '#304770',
  'charcoal grey': '#3B3638',
  'ivory white': '#F3ECE6',
  'gold mustard': '#C8A77B',
  'gold cream': '#DFC69D',
  lavender: '#A695B8',
};

const getFilterColorHex = (name = '') => {
  const key = name.toLowerCase().trim();
  if (COLOR_HEX_FALLBACK[key]) return COLOR_HEX_FALLBACK[key];
  for (const [k, v] of Object.entries(COLOR_HEX_FALLBACK)) {
    if (key.includes(k)) return v;
  }
  return '#A71950';
};

export const getCatalogFilterOptions = (products = []) => {
  const categories = new Set();
  const genders = new Set();
  const sizes = new Set();
  const colors = new Set();
  const fabrics = new Set();
  const fits = new Set();
  const brands = new Set();
  let minPrice = Infinity;
  let maxPrice = 0;

  products.forEach((p) => {
    if (p.category) categories.add(p.category);
    if (p.brand) brands.add(p.brand);

    const g = (p.targetGender || '').toLowerCase();
    const catLower = String(p.category || '').toLowerCase();
    if (g === 'girls' || g === 'women' || (!g && catLower.startsWith('women'))) genders.add('Women');
    else if (g === 'boys' || g === 'men' || (!g && catLower.startsWith('men'))) genders.add('Men');
    else if (g.startsWith('kids') || (!g && catLower.includes('kids')) || p.category === 'Kids Collection') genders.add('Kids');
    else if (g === 'unisex') genders.add('Unisex');

    const variants = Array.isArray(p.variants) ? p.variants : [];
    if (variants.length > 0) {
      variants.forEach((v) => {
        if (v.size && (v.stock === undefined || Number(v.stock) > 0)) sizes.add(v.size);
        if (v.color && (v.stock === undefined || Number(v.stock) > 0)) colors.add(v.color);
      });
    } else if (Array.isArray(p.sizes) && (p.stock === undefined || Number(p.stock) > 0)) {
      p.sizes.forEach((sz) => sz && sizes.add(sz));
    }

    extractProductFabrics(p).forEach((f) => fabrics.add(f));
    extractProductFits(p).forEach((ft) => fits.add(ft));

    const price = Number(p.price);
    if (!Number.isNaN(price) && price > 0) {
      minPrice = Math.min(minPrice, price);
      maxPrice = Math.max(maxPrice, price);
    }
  });

  const genderOrder = ['Women', 'Men', 'Kids', 'Unisex'];
  return {
    categories: Array.from(categories),
    genders: Array.from(genders).sort((a, b) => genderOrder.indexOf(a) - genderOrder.indexOf(b)),
    sizes: Array.from(sizes).sort(sortSizesNaturally),
    colors: Array.from(colors)
      .sort((a, b) => a.localeCompare(b))
      .map((label) => ({ label, hex: getFilterColorHex(label) })),
    fabrics: Array.from(fabrics).sort((a, b) => a.localeCompare(b)),
    fits: Array.from(fits).sort((a, b) => a.localeCompare(b)),
    brands: Array.from(brands).sort((a, b) => a.localeCompare(b)),
    priceBounds: {
      min: minPrice === Infinity ? 0 : minPrice,
      max: maxPrice,
    },
  };
};

const OFFER_META = {
  sarees: {
    title: 'Royal Sarees Mega Sale',
    subtitle: 'Banarasi silk, zari woven & festive drapes at celebratory prices',
    badge: 'Festive Saree Deals',
    gradient: 'from-brand-800 via-brand-600 to-coral-500',
  },
  jackets: {
    title: 'Winter & Street Jackets Offer',
    subtitle: 'Sherpa denim truckers & royal heritage Nehru jackets on sale',
    badge: 'Jacket Flash Sale',
    gradient: 'from-[#292326] via-brand-800 to-warm-700',
  },
  joggers: {
    title: 'Athleisure Joggers Steal Deals',
    subtitle: 'Tapered cotton fleece & rib-cuff joggers with flat discounts',
    badge: 'Joggers Special',
    gradient: 'from-emeraldGreen-700 via-[#2E7D5B] to-warm-700',
  },
  frocks: {
    title: 'Party & Festive Frocks Sale',
    subtitle: 'Ruffled net & floral party frocks with cute accessories on offer',
    badge: 'Kids Frock Offers',
    gradient: 'from-brand-600 via-coral-500 to-warm-500',
  },
  pants: {
    title: 'Cargo & Wide-Leg Pants Sale',
    subtitle: 'Stretch utility cargos & high-waist trousers at special savings',
    badge: 'Bottomwear Deals',
    gradient: 'from-warm-800 via-brand-700 to-coral-600',
  },
  't-shirts': {
    title: 'Streetwear T-Shirts Blowout',
    subtitle: '240 GSM oversized tees & organic cotton sets on limited-time sale',
    badge: 'Tee Mania Sale',
    gradient: 'from-[#292326] via-[#5B102D] to-brand-600',
  },
  'kurtis-ethnic': {
    title: 'Ethnic Kurtis & Sets Bonanza',
    subtitle: 'Anarkali sets, Chanderi kurtis & festive lehengas at mega off',
    badge: 'Ethnic Sale',
    gradient: 'from-brand-900 via-brand-600 to-warm-600',
  },
  dresses: {
    title: 'Western Dresses Offer',
    subtitle: 'Breezy chiffon maxi dresses & summer silhouettes on discount',
    badge: 'Dress Deals',
    gradient: 'from-brand-700 via-coral-600 to-warm-600',
  },
};

const matchesGenderFilter = (product, genderLabel) => {
  const g = String(product?.targetGender || '').toLowerCase();
  const catLower = String(product?.category || '').toLowerCase();
  const target = String(genderLabel || '').toLowerCase();
  if (target === 'women') {
    return g === 'women' || g === 'girls' || (!g && catLower.startsWith('women'));
  }
  if (target === 'men') {
    return g === 'men' || g === 'boys' || (!g && catLower.startsWith('men'));
  }
  if (target === 'kids') {
    return g.startsWith('kids') || (!g && catLower.includes('kids'));
  }
  if (target === 'unisex') {
    return g === 'unisex';
  }
  return g === target;
};

export const productService = {
  getProducts: async (params = {}) => {
    try {
      const selectedGenderList = Array.isArray(params.selectedGenders)
        ? params.selectedGenders.filter(Boolean)
        : [];
      const isMultiGender = selectedGenderList.length > 1;
      const singleGenderFilter =
        selectedGenderList.length === 1
          ? selectedGenderList[0]
          : !isMultiGender
          ? params.targetGender || params.gender
          : undefined;
      const requestedLimit = Number(params.limit || 100);
      const requestedPage = Number(params.page || 1);

      const cleanParams = {
        limit: isMultiGender ? 100 : requestedLimit,
        page: isMultiGender ? 1 : requestedPage,
        ...(params.search ? { search: params.search } : {}),
        ...(params.category && params.category !== 'All' ? { category: params.category } : {}),
        ...(params.brand && params.brand !== 'All' ? { brand: params.brand } : {}),
        ...(params.collection ? { collection: params.collection } : {}),
        ...(params.status && params.status !== 'All' ? { status: params.status } : {}),
        ...(singleGenderFilter ? { targetGender: singleGenderFilter } : {}),
        ...(params.size ? { size: params.size } : {}),
        ...(params.color ? { color: params.color } : {}),
        ...(params.fabric ? { fabric: params.fabric } : {}),
        ...(params.fit ? { fit: params.fit } : {}),
        ...(params.minPrice !== undefined && params.minPrice !== '' ? { minPrice: params.minPrice } : {}),
        ...(params.maxPrice !== undefined && params.maxPrice !== '' ? { maxPrice: params.maxPrice } : {}),
        ...(params.featured ? { featured: true } : {}),
        ...(params.onSale ? { onSale: true } : {}),
        ...(params.flashSale ? { flashSale: true } : {}),
        ...(params.availability && params.availability !== 'all'
          ? {
              availability:
                params.availability === 'inStock'
                  ? 'in_stock'
                  : params.availability === 'outOfStock'
                  ? 'out_of_stock'
                  : params.availability === 'lowStock'
                  ? 'low_stock'
                  : params.availability,
            }
          : {}),
        ...(params.sortBy || params.sort
          ? {
              sort:
                (params.sort || params.sortBy) === 'popularity'
                  ? 'popular'
                  : params.sort || params.sortBy,
            }
          : {}),
      };

      const res = await api.get('/products', { params: cleanParams });
      const rawProducts = res.data?.data?.products || [];
      const meta = res.data?.meta || {};
      const filteredProducts = isMultiGender
        ? rawProducts.filter((p) =>
            selectedGenderList.some((g) => matchesGenderFilter(p, g))
          )
        : rawProducts;
      const products = isMultiGender
        ? filteredProducts.slice(
            (requestedPage - 1) * requestedLimit,
            requestedPage * requestedLimit
          )
        : filteredProducts;
      const resolvedTotal = isMultiGender
        ? filteredProducts.length
        : meta.total ?? products.length;
      const resolvedTotalPages = isMultiGender
        ? Math.max(1, Math.ceil(filteredProducts.length / requestedLimit))
        : meta.totalPages ?? 1;
      const stats = res.data?.data?.stats || {
        totalProducts: products.length,
        inStock: 0,
        lowStock: 0,
        outOfStock: 0,
      };

      return {
        success: true,
        count: products.length,
        total: resolvedTotal,
        totalPages: resolvedTotalPages,
        data: products,
        facets: getCatalogFilterOptions(filteredProducts),
        stats,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load products'),
        data: [],
        facets: getCatalogFilterOptions([]),
        stats: { totalProducts: 0, inStock: 0, lowStock: 0, outOfStock: 0 },
      };
    }
  },

  getOfferCategories: async () => {
    try {
      const res = await api.get('/products/offers');
      const rawOffers = res.data?.data?.offers || [];
      const slides = rawOffers.map((item) => ({
        ...item,
        ...(OFFER_META[item.slug] || {
          title: `${item.name} Special Sale`,
          subtitle: `Shop exclusive discounted ${String(item.name || '').toLowerCase()} with active offers`,
          badge: `${item.name} Offers`,
          gradient: 'from-brand-800 via-brand-600 to-coral-500',
        }),
      }));
      return { success: true, data: slides };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load offers'),
        data: [],
      };
    }
  },

  getProductById: async (id) => {
    try {
      const res = await api.get(`/products/${id}`);
      return { success: true, data: res.data?.data?.product };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Product not found'),
      };
    }
  },

  createProduct: async (productData) => {
    try {
      const res = await api.post('/products', productData);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('lp-notifications-updated'));
      }
      return { success: true, data: res.data?.data?.product, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to create product'),
      };
    }
  },

  updateProduct: async (id, productData) => {
    try {
      const res = await api.patch(`/products/${id}`, productData);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('lp-notifications-updated'));
      }
      return { success: true, data: res.data?.data?.product, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to update product'),
      };
    }
  },

  deleteProduct: async (id) => {
    try {
      const res = await api.delete(`/products/${id}`);
      return { success: true, data: res.data?.data, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to delete product'),
      };
    }
  },

  adjustProductInventory: async (id, payload) => {
    try {
      const res = await api.post(`/products/${id}/inventory/adjust`, payload);
      return { success: true, data: res.data?.data, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to adjust inventory'),
      };
    }
  },

  getCategories: async () => {
    try {
      const res = await api.get('/categories');
      return { success: true, data: res.data?.data?.categories || [] };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load categories'),
        data: [],
      };
    }
  },

  createCategory: async (catData) => {
    try {
      const res = await api.post('/categories', catData);
      return { success: true, data: res.data?.data?.category, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to create category'),
      };
    }
  },

  deleteCategory: async (id) => {
    try {
      const res = await api.delete(`/categories/${id}`);
      return { success: true, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to delete category'),
      };
    }
  },

  getBrands: async () => {
    try {
      const res = await api.get('/brands');
      return { success: true, data: res.data?.data?.brands || [] };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load brands'),
        data: [],
      };
    }
  },

  createBrand: async (brandData) => {
    try {
      const res = await api.post('/brands', brandData);
      return { success: true, data: res.data?.data?.brand, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to register brand'),
      };
    }
  },

  deleteBrand: async (id) => {
    try {
      const res = await api.delete(`/brands/${id}`);
      return { success: true, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to remove brand'),
      };
    }
  },

  getCollections: async () => {
    try {
      const res = await api.get('/collections');
      return { success: true, data: res.data?.data?.collections || [] };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load collections'),
        data: [],
      };
    }
  },

  createCollection: async (data) => {
    try {
      const res = await api.post('/collections', data);
      return { success: true, data: res.data?.data?.collection, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to create collection'),
      };
    }
  },

  deleteCollection: async (id) => {
    try {
      const res = await api.delete(`/collections/${id}`);
      return { success: true, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to remove collection'),
      };
    }
  },

  uploadImage: async (file) => {
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await api.post('/uploads/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const fileData = res.data?.data?.file || res.data?.data;
      const resolvedUrl = resolveMediaUrl(fileData?.url);
      return {
        success: true,
        url: resolvedUrl,
        publicId: fileData?.publicId,
        storageProvider: fileData?.storageProvider,
        data: fileData ? { ...fileData, url: resolvedUrl } : fileData,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to upload image'),
      };
    }
  },

  uploadMultipleImages: async (files = []) => {
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append('images', f));
      const res = await api.post('/uploads/images', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const uploadedList = (res.data?.data?.files || []).map((f) => ({
        ...f,
        url: resolveMediaUrl(f?.url),
      }));
      return {
        success: true,
        files: uploadedList,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to upload images'),
        files: [],
      };
    }
  },

  deleteUploadedImage: async ({ publicId, url, storageProvider } = {}) => {
    try {
      const res = await api.post('/uploads/delete', {
        ...(publicId ? { publicId } : {}),
        ...(url ? { url } : {}),
        ...(storageProvider ? { storageProvider } : {}),
      });
      return {
        success: true,
        data: res.data?.data,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to delete uploaded image'),
      };
    }
  },

  getBulkMeta: async () => {
    try {
      const res = await api.get('/products/bulk/meta');
      return { success: true, data: res.data?.data };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load bulk upload settings'),
      };
    }
  },

  downloadBulkTemplate: async (format = 'xlsx') => {
    try {
      const res = await api.get('/products/bulk/template', {
        params: { format },
        responseType: 'blob',
        timeout: 30000,
      });
      const ext = format === 'csv' ? 'csv' : 'xlsx';
      return {
        success: true,
        blob: res.data,
        filename: `laprimora-bulk-products-template.${ext}`,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to download template'),
      };
    }
  },

  previewBulkFile: async (
    file,
    { categoryOverrides = {}, rowImageOverrides = {}, uploadedMediaMap = {} } = {}
  ) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (Object.keys(categoryOverrides).length > 0) {
        formData.append('categoryOverrides', JSON.stringify(categoryOverrides));
      }
      if (Object.keys(rowImageOverrides).length > 0) {
        formData.append('rowImageOverrides', JSON.stringify(rowImageOverrides));
      }
      if (Object.keys(uploadedMediaMap).length > 0) {
        formData.append('uploadedMediaMap', JSON.stringify(uploadedMediaMap));
      }

      const res = await api.post('/products/bulk/preview', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });
      return {
        success: true,
        data: res.data?.data,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to parse and validate bulk file'),
      };
    }
  },

  previewBulkRows: async ({
    rows = [],
    categoryOverrides = {},
    rowImageOverrides = {},
    uploadedMediaMap = {},
  }) => {
    try {
      const res = await api.post(
        '/products/bulk/preview-rows',
        { rows, categoryOverrides, rowImageOverrides, uploadedMediaMap },
        { timeout: 60000 }
      );
      return {
        success: true,
        data: res.data?.data,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to revalidate rows'),
      };
    }
  },

  importBulkProducts: async ({
    rows = [],
    categoryOverrides = {},
    rowImageOverrides = {},
    uploadedMediaMap = {},
    idempotencyKey = null,
    batchSize = 20,
  }) => {
    try {
      const res = await api.post(
        '/products/bulk/import',
        {
          rows,
          categoryOverrides,
          rowImageOverrides,
          uploadedMediaMap,
          ...(idempotencyKey ? { idempotencyKey } : {}),
          batchSize,
        },
        { timeout: 90000 }
      );
      return {
        success: true,
        data: res.data?.data,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Bulk import failed'),
      };
    }
  },
};
