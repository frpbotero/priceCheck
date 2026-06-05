import { AppTab } from '../types';
import { Home, ClipboardList, Scan, Users, LineChart } from 'lucide-react';
import { motion } from 'motion/react';

interface BottomNavBarProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  listsCount: number;
}

export default function BottomNavBar({ activeTab, onChangeTab, listsCount }: BottomNavBarProps) {
  const tabs = [
    { id: AppTab.Home, label: 'Home', icon: Home },
    { id: AppTab.Lists, label: 'Lists', icon: ClipboardList, badge: listsCount > 0 ? listsCount : undefined },
    { id: AppTab.Scan, label: 'Scan', icon: Scan, isCenter: true },
    { id: AppTab.Network, label: 'Network', icon: Users },
    { id: AppTab.Stats, label: 'Stats', icon: LineChart },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-3 bg-surface-container-lowest dark:bg-surface-container border-t border-outline-variant/30 shadow-[0px_-4px_16px_rgba(0,0,0,0.04)] rounded-t-2xl">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        if (tab.isCenter) {
          // Center scanner button style (the round green FAB in screen 2 bottom nav)
          return (
            <button
              key={tab.id}
              onClick={() => onChangeTab(tab.id)}
              className="flex flex-col items-center justify-center relative -mt-6 group active:scale-95 transition-transform duration-150 cursor-pointer"
            >
              <div className="w-14 h-14 bg-primary hover:bg-primary-container text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-950/20 ring-4 ring-white dark:ring-surface-container transition-all duration-200">
                <Scan size={26} className="text-white animate-pulse" />
              </div>
              <span className="font-semibold text-[11px] text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-wider">
                {tab.label}
              </span>
            </button>
          );
        }

        return (
          <button
            key={tab.id}
            onClick={() => onChangeTab(tab.id)}
            className="flex flex-col items-center justify-center relative py-1 px-3 rounded-full transition-transform duration-100 active:scale-95 cursor-pointer"
          >
            {isActive && (
              <motion.div
                layoutId="activeTabIndicator"
                className="absolute inset-0 bg-secondary-container/20 dark:bg-on-secondary-container/20 rounded-full"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <div className="relative">
              <Icon
                className={`relative z-10 w-5 md:w-6 h-5 md:h-6 transition-colors duration-200 ${
                  isActive ? 'text-primary dark:text-inverse-primary' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600'
                }`}
              />
              {tab.badge !== undefined && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#ba1a1a] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white dark:ring-surface-container">
                  {tab.badge}
                </span>
              )}
            </div>
            <span
              className={`relative z-10 font-bold text-[11px] mt-1 transition-colors duration-200 ${
                isActive ? 'text-primary dark:text-inverse-primary' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
