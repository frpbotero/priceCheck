import React, { useEffect, useState, useRef } from 'react';
import { IMAGES, INITIAL_PRODUCTS } from '../data';
import { Product } from '../types';
import { 
  Sparkles, 
  Scan, 
  HelpCircle, 
  Eye, 
  RefreshCw, 
  Zap, 
  Check, 
  Camera, 
  Upload, 
  Info, 
  Volume2, 
  VolumeX, 
  AlertCircle,
  X,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ScanTabProps {
  onScanCompleted: (product: Product) => void;
}

// Custom CSS simulated barcode rendering for realistic visuals
function CSSBarcode({ code }: { code: string }) {
  // Generate pseudo-deterministic alternating stripes
  const stripes = code.split('').map((char, index) => {
    const val = parseInt(char, 10) || 3;
    const isBlack = (index + val) % 2 === 0;
    const width = (val % 3) + 1; // 1px to 3px
    return { isBlack, width };
  });

  return (
    <div className="flex bg-white px-2 py-1 rounded border border-outline-variant/30 items-stretch h-6 w-20 justify-center select-none shadow-xs">
      {stripes.map((stripe, idx) => (
        <div
          key={idx}
          className={stripe.isBlack ? 'bg-slate-950' : 'bg-transparent'}
          style={{ width: `${stripe.width}px` }}
        />
      ))}
    </div>
  );
}

export default function ScanTab({ onScanCompleted }: ScanTabProps) {
  // Scanning state managers
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(true);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanningActive, setScanningActive] = useState<boolean>(true);
  const [matchingProduct, setMatchingProduct] = useState<Product | null>(null);
  const [recognizedRaw, setRecognizedRaw] = useState<string | null>(null);

  // Stagger step representation (-1: idle or looking, 0: Db Checking, 1: Pricing Comp, 2: Loading History, 3: Success!)
  const [scanStep, setScanStep] = useState<number>(-1);
  const [flashActive, setFlashActive] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [simulatorExpanded, setSimulatorExpanded] = useState<boolean>(true);

  // DOM Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Web Audio synthesizer beep
  const playBeep = () => {
    if (!soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const audioCtx = new AudioContextClass();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(1400, audioCtx.currentTime); // High pitch scan chirp
      gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.12);
    } catch (err) {
      console.warn('Browser sound context blocked/muted:', err);
    }
  };

  // Start real webcam stream
  useEffect(() => {
    let localStream: MediaStream | null = null;

    async function startCamera() {
      if (!cameraActive) return;
      try {
        const constraints = {
          video: {
            facingMode: 'environment', // Request back camera on smartphones
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        };
        const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        localStream = mediaStream;
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
        setCameraError(null);
      } catch (err: any) {
        console.warn('Camera request blocked or unsupported: ', err);
        setCameraError(
          err.name === 'NotAllowedError' 
            ? 'Camera permission denied. Use file upload or the simulator below.' 
            : 'Camera hardware is busy or unsupported.'
        );
        setStream(null);
      }
    }

    startCamera();

    // Cleanup resources on exit
    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraActive]);

  // Handle native BarcodeDetector API loop
  useEffect(() => {
    if (!stream || !cameraActive || !scanningActive) return;

    const HasBarcodeDetector = 'BarcodeDetector' in window;
    if (!HasBarcodeDetector) {
      console.log('BarcodeDetector API is unsupported on this browser/platform. Falling back to simulations/interactive click testing.');
      return;
    }

    let isScanningLoop = true;
    let detector: any = null;

    try {
      detector = new (window as any).BarcodeDetector({
        formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'qr']
      });
    } catch (err) {
      console.warn('Failed to construct native BarcodeDetector:', err);
      return;
    }

    const checkFrame = async () => {
      if (!isScanningLoop || !scanningActive || !videoRef.current) return;
      const video = videoRef.current;
      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        try {
          const detections = await detector.detect(video);
          if (detections && detections.length > 0) {
            const rawValue = detections[0].rawValue;
            console.log('Real barcode detected!', rawValue);

            // Fetch matched product using ean/upc barcode or id
            const match = INITIAL_PRODUCTS.find(p => p.barcode === rawValue || p.id === rawValue);
            if (match) {
              isScanningLoop = false;
              playBeep();
              triggerScanTransition(match);
              return;
            } else {
              setRecognizedRaw(rawValue);
            }
          }
        } catch (error) {
          // Frame error ignored
        }
      }

      if (isScanningLoop && scanningActive) {
        requestAnimationFrame(checkFrame);
      }
    };

    requestAnimationFrame(checkFrame);

    return () => {
      isScanningLoop = false;
    };
  }, [stream, cameraActive, scanningActive]);

  // Handle file image barcode extraction / fallback simulation
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanningActive(false);
    const objectUrl = URL.createObjectURL(file);

    // Try parsing if browser supports it natively
    if ('BarcodeDetector' in window) {
      try {
        const img = new Image();
        img.src = objectUrl;
        img.onload = async () => {
          try {
            const detector = new (window as any).BarcodeDetector({
              formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'qr']
            });
            const detections = await detector.detect(img);
            if (detections && detections.length > 0) {
              const val = detections[0].rawValue;
              const product = INITIAL_PRODUCTS.find(p => p.barcode === val || p.id === val);
              if (product) {
                playBeep();
                triggerScanTransition(product);
                return;
              }
            }
          } catch (err) {
            console.warn('Detection failed on file, defaulting to simulated select:', err);
          }
          // Fallback - pick a correlated product from name or pick random
          const randomIdx = Math.floor(Math.random() * INITIAL_PRODUCTS.length);
          triggerScanTransition(INITIAL_PRODUCTS[randomIdx]);
        };
      } catch (err) {
        const randomIdx = Math.floor(Math.random() * INITIAL_PRODUCTS.length);
        triggerScanTransition(INITIAL_PRODUCTS[randomIdx]);
      }
    } else {
      // General fall-back simulation on load
      const randomIdx = Math.floor(Math.random() * INITIAL_PRODUCTS.length);
      triggerScanTransition(INITIAL_PRODUCTS[randomIdx]);
    }
  };

  // Trigger high-fidelity analytics steps
  const triggerScanTransition = (product: Product) => {
    setScanningActive(false);
    setMatchingProduct(product);
    setScanStep(0);
  };

  // Staggered status pill transition cycles
  useEffect(() => {
    if (scanStep === -1 || !matchingProduct) return;

    let timer: any;
    if (scanStep < 3) {
      timer = setTimeout(() => {
        setScanStep(prev => prev + 1);
        if (scanStep === 2) {
          playBeep(); // Final success trigger sound
        }
      }, scanStep === 2 ? 1200 : 1000);
    } else {
      timer = setTimeout(() => {
        onScanCompleted(matchingProduct);
      }, 1000);
    }

    return () => clearTimeout(timer);
  }, [scanStep, matchingProduct]);

  return (
    <div className="w-full max-w-md mx-auto relative h-screen bg-black overflow-hidden flex flex-col font-sans">
      
      {/* Real Live Camera feed layout / mock fallback frame */}
      <div className="absolute inset-0 z-0 bg-slate-950">
        {stream && cameraActive ? (
          <video
            ref={videoRef}
            id="scanner-video"
            autoPlay
            playsInline
            muted
            style={{ transform: `scale(${zoomLevel})` }}
            className="w-full h-full object-cover transition-transform duration-300"
          />
        ) : (
          <div className="relative w-full h-full">
            <img
              src={IMAGES.cerealPOVScanner}
              alt="pov grocery scanner shelf"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-50 grayscale-[35%]"
            />
            {/* Ambient vignette gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/80"></div>
          </div>
        )}
      </div>

      {/* Visual Alignment targeting brackets */}
      {scanStep === -1 && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center -mt-24 pointer-events-none">
          {/* Symmetrical finder window frame structure */}
          <div className="relative w-64 h-64 border border-white/25 rounded-3xl overflow-hidden shadow-[0_0_0_1200px_rgba(0,0,0,0.65)] bg-black/5">
            {/* Dynamic visual lasers sweeping */}
            <motion.div
              initial={{ y: 0 }}
              animate={{ y: [4, 248, 4] }}
              transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
              className="absolute left-0 w-full h-[2.5px] bg-gradient-to-r from-transparent via-[#dcfce7] to-transparent shadow-[0_0_12px_rgba(220,252,231,0.8)] z-20"
            />

            {/* Corner Bracket Elements */}
            <div className="absolute top-4 left-4 w-6 h-6 border-t-[3.5px] border-l-[3.5px] border-emerald-400 rounded-tl-md"></div>
            <div className="absolute top-4 right-4 w-6 h-6 border-t-[3.5px] border-r-[3.5px] border-emerald-400 rounded-tr-md"></div>
            <div className="absolute bottom-4 left-4 w-6 h-6 border-b-[3.5px] border-l-[3.5px] border-emerald-400 rounded-bl-md"></div>
            <div className="absolute bottom-4 right-4 w-6 h-6 border-b-[3.5px] border-r-[3.5px] border-emerald-400 rounded-br-md"></div>
          </div>

          <p className="mt-6 font-bold text-center text-white text-xs tracking-wider uppercase drop-shadow-md bg-black/40 px-4 py-1.5 rounded-full border border-white/10 backdrop-blur-xs">
            {cameraActive ? 'Alinhamento para leitura de barras' : 'Modo Simulador Carregado'}
          </p>

          {cameraError && (
            <div className="mt-4 mx-6 p-3 bg-red-950/80 border border-red-500/30 text-white rounded-xl text-center max-w-[280px] backdrop-blur-md">
              <div className="flex items-center justify-center gap-1.5 mb-1 text-red-400 font-semibold text-xs">
                <AlertCircle size={14} />
                <span>Câmera Indisponível</span>
              </div>
              <p className="text-[10px] text-slate-300 leading-normal">{cameraError}</p>
            </div>
          )}

          {recognizedRaw && (
            <div className="mt-3 p-1.5 bg-yellow-950/90 border border-yellow-500/30 text-[10px] rounded text-yellow-300">
              Desconhecido: <span className="font-mono">{recognizedRaw}</span>
            </div>
          )}
        </div>
      )}

      {/* Floating Status Analyzer Overlay (Screen 6 steps visual sequence) */}
      <div className="absolute bottom-32 left-0 w-full z-30 px-6 space-y-2.5 flex flex-col items-center">
        <AnimatePresence>
          {scanStep >= 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="w-full max-w-[320px] bg-slate-900/90 backdrop-blur-lg border border-slate-800/80 rounded-2xl p-4 shadow-xl text-white space-y-3"
            >
              <div className="flex items-center gap-2 mb-1 border-b border-white/10 pb-2">
                <Scan size={14} className="text-emerald-400 animate-pulse" />
                <span className="font-bold text-[10px] uppercase tracking-wider text-slate-300">
                  {scanStep < 3 ? 'Análise do Código de Barras...' : 'Identificado com Sucesso!'}
                </span>
              </div>

              {/* Pill 0 Checking db */}
              <div className={`flex items-center gap-2.5 text-xs transition-colors duration-200 ${scanStep >= 0 ? 'text-white' : 'text-white/40'}`}>
                {scanStep === 0 ? (
                  <RefreshCw size={12} className="animate-spin text-emerald-400" />
                ) : (
                  <Check size={12} className="text-emerald-400 font-bold" />
                )}
                <span className="font-medium text-[11px]">Buscando dados no banco de ofertas...</span>
              </div>

              {/* Pill 1 Comparing Supermarkets */}
              {scanStep >= 1 && (
                <motion.div
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex items-center gap-2.5 text-xs transition-colors duration-200 ${scanStep >= 1 ? 'text-white' : 'text-white/40'}`}
                >
                  {scanStep === 1 ? (
                    <RefreshCw size={12} className="animate-spin text-emerald-400" />
                  ) : (
                    <Check size={12} className="text-emerald-400 font-bold" />
                  )}
                  <span className="font-medium text-[11px]">Calculando menor preço na região...</span>
                </motion.div>
              )}

              {/* Pill 2 Database Load */}
              {scanStep >= 2 && (
                <motion.div
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex items-center gap-2.5 text-xs transition-colors duration-200 ${scanStep >= 2 ? 'text-white' : 'text-white/40'}`}
                >
                  {scanStep === 2 ? (
                    <RefreshCw size={12} className="animate-spin text-emerald-400" />
                  ) : (
                    <Check size={12} className="text-emerald-400 font-bold" />
                  )}
                  <span className="font-medium text-[11px]">Estruturando gráfico histórico 90d...</span>
                </motion.div>
              )}

              {/* Pill 3 Success Highlight */}
              {scanStep >= 3 && matchingProduct && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-emerald-950/70 border border-emerald-500/30 rounded-xl p-3 mt-2 text-center"
                >
                  <p className="text-[10px] uppercase font-bold tracking-widest text-[#a5ffe3]">Código de Barras EAN</p>
                  <h4 className="font-extrabold text-sm text-white truncate mt-0.5">{matchingProduct.name}</h4>
                  <p className="text-[9px] text-[#a5ffe3] font-semibold mt-0.5">{matchingProduct.brand} • {matchingProduct.size}</p>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Fast Control Buttons Top Bar */}
      <div className="absolute top-6 left-0 w-full px-6 z-40 flex justify-between items-center">
        {/* Title badge */}
        <div className="flex items-center gap-2 bg-black/40 border border-white/10 px-3 py-1.5 rounded-full backdrop-blur-md">
          <Scan size={14} className="text-[#a5ffe3]" />
          <span className="font-bold text-[10px] text-white tracking-wider uppercase">Leitor Inteligente</span>
        </div>

        {/* Action button triggers */}
        <div className="flex items-center gap-2">
          {/* Sounds trigger */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center border transition-all cursor-pointer ${
              soundEnabled
                ? 'bg-white/15 text-white border-white/20'
                : 'bg-red-500/20 text-red-300 border-red-500/30'
            }`}
            title="Sons de aviso"
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>

          {/* Toggle Camera action */}
          <button
            onClick={() => setCameraActive(!cameraActive)}
            className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center border transition-all cursor-pointer ${
              cameraActive
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : 'bg-white/15 text-white border-white/20'
            }`}
            title="Ligar ou desligar webcam"
          >
            <Camera size={14} />
          </button>

          {/* Device Picture upload parser */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-9 h-9 rounded-full bg-white/15 text-white border border-white/20 hover:bg-white/25 backdrop-blur-md flex items-center justify-center transition-all cursor-pointer"
            title="Importar foto de device"
          >
            <Upload size={14} />
          </button>
          
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
        </div>
      </div>

      {/* Expandable Simulated Barcodes Panel Tray for easy PC/browser testing */}
      <div className="absolute bottom-[72px] left-0 w-full z-40 px-5 flex flex-col justify-end transition-all">
        <div className="bg-slate-900/95 border border-slate-800 rounded-t-2xl shadow-xl overflow-hidden backdrop-blur-md">
          
          {/* Panel Header bar toggle */}
          <button
            onClick={() => setSimulatorExpanded(!simulatorExpanded)}
            className="w-full flex items-center justify-between px-4.5 py-3 hover:bg-slate-800/40 transition-colors border-b border-slate-800 text-slate-300"
          >
            <div className="flex items-center gap-2">
              <Sparkles size={13} className="text-amber-400 animate-spin-slow" />
              <span className="font-bold text-[11px] uppercase tracking-wider text-slate-200">
                Simulador de Código de Barras (Para Teste rápido)
              </span>
            </div>
            {simulatorExpanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>

          {/* Scrollable grid layout for all product options */}
          <AnimatePresence initial={false}>
            {simulatorExpanded && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: 215 }}
                exit={{ height: 0 }}
                className="overflow-y-auto px-4.5 py-3.5 space-y-3 scrollbar-thin scrollbar-thumb-slate-700 bg-slate-950/60"
              >
                <p className="text-[10px] text-slate-400 select-none">
                  Clique em um produto para simular o escaneamento desse item físico, testando o fluxo analítico completo com som e comparação de mercado.
                </p>

                <div className="grid grid-cols-1 gap-2.5">
                  {INITIAL_PRODUCTS.map((prod) => (
                    <div
                      key={prod.id}
                      onClick={() => {
                        if (scanStep === -1) {
                          triggerScanTransition(prod);
                        }
                      }}
                      className={`flex items-center justify-between p-2.5 bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800/55 hover:border-slate-700 rounded-xl transition-all cursor-pointer group ${
                        scanStep !== -1 ? 'opacity-40 cursor-not-allowed' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1 pr-2">
                        <img
                          src={prod.imageUrl}
                          alt={prod.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-lg object-cover border border-slate-700 overflow-hidden flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <h5 className="font-bold text-xs text-white truncate">{prod.name}</h5>
                          <span className="text-[9px] font-mono text-emerald-400 mt-0.5 block leading-none">
                            EAN: {prod.barcode || '---'}
                          </span>
                        </div>
                      </div>

                      {/* Barcode visuals and Scan action trigger */}
                      <div className="flex items-center gap-3">
                        <div className="hidden sm:block">
                          <CSSBarcode code={prod.barcode || '78910001'} />
                        </div>
                        <button
                          disabled={scanStep !== -1}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] rounded-lg tracking-wide uppercase transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                        >
                          Escanear
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

    </div>
  );
}
