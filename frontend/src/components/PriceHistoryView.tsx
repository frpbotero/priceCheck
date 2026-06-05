import { useState, useEffect } from 'react';
import { Product } from '../types';
import { Share2, ArrowLeft, TrendingDown, Calendar, Megaphone, Store, LayoutGrid, Check, Info, Bell, AlertCircle, ShoppingCart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from './ui/Toast';

interface PriceHistoryViewProps {
  product: Product;
  onBack: () => void;
  onAddProductToList: (item: { name: string; size: string; category: string; price: number; imageUrl: string }) => void;
}

export default function PriceHistoryView({ product, onBack, onAddProductToList }: PriceHistoryViewProps) {
  const { notify } = useToast();
  const [selectedRange, setSelectedRange] = useState<'30D' | '90D' | 'ALL'>('90D');
  const [justAddedToList, setJustAddedToList] = useState(false);
  const [needleRotation, setNeedleRotation] = useState(-90); // Animate gage needle

  // Rainbow thermodynamic needle simulation
  useEffect(() => {
    if (product.name.includes('Rice')) {
      const timer = setTimeout(() => setNeedleRotation(-55), 300); // Point below average green zone
      return () => clearTimeout(timer);
    }
  }, [product]);

  // Handle add item to active list
  const handleAddToList = () => {
    onAddProductToList({
      name: product.name.includes('Coffee') ? 'Coffee (Medium Roast)' : product.name,
      size: product.size,
      category: product.category,
      price: product.currentPrice,
      imageUrl: product.imageUrl,
    });
    setJustAddedToList(true);
    setTimeout(() => setJustAddedToList(false), 2000);
  };

  const isCoffee = product.name.toLowerCase().includes('coffee');

  // Sparkline coordinates for different price ranges
  const rangeCurves = {
    '30D': 'M0,130 Q50,110 100,120 T200,90 T300,50 T400,45',
    '90D': 'M0,120 Q50,130 100,110 T200,90 T300,40 T400,30',
    'ALL': 'M0,140 Q50,110 100,120 T200,105 T300,60 T400,20',
  };

  const currentCurve = rangeCurves[selectedRange];

  return (
    <div className="w-full max-w-md mx-auto bg-background min-h-screen pb-32">
      {/* Top Header bar with back action indicator */}
      <header className="sticky top-0 z-50 bg-surface-container-lowest dark:bg-surface-container hover:shadow-sm px-5 py-4 flex justify-between items-center h-16 border-b border-outline-variant/15">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-1.5 rounded-full hover:bg-surface-container-low text-primary dark:text-inverse-primary cursor-pointer transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="font-bold text-lg text-slate-850 dark:text-slate-100">
            {isCoffee ? 'Price History' : 'Price Intelligence'}
          </h1>
        </div>
        <button
          onClick={() => notify('Product comparison report shared successfully!', 'success')}
          className="p-1.5 rounded-full hover:bg-surface-container-low text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
        >
          <Share2 size={18} />
        </button>
      </header>

      <main className="px-5 pt-5 space-y-6">
        {/* Banner of newly added to list */}
        <AnimatePresence>
          {justAddedToList && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-primary-container text-on-primary-container text-xs font-bold py-3.5 px-5 rounded-xl flex items-center gap-2 shadow-md"
            >
              <Check size={14} className="bg-white/20 p-0.5 rounded-full" />
              Product added to your active Shopping list!
            </motion.div>
          )}
        </AnimatePresence>

        {/* Product Details Hero Card (Screen 1 / Screen 7 Basmati layouts) */}
        <section className="bg-surface-container-lowest dark:bg-surface-container-low rounded-2xl p-4 shadow-[0px_4px_12px_rgba(0,0,0,0.03)] border border-outline-variant/35 flex items-center gap-4">
          <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 border border-outline-variant/20 p-1 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden">
            <img
              className="max-h-full max-w-full object-contain mix-blend-multiply dark:mix-blend-normal"
              src={product.imageUrl}
              alt={product.name}
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="flex-1 min-w-0">
            {!isCoffee && (
              <span className="inline-block bg-primary-container/20 text-primary dark:text-[#68dba9] font-bold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full mb-1">
                {product.category}
              </span>
            )}
            <h2 className="font-bold text-base text-slate-850 dark:text-slate-100 truncate leading-tight">
              {product.name}
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold mt-0.5">{product.size}</p>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="font-bold text-2xl text-primary dark:text-inverse-primary leading-none">
                ${product.currentPrice.toFixed(2)}
              </span>
              <span className="bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 font-bold text-[9px] px-2 py-0.5 rounded-full leading-none shrink-0 border border-rose-500/10">
                {product.percentVsLastMonth}
              </span>
            </div>
          </div>
        </section>

        {/* CONDITION-1: IS ARABICA COFFEE (SCREEN 1 HISTORICAL WAVE PATH GRAPH) */}
        {isCoffee ? (
          <>
            {/* Price Trend Chart Section with 30D/90D filter buttons */}
            <section className="bg-white dark:bg-[#1a1e1b] rounded-2xl p-5 border border-slate-100 dark:border-slate-800 shadow-[0px_4px_12px_rgba(0,0,0,0.03)] space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <h3 className="font-bold text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none mb-1">90-Day Trend</h3>
                  <p className="font-bold text-lg text-slate-850 dark:text-slate-100 leading-tight">Historical Pricing</p>
                </div>
                <div className="flex gap-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 p-1 rounded-xl">
                  {(['30D', '90D', 'ALL'] as const).map((range) => (
                    <button
                      key={range}
                      onClick={() => setSelectedRange(range)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wider transition-colors cursor-pointer ${
                        selectedRange === range
                          ? 'bg-[#006948] text-white shadow-sm'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
                      }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic curved SVG pricing chart template */}
              <div className="relative h-44 w-full pt-4">
                <svg className="w-full h-36 overflow-visible" viewBox="0 0 400 150">
                  {/* Grid template details lines */}
                  <line className="stroke-slate-100 dark:stroke-slate-800" strokeDasharray="4" x1="0" x2="400" y1="0" y2="0" />
                  <line className="stroke-slate-100 dark:stroke-slate-800" strokeDasharray="4" x1="0" x2="400" y1="50" y2="50" />
                  <line className="stroke-slate-100 dark:stroke-slate-800" strokeDasharray="4" x1="0" x2="400" y1="100" y2="100" />
                  <line className="stroke-slate-100 dark:stroke-slate-800" strokeDasharray="4" x1="0" x2="400" y1="150" y2="150" />

                  {/* Shaded Area gradient background */}
                  <defs>
                    <linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#006948" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#006948" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  <motion.path
                    key={selectedRange}
                    initial={{ d: rangeCurves['30D'] }}
                    animate={{ d: currentCurve }}
                    transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                    fill="url(#chartGradient)"
                    className="opacity-95"
                    style={{ d: currentCurve }}
                  />

                  {/* Main Line stroke curved gradient */}
                  <motion.path
                    key={`stroke-${selectedRange}`}
                    initial={{ d: rangeCurves['30D'] }}
                    animate={{ d: currentCurve }}
                    transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                    fill="none"
                    stroke="#006948"
                    strokeLinecap="round"
                    strokeWidth="3.5"
                    className="dark:stroke-emerald-450"
                  />

                  {/* Current point highlights */}
                  <circle cx="400" cy="30" fill="#006948" r="5" />
                  <circle cx="400" cy="30" fill="none" r="9" stroke="#006948" strokeOpacity="0.30" className="animate-ping" style={{ transformOrigin: '400px 30px' }} />
                </svg>

                <div className="flex justify-between mt-2 text-[10px] uppercase tracking-wider font-bold text-slate-400 dark:text-slate-500">
                  <span>90 days ago</span>
                  <span>Today</span>
                </div>
              </div>
            </section>

            {/* AI Prediction Insight Card banner */}
            <section className="bg-[#00855d] text-white rounded-2xl p-5 shadow-[0px_8px_24px_rgba(0,133,93,0.1)] flex gap-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-1 bg-white/5 rounded-full scale-110 translate-x-3 -translate-y-3">
                <ShoppingCart size={90} className="opacity-5 rotate-12" />
              </div>
              <div className="flex-shrink-0">
                <div className="bg-white text-[#00855d] p-2.5 rounded-full shadow-inner flex items-center justify-center">
                  <span className="text-sm">⚡</span>
                </div>
              </div>
              <div className="space-y-3 z-10">
                <h3 className="font-bold text-base">AI Price Prediction</h3>
                <p className="text-xs md:text-sm text-[#e6fff6] leading-relaxed">
                  There is an <strong>80% chance</strong> this product will be more expensive next week. Reserve savings lock now.
                </p>
                <div className="pt-1">
                  <button
                    onClick={handleAddToList}
                    className="bg-[#6cf8bb] hover:bg-[#4edea3] active:scale-95 transition-all text-[#002113] px-4.5 py-2 rounded-xl text-[10px] uppercase font-bold tracking-wider cursor-pointer shadow-sm"
                  >
                    Add to Shopping List
                  </button>
                </div>
              </div>
            </section>

            {/* Promotion Frequency checklist layout card */}
            <section className="bg-white dark:bg-[#1a1e1b] rounded-2xl p-5 border border-slate-100 dark:border-slate-800 shadow-[0px_4px_12px_rgba(0,0,0,0.03)] space-y-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-50 dark:bg-amber-950/20 text-[#765700] rounded-xl">
                  <Megaphone size={16} />
                </div>
                <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">Promotion Frequency</h3>
              </div>

              {/* Graphical vertical bars */}
              <div className="grid grid-cols-12 gap-1.5 h-10 items-end px-1 pt-1.5">
                {[2, 4, 10, 2, 3, 8, 5, 2, 10, 3, 2, 5].map((val, idx) => (
                  <div
                    key={idx}
                    style={{ height: `${val * 10}%` }}
                    className={`rounded-t-sm transition-all duration-300 ${
                      val >= 9
                        ? 'bg-[#765700] dark:bg-amber-500' // Tallest highlighted frequency bars
                        : 'bg-slate-200 dark:bg-slate-850 hover:bg-slate-350'
                    }`}
                  />
                ))}
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                This product typically goes on sale every <span className="font-bold text-slate-800 dark:text-slate-200">3 weeks</span>. The next sale is predicted in <span className="font-bold text-[#765700] dark:text-amber-500">18 days</span>.
              </p>
            </section>

            {/* Market Comparison bento grids */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white dark:bg-[#1a1e1b] p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-[0px_2px_4px_rgba(0,0,0,0.01)]">
                <Store className="text-slate-500" size={16} />
                <p className="font-bold text-[9px] text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-2">Best Price</p>
                <p className="font-bold text-[#006948] dark:text-[#68dba9] text-xl mt-0.5">$7.99</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 italic">at Grocerly</p>
              </div>

              <div className="bg-white dark:bg-[#1a1e1b] p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-[0px_2px_4px_rgba(0,0,0,0.01)]">
                <LayoutGrid className="text-slate-500" size={16} />
                <p className="font-bold text-[9px] text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-2">Average</p>
                <p className="font-bold text-slate-850 dark:text-slate-100 text-xl mt-0.5">$8.25</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 italic">across 5 stores</p>
              </div>
            </div>
          </>
        ) : (
          /* CONDITION-2: IS BASMATI RICE (SCREEN 7 MARKET VALUE GAGE & NEEDLE) */
          <>
            {/* Thermometer Market Value Gauge Index */}
            <section className="bg-surface-container-lowest dark:bg-surface-container-low rounded-2xl p-5 border border-outline-variant/35 shadow-[0px_4px_12px_rgba(0,0,0,0.03)] flex flex-col items-center">
              <h3 className="font-bold text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">Market Value Index</h3>

              {/* Graphic Arc visual gage */}
              <div className="relative w-56 h-28 mb-4">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 100 50">
                  {/* Underlay grey arc path background matching Screen 7 screen */}
                  <path d="M 10 45 A 40 40 0 0 1 90 45" fill="none" stroke="#e1e3e4" strokeLinecap="round" strokeWidth="8" className="dark:stroke-slate-800" />
                  {/* Green pricing arc details */}
                  <path d="M 10 45 A 40 40 0 0 1 45 12" fill="none" stroke="var(--color-primary)" strokeLinecap="round" strokeWidth="8" className="dark:stroke-emerald-600" />
                  {/* Warning yellow arc details */}
                  <path d="M 45 12 A 40 40 0 0 1 65 12" fill="none" stroke="var(--color-tertiary-fixed-dim)" strokeLinecap="round" strokeWidth="8" />
                  {/* Danger red arc details */}
                  <path d="M 65 12 A 40 40 0 0 1 90 45" fill="none" stroke="var(--color-error)" strokeLinecap="round" strokeWidth="8" />

                  {/* Indicator Needle rotation dynamic points */}
                  <g style={{ transform: `rotate(${needleRotation}deg)`, transformOrigin: '50px 45px', transition: 'transform 1.0s cubic-bezier(0.18, 0.89, 0.32, 1.28)' }}>
                    <line stroke="var(--color-on-background)" strokeLinecap="round" strokeWidth="2.5" x1="50" x2="50" y1="45" y2="14" className="dark:stroke-white" />
                    <circle cx="50" cy="45" fill="var(--color-on-background)" r="4" className="dark:fill-white" />
                  </g>
                </svg>
                {/* Center overlay of current pricing */}
                <div className="absolute inset-0 flex flex-col justify-end pb-1.5 items-center">
                  <span className="font-bold text-slate-850 dark:text-slate-100 text-3xl leading-none">${product.currentPrice.toFixed(2)}</span>
                </div>
              </div>

              {/* Smart Insight badge indicators details */}
              <div className="bg-primary-container text-on-primary-container rounded-xl p-3.5 w-full text-center">
                <p className="font-bold text-[10px] flex items-center justify-center gap-1 uppercase tracking-wider">
                  <TrendingDown size={14} className="text-secondary-fixed-dim" />
                  <span>Today&apos;s price is 22% below average.</span>
                </p>
                <p className="text-[10px] text-[#e6fff6] font-semibold mt-0.5">Excellent opportunity to buy now.</p>
              </div>
            </section>

            {/* Price intelligence bento Grid index highlights */}
            <section className="grid grid-cols-2 gap-4">
              {/* Current */}
              <div className="bg-surface-container-lowest dark:bg-surface-container-low p-4 rounded-xl border border-outline-variant/30 shadow-sm">
                <span className="text-slate-400 text-[10px] font-bold block uppercase tracking-wider mb-1">Current</span>
                <span className="font-bold text-primary dark:text-inverse-primary text-xl">${product.currentPrice.toFixed(2)}</span>
                <p className="text-emerald-700 dark:text-emerald-400 font-bold text-[10px] mt-1 flex items-center gap-0.5">
                  <Check size={10} strokeWidth={3} /> Stock: High
                </p>
              </div>

              {/* Average 90 days */}
              <div className="bg-surface-container-lowest dark:bg-surface-container-low p-4 rounded-xl border border-outline-variant/30 shadow-sm">
                <span className="text-slate-400 text-[10px] font-bold block uppercase tracking-wider mb-1">90d Avg</span>
                <span className="font-bold text-slate-850 dark:text-slate-100 text-xl">${product.avgPrice.toFixed(2)}</span>
                {/* Visual meter percentage bar */}
                <div className="w-full bg-slate-150 dark:bg-slate-850 h-1.5 rounded-full mt-2">
                  <div className="bg-slate-400 dark:bg-slate-505 h-full w-[78%] rounded-full" />
                </div>
              </div>

              {/* Lowest price in 90 days */}
              <div className="bg-surface-container border border-outline-variant/30 p-4 rounded-xl shadow-sm">
                <span className="text-primary dark:text-inverse-primary text-[10px] font-bold block uppercase tracking-wider mb-1">Lowest (90d)</span>
                <span className="font-bold text-primary dark:text-inverse-primary text-xl">${product.bestPrice?.toFixed(2)}</span>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold mt-1">2 weeks ago</p>
              </div>

              {/* Highest pricing peaks */}
              <div className="bg-surface-container-lowest dark:bg-surface-container-low p-4 rounded-xl border border-outline-variant/30 shadow-sm">
                <span className="text-rose-500 text-[10px] font-bold block uppercase tracking-wider mb-1">Highest (90d)</span>
                <span className="font-bold text-rose-600 dark:text-rose-400 text-xl">${product.historicalPrice.toFixed(2)}</span>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-1">Last month</p>
              </div>
            </section>

            {/* Smart primary Add to Active list button */}
            <button
              onClick={handleAddToList}
              className="bg-primary hover:bg-primary-container active:scale-[0.98] transition-transform text-white w-full h-[54px] rounded-xl font-bold text-sm shadow-[#006a48]/25 shadow-lg flex items-center justify-center gap-2 cursor-pointer border-none"
            >
              <ShoppingCart size={16} />
              <span>Add to Active List</span>
            </button>

            {/* Prompt intelligence details prompt (Screen 7 prompt layout) */}
            <div className="bg-tertiary-container/15 text-slate-850 dark:text-tertiary-fixed-dim/90 p-4 rounded-2xl flex gap-3 items-start border border-outline-variant/20">
              <span className="text-xl shrink-0 leading-none mt-0.5">💡</span>
              <p className="text-xs font-semibold leading-relaxed italic">
                &quot;Prices usually spike at the end of the month for this category. Buying now saves you roughly $4.10 compared to next week.&quot;
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
