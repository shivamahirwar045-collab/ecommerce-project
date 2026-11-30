import React, { useState, useEffect } from 'react';
import {
  Copy,
  Check,
  Smartphone,
  ExternalLink,
  ShieldCheck,
  Clock,
  AlertCircle,
  CheckCircle2,
  Send,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { orderService } from '../../services/orderService';

const UPI_APP_OPTIONS = [
  'Google Pay',
  'PhonePe',
  'Paytm',
  'BHIM',
  'IDBI Go Mobile+',
  'Other UPI App',
];

const copyTextWithFallback = async (value) => {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
};

export const UpiPaymentPanel = ({ order, onSubmitted }) => {
  const { storeSettings } = useStore();
  const toast = useToast();

  const paymentConfig = storeSettings?.paymentMethods || {};
  const upiVpa = paymentConfig.upiVpa || 'primeservices@idbi';
  const bankName = paymentConfig.upiBankName || 'IDBI Bank';
  const merchantName = paymentConfig.upiMerchantName || 'PRIME SERVICES';
  const qrImageSrc = paymentConfig.upiQrImage || '/images/upi-idbi-qr.png';

  const latestUpiPayment =
    order?.payments?.find((p) => p.gateway === 'upi_direct') ||
    order?.payments?.[0] ||
    null;

  const [copied, setCopied] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState('');
  const [upiApp, setUpiApp] = useState(latestUpiPayment?.submittedUpiApp || 'Google Pay');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (order?.paymentStatus === 'Pending Verification' && latestUpiPayment?.submittedReference) {
      setReferenceNumber(latestUpiPayment.submittedReference);
    } else if (order?.paymentStatus === 'Failed') {
      setReferenceNumber('');
    }
  }, [order?.id, order?.paymentStatus, latestUpiPayment?.submittedReference]);

  if (!order) return null;

  const amountValue = Number(order.totalAmount || 0);
  const formattedAmount = amountValue.toFixed(2);
  const upiIntentUrl = `upi://pay?pa=${encodeURIComponent(upiVpa)}&pn=${encodeURIComponent(
    merchantName
  )}&am=${encodeURIComponent(formattedAmount)}&cu=INR&tn=${encodeURIComponent(
    `Order ${order.orderNumber} La Primora`
  )}`;

  const handleCopyVpa = async () => {
    try {
      await copyTextWithFallback(upiVpa);
      setCopied(true);
      toast.success(`Copied UPI ID: ${upiVpa}`);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error('Unable to copy UPI ID automatically. Please copy manually.');
    }
  };

  const handleSubmitReference = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const cleaned = referenceNumber.trim().toUpperCase();
    if (cleaned.length < 8 || !/^[A-Za-z0-9-]{8,40}$/.test(cleaned)) {
      toast.error(
        'Enter a valid 8–40 character UPI UTR / Transaction Reference Number (letters/numbers only).'
      );
      return;
    }

    try {
      setSubmitting(true);
      const res = await orderService.submitUpiReference(order.id || order._id, {
        referenceNumber: cleaned,
        upiApp,
        note: note.trim() || undefined,
      });
      if (res.success) {
        toast.success(
          res.data?.alreadySubmitted
            ? `Reference ${cleaned} is already awaiting verification.`
            : 'UPI reference submitted! Awaiting admin verification.'
        );
        window.dispatchEvent(new Event('kiaan-orders-updated'));
        if (onSubmitted) {
          onSubmitted(res.data);
        }
      } else {
        toast.error(res.message || 'Failed to submit UPI reference');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const isPaid = order.paymentStatus === 'Paid';
  const isPendingVerification = order.paymentStatus === 'Pending Verification';
  const isRejected = order.paymentStatus === 'Failed';

  return (
    <div className="commerce-card p-5 sm:p-6 bg-white border border-surface-border space-y-5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-surface-border">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 border border-brand-200 flex items-center justify-center shrink-0">
            <Smartphone className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slateText-main">
              UPI QR &amp; Bank Payment ({bankName})
            </h4>
            <p className="text-[11px] text-slateText-muted">
              Pay <strong className="text-brand-700">₹{formattedAmount}</strong> for Order{' '}
              <span className="font-mono font-semibold text-slateText-main">#{order.orderNumber}</span>
            </p>
          </div>
        </div>

        <span
          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
            isPaid
              ? 'bg-emeraldGreen-50 text-emeraldGreen-700 border-emeraldGreen-200'
              : isPendingVerification
              ? 'bg-amber-50 text-amber-800 border-amber-200'
              : isRejected
              ? 'bg-roseDanger-50 text-roseDanger-700 border-roseDanger-200'
              : 'bg-surface-bg text-slateText-main border-surface-border'
          }`}
        >
          {order.paymentStatus}
        </span>
      </div>

      {isPaid ? (
        <div className="p-4 rounded-xl bg-emeraldGreen-50 border border-emeraldGreen-200 flex items-start gap-3 text-xs">
          <CheckCircle2 className="w-5 h-5 text-emeraldGreen-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-emeraldGreen-800">UPI Payment Verified &amp; Confirmed</p>
            <p className="text-emeraldGreen-700">
              Verified UTR Reference:{' '}
              <span className="font-mono font-bold">
                {latestUpiPayment?.gatewayPaymentId || latestUpiPayment?.submittedReference || 'Verified'}
              </span>
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* Client IDBI QR Code Card */}
            <div className="md:col-span-5 flex flex-col items-center bg-surface-bg border border-surface-border rounded-2xl p-4">
              <div className="w-full max-w-[230px] bg-white rounded-xl border border-surface-border p-2 shadow-soft-xs">
                <img
                  src={qrImageSrc}
                  alt={`IDBI Bank UPI QR Code for ${upiVpa}`}
                  className="w-full h-auto object-contain rounded-lg"
                />
              </div>
              <p className="text-[11px] font-semibold text-slateText-main mt-3 text-center">
                Scan with BHIM, Google Pay, PhonePe, or Paytm
              </p>
              <p className="text-[10px] text-slateText-muted text-center mt-0.5">
                {merchantName} • {bankName}
              </p>
            </div>

            {/* Payment Instructions, Copy UPI ID, Intent & Reference Form */}
            <div className="md:col-span-7 space-y-4">
              <div className="p-3.5 rounded-xl bg-surface-bg border border-surface-border space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slateText-muted font-medium">Payable Order Amount</span>
                  <span className="text-base font-bold text-brand-700">₹{formattedAmount}</span>
                </div>

                <div className="pt-2 border-t border-surface-border flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-slateText-muted">
                      Merchant UPI ID ({bankName})
                    </p>
                    <p className="text-xs sm:text-sm font-mono font-bold text-slateText-main mt-0.5">
                      {upiVpa}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyVpa}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-surface-border hover:border-brand-300 text-xs font-semibold text-slateText-main transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emeraldGreen-600" />
                        <span className="text-emeraldGreen-700">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-brand-600" />
                        <span>Copy UPI ID</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <a
                  href={upiIntentUrl}
                  className="w-full py-2.5 px-4 rounded-xl bg-emeraldGreen-600 hover:bg-emeraldGreen-700 text-white text-xs font-semibold tracking-wide flex items-center justify-center gap-2 transition-colors shadow-soft-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open UPI App to Pay ₹{formattedAmount}</span>
                </a>
                <p className="text-[10px] text-slateText-muted text-center">
                  Mobile tap opens installed UPI apps directly; on desktop, scan the QR code above.
                </p>
              </div>

              {isRejected && (
                <div className="p-3.5 rounded-xl bg-roseDanger-50 border border-roseDanger-200 flex items-start gap-2.5 text-xs">
                  <AlertCircle className="w-4 h-4 text-roseDanger-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-roseDanger-700">
                      Previous UPI reference could not be verified
                    </p>
                    <p className="text-roseDanger-600 mt-0.5">
                      {latestUpiPayment?.verificationNote ||
                        'Please double-check your 12-digit UTR number from your UPI app and re-submit below.'}
                    </p>
                  </div>
                </div>
              )}

              {isPendingVerification ? (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2 text-xs">
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-bold text-amber-900">
                        Reference Submitted — Pending Admin Verification
                      </p>
                      <p className="text-amber-800">
                        Submitted UTR:{' '}
                        <span className="font-mono font-bold">
                          {latestUpiPayment?.submittedReference}
                        </span>{' '}
                        ({latestUpiPayment?.submittedUpiApp || 'UPI App'})
                      </p>
                      <p className="text-[11px] text-amber-700 leading-relaxed">
                        Static UPI QR transfers are manually matched against our IDBI Bank
                        statement before marking your order as Paid.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitReference} className="space-y-3 pt-1">
                  <div className="p-3 rounded-xl bg-brand-50/50 border border-brand-200/70 flex items-start gap-2 text-[11px] text-slateText-main">
                    <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                    <span>
                      After completing payment of <strong>₹{formattedAmount}</strong>, enter your{' '}
                      <strong>UPI Transaction ID / UTR Number</strong> below so our admin team can
                      verify and confirm your order.
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slateText-main mb-1">
                        UPI App Used
                      </label>
                      <select
                        value={upiApp}
                        onChange={(e) => setUpiApp(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-surface-bg border border-surface-border text-xs font-medium outline-none focus:border-brand-500"
                      >
                        {UPI_APP_OPTIONS.map((appName) => (
                          <option key={appName} value={appName}>
                            {appName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slateText-main mb-1">
                        UPI UTR / Reference Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={referenceNumber}
                        onChange={(e) => setReferenceNumber(e.target.value)}
                        placeholder="e.g. 433412345678"
                        className="w-full px-3 py-2 rounded-xl bg-surface-bg border border-surface-border text-xs font-mono font-semibold focus:bg-white focus:border-brand-500 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slateText-main mb-1">
                      Payment Note (Optional)
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="e.g. Paid from personal account"
                      className="w-full px-3 py-2 rounded-xl bg-surface-bg border border-surface-border text-xs focus:bg-white focus:border-brand-500 outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 px-4 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white text-xs font-semibold tracking-wider uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-brand-glow"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {submitting
                        ? 'Submitting Reference...'
                        : isRejected
                        ? 'Re-submit UPI Reference for Verification'
                        : 'Submit Reference for Verification'}
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default UpiPaymentPanel;
