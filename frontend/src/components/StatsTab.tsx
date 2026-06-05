import { useState } from 'react';
import { MONTHLY_SAVINGS_CHART, RECENT_SAVINGS_HITS, TOP_DEAL_MONTH } from '../data';
import { Package, Percent, ChevronRight, Share2, Award, ArrowDown, ShoppingBag, Eye, TrendingUp, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface StatsTabProps {
  onSelectCoffee: () => void;
}

export default function StatsTab({ onSelectCoffee }: StatsTabProps) {
  const [showInsights, setShowInsights] = useState(false);
  const chartItems = MONTHLY_SAVINGS_CHART;

  return (
    <div className="w-full max-w-md mx-auto pt-4 pb-32 px-5 bg-background">
      {/* Hero Savings Card (Screen 4 style details) */}
      <section className="mb-6">
        <div className="relative overflow-hidden rounded-2xl bg-primary shadow-lg p-5 text-on-primary">
          {/* Background Decorative Pattern blurred orb */}
          <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full opacity-35 blur-xl pointer-events-none"></div>

          <p className="font-bold text-[10px] uppercase tracking-widest text-[#a5ffe3] opacity-90">Total Monthly Savings</p>
          <div className="flex items-end gap-2 mt-2">
            <h2 className="font-bold text-4xl md:text-5xl tracking-tight leading-none">$47</h2>
            <span className="text-sm font-semibold text-[#a5ffe3] mb-1.5 opacity-85">Saved This Month</span>
          </div>

          <div
            onClick={() => setShowInsights(!showInsights)}
            className="mt-5 flex items-center justify-between bg-black/10 hover:bg-black/20 transition-all rounded-xl p-3.5 backdrop-blur-sm cursor-pointer border border-white/5"
          >
            <div className="flex items-center gap-2 text-xs font-semibold">
              <TrendingUp size={16} className="text-secondary-container" />
              <span>12% more than August</span>
            </div>
            <ChevronRight size={14} className="text-white/60" />
          </div>
        </div>
      </section>

      {/* Dynamic toggleable details details inside hero statistics */}
      {showInsights && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95, height: 0 }}
          animate={{ opacity: 1, scale: 1, height: 'auto' }}
          className="bg-surface-container-lowest dark:bg-surface-container-low rounded-2xl p-4 border border-outline-variant/30 shadow-sm mb-6 text-xs text-slate-600 dark:text-slate-400 space-y-2.5"
        >
          <div className="flex gap-2 items-start">
            <Award className="text-amber-500 fill-amber-500 mt-0.5 flex-shrink-0" size={14} />
            <p>
              Your smart recommendations swapped items <strong>4 times</strong> this week, preventing impulse peaks and saving your family a projected <strong>$14.00</strong> on grocery staples.
            </p>
          </div>
          <div className="flex gap-2 items-start border-t border-outline-variant/15 p-2.5 pb-0">
            <Sparkles className="text-primary dark:text-inverse-primary mt-0.5 flex-shrink-0" size={14} />
            <p className="italic">
              &quot;Fresh Mart Organic Rice prices usually drop on Thursdays. Try purchasing your Rice then for an additional 7% savings.&quot;
            </p>
          </div>
        </motion.div>
      )}

      {/* Stats Bento Grid (Screen 4 bento cards) */}
      <section className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-surface-container-lowest dark:bg-surface-container-low p-4 rounded-2xl shadow-[0px_4px_12px_rgba(0,0,0,0.02)] border border-outline-variant/20 flex flex-col gap-1 hover:border-outline-variant transition-colors">
          <div className="w-8 h-8 rounded-full bg-primary-container text-primary dark:text-[#6cf8bb] flex items-center justify-center">
            <Package size={16} />
          </div>
          <p className="font-bold text-2xl text-slate-800 dark:text-slate-100 mt-2 leading-none">128</p>
          <p className="font-bold text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider block mt-0.5">Products Monitored</p>
        </div>

        <div className="bg-surface-container-lowest dark:bg-surface-container-low p-4 rounded-2xl shadow-[0px_4px_12px_rgba(0,0,0,0.02)] border-b-4 border-b-secondary dark:border-b-primary-container border border-outline-variant/20 flex flex-col gap-1 hover:border-outline-variant transition-colors">
          <div className="w-8 h-8 rounded-full bg-primary-container text-primary dark:text-[#6cf8bb] flex items-center justify-center">
            <Percent size={16} />
          </div>
          <p className="font-bold text-2xl text-slate-800 dark:text-slate-100 mt-2 leading-none">14%</p>
          <p className="font-bold text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider block mt-0.5">Average Savings</p>
        </div>
      </section>

      {/* Monthly Savings Bar Chart layout (rendered pure semantic styled CSS/Tailwind) */}
      <section className="bg-surface-container-lowest dark:bg-surface-container-low p-5 rounded-2xl shadow-[0px_4px_12px_rgba(0,0,0,0.03)] border border-outline-variant/25 mb-6">
        <h3 className="font-bold text-base text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-1.5">
          <TrendingUp size={16} className="text-primary dark:text-inverse-primary" />
          <span>Savings Trend</span>
        </h3>

        <div className="flex items-end justify-between h-32 gap-3.5 px-1 pt-4">
          {chartItems.map((bar, idx) => (
            <div key={idx} className="flex flex-col items-center flex-1 gap-2 group cursor-pointer relative">
              {/* Tooltip on hover */}
              <div className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-all bg-slate-800 text-white dark:bg-slate-750 text-[9px] font-bold py-1 px-1.5 rounded-md pointer-events-none">
                ${bar.value}
              </div>

              {/* Dynamic Bar layout mapping percentage heights */}
              <div className="w-full bg-surface-container-low dark:bg-surface-container rounded-t-lg h-full flex items-end overflow-hidden">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${bar.value}%` }}
                  transition={{ delay: idx * 0.1, duration: 1 }}
                  className={`w-full rounded-t-lg transition-transform ${
                    bar.active
                      ? 'bg-primary dark:bg-inverse-primary'
                      : 'bg-secondary-container/50 group-hover:bg-secondary-container'
                  }`}
                />
              </div>

              <span className={`font-bold text-[9px] uppercase tracking-wider ${
                bar.active ? 'text-primary dark:text-inverse-primary' : 'text-slate-400 dark:text-slate-500'
              }`}>
                {bar.month}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Best Deal coffee item card (Screen 4 style details) */}
      <section className="mb-6">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">Top Deal of the Month</h3>
          <button
            onClick={onSelectCoffee}
            className="text-xs text-primary dark:text-inverse-primary hover:underline font-bold tracking-tight cursor-pointer"
          >
            View All
          </button>
        </div>

        <div
          onClick={onSelectCoffee}
          className="bg-surface-container-lowest dark:bg-surface-container-low hover:border-primary-container p-4 rounded-2xl shadow-[0px_4px_12px_rgba(0,0,0,0.03)] border border-outline-variant/30 flex gap-4 items-center relative overflow-hidden cursor-pointer group"
        >
          <div className="absolute top-0 right-0 bg-tertiary text-white px-3.5 py-1 rounded-bl-xl font-bold text-[9px] uppercase tracking-wider">
            Best Deal
          </div>

          <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 border border-outline-variant/15 p-1 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center">
            <img
              src={TOP_DEAL_MONTH.imageUrl}
              alt={TOP_DEAL_MONTH.name}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full object-contain mix-blend-multiply dark:mix-blend-normal group-hover:scale-105 transition-transform duration-200"
            />
          </div>

          <div className="flex-1">
            <p className="font-bold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wide">Starbucks Dark Roast</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="font-bold text-lg text-slate-850 dark:text-slate-100">${TOP_DEAL_MONTH.price.toFixed(2)}</span>
              <span className="text-slate-400 text-xs line-through">${TOP_DEAL_MONTH.strikePrice.toFixed(2)}</span>
            </div>

            <div className="inline-flex items-center gap-0.5 bg-secondary-container/20 text-on-secondary-container dark:text-secondary-fixed px-2.5 py-0.5 rounded-full text-[9px] font-bold mt-2 leading-none">
              <ArrowDown size={10} strokeWidth={3} className="text-primary" />
              <span>{TOP_DEAL_MONTH.discountLabel}</span>
            </div>
          </div>
          <Eye size={16} className="text-slate-350 dark:text-slate-650 absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </section>

      {/* Recent Savings log list (Screen 4 style details) */}
      <section className="mb-6">
        <h3 className="font-bold text-base text-slate-800 dark:text-slate-100 mb-3">Recent Hits</h3>
        <div className="space-y-3">
          {RECENT_SAVINGS_HITS.map((item) => (
            <div
              key={item.id}
              className="flex justify-between items-center p-3 py-3.5 bg-surface-container-low dark:bg-surface-container/50 border border-outline-variant/15 px-4 rounded-xl shadow-sm hover:shadow-[0px_2px_4px_rgba(0,0,0,0.01)] transition-shadow"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500">
                  <ShoppingBag size={14} />
                </div>
                <div>
                  <p className="font-bold text-xs text-slate-800 dark:text-slate-100 leading-tight">{item.name}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold leading-tight mt-0.5">{item.storeName}</p>
                </div>
              </div>
              <span className="font-bold text-xs text-primary dark:text-inverse-primary">
                -${item.savings.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
