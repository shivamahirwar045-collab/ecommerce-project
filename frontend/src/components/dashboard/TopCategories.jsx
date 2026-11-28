import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatNumber } from '../../utils/formatters';

export const TopCategories = ({ categories = [] }) => {
  const navigate = useNavigate();

  const list = Array.isArray(categories) ? categories : [];

  if (list.length === 0) {
    return (
      <div className="commerce-card p-6 text-center text-xs text-slateText-muted">
        No active categories available in catalog yet.
      </div>
    );
  }

  return (
    <div className="commerce-card p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-bold text-slateText-main tracking-tight">
            Top Categories
          </h3>
          <p className="text-xs text-slateText-muted">High-converting boutique silos</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/categories')}
          className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 hover:underline cursor-pointer"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 sm:gap-6 text-center">
        {list.map((cat) => (
          <div
            key={cat.name}
            onClick={() => navigate(`/products?category=${encodeURIComponent(cat.name)}`)}
            className="group cursor-pointer flex flex-col items-center"
          >
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1 border-2 border-surface-border group-hover:border-brand-500 transition-all duration-300 shadow-soft-sm">
              <div className="w-full h-full rounded-full overflow-hidden bg-surface-muted">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
            </div>

            <h4 className="text-xs sm:text-sm font-semibold text-slateText-main mt-2.5 group-hover:text-brand-600 transition-colors">
              {cat.name}
            </h4>
            <p className="text-[11px] text-slateText-muted">
              {formatNumber(cat.itemCount)} Items
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
