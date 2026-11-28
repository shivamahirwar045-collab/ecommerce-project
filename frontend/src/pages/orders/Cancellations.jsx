import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ban, CheckCircle2, Clock } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { SearchBar } from '../../components/common/SearchBar';
import { Button } from '../../components/common/Button';
import { orderService } from '../../services/orderService';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

export const Cancellations = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [cancellations, setCancellations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadCancelledOrders = async () => {
    try {
      setLoading(true);
      const res = await orderService.getOrders({
        status: 'Cancelled',
        search: search.trim() || undefined,
        limit: 50,
      });
      if (res.success) {
        setCancellations(res.data || []);
      } else {
        toast.error(res.message || 'Failed to load cancelled orders');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCancelledOrders();
  }, [search]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Order Cancellations & Refunds"
        subtitle="Audit log for cancelled orders, stock restoration events, and initiated refund records"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Orders', path: '/orders' }, { label: 'Cancellations' }]}
        badge={`${cancellations.length} Cancelled`}
      />

      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search cancelled orders by order number or customer..."
      />

      {loading ? (
        <div className="h-48 rounded-2xl bg-surface-muted animate-pulse" />
      ) : cancellations.length === 0 ? (
        <div className="commerce-card p-10 text-center text-sm text-slateText-muted">
          No cancelled orders found.
        </div>
      ) : (
        <div className="space-y-4">
          {cancellations.map((order) => {
            const latestRefund = order.refunds?.[0];
            return (
              <div
                key={order.id || order._id}
                className="commerce-card p-6 border-roseDanger-200/60 bg-gradient-to-r from-roseDanger-50/20 via-white to-white"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-roseDanger-50 text-roseDanger-500 flex items-center justify-center shrink-0">
                      <Ban className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slateText-main">Order #{order.orderNumber}</h3>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-roseDanger-50 text-roseDanger-600">
                          {order.orderStatus}
                        </span>
                      </div>
                      <p className="text-xs text-slateText-muted mt-1">
                        Reason: &ldquo;{order.cancellationReason || 'No reason recorded'}&rdquo;
                      </p>
                      <p className="text-xs font-semibold text-slateText-main mt-1">
                        Customer: {order.customer?.name || 'Customer'} • {formatDateTime(order.cancelledAt || order.updatedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right self-end sm:self-center space-y-1">
                    <p className="text-base font-black text-roseDanger-600">{formatCurrency(order.totalAmount)}</p>
                    <div className="flex items-center gap-1 text-[11px] font-bold text-slateText-main justify-end">
                      {latestRefund ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emeraldGreen-600" />
                          <span>
                            Refund {latestRefund.status} ({latestRefund.channel})
                          </span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-3.5 h-3.5 text-slateText-muted" />
                          <span>Payment: {order.paymentStatus}</span>
                        </>
                      )}
                    </div>
                    {latestRefund?.refundReference && (
                      <p className="text-[10px] font-mono text-slateText-muted">{latestRefund.refundReference}</p>
                    )}
                    <div className="pt-1">
                      <Button
                        size="xs"
                        variant="secondary"
                        onClick={() => navigate(`/orders/${order.id || order._id}`)}
                      >
                        Inspect Order
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
