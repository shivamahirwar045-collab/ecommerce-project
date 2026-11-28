import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  Lock,
  Mail,
  ShoppingBag,
  ShieldCheck,
  Sparkles,
  Truck,
  Heart,
  RotateCcw,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { LaPrimoraLogo } from '../../components/common/KiaanLogo';

export const Login = () => {
  const navigate = useNavigate();
  const { login, demoLogin } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleDemoLogin = async (role) => {
    if (submitting) return;
    setErrorMessage('');
    setSubmitting(true);
    try {
      const res = await demoLogin(role);
      if (res.success && res.user) {
        toast.success(`Signed in as ${res.user.name}`);
        if (res.user.role === 'Customer') {
          navigate('/products');
        } else {
          navigate('/dashboard');
        }
      } else {
        const msg = res.message || `Demo ${role} login failed`;
        setErrorMessage(msg);
        toast.error(msg);
      }
    } catch {
      const msg = 'Unable to launch demo session right now.';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setErrorMessage('');
    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login(email.trim(), password, rememberMe);
      if (res.success && res.user) {
        toast.success(`Welcome back, ${res.user.name}`);
        if (res.user.role === 'Customer') {
          navigate('/products');
        } else {
          navigate('/dashboard');
        }
      } else {
        const msg = res.message || 'Invalid email or password';
        setErrorMessage(msg);
        toast.error(msg);
      }
    } catch {
      const msg = 'An error occurred during login. Please try again.';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCF9F6] text-[#292326] flex items-center justify-center p-4 sm:p-6 lg:p-10 relative overflow-hidden font-sans selection:bg-brand-500 selection:text-white">
      {/* Editorial Background Visual — Woman Portrait from Client Campaign */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden bg-[#F9EDEF]/60">
        <div className="absolute inset-0 flex items-start lg:items-end justify-center lg:pl-[10%] lg:pr-[26%] pt-3 sm:pt-4">
          <div className="relative h-[460px] sm:h-[580px] lg:h-[90%] lg:max-h-[700px] flex items-end justify-center">
            <img
              src="/images/la-primora-login-girl.jpg"
              alt=""
              aria-hidden="true"
              className="h-full w-auto object-contain object-bottom opacity-85 lg:opacity-95"
              style={{
                maskImage:
                  'linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)',
              }}
            />
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#FCF9F6]/85 via-[#F9EDEF]/70 to-[#F9EDEF]/88 lg:bg-gradient-to-r lg:from-[#FCF9F6]/95 lg:via-[#FCF9F6]/25 lg:to-[#F9EDEF]/85" />
        <div className="hidden lg:block absolute inset-y-0 left-0 w-[44%] bg-gradient-to-r from-[#FCF9F6]/95 via-[#FCF9F6]/75 to-transparent" />
      </div>

      {/* Main Grid */}
      <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center z-10">
        {/* Left Editorial Showcase */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-7 order-2 lg:order-1 flex flex-col justify-between space-y-5 lg:space-y-6"
        >
          <div className="max-w-md space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <LaPrimoraLogo size="md" />
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-brand-200 text-brand-600 text-[11px] font-semibold tracking-wider uppercase shadow-soft-sm">
                <Heart className="w-3 h-3 fill-brand-500 text-brand-500" />
                <span>Couture Atelier</span>
              </span>
            </div>

            <div className="space-y-2.5">
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-slateText-main leading-[1.08]">
                Elegance in <br />
                Every{' '}
                <span className="italic text-brand-600">
                  Detail
                </span>
              </h1>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-700">
                Style That Speaks Louder
              </p>
              <p className="text-xs sm:text-sm text-slateText-muted leading-relaxed">
                Sign in to explore curated La Primorà silhouettes, track your orders, or manage the boutique atelier effortlessly.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-1 max-w-sm">
              <div className="flex flex-col items-center text-center gap-1.5">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 border border-surface-border shadow-soft-sm flex items-center justify-center text-brand-600">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <span className="text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-wider text-slateText-main leading-tight">
                  Curated Edits
                </span>
              </div>

              <div className="flex flex-col items-center text-center gap-1.5">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 border border-surface-border shadow-soft-sm flex items-center justify-center text-brand-600">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-wider text-slateText-main leading-tight">
                  Fine Textiles
                </span>
              </div>

              <div className="flex flex-col items-center text-center gap-1.5">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 border border-surface-border shadow-soft-sm flex items-center justify-center text-brand-600">
                  <Heart className="w-4 h-4" />
                </div>
                <span className="text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-wider text-slateText-main leading-tight">
                  Personal Styling
                </span>
              </div>
            </div>

            <div className="pt-1 hidden sm:block">
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs tracking-[0.16em] uppercase shadow-brand-glow transition-all"
              >
                <span>Explore Boutique</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="rounded-xl bg-white/85 backdrop-blur-md border border-surface-border px-4 py-3 shadow-soft-sm max-w-xl">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4 text-[11px] sm:text-xs text-slateText-main">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-brand-600 shrink-0" />
                <div className="min-w-0">
                  <p className="font-bold uppercase truncate">Free Shipping</p>
                  <p className="text-[10px] text-slateText-muted truncate">Above ₹999</p>
                </div>
              </div>
              <div className="flex items-center gap-2 border-t sm:border-t-0 sm:border-l border-surface-border pt-2 sm:pt-0 sm:pl-4">
                <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0" />
                <div className="min-w-0">
                  <p className="font-bold uppercase truncate">Authentic Craft</p>
                  <p className="text-[10px] text-slateText-muted truncate">Certified Fibers</p>
                </div>
              </div>
              <div className="flex items-center gap-2 border-t sm:border-t-0 sm:border-l border-surface-border pt-2 sm:pt-0 sm:pl-4">
                <RotateCcw className="w-4 h-4 text-brand-600 shrink-0" />
                <div className="min-w-0">
                  <p className="font-bold uppercase truncate">7-Day Exchange</p>
                  <p className="text-[10px] text-slateText-muted truncate">Doorstep Pickup</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Login Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="lg:col-span-5 order-1 lg:order-2 w-full max-w-md mx-auto lg:max-w-none flex flex-col items-start gap-2.5"
        >
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 hover:bg-white text-slateText-main font-semibold text-xs border border-surface-border transition-all shadow-soft-sm group cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform text-brand-600" />
            <span>Back to Boutique</span>
          </button>

          <div className="w-full p-6 sm:p-8 rounded-2xl bg-white/95 backdrop-blur-xl text-slateText-main border border-surface-border shadow-soft-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#78163B] via-[#A71950] to-[#C8A77B]" />

            <div className="flex flex-col items-center justify-center text-center space-y-2 mb-6 pt-1">
              <LaPrimoraLogo size="lg" />
              <p className="text-xs text-slateText-muted">Sign in to your La Primorà account or Atelier Portal</p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mb-4 px-3.5 py-2.5 rounded-xl bg-roseDanger-50 border border-roseDanger-200 text-roseDanger-700 text-xs font-medium"
              >
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slateText-main mb-1.5">
                  Email Address
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-slateText-muted absolute left-3.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@laprimora.com"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-sm text-slateText-main outline-none focus:border-brand-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slateText-main">
                    Password
                  </label>
                  <Link to="/forgot-password" className="text-[11px] font-semibold text-brand-600 hover:underline">
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-slateText-muted absolute left-3.5" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-sm text-slateText-main outline-none focus:border-brand-500 transition-all"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slateText-muted cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-surface-border accent-brand-600 cursor-pointer"
                />
                <span>Keep me signed in on this device</span>
              </label>

              <Button
                type="submit"
                variant="primary"
                className="w-full py-3.5 text-xs tracking-[0.16em] uppercase"
                loading={submitting}
                disabled={submitting}
                icon={ArrowRight}
                iconPosition="right"
              >
                Sign In
              </Button>
            </form>

            <div className="mt-4 pt-4 border-t border-surface-border space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slateText-muted text-center">
                Quick Demo Access
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDemoLogin('Admin')}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-brand-200 bg-brand-50/70 hover:bg-brand-100/80 text-brand-700 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                >
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Demo Admin</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDemoLogin('Customer')}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-surface-border bg-[#FCF9F6] hover:bg-surface-muted text-slateText-main text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                  <span>Demo Customer</span>
                </button>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-surface-border text-center">
              <p className="text-xs text-slateText-muted">
                New to La Primorà?{' '}
                <Link to="/register" className="font-bold text-brand-600 hover:underline">
                  Create an Account
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
