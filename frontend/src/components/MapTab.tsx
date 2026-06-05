import { useState, useRef } from 'react';
import { MapMarker, CrowdsourcedDeal } from '../types';
import { INITIAL_MAP_MARKERS, CROWDSOURCED_DEALS } from '../data';
import { Navigation, Layers, SlidersHorizontal, MapPin, Clock, Star, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function MapTab() {
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>('marker_1');
  const [markers, setMarkers] = useState<MapMarker[]>(INITIAL_MAP_MARKERS);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleSelectMarker = (markerId: string) => {
    setSelectedMarkerId(markerId);
    // Find matched deal index to scroll or emphasize
    const matchedIdx = CROWDSOURCED_DEALS.findIndex(d => d.id === (markerId === 'marker_1' ? 'deal_1' : markerId === 'marker_2' ? 'deal_2' : 'deal_3'));
    if (matchedIdx !== -1 && scrollContainerRef.current) {
      // Slightly animate scroll position
      const offsetTop = matchedIdx * 115;
      scrollContainerRef.current.scrollTo({ top: offsetTop, behavior: 'smooth' });
    }
  };

  const handleSelectDeal = (dealId: string) => {
    const matchedMarkerId = dealId === 'deal_1' ? 'marker_1' : dealId === 'deal_2' ? 'marker_2' : 'marker_3';
    setSelectedMarkerId(matchedMarkerId);
  };

  return (
    <div className="w-full max-w-md mx-auto relative min-h-screen flex flex-col bg-background">
      {/* Interactive Map Section (POV visual canvas matching screen 3 map layout) */}
      <section className="relative w-full h-[410px] overflow-hidden bg-slate-100 dark:bg-slate-900 shadow-inner">
        {/* Simulating metropolitan map visualization backdrop */}
        <div className="absolute inset-0 z-0 select-none">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDSFr5TPIAQR0M7y6UT5ia5l-kCMpD0hy-qchZaTEbR8i7DC4JajxjkrCXjcjlpvY_vsK6bsB0o5tIFNVaOhJYCtSWQjQadAWeGOdBp-Nb6PvxXtUlNBs_rUIec8IyOn7TVHPl3J69ns91EvzTg8ZZBM5zAnNwmxO_IXKxHZZhxuZnuCdreg3ggz04TVUvVEReagdXBvxGExDP08ayt8DceqA-_HhvjmixVhT8GTypkvJEWsklUayMMLdNI2p2VqzfIekSKQstvB72y"
            className="w-full h-full object-cover grayscale-[30%] opacity-85 dark:opacity-40"
            alt="Simulated city Map grid"
            referrerPolicy="no-referrer"
          />
          {/* Subtle light/dark dynamic overlay */}
          <div className="absolute inset-0 bg-emerald-950/5 dark:bg-emerald-950/25"></div>
        </div>

        {/* Dynamic active user pins floating pins mapping metadata coordinates precisely */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          {markers.map((marker) => {
            const isSelected = selectedMarkerId === marker.id;
            return (
              <div
                key={marker.id}
                style={{ top: marker.topPercent, left: marker.leftPercent }}
                className="absolute pointer-events-auto transform -translate-x-1/2 -translate-y-1/2 cursor-pointer flex flex-col items-center group transition-all duration-200"
                onClick={() => handleSelectMarker(marker.id)}
              >
                {/* Visual marker card showing price and store label precisely */}
                <motion.div
                  animate={{
                    scale: isSelected ? 1.08 : 0.98,
                    y: isSelected ? -3 : 0,
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full shadow-lg border-2 font-bold text-xs pointer-events-auto transition-colors duration-150 ${
                    isSelected
                      ? 'bg-primary text-white border-white dark:border-inverse-primary scale-105 z-20'
                      : 'bg-surface-container-lowest text-slate-800 dark:bg-slate-900 dark:text-slate-100 border-outline-variant/30 z-15 hover:bg-slate-100'
                  }`}
                >
                  <MapPin size={12} className={isSelected ? 'text-secondary-fixed' : 'text-primary'} />
                  <span>${marker.price.toFixed(2)}</span>
                  <div className={`w-[1px] h-3 ml-0.5 opacity-30 ${isSelected ? 'bg-white' : 'bg-slate-400'}`}></div>
                  <span className="text-[10px] tracking-tight">{marker.storeName}</span>
                </motion.div>

                {/* Pin anchor drop dot representing pinpoint coordinates matching original HTML styles */}
                <span className={`w-2.5 h-2.5 rounded-full border border-white mt-1 shadow-md transition-colors ${
                  isSelected ? 'bg-primary' : 'bg-slate-500'
                }`}></span>
              </div>
            );
          })}
        </div>

        {/* Map Right Layer indicators and location anchors */}
        <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
          <button className="bg-surface-container-lowest/95 dark:bg-slate-900/95 shadow-md p-3 rounded-xl border border-outline-variant/20 hover:bg-slate-100 text-primary dark:text-inverse-primary transition-colors cursor-pointer">
            <Navigation size={18} />
          </button>
          <button className="bg-surface-container-lowest/95 dark:bg-slate-900/95 shadow-md p-3 rounded-xl border border-outline-variant/20 hover:bg-slate-100 text-primary dark:text-inverse-primary transition-colors cursor-pointer">
            <Layers size={18} />
          </button>
        </div>

        {/* Bottom Left dynamic active stats ping indicator (contributors) */}
        <div className="absolute bottom-11 left-4 z-20 max-w-[210px] pointer-events-none">
          <div className="bg-surface-container-lowest/90 dark:bg-slate-900/90 backdrop-blur-md p-3 rounded-2xl border border-outline-variant/30 shadow-md">
            <p className="font-bold text-[10px] text-primary dark:text-inverse-primary uppercase tracking-wider mb-0.5">Live Price Stream</p>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5 z-10">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest leading-none">
                12 contributors active
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Near price list community section, drag layer on bottom */}
      <section className="flex-1 bg-background -mt-6 relative z-30 rounded-t-[28px] px-5 pt-4 pb-32 shadow-[0px_-8px_24px_rgba(0,0,0,0.06)] border-t border-outline-variant/15 flex flex-col">
        {/* Slide panel top drag indicator */}
        <div className="w-12 h-1 bg-slate-300 dark:bg-slate-800 rounded-full mx-auto mb-4"></div>

        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100">Nearby Network</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold leading-tight mt-0.5">
              Crowdsourced prices for <span className="text-primary dark:text-inverse-primary font-bold">&quot;Rice 5kg&quot;</span>
            </p>
          </div>
          <button className="p-2 text-primary dark:text-inverse-primary rounded-xl hover:bg-primary-container/10 dark:hover:bg-slate-850 transition-all cursor-pointer">
            <SlidersHorizontal size={18} />
          </button>
        </div>

        {/* Crowdsourced card feed (Scroll container map detail link mapping selections) */}
        <div
          ref={scrollContainerRef}
          className="flex flex-col gap-3.5 max-h-[300px] overflow-y-auto pr-1 no-scrollbar"
        >
          {CROWDSOURCED_DEALS.map((deal) => {
            const mappedMarkerId = deal.id === 'deal_1' ? 'marker_1' : deal.id === 'deal_2' ? 'marker_2' : 'marker_3';
            const isHighlighted = selectedMarkerId === mappedMarkerId;

            return (
              <div
                key={deal.id}
                onClick={() => handleSelectDeal(deal.id)}
                className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                  isHighlighted
                    ? 'bg-primary-container/15 border-secondary-container dark:bg-primary-container/10 dark:border-primary-container shadow-[0px_4px_12px_rgba(0,105,72,0.04)] scale-[0.99]'
                    : 'bg-surface-container-low border-outline-variant/20 dark:bg-surface-container-low dark:border-outline-variant/10 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-4">
                  {/* Small product image container */}
                  <div className="w-16 h-16 rounded-xl bg-white dark:bg-slate-900 border border-outline-variant/15 p-1 flex items-center justify-center overflow-hidden flex-shrink-0">
                    <img
                      src={deal.imageUrl}
                      alt={deal.storeName}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full object-contain mix-blend-multiply dark:mix-blend-normal"
                    />
                  </div>

                  {/* Descriptions layout matching designs exactly */}
                  <div className="flex-grow min-w-0">
                    <div className="flex justify-between items-start gap-1">
                      <div>
                        <h4 className="font-bold text-sm text-slate-850 dark:text-slate-100 truncate flex items-center gap-1">
                          <span>{deal.storeName}</span>
                          {isHighlighted && <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>}
                        </h4>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold truncate leading-tight mt-0.5">
                          {deal.productName}
                        </p>
                      </div>
                      {deal.badge && (
                        <span className="bg-secondary-container/20 dark:bg-on-secondary-container/15 text-on-secondary-container dark:text-secondary-fixed font-bold text-[9px] px-2 py-0.5 rounded-full whitespace-nowrap uppercase tracking-wider">
                          {deal.badge}
                        </span>
                      )}
                    </div>

                    <div className="flex items-end justify-between mt-3">
                      <span className="font-bold text-lg text-primary dark:text-inverse-primary leading-none">
                        ${deal.price.toFixed(2)}
                      </span>
                      <div className="flex items-center gap-1 text-slate-400 dark:text-slate-500 text-[10px] leading-none font-bold">
                        <Clock size={10} />
                        <span>{deal.updatedTimeLabel}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
