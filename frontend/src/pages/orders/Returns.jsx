import React, { useState, useEffect } from 'react';
import { RotateCcw, Plus } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { orderService } from '../../services/orderService';

export const Returns = () => {
  const toast = useToast();
  const { user } = useAuth();
  const isCustomer = user?.role === 'Customer';

  const [returns, setReturns] = useState([]);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [returnReason, setReturnReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [completingId, setCompletingId] = useState(null);

  const loadReturnsData = async () => {
    try {
      const res = await orderService.getReturns({
        customerEmail: isCustomer ? user?.email : undefined,
      });
      if (res.success) {
        setReturns(res.data || []);
      } else {
        toast.error(res.message || 'Failed to load returns');
      }
      if (isCustomer && user?.email) {
        const ordRes = await orderService.getOrders({
          customerEmail: user.email,
          customerId: user.id || user._id,
        });
        if (ordRes.success) {
          const eligible = (ordRes.data || []).filter(
            (o) => o.orderStatus === 'Delivered'
          );
          setCustomerOrders(eligible);
          if (eligible.length > 0 && !selectedOrderId) {
            setSelectedOrderId(eligible[0].id || eligible[0]._id);
          }
        }
      }
    } catch (err) {
      toast.error('Failed to load returns');
    }
  };

  useEffect(() => {
    loadReturnsData();
  }, [user?.email, user?.id, user?._id, isCustomer]);

  const handleApprove = async (id) => {
    if (completingId) return;
    try {
      setCompletingId(id);
      const res = await orderService.completeReturn(id);
      if (res.success) {
        toast.success('RMA Return approved and replacement dispatched');
        loadReturnsData();
      } else {
        toast.error(res.message || 'Failed to complete return');
      }
    } catch (err) {
      toast.error('Failed to complete return');
    } finally {
      setCompletingId(null);
    }
  };

  const handleSubmitReturn = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const targetOrder = customerOrders.find((o) => (o.id || o._id) === selectedOrderId);
    if (!targetOrder) {
      toast.error('Please select an eligible delivered order');
      return;
    }
    const firstItem = targetOrder.items?.[0];
    try {
      setSubmitting(true);
      const res = await orderService.createReturn({
        orderId: targetOrder.id || targetOrder._id,
        orderNumber: targetOrder.orderNumber,
        customerName: user?.name || targetOrder.customer?.name,
        customerEmail: user?.email || targetOrder.customer?.email,
        item: firstItem ? `${firstItem.name}${firstItem.size ? ` (Size ${firstItem.size})` : ''}` : 'Order Items',
        reason: returnReason.trim() || 'Size exchange / return requested',
        amount: targetOrder.totalAmount,
      });
      if (res.success) {
        toast.success(`Return request ${res.data.returnNumber} submitted`);
        setReturnReason('');
        setShowRequestModal(false);
        window.dispatchEvent(new Event('kiaan-orders-updated'));
        loadReturnsData();
      } else {
        toast.error(res.message || 'Failed to submit return request');
      }
    } catch (err) {
      toast.error('Failed to submit return request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isCustomer ? 'My Returns & Exchanges' : 'Returns & RMA Management'}
        subtitle={
          isCustomer
            ? 'Track your return pickups, size exchanges, and refund status'
            : 'Reverse logistics tracking, replacement processing, and refund approvals'
        }
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Orders', path: '/orders' }, { label: 'Returns' }]}
        badge={`${returns.length} Open RMAs`}
      >
        {isCustomer && customerOrders.length > 0 && (
          <Button variant="primary" size="sm" icon={Plus} onClick={() => setShowRequestModal(true)}>
            Request Exchange / Return
          </Button>
        )}
      </PageHeader>

      <div className="space-y-4">
        {returns.length === 0 ? (
          <div className="commerce-card p-8 text-center text-xs text-slateText-muted font-medium">
            No return or exchange requests found.
          </div>
        ) : (
          returns.map((rma) => (
            <div key={rma.id} className="commerce-card p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 border border-brand-200 flex items-center justify-center shrink-0">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slateText-main">{rma.returnNumber}</h3>
                    <span className="text-xs font-mono text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
                      Order #{rma.orderNumber}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slateText-main mt-1">{rma.item}</p>
                  <p className="text-xs text-slateText-muted mt-0.5">Reason: &ldquo;{rma.reason}&rdquo;</p>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slateText-muted mt-2">
                    <span>Client: <strong className="text-slateText-main">{rma.customerName}</strong></span>
                    <span>• Amount: <strong className="text-slateText-main">{formatCurrency(rma.amount)}</strong></span>
                    <span>• Courier: <strong className="text-slateText-main">{rma.courier}</strong></span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end md:self-center">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-warm-50 text-warm-700 border border-warm-200">
                  {rma.status}
                </span>
                {!isCustomer && rma.status !== 'Completed' && (
                  <Button
                    size="sm"
                    variant="success"
                    isLoading={completingId === rma.id}
                    onClick={() => handleApprove(rma.id)}
                  >
                    Complete RMA
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <Modal
        isOpen={showRequestModal}
        onClose={() => setShowRequestModal(false)}
        title="Request Return or Size Exchange"
      >
        <form onSubmit={handleSubmitReturn} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Select Order</label>
            <select
              value={selectedOrderId}
              onChange={(e) => setSelectedOrderId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs font-semibold bg-white outline-none focus:border-brand-500"
            >
              {customerOrders.map((o) => {
                const oid = o.id || o._id;
                return (
                  <option key={oid} value={oid}>
                    #{o.orderNumber} — {o.items?.[0]?.name || 'Order'} ({formatCurrency(o.totalAmount)})
                  </option>
                );
              })}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Reason for Return / Exchange</label>
            <textarea
              rows={3}
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              placeholder="e.g. Need one size larger (Size L)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs outline-none focus:border-brand-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" type="button" onClick={() => setShowRequestModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit" isLoading={submitting}>Submit Request</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
