import React, { useState } from 'react';
import {
  CreditCard,
  Smartphone,
  Truck,
  Layers,
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export const RevenueTrendChart = ({ data }) => {
  const [timeframe, setTimeframe] = useState('7d');

  const series =
    timeframe === '30d' ? data?.dailySeries30d || [] : data?.dailySeries7d || [];
  const paymentMix = data?.paymentBreakdown || [];
  const growthLabel = data?.overview?.revenueGrowth;
  const totalPeriodRevenue = series.reduce((sum, item) => sum + Number(item.revenue || 0), 0);

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-white border border-surface-border shadow-soft-sm flex flex-col justify-between space-y-5 flex-1">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emeraldGreen-500" />
            <h3 className="text-base font-bold text-slateText-main">
              {timeframe === '30d' ? '30-Day Revenue Trend' : 'Weekly Revenue Trend'}
            </h3>
            {growthLabel && (
              <span className="px-2 py-0.5 rounded-full bg-emeraldGreen-50 text-emeraldGreen-700 text-[10px] font-semibold uppercase border border-emeraldGreen-500/20">
                {growthLabel} vs Prior 7d
              </span>
            )}
          </div>
          <p className="text-xs text-slateText-muted mt-0.5">
            Recognized revenue: {formatCurrency(totalPeriodRevenue)} across last {timeframe === '30d' ? '30' : '7'} days
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-surface-bg border border-surface-border rounded-xl shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTimeframe('7d')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              timeframe === '7d'
                ? 'bg-white text-brand-600 shadow-soft-sm'
                : 'text-slateText-muted hover:text-slateText-main'
            }`}
          >
            Last 7 Days
          </button>
          <button
            type="button"
            onClick={() => setTimeframe('30d')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              timeframe === '30d'
                ? 'bg-white text-brand-600 shadow-soft-sm'
                : 'text-slateText-muted hover:text-slateText-main'
            }`}
          >
            Last 30 Days
          </button>
        </div>
      </div>

      {totalPeriodRevenue === 0 || series.length === 0 ? (
        <div className="h-44 flex items-center justify-center rounded-xl bg-surface-bg border border-dashed border-surface-border text-xs text-slateText-muted">
          No recognized order revenue recorded in the last {timeframe === '30d' ? '30' : '7'} days.
        </div>
      ) : (
        <div className="pt-2 pb-1 overflow-x-auto">
          <div className="h-44 min-w-[280px] flex items-end justify-between gap-1.5 sm:gap-3 px-1">
            {series.map((item, idx) => (
              <div key={item.date || idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end min-w-[14px]">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-center pointer-events-none mb-1">
                  <span className="bg-slateText-main text-white text-[10px] font-semibold px-2 py-1 rounded-lg shadow-md whitespace-nowrap">
                    {formatCurrency(item.revenue)} ({item.orders})
                  </span>
                </div>

                <div className="w-full max-w-[46px] bg-surface-bg rounded-xl overflow-hidden flex flex-col justify-end h-36 p-1 border border-surface-border/60">
                  <div
                    style={{ height: `${item.heightPercent || 0}%` }}
                    className={`w-full rounded-lg transition-all duration-500 ${
                      item.isPeak
                        ? 'bg-gradient-to-t from-[#78163B] to-[#A71950]'
                        : 'bg-gradient-to-t from-[#E5A6BC] to-[#F2D2DD] group-hover:from-[#A71950] group-hover:to-[#D85A83]'
                    }`}
                  />
                </div>

                <span className={`text-[10px] font-semibold truncate max-w-full ${item.isPeak ? 'text-brand-600 font-bold' : 'text-slateText-muted'}`}>
                  {item.day}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="pt-4 border-t border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs font-semibold text-slateText-muted flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-brand-500" />
          <span>Payment Mix:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {paymentMix.length === 0 ? (
            <span className="text-xs text-slateText-muted">No orders recorded yet</span>
          ) : (
            paymentMix.map((mode) => {
              const lower = (mode.paymentMethod || '').toLowerCase();
              const Icon = lower.includes('cod')
                ? Truck
                : lower.includes('card')
                ? CreditCard
                : Smartphone;
              return (
                <div
                  key={mode.paymentMethod}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-bg border border-surface-border text-xs font-semibold text-slateText-main"
                >
                  <Icon className="w-3.5 h-3.5 text-brand-600" />
                  <span>
                    {mode.paymentMethod} ({mode.sharePercent}%) • {formatCurrency(mode.revenue)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default RevenueTrendChart;
