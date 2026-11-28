import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Crown, Users, AlertTriangle, Zap, Clock, Megaphone } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { customerService } from '../../services/customerService';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

const SEGMENT_META = {
  VIP: {
    title: 'VIP High Spenders',
    icon: Crown,
    badge: 'Tier 1',
    color: 'bg-brand-50 text-brand-600 border-brand-200',
  },
  Returning: {
    title: 'Loyal Repeat Buyers',
    icon: Users,
    badge: 'Repeat Velocity',
    color: 'bg-emeraldGreen-50 text-emeraldGreen-600 border-emeraldGreen-200',
  },
  New: {
    title: 'New Shoppers',
    icon: Zap,
    badge: 'Early Stage',
    color: 'bg-coral-50 text-coral-600 border-coral-200',
  },
  'At Risk': {
    title: 'At Risk / Churn Risk',
    icon: AlertTriangle,
    badge: 'Re-engagement',
    color: 'bg-warm-50 text-warm-700 border-warm-200',
  },
  Inactive: {
    title: 'Inactive Customers',
    icon: Clock,
    badge: '90+ Days Quiet',
    color: 'bg-surface-muted text-slateText-muted border-surface-border',
  },
};

export const CustomerSegments = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [segments, setSegments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSegments = async () => {
      try {
        setLoading(true);
        const res = await customerService.getSegments();
        if (res.success) {
          setSegments(res.data || []);
        } else {
          toast.error(res.message || 'Failed to load customer segments');
        }
      } finally {
        setLoading(false);
      }
    };
    loadSegments();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Segmentation Intelligence"
        subtitle="Dynamic rule-based audience cohorts calculated directly from MySQL customer profiles and purchase recency"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Customers', path: '/customers' }, { label: 'Segments' }]}
      />

      {loading ? (
        <div className="h-64 rounded-3xl bg-surface-muted animate-pulse" />
      ) : segments.length === 0 ? (
        <div className="commerce-card p-8 text-center text-sm text-slateText-muted">
          No customer segmentation data found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {segments.map((seg) => {
            const meta = SEGMENT_META[seg.segment] || SEGMENT_META.New;
            const Icon = meta.icon;
            return (
              <div key={seg.segment} className="commerce-card p-6 sm:p-7 flex flex-col justify-between space-y-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border font-bold ${meta.color}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-slateText-main">{meta.title}</h3>
                        <span className="text-[10px] font-bold text-slateText-muted uppercase">{meta.badge}</span>
                      </div>
                    </div>

                    <span className="text-lg font-black text-slateText-main">
                      {formatNumber(seg.count || 0)} Shopper{seg.count === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-3.5 bg-surface-muted/50 rounded-2xl border border-surface-border my-4 text-xs">
                    <div>
                      <span className="text-[10px] font-bold text-slateText-muted uppercase">Segment Value</span>
                      <p className="font-black text-brand-600 text-sm mt-0.5">{formatCurrency(seg.totalRevenue || 0)}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slateText-muted uppercase">Average Order</span>
                      <p className="font-black text-slateText-main text-sm mt-0.5">{formatCurrency(seg.averageOrderValue || 0)}</p>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs">
                    <p className="text-slateText-muted">
                      <strong className="text-slateText-main">Classification Rule:</strong> {seg.rule || 'Dynamic profile rule'}
                    </p>
                    <p className="text-slateText-muted">
                      <strong className="text-slateText-main">Recognized Orders:</strong> {formatNumber(seg.totalOrders || 0)}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-surface-border flex items-center justify-between gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(`/customers?segment=${encodeURIComponent(seg.segment)}`)}
                  >
                    View Shoppers
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={Megaphone}
                    onClick={() => navigate('/campaigns')}
                  >
                    Manage Campaigns
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
