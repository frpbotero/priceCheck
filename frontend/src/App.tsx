import { useState } from 'react';
import { AppTab, Product, ListItem } from './types';
import { ACTIVE_LIST_ITEMS, INITIAL_PRODUCTS, IMAGES } from './data';
import HomeTab from './components/HomeTab';
import ListsTab from './components/ListsTab';
import MapTab from './components/MapTab';
import StatsTab from './components/StatsTab';
import ScanTab from './components/ScanTab';
import PriceHistoryView from './components/PriceHistoryView';
import BottomNavBar from './components/BottomNavBar';
import { Menu, User, Sparkles, BellRing, Bell, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from './components/ui/Toast';

export default function App() {
  const { notify } = useToast();
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.Home);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [listItems, setListItems] = useState<ListItem[]>(ACTIVE_LIST_ITEMS);
  const [swappedAlts, setSwappedAlts] = useState<string[]>([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Toggle checklist checkbox items state
  const handleToggleItem = (id: string) => {
    setListItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  // Delete item from list
  const handleDeleteItem = (id: string) => {
    setListItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Switch Premium Rice with Traditional Rice alternative (Screen 2 Switch Item function)
  const handleSwitchAlternative = (itemId: string) => {
    setListItems((prev) =>
      prev.map((item) => {
        if (item.id === itemId && item.alternative) {
          return {
            ...item,
            name: item.alternative.name,
            bestPrice: item.alternative.price,
            avgPrice: item.alternative.price + 1.2, // Adjust avg dynamically
            alternative: undefined, // Clear so recommendation goes away
          };
        }
        return item;
      })
    );
    setSwappedAlts((prev) => [...prev, itemId]);
  };

  // Quick-add item from inputs or listings
  const handleAddItem = (name: string) => {
    const newItem: ListItem = {
      id: `custom_item_${Date.now()}`,
      name,
      size: 'Standard Unit',
      category: 'General',
      avgPrice: 9.80,
      bestPrice: 7.20,
      checked: false,
      imageUrl: IMAGES.staplePackKitchen,
    };
    setListItems((prev) => [...prev, newItem]);
  };

  // Quick-add structured item with images from home clicks
  const handleAddStructuredItem = (payload: { name: string; size: string; category: string; price: number; imageUrl: string }) => {
    const newItem: ListItem = {
      id: `structured_item_${Date.now()}`,
      name: payload.name,
      size: payload.size,
      category: payload.category,
      avgPrice: payload.price + (payload.price * 0.15), // Simulate base average price
      bestPrice: payload.price,
      checked: false,
      imageUrl: payload.imageUrl,
    };
    setListItems((prev) => [...prev, newItem]);
  };

  // Handles dynamic functional barcode scan completions
  const handleScanCompleted = (scannedProduct: Product) => {
    setSelectedProduct(scannedProduct);
    setActiveTab(AppTab.Home);
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
  };

  const listsCount = listItems.filter((i) => !i.checked).length;

  return (
    <div className="min-h-screen bg-background dark:bg-on-background/5 text-on-surface flex flex-col font-sans transition-colors duration-200">
      
      {/* Top Application Bar (Visual design templates) */}
      {!selectedProduct && activeTab !== AppTab.Scan && (
        <header className="sticky top-0 z-40 bg-surface-container-lowest dark:bg-surface-container hover:shadow-xs px-5 py-4 flex justify-between items-center h-16 border-b border-outline-variant/20 transition-colors">
          <div className="flex items-center gap-4.5">
            <button
              onClick={() => notify('Access menu and configurations via Settings.', 'info')}
              className="p-1 rounded-full text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl font-display text-primary dark:text-inverse-primary tracking-tight hover:scale-102 transition-transform select-none">
                PriceCheck
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-ping" />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
              className={`p-1.5 rounded-xl border transition-colors cursor-pointer relative ${
                notificationsEnabled
                  ? 'bg-primary-container/15 text-primary border-primary-container/30 dark:bg-primary-container/10 dark:border-primary-container/20'
                  : 'bg-surface-container-low text-slate-400 border-outline-variant/30'
              }`}
              title="Toggle Notification alerts"
            >
              {notificationsEnabled ? <BellRing size={16} /> : <Bell size={16} />}
              {notificationsEnabled && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-error" />
              )}
            </button>
            <div className="w-8 h-8 rounded-full bg-primary hover:bg-primary-container text-white flex items-center justify-center text-xs font-bold ring-2 ring-slate-100 dark:ring-slate-800 select-none shadow-sm">
              PC
            </div>
          </div>
        </header>
      )}

      {/* Main Multi-screen layout render container */}
      <main className="flex-1 w-full flex flex-col relative overflow-x-hidden">
        {selectedProduct ? (
          <PriceHistoryView
            product={selectedProduct}
            onBack={() => setSelectedProduct(null)}
            onAddProductToList={handleAddStructuredItem}
          />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="flex-1 w-full"
            >
              {activeTab === AppTab.Home && (
                <HomeTab
                  onSelectProduct={handleSelectProduct}
                  onAddToList={handleAddStructuredItem}
                  onGoToScan={() => setActiveTab(AppTab.Scan)}
                />
              )}
              {activeTab === AppTab.Lists && (
                <ListsTab
                  listItems={listItems}
                  onToggleItem={handleToggleItem}
                  onDeleteItem={handleDeleteItem}
                  onAddItem={handleAddItem}
                  onSwitchAlternative={handleSwitchAlternative}
                  onGoToScan={() => setActiveTab(AppTab.Scan)}
                />
              )}
              {activeTab === AppTab.Scan && (
                <ScanTab onScanCompleted={handleScanCompleted} />
              )}
              {activeTab === AppTab.Network && (
                <MapTab />
              )}
              {activeTab === AppTab.Stats && (
                <StatsTab
                  onSelectCoffee={() => {
                    const coffee = INITIAL_PRODUCTS.find((p) => p.name.includes('Coffee'));
                    if (coffee) setSelectedProduct(coffee);
                  }}
                />
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* Persistent global bottom bar controller */}
      {!selectedProduct && (
        <BottomNavBar
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          listsCount={listsCount}
        />
      )}
    </div>
  );
}
