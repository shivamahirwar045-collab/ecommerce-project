import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  CheckCircle2,
  ShieldCheck,
  CreditCard,
  MapPin,
  ArrowRight,
  Smartphone,
  Banknote,
  Lock,
  Download,
  ShoppingBag,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { orderService } from '../../services/orderService';
import { customerService } from '../../services/customerService';
import { UpiPaymentPanel } from './UpiPaymentPanel';

const loadRazorpayCheckoutScript = () =>
  new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const downloadInvoiceHtml = (invoice) => {
  const rowsHtml = (invoice.items || [])
    .map(
      (it) =>
        `<tr><td style="padding:8px;border-bottom:1px solid #eee">${it.name || it.productName} (${it.size || 'Std'})</td><td style="padding:8px;border-bottom:1px solid #eee">${it.quantity}</td><td style="padding:8px;border-bottom:1px solid #eee">₹${it.unitPrice}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:right">₹${it.lineTotal ?? it.total}</td></tr>`
    )
    .join('');

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Invoice ${invoice.invoiceNumber}</title></head><body style="font-family:sans-serif;max-width:720px;margin:24px auto;padding:24px;border:1px solid #ddd"><h2>${invoice.seller?.storeName || 'La Primorà'} Tax Invoice</h2><p><strong>Invoice:</strong> ${invoice.invoiceNumber} | <strong>Order:</strong> #${invoice.orderNumber}<br/><strong>Date:</strong> ${new Date(invoice.issuedAt).toLocaleString('en-IN')}<br/>${invoice.seller?.gstin ? `<strong>GSTIN:</strong> ${invoice.seller.gstin}<br/>` : ''}<strong>Payment:</strong> ${invoice.paymentMethod} (${invoice.paymentStatus})</p><table style="width:100%;border-collapse:collapse;margin:16px 0"><thead><tr style="background:#faf6f7;text-align:left"><th style="padding:8px">Item</th><th style="padding:8px">Qty</th><th style="padding:8px">Unit Price</th><th style="padding:8px;text-align:right">Total</th></tr></thead><tbody>${rowsHtml}</tbody></table><div style="text-align:right"><p>Subtotal: ₹${invoice.subtotal}</p>${invoice.discount ? `<p>Discount: -₹${invoice.discount}</p>` : ''}<p>GST Tax: ₹${invoice.taxAmount}</p><p>Shipping: ₹${invoice.shippingFee}</p><h3>Grand Total: ₹${invoice.totalAmount}</h3></div></body></html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${invoice.invoiceNumber || `Invoice-${invoice.orderNumber}`}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const CheckoutModal = () => {
  const navigate = useNavigate();
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    cartItems,
    subtotal,
    discountAmount,
    taxAmount,
    deliveryFee,
    finalTotal,
    appliedCoupon,
    fetchCart,
  } = useCart();

  const { storeSettings } = useStore();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [placedOrder, setPlacedOrder] = useState(null);
  const [checkoutOutcome, setCheckoutOutcome] = useState('confirmed'); // 'confirmed' | 'pending_gateway' | 'payment_pending' | 'payment_failed'
  const [placedOrderPaymentNote, setPlacedOrderPaymentNote] = useState('');
  const [placing, setPlacing] = useState(false);
  const [retryingPayment, setRetryingPayment] = useState(false);
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState('');
  const [addressErrors, setAddressErrors] = useState({});
  const [address, setAddress] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
  });

  const paymentConfig = storeSettings?.paymentMethods || {};
  const upiEnabled = paymentConfig.upiEnabled !== false;
  const upiVpa = paymentConfig.upiVpa || 'primeservices@idbi';
  const codEnabled = paymentConfig.codEnabled !== false;
  const codExtraFee = paymentMethod === 'cod' ? Number(paymentConfig.codExtraFee || 0) : 0;
  const payableTotal = Math.max(0, Math.round((Number(finalTotal || 0) + codExtraFee) * 100) / 100);
  const estimatedWindow = storeSettings?.estimatedDeliveryDays || 'Standard boutique timeline';

  useEffect(() => {
    if (!isCheckoutOpen) return;

    setStep(1);
    setPaymentMethod('upi');
    setPlacedOrder(null);
    setCheckoutOutcome('confirmed');
    setPlacedOrderPaymentNote('');
    setAddressErrors({});
    setIdempotencyKey(
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `chk_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
    );

    if (user) {
      setAddress((prev) => ({
        name: user.name || prev.name || '',
        phone: user.phone || prev.phone || '',
        street: user.shippingAddress?.street || prev.street || '',
        city: user.shippingAddress?.city || prev.city || '',
        state: user.shippingAddress?.state || prev.state || 'Maharashtra',
        pincode: user.shippingAddress?.zip || prev.pincode || '',
      }));
    }

    if (isAuthenticated) {
      customerService
        .getAddresses()
        .then((res) => {
          const list = res?.data || [];
          setSavedAddresses(list);
          const def = list.find((a) => a.isDefault) || list[0];
          if (def) {
            setSelectedAddressId(def.id);
            setAddress({
              name: def.recipientName || def.fullName || user?.name || '',
              phone: def.phone || user?.phone || '',
              street: [def.house, def.street, def.landmark].filter(Boolean).join(', '),
              city: def.city || '',
              state: def.state || 'Maharashtra',
              pincode: def.pincode || def.zipCode || '',
            });
          }
        })
        .catch(() => setSavedAddresses([]));
    } else {
      setSavedAddresses([]);
      setSelectedAddressId('');
    }
  }, [isCheckoutOpen, user, isAuthenticated]);

  if (!isCheckoutOpen) return null;

  const initiateOnlinePayment = async (orderRecord) => {
    const rzRes = await orderService.createRazorpayOrder(orderRecord.id);
    if (!rzRes?.success || !rzRes.data?.gatewayOrderId) {
      if (rzRes?.code === 'RAZORPAY_NOT_CONFIGURED') {
        setCheckoutOutcome('pending_gateway');
        setPlacedOrderPaymentNote(
          'Online gateway credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured on the server yet. Your order is saved with Pending payment status.'
        );
        toast.info('Order saved as Pending Payment (gateway configuration pending).');
      } else {
        setCheckoutOutcome('payment_failed');
        setPlacedOrderPaymentNote(rzRes?.message || 'Unable to initialize online payment.');
        toast.error(rzRes?.message || 'Payment initialization failed');
      }
      setStep(3);
      return;
    }

    const scriptLoaded = await loadRazorpayCheckoutScript();
    if (!scriptLoaded || typeof window.Razorpay !== 'function') {
      setCheckoutOutcome('payment_pending');
      setPlacedOrderPaymentNote(
        `Payment session ${rzRes.data.gatewayOrderId} created, but checkout widget failed to load. Complete payment from My Orders.`
      );
      toast.warning('Unable to open payment popup. You can retry payment.');
      setStep(3);
      return;
    }

    await new Promise((resolve) => {
      const rzp = new window.Razorpay({
        key: rzRes.data.keyId,
        amount: rzRes.data.amount,
        currency: rzRes.data.currency || 'INR',
        name: storeSettings?.storeName || 'La Primorà',
        description: `Order #${orderRecord.orderNumber}`,
        order_id: rzRes.data.gatewayOrderId,
        prefill: {
          name: address.name,
          email: user?.email || '',
          contact: address.phone,
        },
        handler: async (response) => {
          const verifyRes = await orderService.verifyRazorpayPayment({
            orderId: orderRecord.id,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });
          if (verifyRes?.success && verifyRes.data?.paymentStatus === 'Paid') {
            setPlacedOrder((prev) =>
              prev ? { ...prev, paymentStatus: 'Paid', orderStatus: 'Confirmed' } : orderRecord
            );
            setCheckoutOutcome('confirmed');
            setPlacedOrderPaymentNote(
              `Payment verified (${response.razorpay_payment_id}). Your order is confirmed.`
            );
            window.dispatchEvent(new Event('kiaan-orders-updated'));
            toast.success(`Payment confirmed for Order #${orderRecord.orderNumber}!`);
          } else {
            setCheckoutOutcome('payment_failed');
            setPlacedOrderPaymentNote(
              verifyRes?.message || 'Payment signature verification failed. Please retry.'
            );
            toast.error(verifyRes?.message || 'Payment verification failed');
          }
          setStep(3);
          resolve();
        },
        modal: {
          ondismiss: () => {
            setCheckoutOutcome('payment_pending');
            setPlacedOrderPaymentNote(
              'Payment window closed before completion. Your order is saved as Pending Payment.'
            );
            setStep(3);
            resolve();
          },
        },
      });
      rzp.on('payment.failed', (failure) => {
        setCheckoutOutcome('payment_failed');
        setPlacedOrderPaymentNote(
          failure?.error?.description || 'Payment failed at gateway. Please retry.'
        );
        setStep(3);
        resolve();
      });
      rzp.open();
    });
  };

  const validateAddressStep = () => {
    const nextErrors = {};
    if (address.name.trim().length < 2) {
      nextErrors.name = 'Full name is required';
    }
    if (address.phone.replace(/\D/g, '').length < 10) {
      nextErrors.phone = 'Valid 10-digit mobile number is required';
    }
    if (address.street.trim().length < 3) {
      nextErrors.street = 'Street address / residence is required';
    }
    if (address.city.trim().length < 2) {
      nextErrors.city = 'City is required';
    }
    if (address.state.trim().length < 2) {
      nextErrors.state = 'State is required';
    }
    if (!/^\d{6}$/.test(address.pincode.trim())) {
      nextErrors.pincode = 'Valid 6-digit pincode is required';
    }
    setAddressErrors(nextErrors);
    return nextErrors;
  };

  const handleContinueToPayment = () => {
    const errors = validateAddressStep();
    if (Object.keys(errors).length > 0) {
      toast.error('Please fill all required shipping & delivery details before continuing.');
      return;
    }
    setStep(2);
  };

  const handlePlaceOrder = async (e) => {
    e?.preventDefault();
    if (placing || cartItems.length === 0) return;
    if (!isAuthenticated) {
      toast.info('Please sign in to complete your checkout.');
      setIsCheckoutOpen(false);
      navigate('/login');
      return;
    }
    const errors = validateAddressStep();
    if (Object.keys(errors).length > 0) {
      toast.error('Please complete all required shipping details first.');
      setStep(1);
      return;
    }

    const overStockItem = cartItems.find(
      (item) => typeof item.availableStock === 'number' && item.quantity > item.availableStock
    );
    if (overStockItem) {
      toast.error(
        `Only ${overStockItem.availableStock} unit(s) available for ${overStockItem.name} (${overStockItem.size}). Please update your bag.`
      );
      setIsCheckoutOpen(false);
      return;
    }

    try {
      setPlacing(true);
      const paymentLabel =
        paymentMethod === 'upi'
          ? 'UPI (IDBI QR)'
          : paymentMethod === 'card'
          ? 'Credit / Debit Card'
          : 'Cash on Delivery';

      const payload = {
        addressId: selectedAddressId || undefined,
        shippingAddress: {
          fullName: address.name.trim(),
          phone: address.phone.trim(),
          street: address.street.trim(),
          city: address.city.trim(),
          state: address.state.trim(),
          pincode: address.pincode.trim(),
          country: 'India',
        },
        items: cartItems.map((item) => ({
          productId: item.productId || item.id || item._id,
          variantId: item.variantId || undefined,
          size: item.size || 'M',
          color: item.color || 'Default',
          quantity: Number(item.quantity) || 1,
        })),
        paymentMethod: paymentLabel,
        couponCode: appliedCoupon?.code || undefined,
        idempotencyKey,
      };

      const res = await orderService.createOrder(payload, idempotencyKey);
      const orderRecord = res?.data?.order || res?.data;
      if (!res?.success || !orderRecord?.orderNumber) {
        throw new Error(res?.message || 'Unexpected response from order server');
      }

      setPlacedOrder(orderRecord);
      await fetchCart();
      window.dispatchEvent(new Event('kiaan-orders-updated'));

      if (paymentMethod === 'cod') {
        setCheckoutOutcome('confirmed');
        setPlacedOrderPaymentNote('Cash on Delivery selected. Pay via Cash or UPI when courier arrives.');
        setStep(3);
        toast.success(`Order #${orderRecord.orderNumber} confirmed.`);
      } else if (paymentMethod === 'upi') {
        setCheckoutOutcome('upi_pending');
        setPlacedOrderPaymentNote(
          `Scan the IDBI Bank QR code or pay to ${upiVpa}, then submit your UPI UTR reference for verification.`
        );
        setStep(3);
        toast.info(`Order #${orderRecord.orderNumber} created. Complete UPI transfer below.`);
      } else {
        await initiateOnlinePayment(orderRecord);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to place order. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  const handleRetryOnlinePayment = async () => {
    if (!placedOrder?.id || retryingPayment) return;
    try {
      setRetryingPayment(true);
      await initiateOnlinePayment(placedOrder);
    } finally {
      setRetryingPayment(false);
    }
  };

  const handleDownloadInvoice = async () => {
    if (!placedOrder?.id || downloadingInvoice) return;
    try {
      setDownloadingInvoice(true);
      const res = await orderService.getInvoice(placedOrder.id);
      if (res.success && res.data) {
        downloadInvoiceHtml(res.data);
        toast.success(`Downloaded invoice ${res.data.invoiceNumber}`);
      } else {
        toast.error(res.message || 'Unable to fetch order invoice');
      }
    } finally {
      setDownloadingInvoice(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slateText-main/60 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-2xl my-auto bg-white rounded-2xl shadow-2xl border border-surface-border overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-surface-border bg-surface-bg flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 border border-brand-200/70 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-slateText-main leading-tight">
                {step === 3
                  ? checkoutOutcome === 'confirmed'
                    ? 'Order Confirmed'
                    : checkoutOutcome === 'upi_verification_submitted'
                    ? 'UPI Reference Submitted — Pending Verification'
                    : checkoutOutcome === 'upi_pending'
                    ? 'Complete UPI Payment'
                    : 'Order Saved — Payment Pending'
                  : 'La Primorà Secure Checkout'}
              </h3>
              <p className="text-xs text-slateText-muted">
                {step === 1 && 'Step 1 of 2 — Shipping & Delivery Details'}
                {step === 2 && 'Step 2 of 2 — Select Payment Method'}
                {step === 3 && `Order Reference: #${placedOrder?.orderNumber || ''}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsCheckoutOpen(false);
              setStep(1);
            }}
            className="w-8 h-8 rounded-xl bg-white border border-surface-border hover:bg-surface-muted text-slateText-main flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-8 space-y-6 overflow-y-auto">
          {step === 1 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                <h4 className="text-sm font-bold text-slateText-main flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-brand-500" /> Delivery Address
                </h4>
                <span className="text-xs text-emeraldGreen-600 font-semibold">Express Courier Serviceable</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slateText-main">
                    Full Name <span className="text-roseDanger-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={address.name}
                    onChange={(e) => {
                      setAddress({ ...address, name: e.target.value });
                      if (addressErrors.name) setAddressErrors((prev) => ({ ...prev, name: '' }));
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-surface-bg border text-xs font-medium focus:bg-white outline-none ${
                      addressErrors.name ? 'border-roseDanger-400 focus:border-roseDanger-500' : 'border-surface-border focus:border-brand-500'
                    }`}
                    placeholder="Recipient Name"
                  />
                  {addressErrors.name && <p className="text-[11px] text-roseDanger-600">{addressErrors.name}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slateText-main">
                    Mobile Number <span className="text-roseDanger-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={address.phone}
                    onChange={(e) => {
                      setAddress({ ...address, phone: e.target.value });
                      if (addressErrors.phone) setAddressErrors((prev) => ({ ...prev, phone: '' }));
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-surface-bg border text-xs font-medium focus:bg-white outline-none ${
                      addressErrors.phone ? 'border-roseDanger-400 focus:border-roseDanger-500' : 'border-surface-border focus:border-brand-500'
                    }`}
                    placeholder="+91 98765 43210"
                  />
                  {addressErrors.phone && <p className="text-[11px] text-roseDanger-600">{addressErrors.phone}</p>}
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slateText-main">
                    Street Address / Residence <span className="text-roseDanger-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={address.street}
                    onChange={(e) => {
                      setAddress({ ...address, street: e.target.value });
                      if (addressErrors.street) setAddressErrors((prev) => ({ ...prev, street: '' }));
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-surface-bg border text-xs font-medium focus:bg-white outline-none ${
                      addressErrors.street ? 'border-roseDanger-400 focus:border-roseDanger-500' : 'border-surface-border focus:border-brand-500'
                    }`}
                    placeholder="Residence / Street / Landmark"
                  />
                  {addressErrors.street && <p className="text-[11px] text-roseDanger-600">{addressErrors.street}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slateText-main">
                    City <span className="text-roseDanger-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={address.city}
                    onChange={(e) => {
                      setAddress({ ...address, city: e.target.value });
                      if (addressErrors.city) setAddressErrors((prev) => ({ ...prev, city: '' }));
                    }}
                    placeholder="e.g. Mumbai"
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-surface-bg border text-xs font-medium focus:bg-white outline-none ${
                      addressErrors.city ? 'border-roseDanger-400 focus:border-roseDanger-500' : 'border-surface-border focus:border-brand-500'
                    }`}
                  />
                  {addressErrors.city && <p className="text-[11px] text-roseDanger-600">{addressErrors.city}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slateText-main">
                    State <span className="text-roseDanger-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={address.state}
                    onChange={(e) => {
                      setAddress({ ...address, state: e.target.value });
                      if (addressErrors.state) setAddressErrors((prev) => ({ ...prev, state: '' }));
                    }}
                    placeholder="e.g. Maharashtra"
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-surface-bg border text-xs font-medium focus:bg-white outline-none ${
                      addressErrors.state ? 'border-roseDanger-400 focus:border-roseDanger-500' : 'border-surface-border focus:border-brand-500'
                    }`}
                  />
                  {addressErrors.state && <p className="text-[11px] text-roseDanger-600">{addressErrors.state}</p>}
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-slateText-main">
                    6-Digit Pincode <span className="text-roseDanger-600">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={address.pincode}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setAddress({ ...address, pincode: digits });
                      if (addressErrors.pincode) setAddressErrors((prev) => ({ ...prev, pincode: '' }));
                    }}
                    placeholder="e.g. 400001"
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-surface-bg border text-xs font-medium focus:bg-white outline-none ${
                      addressErrors.pincode ? 'border-roseDanger-400 focus:border-roseDanger-500' : 'border-surface-border focus:border-brand-500'
                    }`}
                  />
                  {addressErrors.pincode && <p className="text-[11px] text-roseDanger-600">{addressErrors.pincode}</p>}
                </div>
              </div>

              {!isAuthenticated && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3 text-xs text-amber-800">
                  <span>Sign in to place your order cleanly and track shipments in your account.</span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCheckoutOpen(false);
                      navigate('/login');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-brand-500 text-white font-semibold shrink-0 cursor-pointer"
                  >
                    Sign In
                  </button>
                </div>
              )}

              <div className="p-4 rounded-xl bg-surface-bg border border-surface-border space-y-2 text-xs">
                <div className="flex justify-between text-slateText-muted">
                  <span>Subtotal ({cartItems.length} {cartItems.length === 1 ? 'Piece' : 'Pieces'})</span>
                  <span>₹{subtotal}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emeraldGreen-600 font-medium">
                    <span>Privilege Discount</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between text-slateText-muted">
                  <span>GST Tax</span>
                  <span>₹{taxAmount || 0}</span>
                </div>
                <div className="flex justify-between text-slateText-muted">
                  <span>Shipping</span>
                  <span>{deliveryFee === 0 ? 'Complimentary' : `₹${deliveryFee}`}</span>
                </div>
                <div className="pt-2 border-t border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-slateText-muted">Authoritative Bag Total: <strong className="text-brand-700 text-sm">₹{finalTotal}</strong></p>
                  </div>
                  <button
                    type="button"
                    onClick={handleContinueToPayment}
                    className="px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold tracking-wider uppercase text-xs shadow-brand-glow transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Continue to Payment</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                <h4 className="text-sm font-bold text-slateText-main flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-brand-500" /> Payment Method
                </h4>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs text-brand-600 font-semibold hover:underline cursor-pointer"
                >
                  Edit Address
                </button>
              </div>

              <div className="space-y-3">
                {upiEnabled && (
                  <label
                    onClick={() => setPaymentMethod('upi')}
                    className={`p-4 rounded-xl border-2 flex items-center justify-between cursor-pointer transition-all ${
                      paymentMethod === 'upi'
                        ? 'border-brand-500 bg-brand-50/40'
                        : 'border-surface-border hover:border-brand-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emeraldGreen-50 text-emeraldGreen-600 flex items-center justify-center">
                        <Smartphone className="w-5 h-5" />
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-slateText-main flex items-center gap-2">
                          UPI QR &amp; Apps (IDBI Bank — {upiVpa})
                          <span className="px-2 py-0.5 rounded bg-emeraldGreen-50 text-emeraldGreen-700 text-[9px] font-bold uppercase">
                            Zero Fee
                          </span>
                        </h5>
                        <p className="text-[11px] text-slateText-muted">
                          BHIM, Google Pay, PhonePe, Paytm • Scan QR or pay to VPA
                        </p>
                      </div>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'upi' ? 'border-brand-500 bg-brand-500' : 'border-surface-border'}`}>
                      {paymentMethod === 'upi' && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                  </label>
                )}
              </div>

              <div className="p-4 rounded-xl bg-surface-bg border border-surface-border space-y-2">
                {codExtraFee > 0 && (
                  <div className="flex justify-between text-xs text-slateText-muted">
                    <span>COD Convenience Fee</span>
                    <span>+₹{codExtraFee}</span>
                  </div>
                )}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-slateText-muted">Total Payable (incl. GST &amp; Shipping)</p>
                    <h4 className="text-lg font-bold text-brand-700">₹{payableTotal}</h4>
                  </div>

                  <button
                    type="button"
                    disabled={placing}
                    onClick={handlePlaceOrder}
                    className="py-3 px-6 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs tracking-[0.14em] uppercase shadow-brand-glow transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Lock className="w-4 h-4" />
                    <span>
                      {placing
                        ? 'Processing...'
                        : paymentMethod === 'cod'
                        ? `Place COD Order (₹${payableTotal})`
                        : paymentMethod === 'upi'
                        ? `Continue to UPI QR (₹${payableTotal})`
                        : `Proceed to Pay (₹${payableTotal})`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center py-4 sm:py-6 space-y-6 animate-fade-in">
              {checkoutOutcome === 'upi_pending' || checkoutOutcome === 'upi_verification_submitted' ? (
                <>
                  <div className="space-y-1.5">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border bg-amber-50 text-amber-800 border-amber-200">
                      {placedOrder?.paymentStatus || 'Pending'}
                    </span>
                    <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-slateText-main pt-1">
                      {checkoutOutcome === 'upi_verification_submitted'
                        ? 'UPI Reference Submitted'
                        : 'Scan & Pay via UPI'}
                    </h3>
                    <p className="text-xs sm:text-sm text-slateText-muted max-w-lg mx-auto">
                      Order <strong className="text-slateText-main">#{placedOrder?.orderNumber}</strong> • {placedOrderPaymentNote}
                    </p>
                  </div>

                  <UpiPaymentPanel
                    order={placedOrder}
                    onSubmitted={async (data) => {
                      const refreshed = await orderService.getOrderById(placedOrder.id);
                      if (refreshed?.success && refreshed.data) {
                        setPlacedOrder(refreshed.data);
                      } else {
                        setPlacedOrder((prev) =>
                          prev
                            ? {
                                ...prev,
                                paymentStatus: data?.paymentStatus || 'Pending Verification',
                                payments: prev.payments?.map((p) =>
                                  p.gateway === 'upi_direct'
                                    ? { ...p, submittedReference: data?.submittedReference }
                                    : p
                                ),
                              }
                            : prev
                        );
                      }
                      setCheckoutOutcome('upi_verification_submitted');
                      setPlacedOrderPaymentNote(
                        `UTR ${data?.submittedReference || ''} submitted and awaiting admin bank verification.`
                      );
                    }}
                  />
                </>
              ) : (
                <>
                  <div
                    className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto ring-8 ${
                      checkoutOutcome === 'confirmed'
                        ? 'bg-emeraldGreen-50 text-emeraldGreen-600 ring-emeraldGreen-50/60'
                        : 'bg-amber-50 text-amber-600 ring-amber-50/60'
                    }`}
                  >
                    {checkoutOutcome === 'confirmed' ? (
                      <CheckCircle2 className="w-10 h-10" />
                    ) : (
                      <AlertCircle className="w-10 h-10" />
                    )}
                  </div>

                  <div className="space-y-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${
                        checkoutOutcome === 'confirmed'
                          ? 'bg-emeraldGreen-50 text-emeraldGreen-700 border-emeraldGreen-500/20'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {checkoutOutcome === 'confirmed'
                        ? 'Order Confirmed'
                        : checkoutOutcome === 'pending_gateway'
                        ? 'Gateway Configuration Pending'
                        : 'Payment Pending'}
                    </span>
                    <h3 className="font-serif text-3xl font-semibold text-slateText-main">
                      {checkoutOutcome === 'confirmed'
                        ? 'Thank You For Choosing La Primorà'
                        : 'Order Recorded — Awaiting Payment'}
                    </h3>
                    <p className="text-xs sm:text-sm text-slateText-muted max-w-md mx-auto">
                      Order <strong className="text-slateText-main">#{placedOrder?.orderNumber}</strong> • {placedOrderPaymentNote}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-surface-bg border border-surface-border max-w-md mx-auto text-left text-xs space-y-2">
                    <div className="flex items-center justify-between font-medium">
                      <span className="text-slateText-muted">Order Status:</span>
                      <span className="text-slateText-main font-semibold">{placedOrder?.orderStatus || 'Pending'}</span>
                    </div>
                    <div className="flex items-center justify-between font-medium">
                      <span className="text-slateText-muted">Payment Status:</span>
                      <span className="text-slateText-main font-semibold">{placedOrder?.paymentStatus || 'Pending'}</span>
                    </div>
                    <div className="flex items-center justify-between font-medium">
                      <span className="text-slateText-muted">Total Payable:</span>
                      <span className="text-brand-700 font-bold">₹{placedOrder?.totalAmount ?? payableTotal}</span>
                    </div>
                    <div className="flex items-center justify-between font-medium">
                      <span className="text-slateText-muted">Estimated Dispatch:</span>
                      <span className="text-slateText-main font-semibold">{estimatedWindow}</span>
                    </div>
                    {placedOrder?.courierPartner && (
                      <div className="flex items-center justify-between font-medium">
                        <span className="text-slateText-muted">Courier Partner:</span>
                        <span className="text-slateText-main font-semibold">{placedOrder.courierPartner}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between font-medium">
                      <span className="text-slateText-muted">Delivery Address:</span>
                      <span className="text-slateText-main font-semibold truncate max-w-[200px]">{address.street}, {address.city}</span>
                    </div>
                  </div>
                </>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                {(checkoutOutcome === 'payment_pending' || checkoutOutcome === 'payment_failed') && (
                  <button
                    type="button"
                    disabled={retryingPayment}
                    onClick={handleRetryOnlinePayment}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs tracking-wider uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RefreshCw className={`w-4 h-4 ${retryingPayment ? 'animate-spin' : ''}`} />
                    <span>{retryingPayment ? 'Opening Gateway...' : 'Retry Online Payment'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsCheckoutOpen(false);
                    setStep(1);
                    if (placedOrder?.id) navigate(`/orders/${placedOrder.id}`);
                  }}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs tracking-[0.14em] uppercase shadow-brand-glow transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{placedOrder?.id ? 'View Order Details' : 'Continue Shopping'}</span>
                </button>

                <button
                  type="button"
                  disabled={downloadingInvoice}
                  onClick={handleDownloadInvoice}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white border border-surface-border text-slateText-main font-semibold text-xs tracking-wider uppercase hover:bg-surface-bg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-brand-600" />
                  <span>{downloadingInvoice ? 'Loading...' : 'Download Invoice'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;
