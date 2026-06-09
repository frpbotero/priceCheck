import { useState, useEffect, useMemo } from 'react';
import { Product } from '../types';
import { Share2, ArrowLeft, TrendingDown, TrendingUp, Store, Check, ShoppingCart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from './ui/Toast';
import { getCategoryStyle } from '../lib/categoryIcons';
import { productsService, StoreDeal } from '../services/products.service';

interface PriceHistoryViewProps {
  product: Product;
  onBack: () => void;
  onAddProductToList: (item: { productId?: string; name: string; size: string; category: string; price: number; imageUrl: string }) => void;
}

function brl(value: number): string {
  return `R$${value.toFixed(2).replace('.', ',')}`;
}

function translateBadge(raw: string): string {
  if (raw === 'Stable') return 'Estável';
  return raw;
}

export default function PriceHistoryView({ product, onBack, onAddProductToList }: PriceHistoryViewProps) {
  const { notify } = useToast();
  const [justAdded, setJustAdded] = useState(false);
  const [needleRotation, setNeedleRotation] = useState(-90);
  const [deals, setDeals] = useState<StoreDeal[]>([]);

  const { emoji, bg } = getCategoryStyle(product.category);

  const minPrice = product.trend90d?.length > 0
    ? Math.min(...product.trend90d)
    : (product.bestPrice ?? product.currentPrice);
  const maxPrice = product.trend90d?.length > 0
    ? Math.max(...product.trend90d)
    : product.currentPrice;

  // Needle: maps currentPrice vs avgPrice to -80..+80
  const needleTarget = useMemo(() => {
    const avg = product.avgPrice || product.currentPrice;
    if (avg === 0) return 0;
    const ratio = (product.currentPrice - avg) / avg;
    return Math.max(-80, Math.min(80, ratio * 120));
  }, [product.currentPrice, product.avgPrice]);

  // % vs average
  const avgRef = product.avgPrice || product.currentPrice;
  const pctVsAvg = avgRef > 0
    ? Math.round(((avgRef - product.currentPrice) / avgRef) * 100)
    : 0;

  useEffect(() => {
    const timer = setTimeout(() => setNeedleRotation(needleTarget), 300);
    return () => clearTimeout(timer);
  }, [needleTarget]);

  useEffect(() => {
    productsService.getDeals(product.id).then(setDeals).catch(() => {});
  }, [product.id]);

  const handleAddToList = () => {
    onAddProductToList({
      productId: product.id,
      name: product.name,
      size: product.size,
      category: product.category,
      price: product.currentPrice,
      imageUrl: product.imageUrl,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  const badge = translateBadge(product.percentVsLastMonth ?? 'Estável');
  const badgeClass = badge.startsWith('+')
    ? 'bg-rose-50 text-rose-700 border-rose-200'
    : badge.startsWith('-')
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
    : 'bg-slate-100 text-slate-500 border-slate-200';

  return (
    <div className="w-full max-w-md mx-auto bg-background min-h-screen pb-32">
      <header className="sticky top-0 z-50 bg-surface-container-lowest px-5 py-4 flex justify-between items-center h-16 border-b border-outline-variant/15">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-1.5 rounded-full hover:bg-surface-container-low text-primary cursor-pointer transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="font-bold text-lg text-slate-850">Inteligência de Preços</h1>
        </div>
        <button
          onClick={() => notify('Relatório compartilhado!', 'success')}
          className="p-1.5 rounded-full hover:bg-surface-container-low text-slate-500 cursor-pointer transition-colors"
        >
          <Share2 size={18} />
        </button>
      </header>

      <main className="px-5 pt-5 space-y-6">
        <AnimatePresence>
          {justAdded && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-primary-container text-on-primary-container text-xs font-bold py-3.5 px-5 rounded-xl flex items-center gap-2 shadow-md"
            >
              <Check size={14} className="bg-white/20 p-0.5 rounded-full" />
              Produto adicionado à lista!
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hero */}
        <section className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-outline-variant/35 flex items-center gap-4">
          <div className={`w-20 h-20 ${bg} rounded-xl flex-shrink-0 flex items-center justify-center text-4xl select-none`}>
            {emoji}
          </div>
          <div className="flex-1 min-w-0">
            <span className="inline-block bg-primary-container/20 text-primary font-bold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full mb-1">
              {product.category}
            </span>
            <h2 className="font-bold text-base text-slate-850 truncate leading-tight">{product.name}</h2>
            <p className="text-xs text-slate-400 font-semibold mt-0.5">{product.size || 'Unidade padrão'}</p>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="font-bold text-2xl text-primary leading-none">
                {brl(product.currentPrice)}
              </span>
              <span className={`font-bold text-[9px] px-2 py-0.5 rounded-full leading-none shrink-0 border ${badgeClass}`}>
                {badge}
              </span>
            </div>
          </div>
        </section>

        {/* Gauge */}
        <section className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/35 shadow-sm flex flex-col items-center">
          <h3 className="font-bold text-[10px] text-slate-400 uppercase tracking-widest mb-4">Índice de Valor de Mercado</h3>

          <div className="w-64 mx-auto">
            <svg className="w-full overflow-visible" viewBox="0 0 120 64" style={{ height: '96px' }}>
              {/* Track */}
              <path d="M 10 58 A 50 50 0 0 1 110 58" fill="none" stroke="#e1e3e4" strokeLinecap="round" strokeWidth="9" />
              {/* Green — cheap zone */}
              <path d="M 10 58 A 50 50 0 0 1 52 13" fill="none" stroke="var(--color-primary)" strokeLinecap="round" strokeWidth="9" />
              {/* Yellow — average zone */}
              <path d="M 52 13 A 50 50 0 0 1 68 13" fill="none" stroke="#f5a623" strokeLinecap="round" strokeWidth="9" />
              {/* Red — expensive zone */}
              <path d="M 68 13 A 50 50 0 0 1 110 58" fill="none" stroke="var(--color-error)" strokeLinecap="round" strokeWidth="9" />
              {/* Needle — pivots at center of arc base */}
              <g style={{ transform: `rotate(${needleRotation}deg)`, transformOrigin: '60px 58px', transition: 'transform 1.0s cubic-bezier(0.18, 0.89, 0.32, 1.28)' }}>
                <line stroke="#1c1b1f" strokeLinecap="round" strokeWidth="2.5" x1="60" x2="60" y1="58" y2="18" />
                <circle cx="60" cy="58" fill="#1c1b1f" r="4.5" />
              </g>
            </svg>
            {/* Price below the arc, not overlapping needle */}
            <p className="text-center font-bold text-slate-850 text-3xl leading-none mt-4">
              {brl(product.currentPrice)}
            </p>
          </div>

          <div className="bg-primary-container text-on-primary-container rounded-xl p-3.5 w-full text-center">
            {pctVsAvg > 0 ? (
              <>
                <p className="font-bold text-[10px] flex items-center justify-center gap-1 uppercase tracking-wider">
                  <TrendingDown size={14} />
                  O preço está {pctVsAvg}% abaixo da média.
                </p>
                <p className="text-[10px] font-semibold mt-0.5 opacity-80">Excelente oportunidade de comprar agora.</p>
              </>
            ) : pctVsAvg < 0 ? (
              <>
                <p className="font-bold text-[10px] flex items-center justify-center gap-1 uppercase tracking-wider">
                  <TrendingUp size={14} />
                  O preço está {Math.abs(pctVsAvg)}% acima da média.
                </p>
                <p className="text-[10px] font-semibold mt-0.5 opacity-80">Considere aguardar uma redução.</p>
              </>
            ) : (
              <p className="font-bold text-[10px] uppercase tracking-wider">Preço na média do mercado.</p>
            )}
          </div>
        </section>

        {/* Price grid */}
        <section className="grid grid-cols-2 gap-4">
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 shadow-sm">
            <span className="text-slate-400 text-[10px] font-bold block uppercase tracking-wider mb-1">Atual</span>
            <span className="font-bold text-primary text-xl">{brl(product.currentPrice)}</span>
            <p className="text-emerald-700 font-bold text-[10px] mt-1 flex items-center gap-0.5">
              <Check size={10} strokeWidth={3} /> Estoque: Alto
            </p>
          </div>

          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 shadow-sm">
            <span className="text-slate-400 text-[10px] font-bold block uppercase tracking-wider mb-1">Média 90d</span>
            <span className="font-bold text-slate-850 text-xl">{brl(product.avgPrice)}</span>
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2">
              <div
                className="bg-slate-400 h-full rounded-full"
                style={{ width: `${Math.min(100, Math.round((product.currentPrice / (product.avgPrice || product.currentPrice)) * 78))}%` }}
              />
            </div>
          </div>

          <div className="bg-surface-container p-4 rounded-xl border border-outline-variant/30 shadow-sm">
            <span className="text-primary text-[10px] font-bold block uppercase tracking-wider mb-1">Menor (90d)</span>
            <span className="font-bold text-primary text-xl">{brl(minPrice)}</span>
            {product.bestPriceAt && (
              <p className="text-[10px] text-slate-400 font-bold mt-1 truncate">{product.bestPriceAt}</p>
            )}
          </div>

          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 shadow-sm">
            <span className="text-rose-500 text-[10px] font-bold block uppercase tracking-wider mb-1">Maior (90d)</span>
            <span className="font-bold text-rose-600 text-xl">{brl(maxPrice)}</span>
            <p className="text-[10px] text-slate-400 font-semibold mt-1">Mês passado</p>
          </div>
        </section>

        {/* Store deals */}
        {deals.length > 0 && (
          <section className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/35 shadow-sm space-y-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 bg-primary-container/20 text-primary rounded-xl">
                <Store size={16} />
              </div>
              <h3 className="font-bold text-base text-slate-800">Lojas Próximas</h3>
              <span className="ml-auto text-[10px] text-slate-400 font-bold">{deals.length} lojas</span>
            </div>
            {deals.slice(0, 6).map((deal, i) => (
              <div key={i} className="flex items-center justify-between py-2.5 border-b border-outline-variant/10 last:border-0">
                <div className="flex items-center gap-2 min-w-0">
                  {i === 0 && (
                    <span className="shrink-0 text-[9px] font-bold bg-primary text-white px-1.5 py-0.5 rounded-full uppercase tracking-wide">Melhor</span>
                  )}
                  <span className="text-xs font-semibold text-slate-700 truncate">{deal.storeName}</span>
                </div>
                <span className={`font-bold text-sm shrink-0 ml-2 ${i === 0 ? 'text-primary' : 'text-slate-700'}`}>
                  {brl(deal.price)}
                </span>
              </div>
            ))}
          </section>
        )}

        {/* Add to list */}
        <button
          onClick={handleAddToList}
          className="bg-primary hover:bg-primary-container active:scale-[0.98] transition-transform text-white w-full h-[54px] rounded-xl font-bold text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer border-none"
        >
          <ShoppingCart size={16} />
          <span>Adicionar à Lista Ativa</span>
        </button>

        {/* AI tip */}
        <div className="bg-tertiary-container/15 text-slate-850 p-4 rounded-2xl flex gap-3 items-start border border-outline-variant/20">
          <span className="text-xl shrink-0 leading-none mt-0.5">💡</span>
          <p className="text-xs font-semibold leading-relaxed italic">
            &quot;Os preços geralmente sobem no fim do mês nesta categoria. Comprar agora economiza aproximadamente R$4,10 em comparação com a próxima semana.&quot;
          </p>
        </div>
      </main>
    </div>
  );
}
