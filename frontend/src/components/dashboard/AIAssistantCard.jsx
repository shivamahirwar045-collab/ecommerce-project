import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, TrendingUp, AlertTriangle, ArrowRight, Package, Info } from 'lucide-react';

const ICON_BY_TYPE = {
  stock: AlertTriangle,
  order: Package,
  revenue: TrendingUp,
};

export const AIAssistantCard = ({ insights = [], aiConfigured = false }) => {
  const navigate = useNavigate();
  const signals = Array.isArray(insights) ? insights : [];

  return (
    <div className="relative overflow-hidden rounded-2xl ai-card-gradient text-white p-5 sm:p-7 shadow-soft-lg flex-1 flex flex-col justify-between">
      <div className="relative z-10 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center text-white shrink-0">
              <Sparkles className="w-5 h-5 text-[#C8A77B]" />
            </div>
            <div>
              <h3 className="font-serif text-xl sm:text-2xl font-normal tracking-tight flex flex-wrap items-center gap-2">
                <span>Atelier Operations Signals</span>
                <span className="font-sans text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/15 text-white border border-white/20 uppercase tracking-wider">
                  {aiConfigured ? 'AI Enabled' : 'Rule-Based'}
                </span>
              </h3>
              <p className="text-xs text-white/80">
                Real-time inventory, fulfillment, and catalog velocity signals from MySQL
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {signals.length === 0 ? (
            <div className="p-4 rounded-xl bg-white/10 border border-white/15 flex items-start gap-3">
              <div className="p-2 rounded-lg bg-white/15 shrink-0">
                <Info className="w-4 h-4 text-white" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-semibold text-white">
                  No operational alerts or external AI forecasts active
                </h4>
                <p className="text-[11px] text-white/80 mt-1 leading-relaxed">
                  Live signals will appear automatically when inventory drops below threshold, orders enter the fulfillment queue, or catalog sales are recorded. External LLM integration is not configured.
                </p>
              </div>
            </div>
          ) : (
            signals.map((item, idx) => {
              const Icon = ICON_BY_TYPE[item.type] || TrendingUp;
              return (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 transition-all flex items-start gap-3.5"
                >
                  <div className="p-2 rounded-lg shrink-0 bg-white/15 text-white">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs sm:text-sm font-semibold text-white leading-tight truncate">
                        {item.title}
                      </h4>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white/15 text-white shrink-0">
                        {item.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-white/80 mt-1 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate('/analytics/sales')}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#FCF9F6] text-brand-700 hover:bg-[#F9EDEF] font-semibold text-xs tracking-[0.14em] uppercase shadow-soft-md transition-all cursor-pointer group"
        >
          <span>View Full Analytics Suite</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};
