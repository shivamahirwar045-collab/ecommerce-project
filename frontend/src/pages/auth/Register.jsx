import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  Phone,
  MapPin,
  Eye,
  EyeOff,
  ArrowRight,
  Gift,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { LaPrimoraLogo } from '../../components/common/KiaanLogo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const Register = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { register, loading } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    city: 'Mumbai',
    address: '',
    gender: 'Female',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || loading) return;

    setErrorMessage('');

    if (!formData.name.trim() || !formData.email.trim() || !formData.password) {
      const msg = 'Please fill in your Name, Email, and Password.';
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (
      formData.password.length < 8 ||
      !/[A-Za-z]/.test(formData.password) ||
      !/\d/.test(formData.password)
    ) {
      const msg = 'Password must be at least 8 characters and include a letter and a number.';
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    try {
      setSubmitting(true);
      const res = await register(formData);
      if (res.success && res.user) {
        toast.success(
          `Welcome to La Primorà, ${res.user.name}. ₹250 Welcome Credit added to your account.`
        );
        navigate('/products');
      } else {
        const msg = res.message || 'Registration failed';
        setErrorMessage(msg);
        toast.error(msg);
      }
    } catch {
      const msg = 'An unexpected error occurred during signup.';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCF9F6] text-slateText-main flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden font-sans">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-soft-xl overflow-hidden border border-surface-border grid grid-cols-1 lg:grid-cols-12 relative z-10">
        {/* Left Wine Atelier Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#5B102D] via-[#78163B] to-[#A71950] p-6 sm:p-8 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-4 relative z-10">
            <Link to="/" className="inline-flex flex-col items-start gap-2">
              <LaPrimoraLogo size="md" variant="dark" />
              <span className="block text-[10px] text-white/80 font-semibold uppercase tracking-[0.18em]">
                La Primorà Privé Membership
              </span>
            </Link>

            <div className="pt-4 space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-semibold border border-white/20">
                <Gift className="w-3.5 h-3.5 text-[#C8A77B]" />
                <span>₹250 Welcome Boutique Credit</span>
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal leading-tight text-white">
                Join the House of La Primorà
              </h2>
              <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                Receive early access to seasonal couture drops, bespoke styling notes, and complimentary express delivery across India.
              </p>
            </div>
          </div>

          <div className="my-6 space-y-3 relative z-10">
            <div className="p-3.5 rounded-xl bg-white/10 border border-white/15 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4 text-[#F2D2DD]" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-white">Complimentary Express Delivery</p>
                <p className="text-white/75 text-[11px]">Priority dispatch on all orders above ₹999</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white/10 border border-white/15 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-[#F2D2DD]" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-white">Certified Natural Textiles</p>
                <p className="text-white/75 text-[11px]">Authentic Banarasi silks, linen &amp; fine weaves</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/20 relative z-10 text-xs text-white/80">
            Already have a Privé account?{' '}
            <Link to="/login" className="font-bold text-white underline">
              Sign In
            </Link>
          </div>
        </div>

        {/* Right Registration Form */}
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between bg-white">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
              <div>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-slateText-main">
                  Create Your Account
                </h3>
                <p className="text-xs text-slateText-muted mt-1">
                  Enter your details to begin shopping with La Primorà
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-surface-blush text-brand-700 font-semibold text-[11px] border border-brand-200">
                Privé Member Portal
              </span>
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
                <label className="block text-xs font-semibold text-slateText-main uppercase tracking-wider mb-1.5">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slateText-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Ananya Sharma"
                    required
                    className="w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-sm text-slateText-main outline-none focus:border-brand-500 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slateText-main uppercase tracking-wider mb-1.5">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slateText-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      required
                      className="w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-sm text-slateText-main outline-none focus:border-brand-500 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slateText-main uppercase tracking-wider mb-1.5">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slateText-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91 98765 43210"
                      className="w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-sm text-slateText-main outline-none focus:border-brand-500 transition-all"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slateText-main uppercase tracking-wider mb-1.5">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slateText-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min 8 chars, include letters & numbers"
                    required
                    className="w-full pl-10 pr-10 py-2.5 sm:py-3 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-sm text-slateText-main outline-none focus:border-brand-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slateText-muted hover:text-slateText-main cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slateText-main uppercase tracking-wider mb-1.5">
                    Delivery City
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slateText-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="e.g. Mumbai, Delhi, Bengaluru"
                      className="w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-sm text-slateText-main outline-none focus:border-brand-500 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slateText-main uppercase tracking-wider mb-1.5">
                    Wardrobe Preference
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 sm:py-3 rounded-xl border border-surface-border bg-[#FCF9F6] focus:bg-white text-sm text-slateText-main outline-none focus:border-brand-500"
                  >
                    <option value="Female">Women&apos;s Couture &amp; Ethnic</option>
                    <option value="Male">Men&apos;s Tailoring &amp; Linen</option>
                    <option value="Kids">Kids Collection</option>
                  </select>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full py-3.5 text-xs tracking-[0.16em] uppercase mt-2"
                loading={submitting || loading}
                disabled={submitting || loading}
                icon={ArrowRight}
                iconPosition="right"
              >
                Create Account &amp; Enter Boutique
              </Button>
            </form>
          </div>

          <div className="mt-6 pt-4 border-t border-surface-border text-center text-xs text-slateText-muted">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-brand-600 hover:underline">
              Sign in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
