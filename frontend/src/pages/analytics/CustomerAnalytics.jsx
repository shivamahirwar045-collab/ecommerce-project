import React, { useState, useEffect } from 'react';
import {
  Users,
  Crown,
  HeartHandshake,
  MapPin,
  Download,
  Repeat,
  ShoppingBag,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { analyticsService } from '../../services/analyticsService';
import { formatCurrency, formatDate, formatNumber } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

const SEGMENT_UI = {
  VIP: { icon: Crown, color: 'bg-amber-50 text-amber-700 border-amber-200' },
  Returning: { icon: Repeat, color: 'bg-brand-50 text-brand-700 border-brand-200' },
  New: { icon: ShoppingBag, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  'At Risk': { icon: AlertTriangle, color: 'bg-warm-50 text-warm-700 border-warm-200' },
  Inactive: { icon: Clock, color: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export const CustomerAnalytics = () => {
  const toast = useToast();
  const [selectedSegment, setSelectedSegment] = useState('All');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const loadCustomerAnalytics = async () => {
    try {
      setLoading(true);
      const res = await analyticsService.getCustomerAnalytics({
        ...(selectedSegment !== 'All' ? { segment: selectedSegment } : {}),
      });
      if (res.success && res.data) {
        setData(res.data);
      } else {
        toast.error(res.message || 'Failed to load customer analytics');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomerAnalytics();
  }, [selectedSegment]);

  const handleExport = async () => {
    if (exporting) return;
    try {
      setExporting(true);
      const gen = await analyticsService.generateReport({
        reportType: 'customer_ltv',
        dateRange: 'all_time',
        format: 'csv',
      });
      if (!gen.success || !gen.data?.id) {
        toast.error(gen.message || 'Failed to generate customer report');
        return;
      }
      const dl = await analyticsService.downloadReport(gen.data.id);
      if (dl.success && dl.blob) {
        const url = window.URL.createObjectURL(dl.blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', gen.data.fileName || 'customer_ltv.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        toast.success('Customer LTV CSV exported');
      } else {
        toast.error(dl.message || 'Failed to download export');
      }
    } finally {
      setExporting(false);
    }
  };

  const segments = data?.segments || [];
  const topCities = data?.topCities || [];
  const topCustomers = data?.topCustomers || [];

  return (
    <div className="space-y-6 sm:space-y-7 animate-fade-in pb-10">
      <PageHeader
        title="Customer Cohorts & Retention Intelligence"
        subtitle="Live lifetime value, repeat purchase metrics, geographic breakdown, and rule-based segments"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Analytics' }, { label: 'Customers' }]}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white hover:bg-slate-50 text-slate-700 border border-[#EDE3E2] text-xs font-black shadow-soft-xs transition-all cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-brand-500" />
            <span>{exporting ? 'Exporting...' : 'Export Cohort CSV'}</span>
          </button>
        </div>
      </PageHeader>

      <div className="flex flex-wrap gap-2">
        {['All', 'VIP', 'Returning', 'New', 'At Risk', 'Inactive'].map((seg) => (
          <button
            key={seg}
            onClick={() => setSelectedSegment(seg)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              selectedSegment === seg
                ? 'bg-brand-500 text-white shadow-soft-sm'
                : 'bg-white border border-surface-border text-slateText-muted hover:text-slateText-main'
            }`}
          >
            {seg}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-64 rounded-3xl bg-surface-muted animate-pulse" />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Repeat Buyer Rate"
              value={data?.repeatPurchaseRate !== null && data?.repeatPurchaseRate !== undefined ? `${data.repeatPurchaseRate}%` : '—'}
              change={`${formatNumber(data?.returningCustomers || 0)} buyers`}
              isPositive={true}
              subtitle="Customers with >= 2 orders"
              icon={HeartHandshake}
              colorScheme="burgundy"
            />
            <StatCard
              title="Total Customers"
              value={formatNumber(data?.totalCustomers || 0)}
              change={`${formatNumber(data?.vipCustomers || 0)} VIP`}
              isPositive={true}
              subtitle="Profiles matching filter"
              icon={Users}
              colorScheme="green"
            />
            <StatCard
              title="Average Customer LTV"
              value={formatCurrency(data?.averageLtv || 0)}
              change={formatCurrency(data?.totalLifetimeValue || 0)}
              isPositive={true}
              subtitle="Mean spend per profile"
              icon={Crown}
              colorScheme="warm"
            />
            <StatCard
              title="At-Risk & Inactive"
              value={formatNumber((data?.atRiskCustomers || 0) + (data?.inactiveCustomers || 0))}
              change={`${formatNumber(data?.newCustomers || 0)} new`}
              isPositive={true}
              subtitle="Based on 45d / 90d recency rules"
              icon={Clock}
              colorScheme="coral"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-6 p-6 rounded-3xl bg-white border border-[#EDE3E2] shadow-soft-sm space-y-4">
              <div>
                <h3 className="text-base font-black text-slateText-main">Customer RFM Segments</h3>
                <p className="text-xs text-slateText-muted mt-0.5 font-medium">
                  Categorized automatically by spend and purchase recency
                </p>
              </div>

              {segments.length === 0 ? (
                <p className="py-6 text-center text-xs text-slateText-muted">No customer segments available yet.</p>
              ) : (
                <div className="space-y-3">
                  {segments.map((seg) => {
                    const meta = SEGMENT_UI[seg.segment] || SEGMENT_UI.New;
                    const Icon = meta.icon;
                    return (
                      <div
                        key={seg.segment}
                        className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/60 space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-8 h-8 rounded-xl border flex items-center justify-center ${meta.color}`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <div>
                              <h4 className="text-xs font-black text-slateText-main">{seg.segment}</h4>
                              <p className="text-[10px] text-slate-500 font-medium">{seg.rule}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-black text-slate-900 block">{seg.count} Buyers</span>
                            <span className="text-[10px] font-black text-brand-600">{seg.sharePercent ?? 0}%</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="lg:col-span-6 p-6 rounded-3xl bg-white border border-[#EDE3E2] shadow-soft-sm space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-rose-500" />
                  <h3 className="text-base font-black text-slateText-main">Geographic City Distribution</h3>
                </div>
                <p className="text-xs text-slateText-muted mt-0.5 font-medium">
                  Live buyer lifetime value aggregated by customer city
                </p>
              </div>

              {topCities.length === 0 ? (
                <p className="py-6 text-center text-xs text-slateText-muted">No geographic city records yet.</p>
              ) : (
                <div className="space-y-3">
                  {topCities.map((city) => (
                    <div
                      key={city.city}
                      className="p-3 rounded-2xl border border-slate-100 bg-slate-50/60 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-black text-slate-800">
                          {city.city} ({city.buyers} buyer{city.buyers === 1 ? '' : 's'})
                        </span>
                        <div className="text-right">
                          <span className="font-mono font-black text-slate-900">{formatCurrency(city.revenue)}</span>
                          <span className="text-[10px] text-emerald-600 font-bold ml-1.5">({city.sharePercent}%)</span>
                        </div>
                      </div>
                      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div style={{ width: `${city.sharePercent}%` }} className="h-full rounded-full bg-[#A71950]" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="p-6 sm:p-7 rounded-3xl bg-white border border-[#EDE3E2] shadow-soft-sm space-y-4">
            <h3 className="text-base font-black text-slateText-main">Top Customers by Lifetime Value</h3>
            {topCustomers.length === 0 ? (
              <p className="py-6 text-center text-xs text-slateText-muted">No customer profiles match the selected segment.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider">
                      <th className="pb-3 pl-2">Customer</th>
                      <th className="pb-3">City</th>
                      <th className="pb-3">Orders</th>
                      <th className="pb-3">Total Spend</th>
                      <th className="pb-3">Last Purchase</th>
                      <th className="pb-3 pr-2 text-right">Segment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-medium">
                    {topCustomers.map((cust) => (
                      <tr key={cust.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 pl-2">
                          <span className="font-black text-slate-900 block leading-tight">{cust.name}</span>
                          <span className="text-[10px] text-slate-400">{cust.email}</span>
                        </td>
                        <td className="py-3.5 font-bold text-slate-600">{cust.city}</td>
                        <td className="py-3.5">{cust.ordersCount}</td>
                        <td className="py-3.5 font-mono font-black text-slate-900">
                          {formatCurrency(cust.totalSpend)}
                        </td>
                        <td className="py-3.5 text-slate-500">
                          {cust.lastPurchaseAt ? formatDate(cust.lastPurchaseAt) : 'No orders yet'}
                        </td>
                        <td className="py-3.5 pr-2 text-right">
                          <StatusBadge status={cust.segment} size="sm" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default CustomerAnalytics;
