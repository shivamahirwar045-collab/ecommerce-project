import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  Eye,
  Download,
  CheckCircle2,
  Clock,
  Truck,
  Ban,
  FileSpreadsheet,
  ChevronRight,
  MapPin,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { SearchBar } from '../../components/common/SearchBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { orderService } from '../../services/orderService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { ORDER_STATUSES } from '../../utils/constants';

export const Orders = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const isCustomer = user?.role === 'Customer';

  const [orders, setOrders] = useState([]);
  const [statusCounts, setStatusCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [showExportModal, setShowExportModal] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await orderService.getOrders({
        status: activeTab !== 'All' ? activeTab : undefined,
        paymentStatus: !isCustomer && paymentFilter !== 'All' ? paymentFilter : undefined,
        search: search || undefined,
        customerEmail: isCustomer ? user?.email : undefined,
        customerId: isCustomer ? (user?.id || user?._id) : undefined,
      });
      if (res.success) {
        setOrders(res.data);
        if (res.statusCounts) setStatusCounts(res.statusCounts);
      }
    } catch (err) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [activeTab, paymentFilter, search, user?.email, user?.id, user?._id, isCustomer]);

  useEffect(() => {
    const handleOrdersUpdated = () => fetchOrders();
    window.addEventListener('kiaan-orders-updated', handleOrdersUpdated);
    return () => window.removeEventListener('kiaan-orders-updated', handleOrdersUpdated);
  }, [activeTab, paymentFilter, search, user?.email, isCustomer]);

  const handleExportCSV = () => {
    const csvContent = 'data:text/csv;charset=utf-8,'
      + ['Order ID,Customer,Amount,Status,Payment,Date'].join(',') + '\n'
      + orders.map(o => `"${o.orderNumber}","${o.customer?.name}","${o.totalAmount}","${o.orderStatus}","${o.paymentStatus}","${o.createdAt}"`).join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `laprimora_orders_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('Orders exported as CSV');
    setShowExportModal(false);
  };

  const getStatusBgColor = (status) => {
    switch (status) {
      case 'Delivered': return 'bg-emeraldGreen-50 text-emeraldGreen-700 border-emeraldGreen-500/20';
      case 'Shipped':
      case 'In Transit': return 'bg-brand-50 text-brand-700 border-brand-200';
      case 'Processing':
      case 'Confirmed': return 'bg-warm-50 text-warm-700 border-warm-200';
      case 'Cancelled': return 'bg-roseDanger-50 text-roseDanger-600 border-roseDanger-200';
      default: return 'bg-surface-muted text-slateText-main border-surface-border';
    }
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-20">
      {isCustomer ? (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-surface-border shadow-soft-xs">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 text-[11px] font-semibold border border-brand-200">
              <Package className="w-3.5 h-3.5 text-brand-600" />
              <span>La Primorà Orders</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-slateText-main">
              My Orders &amp; Shipments
            </h1>
            <p className="text-xs text-slateText-muted">
              Live delivery tracking, courier status, exchanges, and tax invoices
            </p>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-surface-blush text-brand-700 font-semibold text-xs border border-brand-200 shrink-0">
            {orders.length} Total Orders
          </span>
        </div>
      ) : (
        <PageHeader
          title="Order Management"
          subtitle="Track incoming purchases, print packing slips, assign couriers, and manage delivery status"
          breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Orders' }]}
          badge={`${orders.length} in view`}
        >
          <Button variant="outline" icon={Download} onClick={() => setShowExportModal(true)}>
            Export Orders
          </Button>
        </PageHeader>
      )}

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {ORDER_STATUSES.map((status) => {
          const count = statusCounts[status] ?? (status === 'All' ? orders.length : 0);
          const isActive = activeTab === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setActiveTab(status)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer border ${
                isActive
                  ? 'bg-brand-500 text-white border-brand-500 shadow-soft-sm'
                  : 'bg-white text-slateText-main hover:bg-surface-muted border-surface-border'
              }`}
            >
              <span>{status}</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                isActive ? 'bg-white/25 text-white' : 'bg-surface-muted text-slateText-muted'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Payment Verification Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder={isCustomer ? 'Search by Order ID (e.g. 82942) or piece name...' : 'Search by Order ID, client name, email, or tracking number...'}
          className="flex-1"
        />
        {!isCustomer && (
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            aria-label="Filter by payment status"
            className="px-3.5 py-2.5 rounded-xl bg-white border border-surface-border text-xs font-semibold text-slateText-main outline-none focus:border-brand-500 cursor-pointer"
          >
            <option value="All">All Payment Statuses</option>
            <option value="Pending Verification">Pending Verification (UPI)</option>
            <option value="Pending">Pending Payment</option>
            <option value="Pending (COD)">Pending (COD)</option>
            <option value="Paid">Paid</option>
            <option value="Failed">Failed / Rejected</option>
          </select>
        )}
      </div>

      {/* Mobile Cards */}
      <div className="block md:hidden space-y-4">
        {loading ? (
          <div className="text-center py-12 text-xs font-semibold text-slateText-muted">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="commerce-card p-8 text-center rounded-2xl space-y-3 bg-white">
            <Package className="w-12 h-12 text-brand-300 mx-auto" />
            <h4 className="font-serif text-lg font-medium text-slateText-main">No Orders Found</h4>
            <p className="text-xs text-slateText-muted">No orders match your selected status or search.</p>
            {isCustomer && (
              <button
                type="button"
                onClick={() => navigate('/products')}
                className="px-5 py-2.5 rounded-xl bg-brand-500 text-white text-xs font-semibold hover:bg-brand-600 transition-colors cursor-pointer"
              >
                Browse Boutique
              </button>
            )}
          </div>
        ) : (
          orders.map((order) => {
            const firstItem = order.items?.[0] || {};
            return (
              <div
                key={order._id}
                className="bg-white rounded-2xl border border-surface-border shadow-soft-xs overflow-hidden"
              >
                <div className="p-4 bg-surface-bg border-b border-surface-border flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold border flex items-center gap-1.5 ${getStatusBgColor(order.orderStatus)}`}>
                    {order.orderStatus === 'Delivered' && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {(order.orderStatus === 'Shipped' || order.orderStatus === 'In Transit') && <Truck className="w-3.5 h-3.5" />}
                    {order.orderStatus === 'Processing' && <Clock className="w-3.5 h-3.5" />}
                    {order.orderStatus === 'Cancelled' && <Ban className="w-3.5 h-3.5" />}
                    <span>{order.orderStatus}</span>
                  </span>

                  <div className="text-right">
                    <span className="font-mono text-xs font-bold text-brand-600 block">
                      #{order.orderNumber}
                    </span>
                    <span className="text-[10px] text-slateText-muted">
                      {formatDateTime(order.createdAt)}
                    </span>
                  </div>
                </div>

                <div
                  onClick={() => navigate(`/orders/${order._id}`)}
                  className="p-4 flex gap-3.5 items-center cursor-pointer hover:bg-surface-bg/50 transition-colors"
                >
                  <img
                    src={firstItem.image || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=200&q=80'}
                    alt={firstItem.name || 'Order Item'}
                    className="w-16 h-20 rounded-xl object-cover bg-surface-muted shrink-0 border border-surface-border"
                  />

                  <div className="flex-1 min-w-0 space-y-1">
                    <h4 className="text-xs sm:text-sm font-bold text-slateText-main truncate">
                      {firstItem.name || 'La Primorà Piece'}
                    </h4>

                    <div className="flex items-center gap-2">
                      {firstItem.size && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-surface-bg text-slateText-main border border-surface-border">
                          Size: {firstItem.size}
                        </span>
                      )}
                      {firstItem.color && (
                        <span className="text-[10px] text-slateText-muted truncate">
                          {firstItem.color}
                        </span>
                      )}
                    </div>

                    {order.items?.length > 1 && (
                      <p className="text-[10px] font-semibold text-brand-600">
                        + {order.items.length - 1} more {order.items.length - 1 === 1 ? 'item' : 'items'}
                      </p>
                    )}

                    <div className="flex items-baseline justify-between gap-2 pt-1">
                      <span className="text-sm font-bold text-slateText-main">
                        {formatCurrency(order.totalAmount)}
                      </span>
                      <span className="text-[10px] font-medium text-slateText-muted text-right">
                        {order.paymentMethod} • {order.paymentStatus}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-surface-bg/60 border-t border-surface-border flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-slateText-muted truncate">
                    <MapPin className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                    <span className="truncate">{order.shippingAddress?.city || 'Mumbai'}, {order.shippingAddress?.state || 'India'}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/orders/${order._id}`)}
                    className="px-3.5 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Track Order</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block commerce-card overflow-hidden rounded-2xl border border-surface-border">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-border text-[11px] font-bold text-slateText-muted uppercase bg-surface-bg">
                <th className="py-3.5 px-4">Order ID</th>
                <th className="py-3.5 px-4">Client Details</th>
                <th className="py-3.5 px-4">Pieces</th>
                <th className="py-3.5 px-4">Total Amount</th>
                <th className="py-3.5 px-4">Payment</th>
                <th className="py-3.5 px-4">Order Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border text-sm font-medium">
              {orders.map((order) => (
                <tr
                  key={order._id}
                  onClick={() => navigate(`/orders/${order._id}`)}
                  className="hover:bg-brand-50/30 cursor-pointer transition-colors"
                >
                  <td className="py-3.5 px-4">
                    <p className="font-mono font-bold text-brand-600 text-xs">{order.orderNumber}</p>
                    <p className="text-[11px] text-slateText-muted mt-0.5">{formatDateTime(order.createdAt)}</p>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={order.customer?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                        alt={order.customer?.name}
                        className="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-surface-border"
                      />
                      <div>
                        <p className="text-xs font-bold text-slateText-main">{order.customer?.name}</p>
                        <p className="text-[10px] text-slateText-muted">{order.customer?.phone || order.shippingAddress?.city}</p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5">
                      {order.items?.slice(0, 3).map((it, idx) => (
                        <img
                          key={idx}
                          src={it.image}
                          alt={it.name}
                          className="w-8 h-10 rounded-lg object-cover border border-surface-border"
                          title={`${it.name} (${it.size || ''})`}
                        />
                      ))}
                      {order.items?.length > 3 && (
                        <span className="text-[10px] font-bold text-slateText-muted bg-surface-muted px-1.5 py-1 rounded">
                          +{order.items.length - 3}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <p className="text-xs font-bold text-slateText-main">{formatCurrency(order.totalAmount)}</p>
                    {order.discount > 0 && (
                      <span className="text-[10px] text-emeraldGreen-600 font-semibold">
                        -₹{order.discount} off
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4">
                    <StatusBadge status={order.paymentStatus} size="sm" />
                    <p className="text-[10px] text-slateText-muted mt-1">{order.paymentMethod}</p>
                    {order.payments?.[0]?.submittedReference && (
                      <p className="text-[10px] font-mono font-semibold text-brand-700 mt-0.5">
                        UTR: {order.payments[0].submittedReference}
                      </p>
                    )}
                  </td>

                  <td className="py-3.5 px-4">
                    <StatusBadge status={order.orderStatus} size="sm" />
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <Button
                      size="xs"
                      variant="ghost"
                      icon={Eye}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/orders/${order._id}`);
                      }}
                    >
                      View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={showExportModal} onClose={() => setShowExportModal(false)} title="Export Order Dataset">
        <div className="space-y-4">
          <p className="text-xs text-slateText-muted">
            Download current filtered view ({orders.length} orders) in CSV format for shipping manifest generation or accounting reconciliation.
          </p>
          <div className="flex justify-end gap-3 pt-3">
            <Button variant="secondary" onClick={() => setShowExportModal(false)}>Cancel</Button>
            <Button variant="primary" icon={FileSpreadsheet} onClick={handleExportCSV}>
              Download CSV
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Orders;
