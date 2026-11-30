export const ORDER_STATUSES = [
  'All',
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Returned',
];

export const PRODUCT_CATEGORIES = [
  'All',
  "Women's Ethnic",
  "Women's Western",
  "Men's Casuals",
  "Men's Formals",
  'Kids Collection',
  'Festive & Winter',
];

export const PRODUCT_BRANDS = [
  'All',
  'Aura Studio',
  'UrbanThread',
  'Kaira Ethnic',
  'Royal Heritage',
];

export const CUSTOMER_SEGMENTS = [
  'All',
  'VIP',
  'New',
  'Returning',
  'At Risk',
  'Inactive',
];

export const STATUS_COLORS = {
  // Order & Payment statuses
  Delivered: { bg: 'bg-emeraldGreen-50', text: 'text-emeraldGreen-600', border: 'border-emeraldGreen-500/20', dot: 'bg-emeraldGreen-500' },
  Paid: { bg: 'bg-emeraldGreen-50', text: 'text-emeraldGreen-600', border: 'border-emeraldGreen-500/20', dot: 'bg-emeraldGreen-500' },
  Shipped: { bg: 'bg-brand-50', text: 'text-brand-600', border: 'border-brand-200', dot: 'bg-brand-500' },
  Processing: { bg: 'bg-warm-50', text: 'text-warm-700', border: 'border-warm-200', dot: 'bg-warm-500' },
  Confirmed: { bg: 'bg-brand-50', text: 'text-brand-700', border: 'border-brand-200', dot: 'bg-brand-600' },
  Pending: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' },
  'Pending (COD)': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' },
  'Pending Verification': { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-300', dot: 'bg-amber-500' },
  Failed: { bg: 'bg-roseDanger-50', text: 'text-roseDanger-600', border: 'border-roseDanger-200', dot: 'bg-roseDanger-500' },
  Cancelled: { bg: 'bg-roseDanger-50', text: 'text-roseDanger-600', border: 'border-roseDanger-200', dot: 'bg-roseDanger-500' },
  Refunded: { bg: 'bg-surface-muted', text: 'text-slateText-muted', border: 'border-surface-border', dot: 'bg-slateText-muted' },
  Returned: { bg: 'bg-coral-50', text: 'text-coral-700', border: 'border-coral-200', dot: 'bg-coral-500' },

  // Product statuses
  Published: { bg: 'bg-emeraldGreen-50', text: 'text-emeraldGreen-600', border: 'border-emeraldGreen-500/20', dot: 'bg-emeraldGreen-500' },
  Draft: { bg: 'bg-surface-muted', text: 'text-slateText-muted', border: 'border-surface-border', dot: 'bg-slateText-muted' },
  Archived: { bg: 'bg-roseDanger-50', text: 'text-roseDanger-600', border: 'border-roseDanger-200', dot: 'bg-roseDanger-500' },

  // Customer segments
  VIP: { bg: 'bg-brand-50', text: 'text-brand-600', border: 'border-brand-200', dot: 'bg-brand-500' },
  New: { bg: 'bg-coral-50', text: 'text-coral-600', border: 'border-coral-200', dot: 'bg-coral-500' },
  Returning: { bg: 'bg-emeraldGreen-50', text: 'text-emeraldGreen-600', border: 'border-emeraldGreen-500/20', dot: 'bg-emeraldGreen-500' },
  'At Risk': { bg: 'bg-warm-50', text: 'text-warm-700', border: 'border-warm-200', dot: 'bg-warm-500' },
  Inactive: { bg: 'bg-surface-muted', text: 'text-slateText-muted', border: 'border-surface-border', dot: 'bg-slateText-muted' },
  Active: { bg: 'bg-emeraldGreen-50', text: 'text-emeraldGreen-600', border: 'border-emeraldGreen-500/20', dot: 'bg-emeraldGreen-500' },
};
