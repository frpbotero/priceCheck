import { useState, useRef, FormEvent, useCallback, useEffect, type KeyboardEvent } from 'react';
import { ListItem } from '../types';
import { Check, Trash2, AlertTriangle, ArrowRightLeft, Sparkles, Plus, Scan, ShoppingBag, Minus, X, Clock } from 'lucide-react';
import { getCategoryStyle } from '../lib/categoryIcons';
import { searchProducts, type ProductSuggestion } from '../data/productSuggestions';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from './ui/Toast';
import { api } from '../lib/apiClient';

interface ListsTabProps {
 listItems: ListItem[];
 quantities: Record<string, number>;
 onQuantityChange: (id: string, qty: number) => void;
 onToggleItem: (id: string) => void;
 onDeleteItem: (id: string) => void;
 onAddItem: (name: string, category?: string) => Promise<void>;
 onSwitchAlternative: (id: string) => void;
 onGoToScan: () => void;
 onSelectProductById: (productId: string) => void;
}

export default function ListsTab({
 listItems,
 quantities,
 onQuantityChange,
 onToggleItem,
 onDeleteItem,
 onAddItem,
 onSwitchAlternative,
 onGoToScan,
 onSelectProductById,
}: ListsTabProps) {
 const { notify } = useToast();
 const [showPersonalShopperModal, setShowPersonalShopperModal] = useState(false);
 const [newItemText, setNewItemText] = useState('');
 const [addingItem, setAddingItem] = useState(false);
 const [switchedIds, setSwitchedIds] = useState<string[]>([]);
 const [suggestions, setSuggestions] = useState<ProductSuggestion[]>([]);
 const [activeSuggestion, setActiveSuggestion] = useState(-1);
 const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
 const scrollContainerRef = useRef<HTMLDivElement>(null);
 const inputRef = useRef<HTMLInputElement>(null);
 const dropdownRef = useRef<HTMLDivElement>(null);

 const getQty = (id: string) => quantities[id] ?? 1;

 const adjustQty = (id: string, delta: number) => {
   onQuantityChange(id, Math.max(1, getQty(id) + delta));
 };

 // Totals: bestPrice (menor preço) and avgPrice (preço médio de mercado), both × quantity
 const bestTotal = listItems.reduce((acc, item) => acc + item.bestPrice * getQty(item.id), 0);
 const marketTotal = listItems.reduce((acc, item) => acc + item.avgPrice * getQty(item.id), 0);
 const savings = Math.max(0, marketTotal - bestTotal);

 // Real-time price drop alert: find first item with >20% savings vs average
 const alertItem = listItems.find(
   (item) => item.bestPrice > 0 && item.avgPrice > 0 &&
     (item.avgPrice - item.bestPrice) / item.avgPrice > 0.20
 ) ?? null;
 const alertPct = alertItem
   ? Math.round(((alertItem.avgPrice - alertItem.bestPrice) / alertItem.avgPrice) * 100)
   : 0;

 const closeSuggestions = useCallback(() => {
 setSuggestions([]);
 setActiveSuggestion(-1);
 }, []);

 const selectSuggestion = useCallback((s: ProductSuggestion) => {
 setNewItemText(s.name);
 setSelectedCategory(s.category);
 closeSuggestions();
 inputRef.current?.focus();
 }, [closeSuggestions]);

 // Close dropdown on outside click
 useEffect(() => {
 const handler = (e: MouseEvent) => {
   if (
     dropdownRef.current && !dropdownRef.current.contains(e.target as Node) &&
     inputRef.current && !inputRef.current.contains(e.target as Node)
   ) closeSuggestions();
 };
 document.addEventListener('mousedown', handler);
 return () => document.removeEventListener('mousedown', handler);
 }, [closeSuggestions]);

 const handleInputChange = (value: string) => {
 setNewItemText(value);
 setSelectedCategory(undefined);
 setSuggestions(value.length >= 1 ? searchProducts(value) : []);
 setActiveSuggestion(-1);
 };

 const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
 if (!suggestions.length) return;
 if (e.key === 'ArrowDown') {
   e.preventDefault();
   setActiveSuggestion((i) => Math.min(i + 1, suggestions.length - 1));
 } else if (e.key === 'ArrowUp') {
   e.preventDefault();
   setActiveSuggestion((i) => Math.max(i - 1, -1));
 } else if (e.key === 'Enter' && activeSuggestion >= 0) {
   e.preventDefault();
   selectSuggestion(suggestions[activeSuggestion]);
 } else if (e.key === 'Escape') {
   closeSuggestions();
 }
 };

 const handleAddNewItem = async (e: FormEvent) => {
 e.preventDefault();
 if (!newItemText.trim() || addingItem) return;
 closeSuggestions();
 setAddingItem(true);
 try {
 await onAddItem(newItemText.trim(), selectedCategory);
 setNewItemText('');
 setSelectedCategory(undefined);
 } catch (error) {
 notify(error instanceof Error ? error.message : 'Não foi possível adicionar o item.', 'error');
 } finally {
 setAddingItem(false);
 }
 };

 const handleSwitchItem = (itemId: string) => {
 onSwitchAlternative(itemId);
 setSwitchedIds((prev) => [...prev, itemId]);
 };

 const handleItemClick = (item: ListItem) => {
   if (!item.productId) {
     notify('Produto sem dados de preço disponíveis.', 'info');
     return;
   }
   onSelectProductById(item.productId);
 };

 const itemWithAlt = listItems.find((item) => item.alternative && !switchedIds.includes(item.id));

 return (
 <>
 <div className="w-full max-w-md mx-auto pt-4 pb-64 px-5">
 {/* Real-time alert banner */}
 {alertItem && (
 <section className="relative overflow-hidden rounded-2xl bg-amber-500 text-slate-900 p-4 shadow-[0px_8px_24px_rgba(245,158,11,0.15)] flex items-center gap-4 mb-6">
 <div className="absolute -right-4 -top-4 opacity-10">
 <span className="text-[100px] leading-none select-none">📉</span>
 </div>
 <div className="bg-slate-950 text-amber-500 rounded-full p-2.5 flex items-center justify-center shadow-md animate-bounce">
 <Sparkles size={16} className="fill-current" />
 </div>
 <div className="flex-1 z-10">
 <p className="font-bold text-[10px] uppercase tracking-widest text-slate-800/80 mb-0.5">Alerta de Promoção em Tempo Real</p>
 <h2 className="font-bold text-base text-slate-950">{alertItem.name} está {alertPct}% mais barato! Melhor: R${alertItem.bestPrice.toFixed(2)}</h2>
 </div>
 </section>
 )}

 {/* Alternative Recommendation comparison Card */}
 <AnimatePresence>
 {itemWithAlt && itemWithAlt.alternative && (
 <motion.section
 initial={{ opacity: 0, height: 0 }}
 animate={{ opacity: 1, height: 'auto' }}
 exit={{ opacity: 0, height: 0 }}
 className="mb-6 space-y-3"
 >
 <div className="flex items-center justify-between">
 <h3 className="font-bold text-base text-slate-800 flex items-center gap-1.5">
 <ArrowRightLeft size={16} className="text-primary" />
 <span>Recomendação Alternativa</span>
 </h3>
 <span className="text-xs text-primary font-bold">Melhor Oferta</span>
 </div>

 <div className="bg-surface-container-lowest rounded-2xl p-4 border border-outline-variant/30 shadow-[0px_4px_12px_rgba(0,0,0,0.03)]">
 <div className="grid grid-cols-2 gap-4 relative">
 <div className="absolute left-1/2 top-[40%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 pointer-events-none z-10 bg-surface-container-lowest py-1">
 <div className="w-[1px] h-6 bg-outline-variant/20"></div>
 <ArrowRightLeft size={12} className="text-slate-400" />
 <div className="w-[1px] h-6 bg-outline-variant/20"></div>
 </div>

 <div className="space-y-2 pr-2">
   <span className="font-bold text-[9px] text-slate-400 uppercase tracking-wider block">Selecionado</span>
   {(() => { const { emoji, bg } = getCategoryStyle(itemWithAlt.category); return (
     <div className={`h-20 w-full rounded-xl ${bg} flex items-center justify-center text-5xl select-none`}>{emoji}</div>
   ); })()}
   <p className="font-bold text-xs text-slate-800 truncate">{itemWithAlt.name}</p>
   <p className="text-slate-500 text-xs font-semibold">R${itemWithAlt.avgPrice.toFixed(2)}</p>
 </div>

 <div className="space-y-2 pl-6">
   <span className="font-bold text-[9px] text-primary uppercase tracking-wider block">Alternativa</span>
   {(() => { const { emoji, bg } = getCategoryStyle(itemWithAlt.category); return (
     <div className={`h-20 w-full rounded-xl ${bg} flex items-center justify-center text-5xl select-none`}>{emoji}</div>
   ); })()}
   <p className="font-bold text-xs text-slate-800 truncate">{itemWithAlt.alternative.name}</p>
   <p className="text-primary text-xs font-bold">R${itemWithAlt.alternative.price.toFixed(2)}</p>
 </div>
 </div>

 <div className="mt-4 pt-3 border-t border-outline-variant/20 flex items-center justify-between">
 <span className="bg-secondary-container/20 text-on-secondary-container px-3 py-1 rounded-full text-[10px] font-bold">
 Economia Potencial: R${itemWithAlt.alternative.savings.toFixed(2)}
 </span>
 <button
 onClick={() => handleSwitchItem(itemWithAlt.id)}
 className="bg-primary hover:bg-primary-container text-white text-xs font-bold px-4 py-2 rounded-xl transition-all active:scale-95 cursor-pointer flex items-center gap-1 shadow-sm"
 >
 <ArrowRightLeft size={12} />
 <span>Trocar Item</span>
 </button>
 </div>
 </div>
 </motion.section>
 )}
 </AnimatePresence>

 {/* Search / Quick Add */}
 <form onSubmit={handleAddNewItem} className="mb-6 space-y-2">
 <div className="relative flex items-center gap-2">
 <div className="relative flex-1">
 <span className="absolute left-4 top-1/2 -translate-y-1/2 text-outline pointer-events-none z-10">
 <Plus size={20} />
 </span>
 <input
 ref={inputRef}
 value={newItemText}
 onChange={(e) => handleInputChange(e.target.value)}
 onKeyDown={handleKeyDown}
 className="w-full pl-12 pr-4 py-3.5 bg-surface-container-lowest border border-outline-variant/30 rounded-xl focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-outline font-medium text-sm text-on-surface shadow-sm"
 placeholder="Adicionar um item à lista..."
 type="text"
 autoComplete="off"
 />
 {/* Autocomplete dropdown */}
 <AnimatePresence>
 {suggestions.length > 0 && (
   <motion.div
     ref={dropdownRef}
     initial={{ opacity: 0, y: -6 }}
     animate={{ opacity: 1, y: 0 }}
     exit={{ opacity: 0, y: -6 }}
     transition={{ duration: 0.12 }}
     className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-outline-variant/30 rounded-xl shadow-[0px_8px_24px_rgba(0,0,0,0.10)] overflow-hidden z-50"
   >
     {suggestions.map((s, i) => {
       const { emoji, bg } = getCategoryStyle(s.category);
       return (
         <button
           key={s.name}
           type="button"
           onMouseDown={(e) => { e.preventDefault(); selectSuggestion(s); }}
           className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer ${
             i === activeSuggestion
               ? 'bg-primary/8'
               : 'hover:bg-slate-50'
           } ${i > 0 ? 'border-t border-outline-variant/10' : ''}`}
         >
           <span className={`w-7 h-7 rounded-lg ${bg} flex items-center justify-center text-base flex-shrink-0`}>
             {emoji}
           </span>
           <span className="flex-1 min-w-0">
             <span className="block text-sm font-medium text-slate-800 truncate">{s.name}</span>
             <span className="block text-[10px] text-slate-400 leading-tight">{s.category}</span>
           </span>
         </button>
       );
     })}
   </motion.div>
 )}
 </AnimatePresence>
 </div>
 {/* Submit button — just "+" */}
 <button
 type="submit"
 disabled={!newItemText.trim() || addingItem}
 className="h-[50px] w-[50px] bg-primary text-on-primary rounded-xl font-bold shadow-sm hover:bg-primary-container transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center flex-shrink-0"
 >
 {addingItem ? (
 <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
 ) : (
 <Plus size={20} />
 )}
 </button>
 <button
 type="button"
 onClick={onGoToScan}
 className="h-[50px] w-[50px] flex items-center justify-center text-primary border border-outline-variant/30 bg-surface-container-lowest rounded-xl hover:bg-surface-container-low cursor-pointer transition-colors flex-shrink-0"
 title="Escanear código de barras"
 >
 <Scan size={18} />
 </button>
 </div>
 </form>

 {/* Shopping Checklist */}
 <section className="space-y-3 mb-6">
 <div className="flex items-center justify-between">
 <div>
 <h3 className="font-bold text-lg text-slate-800">Itens Essenciais</h3>
 <p className="text-xs text-slate-400 mt-0.5">Itens marcados representam estoque ativo na despensa</p>
 </div>
 <span className="bg-slate-100 px-3 py-1 rounded-full text-xs font-bold text-slate-600">
 {listItems.length} {listItems.length === 1 ? 'Item' : 'Itens'}
 </span>
 </div>

 <div className="space-y-2 pr-1" ref={scrollContainerRef}>
 {listItems.map((item) => (
 <div
 key={item.id}
 className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all duration-200 ${
 item.checked
 ? 'bg-slate-50 border-outline-variant/10'
 : 'bg-surface-container-lowest border-outline-variant/20 shadow-[0px_4px_12px_rgba(0,0,0,0.02)]'
 }`}
 >
 {/* Checkbox */}
 <button
 onClick={() => onToggleItem(item.id)}
 className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center border-2 transition-colors cursor-pointer flex-shrink-0 ${
 item.checked
 ? 'bg-primary border-primary text-white'
 : 'border-slate-300 hover:border-primary'
 }`}
 >
 {item.checked && <Check size={14} className="stroke-[3]" />}
 </button>

 {/* Clickable: image + name/size → PriceHistoryView */}
 <div
   className="flex items-start gap-3 flex-1 min-w-0 cursor-pointer"
   onClick={() => handleItemClick(item)}
 >
   {(() => {
     const { emoji, bg } = getCategoryStyle(item.category);
     return (
       <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center flex-shrink-0 text-xl select-none`}>
         {emoji}
       </div>
     );
   })()}

   <div className="flex-1 min-w-0">
     <p className={`font-semibold text-sm transition-all truncate ${item.checked ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
       {item.name}
     </p>
     <p className="text-[10px] text-slate-400 leading-tight truncate">{item.size}</p>

     {/* Quantity stepper — second line */}
     <div
       className="flex items-center gap-1.5 mt-2"
       onClick={(e) => e.stopPropagation()}
     >
       <button
         onClick={() => adjustQty(item.id, -1)}
         disabled={getQty(item.id) <= 1}
         className="w-5 h-5 rounded-md border border-outline-variant/40 flex items-center justify-center text-slate-500 hover:border-primary hover:text-primary transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
       >
         <Minus size={10} />
       </button>
       <span className="text-xs font-bold text-slate-700 w-4 text-center tabular-nums">
         {getQty(item.id)}
       </span>
       <button
         onClick={() => adjustQty(item.id, 1)}
         className="w-5 h-5 rounded-md border border-outline-variant/40 flex items-center justify-center text-slate-500 hover:border-primary hover:text-primary transition-colors cursor-pointer"
       >
         <Plus size={10} />
       </button>
     </div>
   </div>
 </div>

 {/* Prices (multiplied by qty) */}
 <div className="text-right flex flex-col items-end gap-0.5 flex-shrink-0">
   {item.avgPrice > 0 && item.avgPrice !== item.bestPrice && (
     <span className="text-[10px] text-slate-400 line-through">
       R${(item.avgPrice * getQty(item.id)).toFixed(2)}
     </span>
   )}
   {item.bestPrice > 0 && (
     <span className="text-xs font-bold text-primary">
       R${(item.bestPrice * getQty(item.id)).toFixed(2)}
     </span>
   )}
 </div>

 {/* Delete */}
 <button
   onClick={() => onDeleteItem(item.id)}
   className="mt-0.5 text-slate-300 hover:text-rose-500 transition-colors p-1.5 rounded-lg cursor-pointer hover:bg-rose-50 flex-shrink-0"
   title="Remover item"
 >
   <Trash2 size={15} />
 </button>
 </div>
 ))}

 {listItems.length === 0 && (
 <div className="text-center py-8 text-slate-400 text-xs">
 <ShoppingBag size={24} className="mx-auto mb-1 text-slate-300" />
 Sua lista está vazia. Adicione itens acima ou toque em ofertas populares!
 </div>
 )}
 </div>
 </section>

 {/* Floating savings bar — MENOR PREÇO vs PREÇO MÉDIO */}
 <div className="fixed bottom-[94px] left-5 right-5 z-45">
 <div className="bg-primary text-white p-4 rounded-2xl shadow-[0px_8px_24px_rgba(0,105,72,0.2)] border border-[#6cf8bb]/10">
 <div className="grid grid-cols-2 gap-2 mb-3 border-b border-white/10 pb-3">
 <div className="flex flex-col">
 <span className="text-[10px] font-semibold uppercase tracking-widest text-[#a0ffe2] opacity-95">Menor Preço</span>
 <span className="font-bold text-xl">R${bestTotal.toFixed(2)}</span>
 </div>
 <div className="flex flex-col items-end">
 <span className="text-[10px] font-semibold uppercase tracking-widest text-[#a0ffe2] opacity-95">Preço Médio</span>
 <span className="font-bold text-xl text-secondary-container">R${marketTotal.toFixed(2)}</span>
 </div>
 </div>
 <div className="flex items-center justify-between">
 <div className="flex items-center gap-1.5 text-xs text-[#a0ffe2]">
 <span className="text-amber-300">★</span>
 <span className="font-bold leading-none">Economia vs Mercado: R${savings.toFixed(2)}</span>
 </div>
 <button
 type="button"
 onClick={() => {
   setShowPersonalShopperModal(true);
   api.post('/events', { event_name: 'personal_shopper_interest' }).catch(() => {});
 }}
 className="bg-secondary-container text-[#002113] active:bg-secondary active:scale-95 hover:bg-secondary transition-all px-4 py-2 rounded-full font-bold text-xs shadow-md cursor-pointer select-none"
 >
 Comprar com Lista
 </button>
 </div>
 </div>
 </div>
 </div>

 {/* Modal Personal Shopper */}
 <AnimatePresence>
   {showPersonalShopperModal && (
     <motion.div
       initial={{ opacity: 0 }}
       animate={{ opacity: 1 }}
       exit={{ opacity: 0 }}
       className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm"
       onClick={() => setShowPersonalShopperModal(false)}
     >
       <motion.div
         initial={{ y: 80, opacity: 0 }}
         animate={{ y: 0, opacity: 1 }}
         exit={{ y: 80, opacity: 0 }}
         transition={{ type: 'spring', stiffness: 340, damping: 30 }}
         className="w-full max-w-md bg-white rounded-t-3xl p-6 pb-10 shadow-2xl"
         onClick={(e) => e.stopPropagation()}
       >
         <div className="flex justify-between items-start mb-4">
           <div className="flex items-center gap-2 text-primary">
             <Clock size={20} />
             <span className="text-xs font-bold uppercase tracking-widest">Em breve</span>
           </div>
           <button
             onClick={() => setShowPersonalShopperModal(false)}
             className="text-slate-400 hover:text-slate-600 transition-colors"
           >
             <X size={20} />
           </button>
         </div>
         <h2 className="text-lg font-bold text-slate-800 mb-2">Personal Shopper</h2>
         <p className="text-sm text-slate-600 leading-relaxed">
           Em breve você terá uma funcionalidade de Personal Shopper, onde buscamos o melhor preço e entregaremos para você em 4h.
         </p>
         <button
           onClick={() => setShowPersonalShopperModal(false)}
           className="mt-6 w-full bg-primary text-white font-bold py-3 rounded-2xl active:scale-95 transition-transform text-sm"
         >
           Entendi, aguardo!
         </button>
       </motion.div>
     </motion.div>
   )}
 </AnimatePresence>
 </>
 );
}
