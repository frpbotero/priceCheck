import { useState, useRef, useEffect } from 'react';
import L from 'leaflet';
import { MapMarker, CrowdsourcedDeal } from '../types';
import { storesService } from '../services/stores.service';
import { Navigation, Layers, SlidersHorizontal, Clock, Search, X, Store } from 'lucide-react';
import { searchNetworkDeals, ProductStoreDeal, MOCK_STORES } from '../data/mockProducts';

const MANAUS_CENTER: [number, number] = [-3.1190, -60.0217];

export default function MapTab() {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<L.Map | null>(null);
  const markersLayer = useRef<L.LayerGroup | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [mapMarkers, setMapMarkers] = useState<MapMarker[]>([]);
  const [deals, setDeals] = useState<CrowdsourcedDeal[]>([]);
  const [loadingDeals, setLoadingDeals] = useState(true);
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);

  // Product search state
  const [productQuery, setProductQuery] = useState('');
  const [networkDeals, setNetworkDeals] = useState<ProductStoreDeal[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapRef.current || leafletMap.current) return;

    const map = L.map(mapRef.current, {
      center: MANAUS_CENTER,
      zoom: 13,
      zoomControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: 'topright' }).addTo(map);

    leafletMap.current = map;
    markersLayer.current = L.layerGroup().addTo(map);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => map.setView([pos.coords.latitude, pos.coords.longitude], 14),
        () => {},
        { timeout: 5000 }
      );
    }

    return () => {
      map.remove();
      leafletMap.current = null;
      markersLayer.current = null;
    };
  }, []);

  // Load mock data
  useEffect(() => {
    storesService.getMapMarkers().then(setMapMarkers).catch(() => {});
    storesService.getDeals()
      .then((data) => { setDeals(data); setLoadingDeals(false); })
      .catch(() => setLoadingDeals(false));
  }, []);

  // Product search with debounce
  useEffect(() => {
    if (!productQuery.trim()) {
      setNetworkDeals([]);
      setIsSearching(false);
      return;
    }
    const timer = window.setTimeout(() => {
      const results = searchNetworkDeals(productQuery);
      setNetworkDeals(results);
      setIsSearching(true);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [productQuery]);

  // Compute effective map markers: when searching, show product price at each store
  const effectiveMarkers: MapMarker[] = isSearching && networkDeals.length > 0
    ? mapMarkers.map((m) => {
        const storeDeal = networkDeals.find((nd) => nd.storeId === m.id);
        return storeDeal ? { ...m, price: storeDeal.price } : { ...m, price: 0 };
      }).filter((m) => networkDeals.some((nd) => nd.storeId === m.id))
    : mapMarkers;

  // Sync Leaflet markers
  useEffect(() => {
    if (!markersLayer.current) return;
    markersLayer.current.clearLayers();

    effectiveMarkers.forEach((m) => {
      if (!m.lat || !m.lng || !m.price) return;
      const isActive = selectedMarkerId === m.id;
      const icon = L.divIcon({
        className: '',
        html: `<div class="leaflet-price-pin${isActive ? ' active' : ''}">R$${m.price.toFixed(2)}</div>`,
        iconAnchor: [40, 16],
        iconSize: [80, 32],
      });
      const marker = L.marker([m.lat, m.lng], { icon });
      marker.on('click', () => setSelectedMarkerId(m.id));
      marker.addTo(markersLayer.current!);
    });
  }, [effectiveMarkers, selectedMarkerId]);

  const clearSearch = () => {
    setProductQuery('');
    setNetworkDeals([]);
    setIsSearching(false);
    setSelectedMarkerId(null);
  };

  const displayDeals = isSearching ? null : deals;

  return (
    <div className="w-full max-w-md mx-auto relative min-h-screen flex flex-col bg-background">
      {/* Map Section */}
      <section className="relative w-full h-[380px] overflow-hidden bg-slate-100 shadow-inner">
        <div ref={mapRef} className="w-full h-full" />

        {/* Controls overlay */}
        <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2 pointer-events-auto">
          <button
            onClick={() => {
              if (leafletMap.current) {
                if (navigator.geolocation) {
                  navigator.geolocation.getCurrentPosition(
                    (pos) => leafletMap.current!.setView([pos.coords.latitude, pos.coords.longitude], 14),
                    () => leafletMap.current!.setView(MANAUS_CENTER, 13)
                  );
                }
              }
            }}
            className="bg-surface-container-lowest/95 shadow-md p-3 rounded-xl border border-outline-variant/20 hover:bg-slate-100 text-primary transition-colors cursor-pointer"
          >
            <Navigation size={18} />
          </button>
          <button className="bg-surface-container-lowest/95 shadow-md p-3 rounded-xl border border-outline-variant/20 hover:bg-slate-100 text-primary transition-colors cursor-pointer">
            <Layers size={18} />
          </button>
        </div>

        {/* Real-time ping indicator */}
        <div className="absolute bottom-11 left-4 z-[1000] max-w-[210px] pointer-events-none">
          <div className="bg-surface-container-lowest/90 backdrop-blur-md p-3 rounded-2xl border border-outline-variant/30 shadow-md">
            <p className="font-bold text-[10px] text-primary uppercase tracking-wider mb-0.5">
              {isSearching ? 'Resultado da Busca' : 'Preços em Tempo Real'}
            </p>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5 z-10">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">
                {isSearching
                  ? `${networkDeals.length} lojas encontradas`
                  : mapMarkers.length > 0
                  ? `${MOCK_STORES.length} lojas mapeadas`
                  : 'Carregando...'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom panel */}
      <section className="flex-1 bg-background -mt-6 relative z-30 rounded-t-[28px] px-5 pt-4 pb-32 shadow-[0px_-8px_24px_rgba(0,0,0,0.06)] border-t border-outline-variant/15 flex flex-col">
        <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mb-4"></div>

        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-bold text-lg text-slate-800">Rede Próxima</h2>
            <p className="text-xs text-slate-400 font-semibold leading-tight mt-0.5">
              Melhores preços nas lojas da sua região
            </p>
          </div>
          <button className="p-2 text-primary rounded-xl hover:bg-primary-container/10 transition-all cursor-pointer">
            <SlidersHorizontal size={18} />
          </button>
        </div>

        {/* Product search bar */}
        <div className="relative mb-4">
          <div className="flex items-center bg-surface-container-low border border-outline-variant/30 rounded-xl overflow-hidden shadow-sm">
            <Search size={16} className="absolute left-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={productQuery}
              onChange={(e) => setProductQuery(e.target.value)}
              placeholder="Buscar produto na rede... ex: Arroz, Leite"
              className="w-full h-11 pl-10 pr-10 bg-transparent text-slate-700 text-sm font-medium outline-none placeholder:text-slate-400"
            />
            {productQuery && (
              <button
                onClick={clearSearch}
                className="absolute right-3 p-1 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        {/* Network search results — store comparison for searched product */}
        {isSearching && (
          <div className="mb-4">
            {networkDeals.length === 0 ? (
              <div className="text-center text-xs text-slate-400 py-6">
                Nenhum produto encontrado na rede.
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-1.5 bg-primary-container/20 text-primary rounded-lg">
                    <Store size={14} />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-800">{networkDeals[0].productName}</p>
                    <p className="text-[10px] text-slate-400 font-semibold">{networkDeals[0].productSize}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  {networkDeals.map((nd, i) => {
                    const isActive = selectedMarkerId === nd.storeId;
                    const isBest = i === 0;
                    return (
                      <div
                        key={nd.storeId}
                        onClick={() => setSelectedMarkerId(nd.storeId)}
                        className={`flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${
                          isActive
                            ? 'bg-primary-container/15 border-secondary-container shadow-sm scale-[0.99]'
                            : 'bg-surface-container-low border-outline-variant/20'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isBest && (
                            <span className="shrink-0 text-[9px] font-bold bg-primary text-white px-1.5 py-0.5 rounded-full uppercase tracking-wide">
                              Melhor
                            </span>
                          )}
                          <span className="text-xs font-semibold text-slate-700 truncate">{nd.storeName}</span>
                          {nd.badge && !isBest && (
                            <span className="shrink-0 text-[9px] font-bold bg-secondary-container/20 text-on-secondary-container px-1.5 py-0.5 rounded-full uppercase">
                              {nd.badge}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0 ml-2">
                          {isBest && (
                            <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full">
                              -{Math.round(((networkDeals[networkDeals.length - 1].price - nd.price) / networkDeals[networkDeals.length - 1].price) * 100)}%
                            </span>
                          )}
                          <span className={`font-bold text-base ${isBest ? 'text-primary' : 'text-slate-700'}`}>
                            R${nd.price.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* Default deals list — hidden while searching */}
        {!isSearching && (
          <div
            ref={scrollContainerRef}
            className="flex flex-col gap-3.5 max-h-[300px] overflow-y-auto pr-1 no-scrollbar"
          >
            {loadingDeals ? (
              <div className="flex flex-col items-center py-8 text-slate-400 text-xs gap-2">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <span>Carregando ofertas...</span>
              </div>
            ) : !displayDeals || displayDeals.length === 0 ? (
              <div className="text-center text-xs text-slate-400 py-8">
                Nenhuma oferta encontrada nas redondezas.
              </div>
            ) : (
              displayDeals.map((deal) => {
                const isHighlighted = selectedMarkerId === deal.id;
                return (
                  <div
                    key={deal.id}
                    onClick={() => setSelectedMarkerId(deal.id)}
                    className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                      isHighlighted
                        ? 'bg-primary-container/15 border-secondary-container shadow-[0px_4px_12px_rgba(0,105,72,0.04)] scale-[0.99]'
                        : 'bg-surface-container-low border-outline-variant/20 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center overflow-hidden flex-shrink-0 text-3xl select-none">
                        🏪
                      </div>
                      <div className="flex-grow min-w-0">
                        <div className="flex justify-between items-start gap-1">
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-sm text-slate-800 truncate leading-tight">
                              {deal.productName.split(' • ')[0]}
                            </p>
                            <p className="text-[10px] text-slate-400 font-semibold truncate leading-tight mt-0.5 flex items-center gap-1">
                              <span>{deal.storeName}</span>
                              {isHighlighted && <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0"></span>}
                            </p>
                          </div>
                          {deal.badge && (
                            <span className="bg-secondary-container/20 text-on-secondary-container font-bold text-[9px] px-2 py-0.5 rounded-full whitespace-nowrap uppercase tracking-wider ml-1">
                              {deal.badge}
                            </span>
                          )}
                        </div>
                        <div className="flex items-end justify-between mt-2">
                          <span className="font-bold text-xl text-primary leading-none">
                            R${deal.price.toFixed(2)}
                          </span>
                          <div className="flex items-center gap-1 text-slate-400 text-[10px] leading-none font-bold">
                            <Clock size={10} />
                            <span>{deal.updatedTimeLabel}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </section>
    </div>
  );
}
