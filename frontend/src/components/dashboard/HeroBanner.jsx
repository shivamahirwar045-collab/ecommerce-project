import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShoppingBag, TrendingUp, Users, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const HeroBanner = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const firstName = user?.name ? user.name.split(' ')[0] : 'Atelier';

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#5B102D] via-[#78163B] to-[#A71950] text-white p-6 sm:p-8 lg:p-10 shadow-soft-lg">
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold tracking-wider text-white border border-white/20 uppercase">
            <Sparkles className="w-3.5 h-3.5 text-[#C8A77B]" />
            <span>La Primorà Performance</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight leading-tight">
            Good Morning, {firstName}
          </h2>

          <p className="text-sm sm:text-base text-white/85 max-w-md leading-relaxed">
            You have <span className="text-white font-semibold underline decoration-[#C8A77B] underline-offset-4">128 orders</span> and{' '}
            <span className="text-white font-semibold underline decoration-[#F2D2DD] underline-offset-4">22 client inquiries</span> in your boutique queue.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FCF9F6] text-brand-700 hover:bg-[#F9EDEF] font-semibold text-xs tracking-[0.14em] uppercase transition-all cursor-pointer group"
            >
              <span>View Catalog</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-xs tracking-[0.14em] uppercase border border-white/20 transition-all cursor-pointer"
            >
              <span>Manage Orders (128)</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
          <div className="relative w-full max-w-sm">
            <div className="relative rounded-2xl overflow-hidden shadow-soft-xl border border-white/20 aspect-[4/3] bg-brand-900">
              <img
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=700&q=80"
                alt="La Primorà Boutique"
                className="w-full h-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 text-xs font-semibold text-white/90">
                La Primorà Atelier
              </div>
            </div>

            <div className="absolute -top-3 -left-3 sm:-left-6 bg-white rounded-xl p-3 shadow-soft-lg border border-surface-border flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slateText-muted">Orders</p>
                <p className="text-base font-bold text-slateText-main">128</p>
              </div>
            </div>

            <div className="absolute -bottom-4 -left-2 sm:-left-4 bg-white rounded-xl p-3 shadow-soft-lg border border-surface-border flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-warm-50 text-warm-700 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slateText-muted">Revenue</p>
                <p className="text-base font-bold text-slateText-main">₹2,84,920</p>
              </div>
            </div>

            <div className="absolute -top-3 -right-2 sm:-right-4 bg-white rounded-xl p-3 shadow-soft-lg border border-surface-border items-center gap-3 hidden sm:flex">
              <div className="w-8 h-8 rounded-lg bg-surface-blush text-brand-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slateText-muted">Visitors</p>
                <p className="text-base font-bold text-slateText-main">12,842</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
