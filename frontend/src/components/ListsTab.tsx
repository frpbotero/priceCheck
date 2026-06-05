import { useState, useRef, FormEvent } from 'react';
import { ListItem } from '../types';
import { ACTIVE_LIST_ITEMS, IMAGES } from '../data';
import { Check, GripVertical, AlertTriangle, ArrowRightLeft, Sparkles, Plus, Scan, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from './ui/Toast';

interface ListsTabProps {
  listItems: ListItem[];
  onToggleItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onAddItem: (name: string) => void;
  onSwitchAlternative: (id: string) => void;
  onGoToScan: () => void;
}

export default function ListsTab({
  listItems,
  onToggleItem,
  onDeleteItem,
  onAddItem,
  onSwitchAlternative,
  onGoToScan,
}: ListsTabProps) {
  const { notify } = useToast();
  const [newItemText, setNewItemText] = useState('');
  const [switchedIds, setSwitchedIds] = useState<string[]>([]);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Expected values based on checklist items prices
  const currentTotal = listItems.reduce((acc, curr) => acc + curr.avgPrice, 0);
  const bestTotal = listItems.reduce((acc, curr) => acc + curr.bestPrice, 0);
  const potentialSavings = currentTotal - bestTotal;

  // Handles adding item to checklist
  const handleAddNewItem = (e: FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    onAddItem(newItemText.trim());
    setNewItemText('');
  };

  // Handles swap alternative premium rice vs traditional rice
  const handleSwitchItem = (itemId: string) => {
    onSwitchAlternative(itemId);
    setSwitchedIds((prev) => [...prev, itemId]);
  };

  // Item containing alternative (Premium Rice Screen 2 style)
  const itemWithAlt = listItems.find((item) => item.alternative && !switchedIds.includes(item.id));

  return (
    <div className="w-full max-w-md mx-auto pt-4 pb-44 px-5">
      {/* Real-time alert banner (Screen 2 style) */}
      <section className="relative overflow-hidden rounded-2xl bg-amber-500 text-slate-900 p-4 shadow-[0px_8px_24px_rgba(245,158,11,0.15)] flex items-center gap-4 mb-6">
        <div className="absolute -right-4 -top-4 opacity-10">
          <span className="text-[100px] leading-none select-none">📉</span>
        </div>
        <div className="bg-slate-950 text-amber-500 rounded-full p-2.5 flex items-center justify-center shadow-md animate-bounce">
          <Sparkles size={16} className="fill-current" />
        </div>
        <div className="flex-1 z-10">
          <p className="font-bold text-[10px] uppercase tracking-widest text-slate-800/80 mb-0.5">Real-Time Sale Alert</p>
          <h2 className="font-bold text-base text-slate-950">Coffee is 28% cheaper today!</h2>
        </div>
      </section>

      {/* Alternative Recommendation comparison Card (Premium Rice Screen 2 style) */}
      <AnimatePresence>
        {itemWithAlt && itemWithAlt.alternative && (
          <motion.section
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <ArrowRightLeft size={16} className="text-primary dark:text-inverse-primary" />
                <span>Alternative Recommendation</span>
              </h3>
              <span className="text-xs text-primary dark:text-inverse-primary font-bold">Best Deal</span>
            </div>

            <div className="bg-surface-container-lowest dark:bg-surface-container-low rounded-2xl p-4 border border-outline-variant/30 shadow-[0px_4px_12px_rgba(0,0,0,0.03)]">
              <div className="grid grid-cols-2 gap-4 relative">
                {/* Visual Connector center line details matching layout */}
                <div className="absolute left-1/2 top-[40%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 pointer-events-none z-10 bg-surface-container-lowest dark:bg-surface-container-low py-1">
                  <div className="w-[1px] h-6 bg-outline-variant/20"></div>
                  <ArrowRightLeft size={12} className="text-slate-400" />
                  <div className="w-[1px] h-6 bg-outline-variant/20"></div>
                </div>

                {/* Selected premium bag */}
                <div className="space-y-2 pr-2">
                  <span className="font-bold text-[9px] text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Selected</span>
                  <div className="h-20 w-full rounded-xl bg-slate-50 dark:bg-slate-900/40 p-1 overflow-hidden flex items-center justify-center">
                    <img
                      src={itemWithAlt.imageUrl}
                      alt={itemWithAlt.name}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full object-contain mix-blend-multiply dark:mix-blend-normal"
                    />
                  </div>
                  <p className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate">{itemWithAlt.name}</p>
                  <p className="text-slate-500 dark:text-slate-400 text-xs font-semibold">${itemWithAlt.avgPrice.toFixed(2)}</p>
                </div>

                {/* Alternate Traditional bag */}
                <div className="space-y-2 pl-6">
                  <span className="font-bold text-[9px] text-primary dark:text-inverse-primary uppercase tracking-wider block">Alternative</span>
                  <div className="h-20 w-full rounded-xl bg-slate-50 dark:bg-slate-900/40 p-1 overflow-hidden flex items-center justify-center">
                    <img
                      src={itemWithAlt.alternative.imageUrl}
                      alt={itemWithAlt.alternative.name}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full object-contain mix-blend-multiply dark:mix-blend-normal"
                    />
                  </div>
                  <p className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate">{itemWithAlt.alternative.name}</p>
                  <p className="text-primary dark:text-inverse-primary text-xs font-bold">${itemWithAlt.alternative.price.toFixed(2)}</p>
                </div>
              </div>

              {/* Savings switch container */}
              <div className="mt-4 pt-3 border-t border-outline-variant/20 flex items-center justify-between">
                <span className="bg-secondary-container/20 text-on-secondary-container dark:text-secondary-fixed-dim px-3 py-1 rounded-full text-[10px] font-bold">
                  Potential Savings: ${itemWithAlt.alternative.savings.toFixed(2)}
                </span>
                <button
                  onClick={() => handleSwitchItem(itemWithAlt.id)}
                  className="bg-primary hover:bg-primary-container text-white text-xs font-bold px-4 py-2 rounded-xl transition-all active:scale-95 cursor-pointer flex items-center gap-1 shadow-sm"
                >
                  <ArrowRightLeft size={12} />
                  <span>Switch Item</span>
                </button>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Shopping Checklist (Weekly Essentials stats design screen 2 & screen 7) */}
      <section className="space-y-3 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Weekly Essentials</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Checked items represent active pantry reserve</p>
          </div>
          <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300">
            {listItems.length} {listItems.length === 1 ? 'Item' : 'Items'}
          </span>
        </div>

        {/* Dynamic Checklist Rows */}
        <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1 no-scrollbar" ref={scrollContainerRef}>
          {listItems.map((item) => (
            <div
              key={item.id}
              className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all duration-200 ${
                item.checked
                  ? 'bg-slate-50 border-outline-variant/10 dark:bg-surface-container-low dark:border-outline-variant/5'
                  : 'bg-surface-container-lowest border-outline-variant/20 dark:bg-surface-container-low dark:border-outline-variant/20 shadow-[0px_4px_12px_rgba(0,0,0,0.02)]'
              }`}
            >
              {/* Box controller */}
              <button
                onClick={() => onToggleItem(item.id)}
                className={`w-6 h-6 rounded-lg flex items-center justify-center border-2 transition-colors cursor-pointer ${
                  item.checked
                    ? 'bg-primary border-primary text-white'
                    : 'border-slate-300 dark:border-slate-600 hover:border-primary'
                }`}
              >
                {item.checked && <Check size={14} className="stroke-[3]" />}
              </button>

              {/* Product Mini-image */}
              <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-slate-900/50 p-1 flex items-center justify-center overflow-hidden flex-shrink-0">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="max-h-full max-w-full object-contain mix-blend-multiply dark:mix-blend-normal"
                />
              </div>

              {/* Name Details */}
              <div className="flex-1 min-w-0" onClick={() => onToggleItem(item.id)}>
                <p
                  className={`font-semibold text-sm transition-all truncate ${
                    item.checked ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {item.name}
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-tight truncate">{item.size}</p>
              </div>

              {/* Prices layout matching Screen 7 */}
              <div className="text-right flex flex-col items-end gap-0.5">
                <span className="text-[10px] text-slate-400 dark:text-slate-500 line-through">${item.avgPrice.toFixed(2)}</span>
                <span className="text-xs font-bold text-primary dark:text-inverse-primary">${item.bestPrice.toFixed(2)}</span>
              </div>

              {/* Pull handle styling */}
              <button
                onClick={() => onDeleteItem(item.id)}
                className="text-slate-350 hover:text-rose-500 transition-colors p-1 rounded-md cursor-pointer"
                title="Remove item"
              >
                <GripVertical size={16} />
              </button>
            </div>
          ))}

          {listItems.length === 0 && (
            <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-xs">
              <ShoppingBag size={24} className="mx-auto mb-1 text-slate-300" />
              Your list is empty. Add items above or tap popular deals!
            </div>
          )}
        </div>
      </section>

      {/* Search / Quick Add (Screen 2 pattern) */}
      <form onSubmit={handleAddNewItem} className="relative mt-4">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
          <Plus size={20} />
        </span>
        <input
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          className="w-full pl-12 pr-12 py-3.5 bg-surface-container-lowest dark:bg-surface-container-low border border-outline-variant/30 rounded-xl focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium text-sm text-slate-800 dark:text-slate-100 shadow-sm"
          placeholder="Add an item to your list..."
          type="text"
        />
        <button
          type="button"
          onClick={onGoToScan}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-primary dark:text-inverse-primary hover:bg-slate-100 dark:hover:bg-slate-850 p-1.5 rounded-lg cursor-pointer transition-colors"
          title="Scan barcode"
        >
          <Scan size={18} />
        </button>
      </form>

      {/* Floating savings bar card on bottom (Screen 7 style) */}
      <div className="fixed bottom-[94px] left-5 right-5 z-45">
        <div className="bg-primary text-white p-4 rounded-2xl shadow-[0px_8px_24px_rgba(0,105,72,0.2)] border border-[#6cf8bb]/10">
          <div className="grid grid-cols-2 gap-2 mb-3 border-b border-white/10 pb-3">
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-[#a0ffe2] opacity-95">Expected Cost</span>
              <span className="font-bold text-xl">${currentTotal.toFixed(2)}</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-[#a0ffe2] opacity-95">Best Available</span>
              <span className="font-bold text-xl text-secondary-container">${bestTotal.toFixed(2)}</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-[#a0ffe2]">
              <span className="text-amber-300">★</span>
              <span className="font-bold leading-none">Potential Savings: ${potentialSavings.toFixed(2)}</span>
            </div>
            <button
              type="button"
              onClick={() => notify(`Shopping Route optimized! Total savings of $${potentialSavings.toFixed(2)} achieved across your stores.`, 'success')}
              className="bg-secondary-container text-[#002113] active:bg-secondary active:scale-95 hover:bg-secondary transition-all px-4 py-2 rounded-full font-bold text-xs shadow-md cursor-pointer select-none"
            >
              Shop with List
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
