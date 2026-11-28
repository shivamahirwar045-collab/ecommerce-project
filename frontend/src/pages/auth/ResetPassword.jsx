import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { LaPrimoraLogo } from '../../components/common/KiaanLogo';
import { authService } from '../../services/authService';
import { useToast } from '../../context/ToastContext';

export const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const token = searchParams.get('token') || '';
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setErrorMessage('');

    if (!token.trim()) {
      const msg = 'Reset token is missing or invalid. Please request a new reset link.';
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (
      newPassword.length < 8 ||
      !/[A-Za-z]/.test(newPassword) ||
      !/\d/.test(newPassword)
    ) {
      const msg = 'Password must be at least 8 characters and include a letter and a number.';
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (newPassword !== confirmPassword) {
      const msg = 'Passwords do not match.';
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setLoading(true);
    try {
      const res = await authService.resetPassword({
        token: token.trim(),
        newPassword,
      });

      if (res.success) {
        toast.success(res.message || 'Password updated. You may now sign in.');
        navigate('/login');
      } else {
        const msg = res.message || 'Invalid or expired reset token.';
        setErrorMessage(msg);
        toast.error(msg);
      }
    } catch {
      const msg = 'Failed to update password.';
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
          <h1 className="font-serif text-3xl font-semibold text-slateText-main">Set New Password</h1>
          <p className="text-xs text-slateText-muted">
            Create a secure password for your La Primorà account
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

          {!token && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
              No recovery token found in URL. Please request a reset link from{' '}
              <Link to="/forgot-password" className="underline font-bold">
                Forgot Password
              </Link>
              .
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slateText-main mb-1.5">New Password</label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-slateText-muted absolute left-3.5" />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 chars, letters & numbers"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-sm outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slateText-main mb-1.5">Confirm Password</label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-slateText-muted absolute left-3.5" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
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
            >
              Update Password &amp; Sign In
            </Button>
          </form>

          <div className="mt-6 pt-4 border-t border-surface-border text-center">
            <Link to="/login" className="text-xs font-semibold text-brand-600 hover:underline">
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
