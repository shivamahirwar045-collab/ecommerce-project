import React from 'react';
import { ShieldCheck, Truck, Star, RotateCcw } from 'lucide-react';

export const StoreHealthCard = ({ health }) => {
  const score = health?.storeHealthScore;
  const hasScore = score !== null && score !== undefined;
  const numericScore = hasScore ? Number(score) : 0;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (numericScore / 100) * circumference;

  const deliveredLabel =
    health?.deliveredRate !== null && health?.deliveredRate !== undefined
      ? `${health.deliveredRate}%`
      : 'No orders';
  const ratingLabel =
    health?.averageRating !== null && health?.averageRating !== undefined
      ? `${health.averageRating} ★ (${health.approvedReviewsCount})`
      : 'No reviews';
  const returnLabel =
    health?.returnRate !== null && health?.returnRate !== undefined
      ? `${health.returnRate}%`
      : '0%';

  return (
    <div className="commerce-card p-5 sm:p-6 flex flex-col justify-between flex-1">
      <div>
        <div className="flex items-center justify-between pb-4 border-b border-surface-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emeraldGreen-50 text-emeraldGreen-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slateText-main">Boutique Health</h3>
              <p className="text-[11px] text-slateText-muted">Live Fulfillment &amp; Rating Index</p>
            </div>
          </div>

          <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-surface-bg text-slateText-muted border border-surface-border">
            {hasScore ? (numericScore >= 85 ? 'Healthy' : 'Attention') : 'No Data'}
          </span>
        </div>

        <div className="my-5 flex flex-col items-center justify-center text-center">
          <div className="relative w-32 h-32 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="healthGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#A71950" />
                  <stop offset="100%" stopColor="#C8A77B" />
                </linearGradient>
              </defs>
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="transparent"
                stroke="#F6F0EE"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="transparent"
                stroke="url(#healthGradient)"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-slateText-main tracking-tight leading-none">
                {hasScore ? `${numericScore}%` : '—'}
              </span>
              <span className="text-[10px] font-bold text-brand-600 tracking-wider mt-1 uppercase">
                {hasScore ? 'DB Index' : 'Empty'}
              </span>
            </div>
          </div>

          <p className="text-xs text-slateText-muted max-w-xs mt-3 leading-relaxed">
            {hasScore
              ? 'Derived directly from delivery completion, cancellation, return, and approved review data.'
              : 'Health index populates automatically once orders and customer reviews are recorded.'}
          </p>
        </div>
      </div>

      <div className="space-y-2.5 pt-4 border-t border-surface-border text-xs">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-slateText-muted">
            <Truck className="w-3.5 h-3.5 text-brand-500" />
            Delivered Orders Rate
          </span>
          <span className="font-bold text-slateText-main">{deliveredLabel}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-slateText-muted">
            <Star className="w-3.5 h-3.5 text-warm-500 fill-warm-500" />
            Approved Rating Avg
          </span>
          <span className="font-bold text-slateText-main">{ratingLabel}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-slateText-muted">
            <RotateCcw className="w-3.5 h-3.5 text-emeraldGreen-500" />
            Return Request Rate
          </span>
          <span className="font-bold text-slateText-main">{returnLabel}</span>
        </div>
      </div>
    </div>
  );
};
