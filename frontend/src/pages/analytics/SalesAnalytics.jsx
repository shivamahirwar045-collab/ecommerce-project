import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  TrendingUp,
  IndianRupee,
  ShoppingCart,
  Percent,
  Download,
  Smartphone,
  CreditCard,
  Truck,
  Layers,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { analyticsService } from '../../services/analyticsService';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

const CATEGORY_COLORS = [
  'bg-[#A71950]',
  'bg-[#78163B]',
  'bg-[#D85A83]',
  'bg-[#2E7D5B]',
  'bg-[#C8A77B]',
  'bg-amber-500',
];

export const SalesAnalytics = () => {
  const toast = useToast();
  const [timeframe, setTimeframe] = useState('all'); // '7d' | '30d' | '90d' | 'ytd' | 'all'
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const loadSales = async () => {
    try {
      setLoading(true);
      const res = await analyticsService.getSalesAnalytics({ timeframe });
      if (res.success && res.data) {
        setData(res.data);
      } else {
        toast.error(res.message || 'Failed to load sales analytics');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSales();
  }, [timeframe]);

  const handleExport = async () => {
    if (exporting) return;
    try {
      setExporting(true);
      const dateRange = timeframe === '30d' ? 'last_30_days' : 'all_time';
      const gen = await analyticsService.generateReport({
        reportType: 'sales_summary',
        dateRange,
        format: 'csv',
      });
      if (!gen.success || !gen.data?.id) {
        toast.error(gen.message || 'Failed to generate sales export');
        return;
      }
      const dl = await analyticsService.downloadReport(gen.data.id);
      if (dl.success && dl.blob) {
        const url = window.URL.createObjectURL(dl.blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', gen.data.fileName || `sales_summary_${timeframe}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        toast.success('Sales statement CSV exported');
      } else {
        toast.error(dl.message || 'Failed to download export');
      }
    } finally {
      setExporting(false);
    }
  };

  const series = data?.series || [];
  const paymentModes = data?.paymentMethodBreakdown || [];
  const categoryBreakdown = data?.categoryBreakdown || [];
  const orderStatusBreakdown = data?.orderStatusBreakdown || [];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#292326]/95 text-white p-3.5 rounded-2xl shadow-xl border border-[#3B3638] space-y-1.5 min-w-[170px]">
          <p className="text-xs font-black text-[#E5A6BC] border-b border-white/10 pb-1 flex items-center justify-between">
            <span>{label}</span>
            <span className="text-[10px] text-emerald-400 font-bold">
              {payload[0]?.payload?.orders || 0} Orders
            </span>
          </p>
          <div className="flex items-center justify-between gap-3 text-xs pt-0.5">
            <span className="text-brand-300 font-semibold">Gross:</span>
            <span className="font-mono font-bold text-white">
              {formatCurrency(payload[0]?.value || 0)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="text-emerald-300 font-semibold">Net Profit:</span>
            <span className="font-mono font-bold text-emerald-400">
              {formatCurrency(payload[1]?.value || 0)}
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 sm:space-y-7 animate-fade-in pb-10">
      <PageHeader
        title="Sales & Revenue Intelligence"
        subtitle="Recognized gross merchandise value, COGS margins, and payment breakdowns from MySQL"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Analytics' }, { label: 'Sales' }]}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center p-1 bg-white border border-[#EDE3E2] rounded-2xl shadow-soft-xs">
            {[
              { key: '7d', label: '7D' },
              { key: '30d', label: '30D' },
              { key: '90d', label: '90D' },
              { key: 'ytd', label: 'YTD' },
              { key: 'all', label: 'ALL' },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setTimeframe(t.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  timeframe === t.key
                    ? 'bg-[#A71950] text-white shadow-brand-glow'
                    : 'text-[#81757A] hover:text-[#292326] hover:bg-surface-muted'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white hover:bg-surface-muted text-slateText-main border border-[#EDE3E2] text-xs font-black shadow-soft-xs transition-all cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-brand-500" />
            <span>{exporting ? 'Exporting...' : 'Export Statement'}</span>
          </button>
        </div>
      </PageHeader>

      {loading ? (
        <div className="h-72 rounded-3xl bg-surface-muted animate-pulse" />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Gross Revenue"
              value={formatCurrency(data?.totalRevenue || 0)}
              change={timeframe.toUpperCase()}
              isPositive={true}
              subtitle="Excludes cancelled, returned & failed"
              icon={IndianRupee}
              colorScheme="burgundy"
            />
            <StatCard
              title="Net Profit"
              value={formatCurrency(data?.netProfit || 0)}
              change={`${data?.profitMargin ?? 0}% Margin`}
              isPositive={(data?.netProfit || 0) >= 0}
              subtitle="After recorded COGS & shipping"
              icon={TrendingUp}
              colorScheme="green"
            />
            <StatCard
              title="Recognized Orders"
              value={formatNumber(data?.orderCount || 0)}
              change={`${formatNumber(data?.totalUnitsSold || 0)} units`}
              isPositive={true}
              subtitle="Active & fulfilled orders"
              icon={ShoppingCart}
              colorScheme="coral"
            />
            <StatCard
              title="Average Order Value"
              value={formatCurrency(data?.averageOrderValue || 0)}
              change={`${data?.granularity || 'monthly'}`}
              isPositive={true}
              subtitle="Across active orders"
              icon={Percent}
              colorScheme="blush"
            />
          </div>

          <div className="p-6 sm:p-7 rounded-3xl bg-white border border-[#EDE3E2] shadow-soft-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base sm:text-lg font-black text-slateText-main">
                  Gross Revenue vs Net Profit Curve (₹)
                </h3>
                <p className="text-xs text-slateText-muted mt-0.5 font-medium">
                  Calculated directly from database order totals, item costs, and shipping fees
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-black">
                <span className="flex items-center gap-1.5 text-[#A71950]">
                  <span className="w-3 h-3 rounded-full bg-[#A71950]" /> Gross Revenue
                </span>
                <span className="flex items-center gap-1.5 text-emerald-600">
                  <span className="w-3 h-3 rounded-full bg-emerald-500" /> Net Profit
                </span>
              </div>
            </div>

            {series.length === 0 ? (
              <div className="h-64 flex items-center justify-center rounded-2xl bg-surface-bg border border-dashed border-surface-border text-xs text-slateText-muted">
                No recognized order transactions found for this timeframe.
              </div>
            ) : (
              <div className="h-72 sm:h-80 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={series} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#A71950" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#A71950" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EDE3E2" vertical={false} />
                    <XAxis
                      dataKey="period"
                      tick={{ fontSize: 11, fill: '#81757A', fontWeight: 600 }}
                      axisLine={{ stroke: '#EDE3E2' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#81757A', fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(val) => `₹${val >= 1000 ? `${Math.round(val / 1000)}k` : val}`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name="Gross Revenue"
                      stroke="#A71950"
                      strokeWidth={3}
                      fill="url(#revGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="profit"
                      name="Net Profit"
                      stroke="#10B981"
                      strokeWidth={3}
                      fill="url(#profGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold uppercase text-slate-500">Gross Sales</span>
                <p className="text-sm font-black text-slate-900 mt-0.5">{formatCurrency(data?.totalRevenue || 0)}</p>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                <span className="text-[10px] font-bold uppercase text-emerald-700">Net Profit</span>
                <p className="text-sm font-black text-emerald-700 mt-0.5">{formatCurrency(data?.netProfit || 0)}</p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold uppercase text-slate-500">Product Costs (COGS)</span>
                <p className="text-sm font-black text-slate-900 mt-0.5">{formatCurrency(data?.totalCogs || 0)}</p>
              </div>
              <div className="p-3 rounded-2xl bg-brand-50/60 border border-brand-100">
                <span className="text-[10px] font-bold uppercase text-brand-700">Profit Margin</span>
                <p className="text-sm font-black text-brand-700 mt-0.5">{data?.profitMargin ?? 0}%</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-6 p-6 rounded-3xl bg-white border border-[#EDE3E2] shadow-soft-sm space-y-5">
              <div>
                <h3 className="text-base font-black text-slateText-main">Payment Mode Distribution</h3>
                <p className="text-xs text-slateText-muted mt-0.5 font-medium">
                  Real split across checkout payment methods
                </p>
              </div>

              {paymentModes.length === 0 ? (
                <p className="py-6 text-center text-xs text-slateText-muted">No payment records in this period.</p>
              ) : (
                <div className="space-y-3.5">
                  {paymentModes.map((mode) => {
                    const lower = (mode.paymentMethod || '').toLowerCase();
                    const Icon = lower.includes('cod')
                      ? Truck
                      : lower.includes('card')
                      ? CreditCard
                      : Smartphone;
                    return (
                      <div
                        key={mode.paymentMethod}
                        className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/60 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center shadow-soft-xs text-slate-700">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div>
                              <h4 className="text-xs font-black text-slateText-main">{mode.paymentMethod}</h4>
                              <span className="text-[10px] text-slate-500 font-semibold">
                                {mode.count} order(s)
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-black text-slate-900 block">
                              {formatCurrency(mode.revenue)}
                            </span>
                            <span className="text-[10px] font-black text-brand-600">
                              {mode.sharePercent}%
                            </span>
                          </div>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${mode.sharePercent}%` }}
                            className="h-full rounded-full bg-brand-500"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="lg:col-span-6 p-6 rounded-3xl bg-white border border-[#EDE3E2] shadow-soft-sm space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#A71950]" />
                    <h3 className="text-base font-black text-slateText-main">Revenue by Category</h3>
                  </div>
                  <p className="text-xs text-slateText-muted mt-0.5 font-medium">
                    Item line totals aggregated per catalog category
                  </p>
                </div>
              </div>

              {categoryBreakdown.length === 0 ? (
                <p className="py-6 text-center text-xs text-slateText-muted">No category sales recorded yet.</p>
              ) : (
                <div className="space-y-3.5">
                  {categoryBreakdown.map((cat, idx) => (
                    <div
                      key={cat.name}
                      className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/60 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}`} />
                          <span className="font-black text-slate-800">{cat.name}</span>
                          <span className="text-[10px] text-slate-400 font-bold">• {cat.count} units</span>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-black text-slate-900">{formatCurrency(cat.revenue)}</span>
                          <span className="text-[10px] font-bold text-slate-500 ml-1.5">({cat.sharePercent}%)</span>
                        </div>
                      </div>
                      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${cat.sharePercent}%` }}
                          className={`h-full rounded-full ${CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-[#EDE3E2] shadow-soft-sm space-y-4">
            <h3 className="text-base font-black text-slateText-main">Order Lifecycle Status Distribution</h3>
            {orderStatusBreakdown.length === 0 ? (
              <p className="py-4 text-center text-xs text-slateText-muted">No orders recorded in this timeframe.</p>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={orderStatusBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EDE3E2" vertical={false} />
                    <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#81757A' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#81757A' }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#A71950" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default SalesAnalytics;
