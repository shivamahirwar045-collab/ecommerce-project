import React, { useState, useEffect } from 'react';
import {
  Package,
  AlertTriangle,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../../services/orderService';

export const AdminQuickAlerts = ({ orders = [], products = [], analytics }) => {
  const navigate = useNavigate();
  const [openReturnsCount, setOpenReturnsCount] = useState(0);

  useEffect(() => {
    orderService.getReturns().then((res) => {
      if (res.success) {
        const open = (res.data || []).filter((r) => r.status !== 'Completed').length;
        setOpenReturnsCount(open);
      }
    }).catch(() => {});
  }, [orders.length]);

  const toDispatchCount = orders.filter((o) =>
    ['confirmed', 'processing'].includes((o.orderStatus || '').toLowerCase())
  ).length;
  const lowStockCount = products.filter(
    (p) => (Number(p.stock) || 0) <= (Number(p.lowStockThreshold) || 15)
  ).length;
  const activeOrdersCount = orders.filter(
    (o) => !['cancelled', 'returned'].includes((o.orderStatus || '').toLowerCase())
  ).length;

  const alerts = [
    {
      id: 'dispatch',
      icon: Package,
      count: `${toDispatchCount} ${toDispatchCount === 1 ? 'Order' : 'Orders'}`,
      label: 'Ready for courier dispatch',
      path: '/orders',
    },
    {
      id: 'stock',
      icon: AlertTriangle,
      count: `${analytics?.overview?.lowStockCount ?? lowStockCount} ${(analytics?.overview?.lowStockCount ?? lowStockCount) === 1 ? 'Piece' : 'Pieces'}`,
      label: 'Running low on boutique stock',
      path: '/products',
    },
    {
      id: 'returns',
      icon: RotateCcw,
      count: `${openReturnsCount} ${openReturnsCount === 1 ? 'RMA' : 'RMAs'}`,
      label: 'Pending return/exchange requests',
      path: '/returns',
    },
  ];

  return (
    <div className="p-5 sm:p-7 rounded-2xl bg-gradient-to-r from-[#5B102D] via-[#78163B] to-[#A71950] text-white shadow-soft-lg flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
      <div className="space-y-2 max-w-xl">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-white text-[10px] font-semibold uppercase tracking-[0.14em] border border-white/20">
            La Primorà Atelier Suite
          </span>
          <span className="text-xs text-white/80 font-medium">• Live Boutique Operations</span>
        </div>

        <h2 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight leading-tight">
          Welcome back to La Primorà
        </h2>

        <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
          {analytics?.overview?.revenueGrowth ? (
            <>
              Boutique revenue is{' '}
              <strong className="text-[#F2D2DD] font-semibold">
                {analytics.overview.revenueGrowth} this week
              </strong>{' '}
              with <strong className="text-white font-semibold">{activeOrdersCount} active orders</strong> in fulfillment.
            </>
          ) : (
            <>
              Monitoring <strong className="text-white font-semibold">{activeOrdersCount} active orders</strong> and{' '}
              <strong className="text-[#F2D2DD] font-semibold">{products.length} catalog SKUs</strong> in live boutique operations.
            </>
          )}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row lg:flex-col gap-2 sm:gap-2.5 shrink-0">
        {alerts.map((alert) => {
          const Icon = alert.icon;
          return (
            <button
              key={alert.id}
              type="button"
              onClick={() => navigate(alert.path)}
              className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-all text-left group cursor-pointer w-full"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5 text-[#F2D2DD]" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold block leading-none">{alert.count}</span>
                  <span className="text-[10px] text-white/80 leading-tight truncate block mt-0.5">{alert.label}</span>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-white/75 group-hover:translate-x-1 transition-transform shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default AdminQuickAlerts;
