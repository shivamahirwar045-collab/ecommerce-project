import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export const StatCard = ({
  title,
  value,
  change,
  isPositive = true,
  icon: Icon,
  colorScheme = 'burgundy',
  subtitle,
  className = '',
}) => {
  const colorMap = {
    burgundy: {
      bg: 'bg-brand-50',
      iconText: 'text-brand-600',
      border: 'hover:border-brand-300',
      glow: 'hover:shadow-soft-md',
    },
    purple: {
      bg: 'bg-brand-50',
      iconText: 'text-brand-600',
      border: 'hover:border-brand-300',
      glow: 'hover:shadow-soft-md',
    },
    coral: {
      bg: 'bg-coral-50',
      iconText: 'text-coral-600',
      border: 'hover:border-coral-300',
      glow: 'hover:shadow-soft-md',
    },
    warm: {
      bg: 'bg-warm-50',
      iconText: 'text-warm-700',
      border: 'hover:border-warm-300',
      glow: 'hover:shadow-soft-md',
    },
    green: {
      bg: 'bg-emeraldGreen-50',
      iconText: 'text-emeraldGreen-600',
      border: 'hover:border-emeraldGreen-500/30',
      glow: 'hover:shadow-soft-md',
    },
    blush: {
      bg: 'bg-surface-blush',
      iconText: 'text-brand-700',
      border: 'hover:border-brand-200',
      glow: 'hover:shadow-soft-md',
    },
    blue: {
      bg: 'bg-surface-blush',
      iconText: 'text-brand-700',
      border: 'hover:border-brand-200',
      glow: 'hover:shadow-soft-md',
    },
  };

  const scheme = colorMap[colorScheme] || colorMap.burgundy;

  return (
    <div
      className={`p-3.5 sm:p-5 rounded-2xl bg-white border border-surface-border shadow-soft-sm relative overflow-hidden group transition-all duration-200 ${scheme.border} ${scheme.glow} ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] sm:text-xs font-semibold text-slateText-muted tracking-wide uppercase truncate">{title}</p>
          <h3 className="text-lg sm:text-2xl font-bold text-slateText-main mt-1 tracking-tight truncate">
            {value}
          </h3>
        </div>
        {Icon && (
          <div
            className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center ${scheme.bg} ${scheme.iconText} shrink-0 transition-transform duration-200 group-hover:scale-105 border border-surface-border`}
          >
            <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        )}
      </div>

      {(change || subtitle) && (
        <div className="flex items-center gap-1.5 mt-2.5 sm:mt-3 pt-2.5 border-t border-surface-border/70">
          {change && (
            <span
              className={`inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
                isPositive
                  ? 'text-emeraldGreen-700 bg-emeraldGreen-50 border border-emeraldGreen-500/20'
                  : 'text-roseDanger-700 bg-roseDanger-50 border border-roseDanger-500/20'
              }`}
            >
              {isPositive ? (
                <TrendingUp className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              ) : (
                <TrendingDown className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              )}
              {change}
            </span>
          )}
          {subtitle && (
            <span className="text-[10px] sm:text-[11px] text-slateText-muted font-medium truncate">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default StatCard;
