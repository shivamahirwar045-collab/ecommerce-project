import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { PageHeader } from '../../components/layout/PageHeader';
import { analyticsService } from '../../services/analyticsService';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

const CHART_PALETTE = ['#A71950', '#D85A83', '#C8A77B', '#2E7D5B', '#78163B', '#E5A6BC'];

export const ProductAnalytics = () => {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await analyticsService.getProductAnalytics();
        if (res.success) {
          setData(res.data);
        } else {
          toast.error(res.message || 'Failed to load product analytics');
        }
      } catch (err) {
        toast.error('Failed to load product analytics');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const categoryPerformance = (data?.categoryPerformance || []).map((cat, idx) => ({
    name: cat.category || cat.name,
    value: Number(cat.sharePercent || 0),
    revenue: Number(cat.revenue || 0),
    color: CHART_PALETTE[idx % CHART_PALETTE.length],
  }));

  const highMarginItems = data?.highMarginItems || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product & Catalog Analytics"
        subtitle="Analyze unit sales velocity, gross margins per SKU, deadstock risk, and category contribution"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Analytics' }, { label: 'Products' }]}
      />

      {loading ? (
        <div className="h-72 rounded-3xl bg-surface-muted animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 commerce-card p-6">
            <h3 className="text-base font-bold text-slateText-main mb-1">
              Category Sales Share (%)
            </h3>
            <p className="text-xs text-slateText-muted mb-4">GMV share distributed across active catalog categories</p>

            {categoryPerformance.length === 0 || categoryPerformance.every((c) => c.value === 0) ? (
              <div className="h-56 flex items-center justify-center rounded-2xl bg-surface-bg border border-dashed border-surface-border text-xs text-slateText-muted">
                No category sales revenue recorded yet.
              </div>
            ) : (
              <>
                <div className="h-56 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryPerformance}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={4}
                      >
                        {categoryPerformance.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => [`${v}% Share`, 'Revenue']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-4 text-xs font-semibold">
                  {categoryPerformance.map((cat) => (
                    <div key={cat.name} className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                      <span className="text-slateText-muted truncate">{cat.name}:</span>
                      <span className="font-bold text-slateText-main">{cat.value}%</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="lg:col-span-7 commerce-card p-6">
            <h3 className="text-base font-bold text-slateText-main mb-1">
              High Margin Leaderboard
            </h3>
            <p className="text-xs text-slateText-muted mb-4">Highest gross profitability pieces with recorded landed cost</p>

            {highMarginItems.length === 0 ? (
              <div className="py-12 text-center text-xs text-slateText-muted">
                No products with recorded landed cost prices yet.
              </div>
            ) : (
              <div className="space-y-3">
                {highMarginItems.map((item) => (
                  <div key={item.id || item._id} className="p-3 bg-surface-bg rounded-xl border border-surface-border flex items-center justify-between gap-3 min-w-0">
                    <div className="flex items-center gap-3 min-w-0">
                      {item.image || item.images?.[0] ? (
                        <img
                          src={item.image || item.images[0]}
                          alt={item.name}
                          className="w-10 h-12 rounded-lg object-cover shrink-0 border border-surface-border"
                        />
                      ) : (
                        <div className="w-10 h-12 rounded-lg bg-surface-muted shrink-0 border border-surface-border" />
                      )}
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slateText-main truncate max-w-[140px] sm:max-w-[260px] md:max-w-[340px]">
                          {item.name}
                        </h4>
                        <p className="text-[10px] text-slateText-muted truncate">
                          {item.category || 'Uncategorized'} • Cost: {item.costPrice !== null ? formatCurrency(item.costPrice) : 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold text-emeraldGreen-600 bg-emeraldGreen-50 px-2 py-0.5 rounded-md whitespace-nowrap">
                        {item.marginPercent !== null ? `${item.marginPercent}% Margin` : 'N/A'}
                      </span>
                      <p className="text-[11px] font-bold text-slateText-main mt-0.5">{formatCurrency(item.price)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
