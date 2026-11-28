import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  FileSpreadsheet,
  Calendar,
  CheckCircle2,
  Printer,
  Sparkles,
  Building,
  IndianRupee,
  ShieldCheck,
  Clock,
  Filter,
  ArrowRight,
  Truck,
  RotateCcw,
  Users,
  Package,
  FileCheck2
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import { analyticsService } from '../../services/analyticsService';
import { useToast } from '../../context/ToastContext';

export const Reports = () => {
  const toast = useToast();
  const [downloading, setDownloading] = useState(null);
  const [customReportType, setCustomReportType] = useState('sales_summary');
  const [customFormat, setCustomFormat] = useState('csv');
  const [dateRange, setDateRange] = useState('current_month');
  const [generatingCustom, setGeneratingCustom] = useState(false);

  const reportTypes = [
    {
      id: 'sales_summary',
      title: 'Monthly GMV & Sales Revenue Summary',
      description: 'Order-level revenue, discounts, taxes, and payment method reconciliations.',
      type: 'Financial Report',
      format: 'CSV / Excel',
      badgeColor: 'bg-brand-100 text-brand-700 border-brand-200',
      icon: IndianRupee,
      iconColor: 'bg-brand-50 text-brand-600',
    },
    {
      id: 'gst_tax',
      title: 'GST / Indirect Tax Compliance Filings',
      description: 'Order tax totals and taxable subtotals structured for GST reporting.',
      type: 'Tax & Compliance',
      format: 'Govt Format CSV',
      badgeColor: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      icon: Building,
      iconColor: 'bg-emerald-50 text-emerald-600',
    },
    {
      id: 'inventory_valuation',
      title: 'Warehouse Stock Valuation & Cost Audit',
      description: 'Complete stock-on-hand audit with landed cost prices, retail MRPs, and SKUs.',
      type: 'Inventory Audit',
      format: 'CSV / Excel',
      badgeColor: 'bg-warm-100 text-warm-800 border-warm-200',
      icon: Package,
      iconColor: 'bg-warm-50 text-warm-700',
    },
    {
      id: 'customer_ltv',
      title: 'Customer Lifetime Value & Cohort Ledger',
      description: 'Directory of VIP, returning, new, and at-risk shoppers with cumulative spend and AOV.',
      type: 'Customer CRM',
      format: 'CSV / Excel',
      badgeColor: 'bg-amber-100 text-amber-700 border-amber-200',
      icon: Users,
      iconColor: 'bg-amber-50 text-amber-600',
    },
    {
      id: 'shipping_logistics',
      title: 'Courier & Logistics SLA Ledger',
      description: 'Courier dispatch manifest with AWB tracking numbers, shipment dates, and status.',
      type: 'Logistics SLA',
      format: 'CSV / Excel',
      badgeColor: 'bg-coral-100 text-coral-700 border-coral-200',
      icon: Truck,
      iconColor: 'bg-coral-50 text-coral-600',
    },
    {
      id: 'returns_refunds',
      title: 'Returns, Size Exchanges & RMA Ledger',
      description: 'Reconciliation of return requests, RMA references, amounts, and payout statuses.',
      type: 'RMA Reconciliation',
      format: 'CSV',
      badgeColor: 'bg-rose-100 text-rose-700 border-rose-200',
      icon: RotateCcw,
      iconColor: 'bg-rose-50 text-rose-600',
    },
  ];

  const [stats, setStats] = useState({
    totalExportedVolume: 0,
    gstCollected: 0,
    warehouseValuation: 0,
    stockUnitsOnHand: 0,
  });
  const [recentExports, setRecentExports] = useState([]);

  const fetchReports = async () => {
    const res = await analyticsService.getReports();
    if (res?.success && res.data) {
      setRecentExports(res.data.exports || res.data.reports || []);
      if (res.data.summary) {
        setStats((prev) => ({ ...prev, ...res.data.summary }));
      }
    } else if (res && !res.success) {
      toast.error(res.message || 'Failed to load reports');
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const triggerBlobDownload = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handleDownloadReport = async (report) => {
    setDownloading(report.id);
    try {
      let targetId = report.exportId || report.id;
      let filename = report.fileName || report.filename || `${report.id}_${Date.now()}.csv`;

      if (!report.isExistingRecord) {
        const normalizedFormat = customFormat === 'excel' ? 'excel' : 'csv';
        const normalizedRange =
          dateRange === 'current_month' || dateRange === 'last_30_days' || dateRange === 'all_time'
            ? dateRange
            : 'all_time';
        const genRes = await analyticsService.generateReport({
          reportType: report.id || customReportType,
          dateRange: normalizedRange,
          format: normalizedFormat,
        });
        if (!genRes.success || !genRes.data) {
          toast.error(genRes.message || 'Failed to generate report');
          return;
        }
        targetId = genRes.data.id;
        filename = genRes.data.fileName || genRes.data.filename || filename;
      }

      const dlRes = await analyticsService.downloadReport(targetId);
      if (dlRes.success && dlRes.blob) {
        triggerBlobDownload(dlRes.blob, filename);
        toast.success(`${report.title || filename} downloaded successfully!`);
        await fetchReports();
      } else {
        toast.error(dlRes.message || 'Failed to export report');
      }
    } finally {
      setDownloading(null);
    }
  };

  const handleGenerateCustom = async (e) => {
    e.preventDefault();
    setGeneratingCustom(true);
    try {
      const sampleReport = reportTypes.find((r) => r.id === customReportType) || reportTypes[0];
      await handleDownloadReport({
        id: customReportType,
        title: sampleReport.title,
      });
    } finally {
      setGeneratingCustom(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-7 animate-fade-in pb-12">
      {/* 1. Header */}
      <PageHeader
        title="Downloadable Reports & Financials"
        subtitle="Generate automated compliance sheets, tax audits, inventory valuations, and accounting exports"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Analytics' }, { label: 'Reports' }]}
      />

      {/* 2. Top Financial & Compliance Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Financials Exported"
          value={formatCurrency(stats.totalExportedVolume)}
          change="Live"
          isPositive={true}
          subtitle="Gross ledger volume"
          icon={IndianRupee}
          colorScheme="burgundy"
        />
        <StatCard
          title="GST Tax Collected"
          value={formatCurrency(stats.gstCollected)}
          change="GST-3B"
          isPositive={true}
          subtitle="Calculated tax ledger"
          icon={Building}
          colorScheme="green"
        />
        <StatCard
          title="Warehouse Stock Valuation"
          value={formatCurrency(stats.warehouseValuation)}
          change="On Hand"
          isPositive={true}
          subtitle={`${stats.stockUnitsOnHand} units in stock`}
          icon={Package}
          colorScheme="blush"
        />
        <StatCard
          title="Tax Audit Compliance"
          value="Ready"
          change="CSV / Excel"
          isPositive={true}
          subtitle="Automated database exports"
          icon={ShieldCheck}
          colorScheme="warm"
        />
      </div>

      {/* 3. Row 1: 6 Professional Report Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-500" />
            <h3 className="text-base font-black text-slateText-main">Standard Compliance & Operations Ledgers</h3>
          </div>
          <span className="text-xs font-bold text-slate-500">6 Standard Formats</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {reportTypes.map((rep) => {
            const Icon = rep.icon;
            const isBusy = downloading === rep.id;

            return (
              <div
                key={rep.id}
                className="p-5 sm:p-6 rounded-3xl bg-white border border-[#EDE3E2] shadow-soft-sm flex flex-col justify-between space-y-4 hover:border-brand-300 transition-all group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${rep.badgeColor}`}>
                      {rep.type}
                    </span>
                    <span className="text-[11px] font-mono font-bold text-slate-400">
                      {rep.format}
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-2xl ${rep.iconColor} flex items-center justify-center shrink-0 shadow-soft-xs mt-0.5`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slateText-main leading-snug group-hover:text-brand-600 transition-colors">
                        {rep.title}
                      </h4>
                      <p className="text-xs text-slateText-muted mt-1 leading-relaxed font-medium">
                        {rep.description}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-[10px] text-slate-400 font-semibold">
                    <span>Live Database Export</span>
                  </div>

                  <button
                    disabled={isBusy}
                    onClick={() => handleDownloadReport(rep)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-black shadow-brand-glow transition-all hover:scale-105 cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isBusy ? 'Exporting...' : 'Download'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Row 2: Custom Date Range Report Generator Bar */}
      <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-[#F9EDEF] via-[#F6F0EE] to-[#FCF9F6] border border-[#EDE3E2] shadow-soft-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-500" />
              <h3 className="text-base font-black text-slateText-main">Custom Date Range & Filtered Ledger Export</h3>
            </div>
            <p className="text-xs text-slateText-muted mt-0.5 font-medium">
              Filter line-item transactions, specific payment modes, or custom fiscal quarters
            </p>
          </div>
          <span className="text-[11px] font-black text-brand-700 bg-white/80 px-3 py-1 rounded-full border border-[#EDE3E2] shadow-soft-xs">
            Instant CSV & Excel Generator
          </span>
        </div>

        <form onSubmit={handleGenerateCustom} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {/* Report Type Selector */}
          <div>
            <label className="block text-[11px] font-black text-slate-600 mb-1">Report Category</label>
            <select
              value={customReportType}
              onChange={(e) => setCustomReportType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#EDE3E2] text-xs font-bold text-slate-800 outline-none focus:border-brand-500"
            >
              <option value="sales_summary">Sales & GMV Revenue</option>
              <option value="gst_tax">GST Compliance (GSTR-1/3B)</option>
              <option value="inventory_valuation">Warehouse Inventory Stock</option>
              <option value="customer_ltv">Customer Cohorts & LTV</option>
              <option value="shipping_logistics">Courier & AWB Logistics</option>
              <option value="returns_refunds">Returns & RMA Ledger</option>
            </select>
          </div>

          {/* Date Range Selector */}
          <div>
            <label className="block text-[11px] font-black text-slate-600 mb-1">Time Period</label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#EDE3E2] text-xs font-bold text-slate-800 outline-none focus:border-brand-500"
            >
              <option value="current_month">Current Month</option>
              <option value="last_30_days">Last 30 Days</option>
              <option value="all_time">All Time</option>
            </select>
          </div>

          {/* Export File Format */}
          <div>
            <label className="block text-[11px] font-black text-slate-600 mb-1">File Format</label>
            <select
              value={customFormat}
              onChange={(e) => setCustomFormat(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#EDE3E2] text-xs font-bold text-slate-800 outline-none focus:border-brand-500"
            >
              <option value="csv">CSV Spreadsheet (.csv)</option>
              <option value="excel">Excel Compatible CSV (.csv)</option>
            </select>
          </div>

          {/* Submit Action */}
          <div className="flex items-end">
            <button
              type="submit"
              disabled={generatingCustom}
              className="w-full py-2.5 px-4 rounded-2xl bg-[#A71950] hover:bg-[#8E1544] text-white text-xs font-black shadow-brand-glow transition-all hover:scale-105 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{generatingCustom ? 'Generating...' : 'Export Custom Ledger'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* 5. Row 3: Recent Generated Reports Audit Log */}
      <div className="p-6 sm:p-7 rounded-3xl bg-white border border-[#EDE3E2] shadow-soft-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-emerald-500" />
              <h3 className="text-base font-black text-slateText-main">Recent Exports & Download History</h3>
            </div>
            <p className="text-xs text-slateText-muted mt-0.5 font-medium">
              Audit log of files generated by store admins, managers, and automated cron tasks
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            {recentExports.length} Recent Exports
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider">
                <th className="pb-3 pl-2">Filename</th>
                <th className="pb-3">Report Type</th>
                <th className="pb-3">Generated By</th>
                <th className="pb-3">Timestamp</th>
                <th className="pb-3">File Size</th>
                <th className="pb-3 pr-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium">
              {recentExports.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    No exports generated yet. Click Download on any report above to create a live export.
                  </td>
                </tr>
              ) : (
                recentExports.map((exp, idx) => (
                  <tr key={exp.id || idx} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 pl-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-[#F9EDEF] text-brand-600 flex items-center justify-center shrink-0">
                          <FileText className="w-3.5 h-3.5" />
                        </div>
                        <span className="font-mono font-bold text-slate-900">{exp.fileName || exp.filename || exp.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 font-bold text-slate-600">{exp.reportType || exp.type}</td>
                    <td className="py-3.5 text-slate-500 font-semibold">{exp.generatedByName || exp.generatedBy?.name || 'System'}</td>
                    <td className="py-3.5 text-slate-500 font-medium">
                      {exp.createdAt ? new Date(exp.createdAt).toLocaleString() : exp.date}
                    </td>
                    <td className="py-3.5 font-mono text-slate-600 font-bold">{exp.fileSize || exp.size || 'CSV'}</td>
                    <td className="py-3.5 pr-2 text-right">
                      <button
                        onClick={() =>
                          handleDownloadReport({
                            id: exp.id,
                            exportId: exp.id,
                            isExistingRecord: true,
                            title: exp.title || exp.fileName || exp.filename || exp.name,
                            fileName: exp.fileName || exp.filename || exp.name,
                          })
                        }
                        className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-brand-50 text-slate-700 hover:text-brand-600 font-black text-[11px] transition-colors inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>Re-download</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
