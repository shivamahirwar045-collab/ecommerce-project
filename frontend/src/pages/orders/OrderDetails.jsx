import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Printer,
  Truck,
  CheckCircle2,
  User,
  MapPin,
  CreditCard,
  Package,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { LaPrimoraLogo } from '../../components/common/KiaanLogo';
import { UpiPaymentPanel } from '../../components/storefront/UpiPaymentPanel';
import { orderService } from '../../services/orderService';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

export const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const isCustomer = user?.role === 'Customer';
  const isAdmin = user?.role === 'Admin';

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [verifyingUpi, setVerifyingUpi] = useState(false);
  const [rejectingUpi, setRejectingUpi] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [adminVerifiedRef, setAdminVerifiedRef] = useState('');
  const [adminPaymentNote, setAdminPaymentNote] = useState('');

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const res = await orderService.getOrderById(id);
      if (res.success) {
        setOrder(res.data);
        setNewStatus(res.data.orderStatus);
        setTrackingNumber(res.data.trackingNumber || '');
        const upiRec = res.data.payments?.find((p) => p.gateway === 'upi_direct');
        setAdminVerifiedRef(upiRec?.submittedReference || '');
      } else {
        toast.error(res.message || 'Order not found');
        navigate('/orders');
      }
    } catch (err) {
      toast.error('Failed to load order');
      navigate('/orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const handleUpdateStatus = async () => {
    try {
      setUpdating(true);
      const res = await orderService.updateOrderStatus(order.id || order._id, {
        status: newStatus,
        trackingNumber: trackingNumber || undefined,
      });
      if (res.success) {
        toast.success(res.message);
        window.dispatchEvent(new Event('kiaan-orders-updated'));
        fetchOrder();
      } else {
        toast.error(res.message || 'Failed to update status');
      }
    } catch (err) {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this order and initiate a refund?')) return;
    try {
      const res = await orderService.cancelOrder(order.id || order._id, 'Customer request cancellation');
      if (res.success) {
        toast.success('Order cancelled and refund logged');
        window.dispatchEvent(new Event('kiaan-orders-updated'));
        fetchOrder();
      } else {
        toast.error(res.message || 'Failed to cancel order');
      }
    } catch (err) {
      toast.error('Failed to cancel order');
    }
  };

  const handleVerifyUpiPayment = async () => {
    if (verifyingUpi || rejectingUpi) return;
    try {
      setVerifyingUpi(true);
      const res = await orderService.verifyUpiPayment(order.id || order._id, {
        verifiedReference: adminVerifiedRef.trim() || undefined,
        note: adminPaymentNote.trim() || undefined,
      });
      if (res.success) {
        toast.success('UPI payment verified and order confirmed');
        setAdminPaymentNote('');
        window.dispatchEvent(new Event('kiaan-orders-updated'));
        fetchOrder();
      } else {
        toast.error(res.message || 'Failed to verify UPI payment');
      }
    } finally {
      setVerifyingUpi(false);
    }
  };

  const handleRejectUpiPayment = async () => {
    if (verifyingUpi || rejectingUpi) return;
    const reason = adminPaymentNote.trim();
    if (reason.length < 3) {
      toast.error('Please enter a brief rejection reason (e.g. UTR not found in IDBI statement).');
      return;
    }
    try {
      setRejectingUpi(true);
      const res = await orderService.rejectUpiPayment(order.id || order._id, { reason });
      if (res.success) {
        toast.info('UPI payment claim rejected. Customer can submit a valid UTR.');
        setAdminPaymentNote('');
        window.dispatchEvent(new Event('kiaan-orders-updated'));
        fetchOrder();
      } else {
        toast.error(res.message || 'Failed to reject UPI payment');
      }
    } finally {
      setRejectingUpi(false);
    }
  };

  if (loading || !order) {
    return <div className="h-96 rounded-2xl bg-surface-muted animate-pulse" />;
  }

  const upiPayment = order.payments?.find((p) => p.gateway === 'upi_direct');
  const isUpiOrder =
    Boolean(upiPayment) || String(order.paymentMethod || '').toLowerCase().includes('upi');
  const showCustomerUpiPanel =
    isCustomer &&
    isUpiOrder &&
    order.paymentStatus !== 'Paid' &&
    !['Cancelled', 'Returned'].includes(order.orderStatus);
  const upiHistory = Array.isArray(upiPayment?.rawPayload?.history)
    ? upiPayment.rawPayload.history
    : [];

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-fade-in">
      <PageHeader
        title={`Order #${order.orderNumber}`}
        subtitle={`Placed on ${formatDateTime(order.createdAt)} • Payment: ${order.paymentStatus}`}
        breadcrumbs={[
          { label: 'Orders', path: '/orders' },
          { label: order.orderNumber },
        ]}
      >
        <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate('/orders')}>
          Back to Orders
        </Button>
        <Button variant="outline" icon={Printer} onClick={() => setShowInvoiceModal(true)}>
          Print Invoice
        </Button>
        {order.orderStatus !== 'Cancelled' && order.orderStatus !== 'Delivered' && (
          <Button variant="danger" onClick={handleCancelOrder}>
            Cancel Order
          </Button>
        )}
      </PageHeader>

      <div className="commerce-card p-6 sm:p-8">
        <h3 className="text-xs font-bold uppercase text-slateText-muted tracking-wider mb-6">
          Delivery Pipeline Timeline
        </h3>

        <div className="relative flex flex-col md:flex-row justify-between gap-6 md:gap-0">
          <div className="hidden md:block absolute top-5 left-10 right-10 h-0.5 bg-surface-border z-0" />

          {order.timeline?.map((step, idx) => {
            const isFinished = step.completed;
            return (
              <div key={idx} className="relative z-10 flex md:flex-col items-center md:items-center text-left md:text-center gap-4 md:gap-2 flex-1">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-soft-sm shrink-0 ${
                    isFinished
                      ? 'bg-emeraldGreen-500 text-white'
                      : 'bg-surface-bg text-slateText-muted border border-surface-border'
                  }`}
                >
                  {isFinished ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                </div>

                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-slateText-main">{step.status}</h4>
                  <p className="text-[11px] text-slateText-muted mt-0.5">{step.time}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showCustomerUpiPanel && (
        <UpiPaymentPanel order={order} onSubmitted={() => fetchOrder()} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          <div className="commerce-card p-6">
            <h3 className="text-base font-bold text-slateText-main mb-4 flex items-center gap-2">
              <Package className="w-4 h-4 text-brand-500" />
              <span>Order Items ({order.items?.length || 0})</span>
            </h3>

            <div className="divide-y divide-surface-border">
              {order.items?.map((item, idx) => (
                <div key={idx} className="py-4 flex items-center gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-20 rounded-xl object-cover border border-surface-border shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-slateText-main truncate">{item.name}</h4>
                    <div className="flex items-center gap-2 text-xs text-slateText-muted mt-0.5 font-medium">
                      {item.size && <span>Size: <strong className="text-slateText-main">{item.size}</strong></span>}
                      {item.color && <span>• Color: <strong className="text-slateText-main">{item.color}</strong></span>}
                      <span>• Qty: <strong className="text-slateText-main">{item.quantity}</strong></span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slateText-main">{formatCurrency(item.total || item.unitPrice * item.quantity)}</p>
                    <p className="text-[11px] text-slateText-muted">{formatCurrency(item.unitPrice)} each</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-surface-border space-y-2 text-xs">
              <div className="flex justify-between text-slateText-muted">
                <span>Subtotal</span>
                <span className="font-semibold text-slateText-main">{formatCurrency(order.subtotal)}</span>
              </div>

              {order.discount > 0 && (
                <div className="flex justify-between text-emeraldGreen-600 font-semibold">
                  <span>Privilege Discount ({order.couponCode || 'PROMO'})</span>
                  <span>-{formatCurrency(order.discount)}</span>
                </div>
              )}

              <div className="flex justify-between text-slateText-muted">
                <span>Estimated GST Tax</span>
                <span className="font-semibold text-slateText-main">{formatCurrency(order.tax)}</span>
              </div>

              <div className="flex justify-between text-slateText-muted">
                <span>Shipping &amp; Delivery Fee</span>
                <span className="font-semibold text-slateText-main">
                  {order.shippingFee === 0 ? 'Complimentary' : formatCurrency(order.shippingFee)}
                </span>
              </div>

              <div className="flex justify-between text-base font-bold text-slateText-main pt-2 border-t border-surface-border">
                <span>Total Amount</span>
                <span className="text-brand-600 text-lg">{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          {!isCustomer && (
            <div className="commerce-card p-6 bg-surface-bg/60 border-brand-200">
              <h4 className="text-sm font-bold text-slateText-main mb-3 flex items-center gap-2">
                <Truck className="w-4 h-4 text-brand-500" />
                <span>Update Fulfillment &amp; Tracking</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slateText-muted uppercase mb-1">
                    Change Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-surface-border text-xs font-semibold bg-white outline-none focus:border-brand-500"
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slateText-muted uppercase mb-1">
                    Tracking AWB Number
                  </label>
                  <input
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="e.g. DEL-8829104"
                    className="w-full px-3 py-2 rounded-xl border border-surface-border text-xs font-mono bg-white outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <Button size="sm" variant="primary" onClick={handleUpdateStatus} loading={updating}>
                  Save &amp; Update Timeline
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="commerce-card p-6 space-y-4">
            <h4 className="text-xs font-bold uppercase text-slateText-muted tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-brand-500" />
              <span>Client Information</span>
            </h4>

            <div className="flex items-center gap-3">
              <img
                src={order.customer?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                alt={order.customer?.name}
                className="w-12 h-12 rounded-xl object-cover ring-2 ring-brand-100"
              />
              <div>
                <h3 className="text-sm font-bold text-slateText-main">{order.customer?.name}</h3>
                <p className="text-xs text-slateText-muted">{order.customer?.email}</p>
                <p className="text-xs font-semibold text-brand-600 mt-0.5">{order.customer?.phone}</p>
              </div>
            </div>
          </div>

          <div className="commerce-card p-6 space-y-3">
            <h4 className="text-xs font-bold uppercase text-slateText-muted tracking-wider flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brand-500" />
              <span>Shipping Address</span>
            </h4>

            <div className="text-xs text-slateText-main font-medium leading-relaxed bg-surface-bg p-3.5 rounded-xl border border-surface-border">
              <p className="font-bold">{order.customer?.name}</p>
              <p>{order.shippingAddress?.street}</p>
              <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</p>
              <p className="text-slateText-muted">{order.shippingAddress?.country || 'India'}</p>
            </div>

            <div className="pt-2">
              <p className="text-[11px] text-slateText-muted font-bold">Courier Partner:</p>
              <p className="text-xs font-bold text-slateText-main mt-0.5">{order.courierPartner || 'BlueDart Express'}</p>
            </div>
          </div>

          <div className="commerce-card p-6 space-y-3">
            <h4 className="text-xs font-bold uppercase text-slateText-muted tracking-wider flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emeraldGreen-500" />
              <span>Payment Details</span>
            </h4>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slateText-muted font-medium">Method:</span>
              <span className="font-bold text-slateText-main">{order.paymentMethod}</span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slateText-muted font-medium">Status:</span>
              <StatusBadge status={order.paymentStatus} size="sm" />
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slateText-muted font-medium">Order Amount:</span>
              <span className="font-bold text-slateText-main">{formatCurrency(order.totalAmount)}</span>
            </div>

            {isUpiOrder && (
              <div className="pt-3 border-t border-surface-border space-y-2.5 text-xs">
                <div className="p-3 rounded-xl bg-surface-bg border border-surface-border space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slateText-muted">
                    Customer-Submitted Claim
                  </p>
                  {upiPayment?.submittedReference ? (
                    <>
                      <p className="font-mono font-bold text-slateText-main">
                        UTR: {upiPayment.submittedReference}
                      </p>
                      <p className="text-[11px] text-slateText-muted">
                        App: {upiPayment.submittedUpiApp || 'UPI App'}
                        {upiPayment.submittedAt ? ` • ${formatDateTime(upiPayment.submittedAt)}` : ''}
                      </p>
                    </>
                  ) : (
                    <p className="text-[11px] text-slateText-muted">
                      No UPI reference submitted by customer yet.
                    </p>
                  )}
                </div>

                {(upiPayment?.gatewayPaymentId || upiPayment?.verifiedAt) && (
                  <div
                    className={`p-3 rounded-xl border space-y-1 ${
                      order.paymentStatus === 'Paid'
                        ? 'bg-emeraldGreen-50 border-emeraldGreen-200'
                        : 'bg-roseDanger-50 border-roseDanger-200'
                    }`}
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slateText-muted">
                      {order.paymentStatus === 'Paid'
                        ? 'Admin-Verified Settlement'
                        : 'Last Verification Review'}
                    </p>
                    {upiPayment.gatewayPaymentId && (
                      <p className="font-mono font-bold text-emeraldGreen-800">
                        Verified UTR: {upiPayment.gatewayPaymentId}
                      </p>
                    )}
                    {upiPayment.verifiedBy?.name && (
                      <p className="text-[11px] text-slateText-main">
                        Reviewed by: <strong>{upiPayment.verifiedBy.name}</strong>
                        {upiPayment.verifiedAt ? ` • ${formatDateTime(upiPayment.verifiedAt)}` : ''}
                      </p>
                    )}
                    {upiPayment.verificationNote && (
                      <p className="text-[11px] text-slateText-muted">
                        Note: {upiPayment.verificationNote}
                      </p>
                    )}
                  </div>
                )}

                {isAdmin &&
                  order.paymentStatus !== 'Paid' &&
                  !['Cancelled', 'Returned'].includes(order.orderStatus) && (
                    <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2.5">
                      <p className="text-[11px] font-bold text-amber-900">
                        Admin Manual UPI Verification
                      </p>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slateText-muted mb-1">
                          Confirmed UTR Reference
                        </label>
                        <input
                          type="text"
                          value={adminVerifiedRef}
                          onChange={(e) => setAdminVerifiedRef(e.target.value)}
                          placeholder="Enter/confirm 12-digit UTR"
                          className="w-full px-3 py-1.5 rounded-lg border border-surface-border bg-white text-xs font-mono outline-none focus:border-brand-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slateText-muted mb-1">
                          Verification Note / Rejection Reason
                        </label>
                        <input
                          type="text"
                          value={adminPaymentNote}
                          onChange={(e) => setAdminPaymentNote(e.target.value)}
                          placeholder="Matched in IDBI Bank / Reason if rejecting"
                          className="w-full px-3 py-1.5 rounded-lg border border-surface-border bg-white text-xs outline-none focus:border-brand-500"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Button
                          size="xs"
                          variant="success"
                          onClick={handleVerifyUpiPayment}
                          disabled={verifyingUpi || rejectingUpi}
                        >
                          {verifyingUpi ? 'Verifying...' : 'Verify UPI Payment'}
                        </Button>
                        <Button
                          size="xs"
                          variant="danger"
                          onClick={handleRejectUpiPayment}
                          disabled={verifyingUpi || rejectingUpi}
                        >
                          {rejectingUpi ? 'Rejecting...' : 'Reject Claim'}
                        </Button>
                      </div>
                    </div>
                  )}

                {!isCustomer && upiHistory.length > 0 && (
                  <div className="pt-2 space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slateText-muted">
                      Verification History
                    </p>
                    <div className="space-y-1 max-h-36 overflow-y-auto">
                      {upiHistory.map((h, i) => (
                        <div
                          key={i}
                          className="text-[10px] p-2 rounded-lg bg-surface-bg border border-surface-border flex flex-col gap-0.5"
                        >
                          <span className="font-bold text-slateText-main">
                            {h.action} — {h.verifiedReference || h.reference || h.submittedReference || ''}
                          </span>
                          {(h.reason || h.note) && (
                            <span className="text-slateText-muted">{h.reason || h.note}</span>
                          )}
                          {h.at && (
                            <span className="text-slateText-muted">{formatDateTime(h.at)}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Printable Invoice Modal with Official La Primorà Logo */}
      <Modal isOpen={showInvoiceModal} onClose={() => setShowInvoiceModal(false)} maxWidth="max-w-2xl" title="La Primorà Tax Invoice">
        <div id="printable-invoice" className="p-6 bg-white border border-surface-border rounded-xl space-y-6 text-xs text-slateText-main">
          <div className="flex justify-between items-start border-b border-surface-border pb-4">
            <div>
              <LaPrimoraLogo size="sm" className="mb-1.5" />
              <p className="text-[10px] text-slateText-muted">La Primorà Boutique Atelier</p>
            </div>
            <div className="text-right">
              <h3 className="font-serif text-lg font-bold">INVOICE</h3>
              <p className="font-mono text-slateText-muted">#{order.orderNumber}</p>
              <p className="text-slateText-muted">{formatDateTime(order.createdAt)}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-surface-border pb-4">
            <div>
              <p className="font-bold text-slateText-muted uppercase">Billed To:</p>
              <p className="font-bold mt-1">{order.customer?.name}</p>
              <p>{order.shippingAddress?.street}</p>
              <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</p>
            </div>
            <div>
              <p className="font-bold text-slateText-muted uppercase">Payment Info:</p>
              <p className="mt-1">Method: {order.paymentMethod}</p>
              <p>Status: {order.paymentStatus}</p>
              <p>Courier: {order.courierPartner}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[420px]">
              <thead>
                <tr className="border-b border-surface-border text-[10px] font-bold uppercase text-slateText-muted">
                  <th className="pb-2">Piece Description</th>
                  <th className="pb-2">Qty</th>
                  <th className="pb-2">Unit Price</th>
                  <th className="pb-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border font-medium">
                {order.items?.map((it, i) => (
                  <tr key={i}>
                    <td className="py-2">{it.name} ({it.size || 'Std'})</td>
                    <td className="py-2">{it.quantity}</td>
                    <td className="py-2">{formatCurrency(it.unitPrice)}</td>
                    <td className="py-2 text-right font-bold">{formatCurrency(it.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end pt-4 border-t border-surface-border">
            <div className="w-full sm:w-52 space-y-1">
              <div className="flex justify-between"><span>Subtotal:</span><span>{formatCurrency(order.subtotal)}</span></div>
              <div className="flex justify-between"><span>GST Tax:</span><span>{formatCurrency(order.tax)}</span></div>
              <div className="flex justify-between font-bold text-sm pt-2 border-t border-surface-border">
                <span>Grand Total:</span><span>{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-surface-border mt-4">
          <Button variant="secondary" onClick={() => setShowInvoiceModal(false)}>Close</Button>
          <Button variant="primary" icon={Printer} onClick={() => { window.print(); }}>Print Document</Button>
        </div>
      </Modal>
    </div>
  );
};
