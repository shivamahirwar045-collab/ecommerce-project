import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '../../utils/formatters';

export const TopSellingOutfitsCard = ({ products = [] }) => {
  const navigate = useNavigate();

  const topOutfits =
    products.length > 0
      ? [...products].sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0)).slice(0, 4)
      : [];

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-white border border-surface-border shadow-soft-sm flex flex-col justify-between space-y-4 flex-1">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-slateText-main">Top Performing Pieces</h3>
            <span className="px-2 py-0.5 rounded-full bg-warm-50 text-warm-700 text-[10px] font-semibold uppercase border border-warm-200">
              Bestsellers
            </span>
          </div>
          <p className="text-xs text-slateText-muted mt-0.5">
            Highest grossing silhouettes by units &amp; total volume
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/products')}
          className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 cursor-pointer shrink-0"
        >
          <span>Catalog</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-2.5">
        {topOutfits.map((item, idx) => (
          <div
            key={item._id || item.id}
            onClick={() => navigate(`/products/${item._id || item.id}`)}
            className="p-3 rounded-xl border border-surface-border hover:border-brand-300 bg-[#FCF9F6] hover:bg-brand-50/30 transition-all flex items-center justify-between gap-3 cursor-pointer group"
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <span className="w-6 h-6 rounded-lg bg-white border border-surface-border text-slateText-main text-[11px] font-bold flex items-center justify-center shrink-0">
                #{idx + 1}
              </span>

              <img
                src={item.images?.[0] || item.image}
                alt={item.name}
                className="w-10 h-12 rounded-lg object-cover shrink-0 border border-surface-border"
              />

              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-bold text-slateText-main truncate group-hover:text-brand-600 transition-colors">
                  {item.name}
                </h4>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] font-medium text-slateText-muted truncate">{item.category}</span>
                  <span className="text-[9px] text-surface-border">•</span>
                  <span className="text-[10px] font-semibold text-emeraldGreen-600 shrink-0">{item.stock} in stock</span>
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="text-xs font-bold text-slateText-main block">
                {formatCurrency(item.revenue || (item.salesCount || 1) * item.price)}
              </span>
              <span className="text-[10px] font-medium text-slateText-muted">
                {item.salesCount || 0} sold
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TopSellingOutfitsCard;
