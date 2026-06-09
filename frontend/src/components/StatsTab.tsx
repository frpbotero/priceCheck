import { useState, useEffect } from 'react';
import { MONTHLY_SAVINGS_CHART } from '../data';
import { getCategoryStyle } from '../lib/categoryIcons';
import { Package, Percent, ChevronRight, Share2, Award, ArrowDown, ShoppingBag, Eye, TrendingUp, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { savingsService } from '../services/savings.service';
import { productsService } from '../services/products.service';
import { Product, MonthlySavingsPoint } from '../types';

interface StatsTabProps {
 onSelectCoffee: () => void;
}

export default function StatsTab({ onSelectCoffee }: StatsTabProps) {
 const [showInsights, setShowInsights] = useState(false);
 const [chartItems, setChartItems] = useState<MonthlySavingsPoint[]>(MONTHLY_SAVINGS_CHART);
 const [products, setProducts] = useState<Product[]>([]);

 useEffect(() => {
   Promise.all([savingsService.getMonthly(), productsService.list()])
     .then(([monthly, prods]) => {
       if (monthly.length > 0) setChartItems(monthly);
       setProducts(prods);
     })
     .catch(() => {});
 }, []);

 const savingsProducts = products.filter(
   (p) => p.avgPrice > 0 && (p.bestPrice ?? 0) > 0
 );

 const productCount = products.length || 128;

 const avgSavingsPct = savingsProducts.length > 0
   ? Math.round(
       savingsProducts.reduce(
         (s, p) => s + (p.avgPrice - (p.bestPrice ?? p.avgPrice)) / p.avgPrice, 0
       ) / savingsProducts.length * 100
     )
   : 14;

 const topProduct = savingsProducts.length > 0
   ? [...savingsProducts].sort((a, b) =>
       (b.avgPrice - (b.bestPrice ?? b.avgPrice)) / b.avgPrice -
       (a.avgPrice - (a.bestPrice ?? a.avgPrice)) / a.avgPrice
     )[0]
   : null;

 const topPct = topProduct
   ? Math.round((topProduct.avgPrice - (topProduct.bestPrice ?? topProduct.avgPrice)) / topProduct.avgPrice * 100)
   : 10;

 const recentProducts = [...savingsProducts]
   .sort((a, b) =>
     (b.avgPrice - (b.bestPrice ?? b.avgPrice)) / b.avgPrice -
     (a.avgPrice - (a.bestPrice ?? a.avgPrice)) / a.avgPrice
   )
   .slice(0, 5);

 return (
 <div className="w-full max-w-md mx-auto pt-4 pb-32 px-5 bg-background">
 {/* Hero Savings Card */}
 <section className="mb-6">
 <div className="relative overflow-hidden rounded-2xl bg-primary shadow-lg p-5 text-on-primary">
 <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full opacity-35 blur-xl pointer-events-none"></div>

 <p className="font-bold text-[10px] uppercase tracking-widest text-[#a5ffe3] opacity-90">Economia Total do Mês</p>
 <div className="flex items-end gap-2 mt-2">
 <h2 className="font-bold text-4xl md:text-5xl tracking-tight leading-none">R$47</h2>
 <span className="text-sm font-semibold text-[#a5ffe3] mb-1.5 opacity-85">Economizados Este Mês</span>
 </div>

 <div
 onClick={() => setShowInsights(!showInsights)}
 className="mt-5 flex items-center justify-between bg-black/10 hover:bg-black/20 transition-all rounded-xl p-3.5 backdrop-blur-sm cursor-pointer border border-white/5"
 >
 <div className="flex items-center gap-2 text-xs font-semibold">
 <TrendingUp size={16} className="text-secondary-container" />
 <span>12% a mais que agosto</span>
 </div>
 <ChevronRight size={14} className="text-white/60" />
 </div>
 </div>
 </section>

 {showInsights && (
 <motion.div
 initial={{ opacity: 0, scale: 0.95, height: 0 }}
 animate={{ opacity: 1, scale: 1, height: 'auto' }}
 className="bg-surface-container-lowest rounded-2xl p-4 border border-outline-variant/30 shadow-sm mb-6 text-xs text-slate-600 space-y-2.5"
 >
 <div className="flex gap-2 items-start">
 <Award className="text-amber-500 fill-amber-500 mt-0.5 flex-shrink-0" size={14} />
 <p>
 Suas recomendações inteligentes trocaram itens <strong>4 vezes</strong> esta semana, evitando compras por impulso e economizando projetados <strong>R$14,00</strong> em itens básicos.
 </p>
 </div>
 <div className="flex gap-2 items-start border-t border-outline-variant/15 p-2.5 pb-0">
 <Sparkles className="text-primary mt-0.5 flex-shrink-0" size={14} />
 <p className="italic">
 &quot;Os preços do Arroz Orgânico Fresh Mart geralmente caem às quintas-feiras. Tente comprar seu Arroz nesse dia para 7% adicionais de economia.&quot;
 </p>
 </div>
 </motion.div>
 )}

 {/* Stats Bento Grid */}
 <section className="grid grid-cols-2 gap-4 mb-6">
 <div className="bg-surface-container-lowest p-4 rounded-2xl shadow-[0px_4px_12px_rgba(0,0,0,0.02)] border border-outline-variant/20 flex flex-col gap-1 hover:border-outline-variant transition-colors">
 <div className="w-8 h-8 rounded-full bg-primary-container text-primary flex items-center justify-center">
 <Package size={16} />
 </div>
 <p className="font-bold text-2xl text-slate-800 mt-2 leading-none">{productCount}</p>
 <p className="font-bold text-[10px] text-slate-400 uppercase tracking-wider block mt-0.5">Produtos Monitorados</p>
 </div>

 <div className="bg-surface-container-lowest p-4 rounded-2xl shadow-[0px_4px_12px_rgba(0,0,0,0.02)] border-b-4 border-b-secondary border border-outline-variant/20 flex flex-col gap-1 hover:border-outline-variant transition-colors">
 <div className="w-8 h-8 rounded-full bg-primary-container text-primary flex items-center justify-center">
 <Percent size={16} />
 </div>
 <p className="font-bold text-2xl text-slate-800 mt-2 leading-none">{avgSavingsPct}%</p>
 <p className="font-bold text-[10px] text-slate-400 uppercase tracking-wider block mt-0.5">Economia Média</p>
 </div>
 </section>

 {/* Monthly Savings Bar Chart */}
 <section className="bg-surface-container-lowest p-5 rounded-2xl shadow-[0px_4px_12px_rgba(0,0,0,0.03)] border border-outline-variant/25 mb-6">
 <h3 className="font-bold text-base text-slate-800 mb-4 flex items-center gap-1.5">
 <TrendingUp size={16} className="text-primary" />
 <span>Tendência de Economia</span>
 </h3>

 <div className="flex items-end justify-between h-32 gap-3.5 px-1 pt-4">
 {chartItems.map((bar, idx) => (
 <div key={idx} className="flex flex-col items-center flex-1 gap-2 group cursor-pointer relative">
 <div className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-all bg-slate-800 text-white text-[9px] font-bold py-1 px-1.5 rounded-md pointer-events-none">
 R${bar.value}
 </div>
 <div className="w-full bg-surface-container-low rounded-t-lg h-full flex items-end overflow-hidden">
 <motion.div
 initial={{ height: 0 }}
 animate={{ height: `${bar.value}%` }}
 transition={{ delay: idx * 0.1, duration: 1 }}
 className={`w-full rounded-t-lg transition-transform ${
 bar.active
 ? 'bg-primary '
 : 'bg-secondary-container/50 group-hover:bg-secondary-container'
 }`}
 />
 </div>
 <span className={`font-bold text-[9px] uppercase tracking-wider ${
 bar.active ? 'text-primary ' : 'text-slate-400 '
 }`}>
 {bar.month}
 </span>
 </div>
 ))}
 </div>
 </section>

 {/* Best Deal of the Month */}
 <section className="mb-6">
 <div className="flex justify-between items-center mb-3">
 <h3 className="font-bold text-base text-slate-800">Melhor Oferta do Mês</h3>
 <button
 onClick={onSelectCoffee}
 className="text-xs text-primary hover:underline font-bold tracking-tight cursor-pointer"
 >
 Ver Todos
 </button>
 </div>

 <div
 onClick={onSelectCoffee}
 className="bg-surface-container-lowest hover:border-primary-container p-4 rounded-2xl shadow-[0px_4px_12px_rgba(0,0,0,0.03)] border border-outline-variant/30 flex gap-4 items-center relative overflow-hidden cursor-pointer group"
 >
 <div className="absolute top-0 right-0 bg-tertiary text-white px-3.5 py-1 rounded-bl-xl font-bold text-[9px] uppercase tracking-wider">
 Melhor Oferta
 </div>

 <div className="w-20 h-20 flex-shrink-0 flex items-center justify-center">
 {(() => {
   const { emoji, bg } = getCategoryStyle(topProduct?.category ?? 'Matinais e Café');
   return (
     <div className={`w-16 h-16 rounded-2xl ${bg} flex items-center justify-center text-4xl group-hover:scale-105 transition-transform duration-200`}>{emoji}</div>
   );
 })()}
 </div>

 <div className="flex-1">
 <p className="font-bold text-xs text-slate-400 uppercase tracking-wide">
   {topProduct ? (topProduct.brand || topProduct.name) : 'Starbucks Dark Roast'}
 </p>
 <div className="flex items-baseline gap-2 mt-0.5">
 <span className="font-bold text-lg text-slate-850">
   R${(topProduct?.bestPrice ?? 12.99).toFixed(2).replace('.', ',')}
 </span>
 <span className="text-slate-400 text-xs line-through">
   R${(topProduct?.avgPrice ?? 14.45).toFixed(2).replace('.', ',')}
 </span>
 </div>
 {topProduct && (
   <p className="font-semibold text-[10px] text-slate-500 mt-0.5 truncate">{topProduct.name}</p>
 )}

 <div className="inline-flex items-center gap-0.5 bg-secondary-container/20 text-on-secondary-container px-2.5 py-0.5 rounded-full text-[9px] font-bold mt-2 leading-none">
 <ArrowDown size={10} strokeWidth={3} className="text-primary" />
 <span>{topPct}% abaixo da média</span>
 </div>
 </div>
 <Eye size={16} className="text-slate-350 absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity" />
 </div>
 </section>

 {/* Recent Savings */}
 <section className="mb-6">
 <h3 className="font-bold text-base text-slate-800 mb-3">Economias Recentes</h3>
 {recentProducts.length > 0 ? (
   <div className="flex flex-col gap-3">
     {recentProducts.map((p) => {
       const pct = Math.round((p.avgPrice - (p.bestPrice ?? p.avgPrice)) / p.avgPrice * 100);
       const { emoji, bg } = getCategoryStyle(p.category);
       return (
         <div key={p.id} className="flex items-center gap-3 bg-surface-container-lowest rounded-xl p-3 border border-outline-variant/20 shadow-sm">
           <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center text-xl flex-shrink-0`}>{emoji}</div>
           <div className="flex-1 min-w-0">
             <p className="font-bold text-xs text-slate-800 truncate">{p.name}</p>
             <div className="flex items-center gap-1.5 mt-0.5">
               <span className="text-primary font-bold text-xs">R${(p.bestPrice ?? p.avgPrice).toFixed(2).replace('.', ',')}</span>
               <span className="text-slate-400 text-[10px] line-through">R${p.avgPrice.toFixed(2).replace('.', ',')}</span>
             </div>
           </div>
           <div className="inline-flex items-center gap-0.5 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0">
             <ArrowDown size={9} strokeWidth={3} />
             <span>{pct}%</span>
           </div>
         </div>
       );
     })}
   </div>
 ) : (
   <div className="flex flex-col items-center py-6 text-slate-400 text-xs gap-2">
     <ShoppingBag size={24} className="text-slate-300" />
     <span>Suas economias aparecerão aqui após as compras.</span>
   </div>
 )}
 </section>
 </div>
 );
}
