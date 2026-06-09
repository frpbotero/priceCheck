import { useEffect, useState } from 'react';
import { Product } from '../types';
import { Search, Scan, ChevronRight, PlusCircle, RotateCcw, AlertCircle, Sparkles, SlidersHorizontal, Check } from 'lucide-react';
import { productsService } from '../services/products.service';
import { ApiError } from '../lib/apiClient';
import { getCategoryStyle } from '../lib/categoryIcons';
import { motion, AnimatePresence } from 'motion/react';

interface HomeTabProps {
  onSelectProduct: (product: Product) => void;
  onAddToList: (item: { name: string; size: string; category: string; price: number; imageUrl: string }) => void;
  onGoToScan: () => void;
}

export default function HomeTab({ onSelectProduct, onAddToList, onGoToScan }: HomeTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const triggerAddedFeedback = (name: string) => {
    setJustAdded(name);
    setTimeout(() => setJustAdded(null), 2500);
  };

  useEffect(() => {
    if (!searchQuery.trim()) {
      setProducts([]);
      return;
    }
    let cancelled = false;
    setLoadingProducts(true);
    setProductsError(null);
    const timer = window.setTimeout(async () => {
      try {
        const result = await productsService.list({ search: searchQuery.trim(), category: filterCategory ?? undefined });
        if (!cancelled) setProducts(result);
      } catch (error) {
        if (!cancelled) {
          setProducts([]);
          setProductsError(error instanceof ApiError ? error.message : 'Não foi possível carregar os produtos.');
        }
      } finally {
        if (!cancelled) setLoadingProducts(false);
      }
    }, 300);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [searchQuery, filterCategory]);

  const filteredProducts = products;
  const categories = Array.from(new Set(products.map((p) => p.category)));

  // Best deals guia — mostram ofertas conhecidas do catálogo SEFAZ
  const bestDeals = [
    { id: 'bd_1', name: 'Leite Integral', size: '1 Litro', currentPrice: 3.49, strikePrice: 4.10, discount: '-15%', category: 'Frios e Laticínios', productRef: 'Leite Integral' },
    { id: 'bd_2', name: 'Arroz Branco', size: '5kg', currentPrice: 18.20, strikePrice: 22.50, discount: '-19%', category: 'Grãos e Cereais', productRef: 'Arroz branco' },
    { id: 'bd_3', name: 'Café Moído', size: '250g', currentPrice: 12.99, strikePrice: 14.45, discount: '-10%', category: 'Matinais e Café', productRef: 'Café moído' },
  ];

  const frequentlyPurchased = [
    {
      id: 'freq_1',
      name: 'Ovos Caipiras',
      size: '12 unidades • Grade A',
      price: 12.90,
      icon: '🥚',
      color: 'bg-amber-50 text-amber-600 border-amber-200'
    },
    {
      id: 'freq_2',
      name: 'Banana Prata',
      size: '1 kg • Madura',
      price: 4.99,
      icon: '🍌',
      color: 'bg-yellow-50 text-yellow-600 border-yellow-200'
    }
  ];

  const recentSearches = ['Feijão carioca', 'Detergente líquido', 'Leite integral'];

  const clickDeal = async (refName: string) => {
    try {
      const results = await productsService.list({ search: refName });
      if (results.length > 0) {
        onSelectProduct(results[0]);
        return;
      }
    } catch {
      // fall through to search
    }
    setSearchQuery(refName);
  };

  return (
    <div className="w-full max-w-md mx-auto pt-4 pb-28">
      {/* Search Input Box */}
      <section className="px-5 mb-5 py-2">
        <div className="relative group shadow-sm bg-surface-container-lowest dark:bg-surface-container-low rounded-xl border border-outline-variant/40 transition-all overflow-hidden flex items-center">
          <Search className="text-slate-400 dark:text-slate-500 absolute left-4 w-5 h-5" />
          <input
            type="text"
            className="w-full h-[54px] pl-12 pr-12 bg-transparent text-slate-800 dark:text-slate-100 font-medium text-base outline-none focus:ring-0 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            placeholder="Busque arroz, leite, café..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-12 p-1.5 text-slate-400 hover:text-slate-600 transition-colors text-xs font-semibold mr-1 rounded-full bg-slate-100 dark:bg-slate-800 cursor-pointer"
            >
              ✕
            </button>
          )}
          <button
            onClick={onGoToScan}
            className="absolute right-4 p-1.5 text-primary dark:text-inverse-primary rounded-lg hover:bg-primary-container/10 dark:hover:bg-slate-850 cursor-pointer"
          >
            <Scan className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Category Filter chips on clicking filter button */}
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-3 flex flex-wrap gap-2 overflow-hidden pb-1"
          >
            <button
              onClick={() => setFilterCategory(null)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                !filterCategory
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest dark:bg-surface-container-low text-slate-600 dark:text-slate-400 border border-outline-variant/30'
              }`}
            >
              Todas as Categorias
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  filterCategory === cat
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-lowest dark:bg-surface-container-low text-slate-600 dark:text-slate-400 border border-outline-variant/30'
                }`}
              >
                {cat}
              </button>
            ))}
          </motion.div>
        )}
      </section>

      {/* Success Notification Feedback */}
      <AnimatePresence>
        {justAdded && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-primary-container text-on-primary-container text-xs font-bold py-3 px-5 rounded-full flex items-center gap-2 shadow-lg border border-outline-variant/30"
          >
            <Check size={14} className="bg-white/20 p-0.5 rounded-full" />
            &quot;{justAdded}&quot; adicionado à lista!
          </motion.div>
        )}
      </AnimatePresence>

      {/* RENDER results if user query is not empty */}
      {searchQuery ? (
        <section className="mt-2 px-5">
          {/* Header count label */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg text-slate-700 dark:text-slate-200">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'resultado' : 'resultados'} para &apos;{searchQuery}&apos;
            </h2>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-outline-variant/30 hover:bg-surface-container-low text-slate-600 dark:text-slate-300 font-bold text-xs"
            >
              <SlidersHorizontal size={14} className="text-slate-500" />
              <span>Filtrar</span>
            </button>
          </div>

          {/* List layout of results matching Screen 5 packaging exactly */}
          <div className="flex flex-col gap-4">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => {
                const isDecreasing = product.percentVsLastMonth?.startsWith('-');
                const isStable = product.percentVsLastMonth === 'Stable' || product.percentVsLastMonth === 'Estável';
                const pillBg = isDecreasing
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/45 dark:text-emerald-400'
                  : isStable
                  ? 'bg-slate-100 text-slate-600 dark:bg-slate-900/60 dark:text-slate-450'
                  : 'bg-rose-50 text-rose-700 dark:bg-rose-950/45 dark:text-rose-400';

                return (
                  <div
                    key={product.id}
                    onClick={() => onSelectProduct(product)}
                    className="bg-surface-container-lowest dark:bg-surface-container-low rounded-2xl shadow-[0px_4px_12px_rgba(0,0,0,0.03)] overflow-hidden border border-outline-variant/20 hover:border-secondary-container/40 dark:hover:border-primary-container/40 hover:shadow-md transition-all duration-200 flex cursor-pointer group"
                  >
                    {/* Category icon */}
                    <div className="w-28 h-28 flex-shrink-0 border-r border-outline-variant/10 flex items-center justify-center">
                      {(() => { const { emoji, bg } = getCategoryStyle(product.category); return (
                        <div className={`w-16 h-16 rounded-2xl ${bg} flex items-center justify-center text-4xl group-hover:scale-105 transition-transform duration-200 select-none`}>{emoji}</div>
                      ); })()}
                    </div>

                    {/* Metadata right */}
                    <div className="flex-grow p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start gap-1">
                          <h3 className="font-bold text-base text-slate-800 dark:text-slate-100 leading-tight group-hover:text-primary dark:group-hover:text-inverse-primary transition-colors">
                            {product.name}
                          </h3>
                          <div className={`px-2 py-0.5 rounded-full font-bold text-[10px] whitespace-nowrap flex items-center gap-0.5 ${pillBg}`}>
                            {product.percentVsLastMonth === 'Stable' ? 'Estável' : product.percentVsLastMonth}
                          </div>
                        </div>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-semibold">{product.brand} • {product.size}</p>
                      </div>

                      {/* Sparkline trend charts (Render Screen 5 colored bar columns) */}
                      <div className="flex items-end justify-between mt-3">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 block uppercase tracking-wider">Preço Médio</span>
                          <span className="font-bold text-lg text-primary dark:text-inverse-primary">R${product.currentPrice.toFixed(2)}</span>
                        </div>

                        {/* Sparkline graph */}
                        <div className="flex items-end gap-[2px] h-8 pb-1">
                          {product.sparklineType === 'up' && (
                            <>
                              <div className="w-1.5 h-3 bg-rose-500/20 dark:bg-rose-500/10 rounded-t-sm"></div>
                              <div className="w-1.5 h-4 bg-rose-500/30 dark:bg-rose-500/20 rounded-t-sm"></div>
                              <div className="w-1.5 h-5 bg-rose-500/40 dark:bg-rose-500/30 rounded-t-sm"></div>
                              <div className="w-1.5 h-7 bg-rose-500/60 dark:bg-rose-500/50 rounded-t-sm"></div>
                              <div className="w-1.5 h-8 bg-rose-500 rounded-t-sm"></div>
                            </>
                          )}
                          {product.sparklineType === 'down' && (
                            <>
                              <div className="w-1.5 h-8 bg-emerald-500/20 dark:bg-emerald-500/10 rounded-t-sm"></div>
                              <div className="w-1.5 h-7 bg-emerald-500/30 dark:bg-emerald-500/20 rounded-t-sm"></div>
                              <div className="w-1.5 h-6 bg-emerald-500/40 dark:bg-emerald-500/30 rounded-t-sm"></div>
                              <div className="w-1.5 h-4 bg-emerald-500/60 dark:bg-emerald-500/50 rounded-t-sm"></div>
                              <div className="w-1.5 h-3 bg-emerald-500 rounded-t-sm"></div>
                            </>
                          )}
                          {product.sparklineType === 'stable' && (
                            <>
                              <div className="w-1.5 h-3 bg-slate-400/20 rounded-t-sm"></div>
                              <div className="w-1.5 h-3 bg-slate-400/35 rounded-t-sm"></div>
                              <div className="w-1.5 h-3 bg-slate-400/50 rounded-t-sm"></div>
                              <div className="w-1.5 h-3 bg-slate-400/65 rounded-t-sm"></div>
                              <div className="w-1.5 h-3 bg-slate-400 rounded-t-sm"></div>
                            </>
                          )}
                          {product.sparklineType === 'slight-down' && (
                            <>
                              <div className="w-1.5 h-6 bg-emerald-500/20 rounded-t-sm"></div>
                              <div className="w-1.5 h-5.5 bg-emerald-500/30 rounded-t-sm"></div>
                              <div className="w-1.5 h-5 bg-emerald-500/45  rounded-t-sm"></div>
                              <div className="w-1.5 h-4.5 bg-emerald-500/60 rounded-t-sm"></div>
                              <div className="w-1.5 h-4 bg-emerald-500 rounded-t-sm"></div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-10 bg-surface-container-lowest dark:bg-surface-container-low rounded-2xl p-6 border border-dashed border-outline-variant/50">
                <AlertCircle size={28} className="text-slate-400 mx-auto mb-2" />
                <p className="font-bold text-slate-700 dark:text-slate-350">Nenhum produto encontrado</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Tente outra palavra-chave, como &quot;Arroz&quot;, &quot;Leite&quot; ou &quot;Café&quot;.</p>
                <button
                  onClick={() => setSearchQuery('Leite integral')}
                  className="mt-3 text-xs text-primary dark:text-inverse-primary hover:underline font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw size={12} />
                  Buscar Leite integral
                </button>
              </div>
            )}
          </div>
        </section>
      ) : (
        /* SCREEN 8 LANDING HOME VIEW when query is empty */
        <div className="space-y-6">
          {/* Quick barcode actions */}
          <section className="px-5">
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={onGoToScan}
                className="flex items-center justify-center gap-2 bg-secondary-container/20 dark:bg-on-secondary-container/20 text-on-secondary-container dark:text-secondary-fixed py-4 rounded-xl border border-dashed border-secondary-container shadow-sm active:scale-95 transition-all text-xs font-bold leading-none cursor-pointer hover:bg-secondary-container/30"
              >
                <Scan size={18} className="text-primary dark:text-inverse-primary" />
                <span>Escanear Código</span>
              </button>
              <button
                onClick={onGoToScan}
                className="flex items-center justify-center gap-2 bg-secondary-container/20 dark:bg-on-secondary-container/20 text-on-secondary-container dark:text-secondary-fixed py-4 rounded-xl border border-dashed border-secondary-container shadow-sm active:scale-95 transition-all text-xs font-bold leading-none cursor-pointer hover:bg-secondary-container/30"
              >
                <Scan size={18} className="text-primary dark:text-inverse-primary" />
                <span>Tirar Foto</span>
              </button>
            </div>
          </section>

          {/* Today's Best Deals Carousel */}
          <section className="space-y-3">
            <div className="flex items-center justify-between px-5">
              <div className="flex items-center gap-1.5">
                <Sparkles size={16} className="text-amber-500 fill-amber-500" />
                <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100">Melhores Ofertas do Dia</h2>
              </div>
              <button
                onClick={() => setSearchQuery('Leite')}
                className="text-xs text-primary dark:text-inverse-primary font-bold tracking-tight hover:underline cursor-pointer"
              >
                Ver Todos
              </button>
            </div>

            <div className="flex overflow-x-auto gap-4 px-5 no-scrollbar pb-3">
              {bestDeals.map((deal) => (
                <div
                  key={deal.id}
                  onClick={() => clickDeal(deal.productRef)}
                  className="min-w-[160px] w-[160px] bg-surface-container-lowest dark:bg-surface-container-low rounded-2xl shadow-[0px_4px_12px_rgba(0,0,0,0.03)] overflow-hidden flex flex-col border border-outline-variant/20 hover:border-primary-container transition-all cursor-pointer group"
                >
                  <div className="relative h-28 w-full flex items-center justify-center">
                    {(() => { const { emoji, bg } = getCategoryStyle((deal as any).category ?? ''); return (
                      <div className={`w-16 h-16 rounded-2xl ${bg} flex items-center justify-center text-4xl group-hover:scale-105 transition-transform duration-200`}>{emoji}</div>
                    ); })()}
                    <div className="absolute top-2 right-2 bg-emerald-500 text-white px-2 py-0.5 rounded-full font-bold text-[9px] tracking-tight">
                      {deal.discount}
                    </div>
                  </div>
                  <div className="p-3 flex flex-col flex-grow">
                    <p className="font-semibold text-xs text-slate-700 dark:text-slate-200 truncate">{deal.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-0.5">{deal.size}</p>
                    <div className="mt-2 pt-1 border-t border-outline-variant/20 flex items-baseline gap-1.5">
                      <span className="font-bold text-sm text-primary dark:text-inverse-primary">R${deal.currentPrice.toFixed(2)}</span>
                      <span className="text-[10px] text-slate-400 line-through">R${deal.strikePrice.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Frequently Purchased */}
          <section className="px-5 space-y-3">
            <h2 className="font-bold text-base text-slate-800 dark:text-slate-100">Comprados Frequentemente</h2>
            <div className="grid grid-cols-2 gap-4">
              {frequentlyPurchased.map((item) => (
                <div
                  key={item.id}
                  className="bg-surface-container-lowest dark:bg-surface-container-low rounded-2xl p-4 flex flex-col justify-between border border-outline-variant/30 hover:border-secondary-container dark:hover:border-primary-container transition-all shadow-[0px_4px_12px_rgba(0,0,0,0.02)] relative overflow-hidden group"
                >
                  <div className="flex justify-between items-start">
                    <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-xl shadow-inner border border-outline-variant/10">
                      {item.icon}
                    </div>
                    {/* Add checklist button */}
                    <button
                      onClick={() => {
                        onAddToList({
                          name: item.name,
                          size: item.size,
                          category: item.id === 'freq_1' ? 'Frios e Laticínios' : 'Hortifruti',

                          price: item.price,
                          imageUrl: '',
                        });
                        triggerAddedFeedback(item.name);
                      }}
                      className="p-1 text-slate-400 hover:text-primary dark:hover:text-inverse-primary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full cursor-pointer transition-colors"
                      title="Adicionar à lista"
                    >
                      <PlusCircle size={20} />
                    </button>
                  </div>

                  <div className="mt-4">
                    <h3 className="font-bold text-xs text-slate-800 dark:text-slate-100">{item.name}</h3>
                    <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 mt-0.5">{item.size}</p>
                  </div>

                  <div className="flex justify-between items-center mt-3 pt-2 border-t border-outline-variant/10">
                    <span className="font-bold text-xs text-primary dark:text-inverse-primary">R${item.price.toFixed(2)}</span>
                    <span className="text-[9px] text-primary dark:text-inverse-primary font-bold uppercase tracking-wider bg-secondary-container/20 dark:bg-on-secondary-container/20 px-1.5 py-0.5 rounded-full">Popular</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Searches */}
          <section className="px-5 space-y-3">
            <h2 className="font-bold text-base text-slate-800 dark:text-slate-100">Buscas Recentes</h2>
            <div className="space-y-2">
              {recentSearches.map((term, idx) => (
                <div
                  key={idx}
                  onClick={() => setSearchQuery(term)}
                  className="flex items-center justify-between p-3.5 bg-surface-container-lowest dark:bg-surface-container-low border border-outline-variant/20 hover:border-outline-variant rounded-xl cursor-pointer active:scale-[0.99] transition-all shadow-[0px_2px_4px_rgba(0,0,0,0.015)]"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-slate-300">🔍</span>
                    <span className="text-slate-600 dark:text-slate-300 font-medium text-xs md:text-sm">{term}</span>
                  </div>
                  <ChevronRight size={14} className="text-slate-300" />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
