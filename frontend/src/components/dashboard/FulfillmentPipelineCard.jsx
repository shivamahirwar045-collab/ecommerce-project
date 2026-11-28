import React from 'react';
import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const FulfillmentPipelineCard = ({ orders = [] }) => {
  const navigate = useNavigate();

  const confirmedCount = orders.filter((o) => (o.orderStatus || '').toLowerCase() === 'confirmed').length;
  const processingCount = orders.filter((o) => (o.orderStatus || '').toLowerCase() === 'processing').length;
  const shippedCount = orders.filter((o) => ['shipped', 'in transit'].includes((o.orderStatus || '').toLowerCase())).length;
  const deliveredCount = orders.filter((o) => (o.orderStatus || '').toLowerCase() === 'delivered').length;

  const stages = [
    {
      title: 'Confirmed / To Pack',
      count: confirmedCount,
      desc: 'Print invoice & atelier box',
      icon: Clock,
      color: 'bg-warm-50 text-warm-700 border-warm-200',
      badgeColor: 'bg-warm-600 text-white',
      action: `Pack ${confirmedCount}`,
    },
    {
      title: 'Ready for Dispatch',
      count: processingCount,
      desc: 'Assigned to BlueDart Express',
      icon: Package,
      color: 'bg-surface-bg text-slateText-main border-surface-border',
      badgeColor: 'bg-slateText-main text-white',
      action: 'Manifest',
    },
    {
      title: 'In Transit',
      count: shippedCount,
      desc: 'Out across metro hubs',
      icon: Truck,
      color: 'bg-brand-50 text-brand-700 border-brand-200',
      badgeColor: 'bg-brand-500 text-white',
      action: 'Track Fleet',
    },
    {
      title: 'Delivered',
      count: deliveredCount,
      desc: 'Completed & verified',
      icon: CheckCircle2,
      color: 'bg-emeraldGreen-50 text-emeraldGreen-700 border-emeraldGreen-500/20',
      badgeColor: 'bg-emeraldGreen-500 text-white',
      action: 'View Proofs',
    },
  ];

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-white border border-surface-border shadow-soft-sm flex flex-col justify-between space-y-5 flex-1">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-slateText-main">Fulfillment Pipeline</h3>
            <span className="px-2 py-0.5 rounded-full bg-surface-blush text-brand-700 text-[10px] font-semibold uppercase border border-brand-200">
              Live Logistics
            </span>
          </div>
          <p className="text-xs text-slateText-muted mt-0.5">
            Dispatch status with BlueDart &amp; Delhivery Express
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/orders')}
          className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 cursor-pointer shrink-0"
        >
          <span>All Orders</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          return (
            <div
              key={idx}
              className={`p-3.5 rounded-xl border ${stage.color} flex flex-col justify-between space-y-3 transition-transform hover:scale-[1.01]`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-soft-sm shrink-0 border border-surface-border">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slateText-main truncate">{stage.title}</h4>
                    <p className="text-[10px] text-slateText-muted truncate">{stage.desc}</p>
                  </div>
                </div>

                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${stage.badgeColor} shrink-0`}>
                  {stage.count}
                </span>
              </div>

              <div className="flex items-center justify-between pt-1.5 border-t border-black/5">
                <span className="text-[10px] font-medium opacity-75">Action:</span>
                <span
                  onClick={() => navigate('/orders')}
                  className="text-[11px] font-semibold underline cursor-pointer hover:opacity-80"
                >
                  {stage.action} →
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FulfillmentPipelineCard;
