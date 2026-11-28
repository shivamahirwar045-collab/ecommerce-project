import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send, CheckCircle2, Info } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { LaPrimoraLogo } from '../../components/common/KiaanLogo';
import { authService } from '../../services/authService';
import { useToast } from '../../context/ToastContext';

export const ForgotPassword = () => {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [deliveryConfigured, setDeliveryConfigured] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || !email.trim()) return;

    setErrorMessage('');
    setLoading(true);
    try {
      const res = await authService.forgotPassword({ email: email.trim() });
      if (res.success) {
        const configured = Boolean(res.data?.emailDeliveryConfigured);
        setDeliveryConfigured(configured);
        setStatusMessage(
          res.message ||
            (configured
              ? 'If an account with that email exists, password reset instructions have been sent.'
              : 'Password recovery token generated, but SMTP email delivery is not configured yet.')
        );
        setSent(true);
        if (configured) {
          toast.success('Recovery instructions sent if the account exists.');
        } else {
          toast.info('Reset request recorded. Configure SMTP to deliver recovery emails.');
        }
      } else {
        const msg = res.message || 'Unable to process reset request.';
        setErrorMessage(msg);
        toast.error(msg);
      }
    } catch {
      const msg = 'Unable to process reset request right now.';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCF9F6] flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center space-y-3">
          <Link to="/" className="inline-block">
            <LaPrimoraLogo size="lg" />
          </Link>
          <h1 className="font-serif text-3xl font-semibold text-slateText-main">Reset Password</h1>
          <p className="text-xs text-slateText-muted">
            Enter your registered La Primorà email address to receive a recovery link
          </p>
        </div>

        <div className="commerce-card p-6 sm:p-8 bg-white border border-surface-border">
          {errorMessage && (
            <div
              role="alert"
              className="mb-4 px-3.5 py-2.5 rounded-xl bg-roseDanger-50 border border-roseDanger-200 text-roseDanger-700 text-xs font-medium"
            >
              {errorMessage}
            </div>
          )}

          {sent ? (
            <div className="text-center space-y-4">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto ${
                  deliveryConfigured
                    ? 'bg-emeraldGreen-50 text-emeraldGreen-600'
                    : 'bg-amber-50 text-amber-600'
                }`}
              >
                {deliveryConfigured ? (
                  <CheckCircle2 className="w-6 h-6" />
                ) : (
                  <Info className="w-6 h-6" />
                )}
              </div>
              <h3 className="font-serif text-xl font-semibold text-slateText-main">
                {deliveryConfigured ? 'Check Your Inbox' : 'Recovery Request Logged'}
              </h3>
              <p className="text-xs text-slateText-muted leading-relaxed">
                {statusMessage}
              </p>
              {!deliveryConfigured && (
                <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
                  SMTP mail credentials are not configured on the server, so no recovery email was sent.
                </p>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">
                  Account Email
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-slateText-muted absolute left-3.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@laprimora.com"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-sm outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full text-xs tracking-wider uppercase"
                loading={loading}
                disabled={loading}
                icon={Send}
              >
                Send Reset Instructions
              </Button>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-surface-border text-center">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
