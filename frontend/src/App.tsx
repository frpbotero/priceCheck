import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { AppTab, Product, ListItem } from './types';
import HomeTab from './components/HomeTab';
import ListsTab from './components/ListsTab';
import MapTab from './components/MapTab';
import StatsTab from './components/StatsTab';
import ScanTab from './components/ScanTab';
import PriceHistoryView from './components/PriceHistoryView';
import BottomNavBar from './components/BottomNavBar';
import AuthScreen from './components/AuthScreen';
import { Menu, BellRing, Bell, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from './components/ui/Toast';
import { isSupabaseConfigured, supabase } from './lib/supabaseClient';
import { listsService } from './services/lists.service';

export default function App() {
 const { notify } = useToast();
 const [session, setSession] = useState<Session | null>(null);
 const [authLoading, setAuthLoading] = useState(true);
 const [activeTab, setActiveTab] = useState<AppTab>(AppTab.Home);
 const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
 const [listItems, setListItems] = useState<ListItem[]>([]);
 const [activeListId, setActiveListId] = useState<string | null>(null);
 const [swappedAlts, setSwappedAlts] = useState<string[]>([]);
 const [notificationsEnabled, setNotificationsEnabled] = useState(true);

 useEffect(() => {
 if (!isSupabaseConfigured) {
 setAuthLoading(false);
 return;
 }

 supabase.auth.getSession().then(({ data }) => {
 setSession(data.session);
 setAuthLoading(false);
 });

 const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
 setSession(nextSession);
 setAuthLoading(false);
 });

 return () => data.subscription.unsubscribe();
 }, []);

 const handleLogout = async () => {
 const { error } = await supabase.auth.signOut();
 if (error) {
 notify(error.message, 'error');
 return;
 }
 notify('Saiu com sucesso.', 'success');
 setSelectedProduct(null);
 setActiveTab(AppTab.Home);
 };


 useEffect(() => {
 if (!session) {
 setActiveListId(null);
 setListItems([]);
 return;
 }

 let cancelled = false;

 async function loadActiveList() {
 try {
 const lists = await listsService.list();
 const activeList = lists[0] ?? await listsService.create('Weekly Essentials');
 const items = await listsService.getItems(activeList.id);
 if (!cancelled) {
 setActiveListId(activeList.id);
 setListItems(items);
 }
 } catch (error) {
 if (!cancelled) {
 notify(error instanceof Error ? error.message : 'Não foi possível carregar a lista de compras.', 'error');
 }
 }
 }

 loadActiveList();

 return () => {
 cancelled = true;
 };
 }, [session, notify]);

 const ensureActiveList = async (): Promise<string> => {
 if (activeListId) return activeListId;
 const list = await listsService.create('Weekly Essentials');
 setActiveListId(list.id);
 return list.id;
 };

 // Toggle checklist checkbox items state
 const handleToggleItem = async (id: string) => {
 if (!activeListId) return;
 const current = listItems.find((item) => item.id === id);
 if (!current) return;
 const nextChecked = !current.checked;

 setListItems((prev) =>
 prev.map((item) => (item.id === id ? { ...item, checked: nextChecked } : item))
 );

 try {
 const updated = await listsService.toggleItem(activeListId, id, nextChecked);
 setListItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
 } catch (error) {
 setListItems((prev) =>
 prev.map((item) => (item.id === id ? { ...item, checked: current.checked } : item))
 );
 notify(error instanceof Error ? error.message : 'Não foi possível atualizar o item.', 'error');
 }
 };

 // Delete item from list
 const handleDeleteItem = async (id: string) => {
 if (!activeListId) return;
 const previous = listItems;
 setListItems((prev) => prev.filter((item) => item.id !== id));

 try {
 await listsService.deleteItem(activeListId, id);
 } catch (error) {
 setListItems(previous);
 notify(error instanceof Error ? error.message : 'Não foi possível remover o item.', 'error');
 }
 };

 // Switch Premium Rice with Traditional Rice alternative (Screen 2 Switch Item function)
 const handleSwitchAlternative = async (itemId: string) => {
 if (!activeListId) return;

 try {
 const updated = await listsService.swapItem(activeListId, itemId);
 setListItems((prev) => prev.map((item) => (item.id === itemId ? updated : item)));
 setSwappedAlts((prev) => [...prev, itemId]);
 } catch (error) {
 notify(error instanceof Error ? error.message : 'Não foi possível trocar o item.', 'error');
 }
 };

 // Quick-add item from inputs or listings
 const handleAddItem = async (name: string, category = 'Geral') => {
 const listId = await ensureActiveList();
 const created = await listsService.addItem(listId, {
 name,
 size: 'Standard Unit',
 category,
 price: 0,
 });
 setListItems((prev) => [...prev, created]);
 };

 // Quick-add structured item with images from home clicks
 const handleAddStructuredItem = async (payload: { productId?: string; name: string; size: string; category: string; price: number; imageUrl: string }) => {
 try {
 const listId = await ensureActiveList();
 const created = await listsService.addItem(listId, {
 productId: payload.productId,
 name: payload.name,
 size: payload.size,
 category: payload.category,
 price: payload.price,
 });
 setListItems((prev) => [...prev, created]);
 } catch (error) {
 notify(error instanceof Error ? error.message : 'Não foi possível adicionar o produto à lista.', 'error');
 }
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
 const userEmail = session?.user.email ?? '';
 const userInitial = userEmail.charAt(0).toUpperCase() || 'U';

 if (authLoading) {
 return (
 <div className="min-h-screen bg-background text-on-surface flex items-center justify-center">
 <div className="w-10 h-10 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
 </div>
 );
 }

 if (!session) {
 return <AuthScreen />;
 }

 return (
 <div className="min-h-screen bg-background text-on-surface flex flex-col font-sans transition-colors duration-200">
 
 {/* Top Application Bar (Visual design templates) */}
 {!selectedProduct && activeTab !== AppTab.Scan && (
 <header className="sticky top-0 z-40 bg-surface-container-lowest hover:shadow-xs px-5 py-4 flex justify-between items-center h-16 border-b border-outline-variant/20 transition-colors">
 <div className="flex items-center gap-4.5">
 <button
 onClick={() => notify('Acesse o menu e configurações.', 'info')}
 className="p-1 rounded-full text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
 >
 <Menu size={20} />
 </button>
 <div className="flex items-center gap-1.5">
 <span className="font-extrabold text-xl font-display text-primary tracking-tight hover:scale-102 transition-transform select-none">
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
 ? 'bg-primary-container/15 text-primary border-primary-container/30 '
 : 'bg-surface-container-low text-slate-400 border-outline-variant/30'
 }`}
 title="Ativar/desativar alertas"
 >
 {notificationsEnabled ? <BellRing size={16} /> : <Bell size={16} />}
 {notificationsEnabled && (
 <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-error" />
 )}
 </button>
 <button
 onClick={handleLogout}
 className="p-1.5 rounded-xl border bg-surface-container-low text-slate-500 border-outline-variant/30 hover:text-error hover:border-error/30 transition-colors cursor-pointer"
 title="Sair"
 >
 <LogOut size={16} />
 </button>
 <div
 className="w-8 h-8 rounded-full bg-primary hover:bg-primary-container text-white flex items-center justify-center text-xs font-bold ring-2 ring-slate-100 select-none shadow-sm"
 title={userEmail}
 >
 {userInitial}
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
 onSelectCoffee={() => setActiveTab(AppTab.Home)}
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
