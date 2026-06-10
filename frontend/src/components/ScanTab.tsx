import { useEffect, useState, useRef, useCallback, type ChangeEvent } from 'react';
import { Product } from '../types';
import {
  Scan, RefreshCw, Check, Upload,
  Volume2, VolumeX, AlertCircle, X, PackageSearch, Keyboard,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { productsService } from '../services/products.service';
import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser';
import { NotFoundException } from '@zxing/library';

interface ScanTabProps {
  onScanCompleted: (product: Product) => void;
}

type ScanState =
  | { phase: 'idle' }
  | { phase: 'checking'; code: string }
  | { phase: 'found'; product: Product }
  | { phase: 'not_found'; code: string }
  | { phase: 'error'; message: string };

export default function ScanTab({ onScanCompleted }: ScanTabProps) {
  const [scanState, setScanState] = useState<ScanState>({ phase: 'idle' });
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualCode, setManualCode] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const zxingControlsRef = useRef<IScannerControls | null>(null);
  const nativeLoopRef = useRef(true);
  const processingRef = useRef(false);

  const playBeep = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch (_) {}
  }, [soundEnabled]);

  const handleCode = useCallback(async (code: string) => {
    if (processingRef.current) return;
    processingRef.current = true;
    nativeLoopRef.current = false;

    // Stop ZXing stream if active
    if (zxingControlsRef.current) {
      try { zxingControlsRef.current.stop(); } catch (_) {}
    }

    setScanState({ phase: 'checking', code });

    try {
      const product = await productsService.getByBarcode(code);
      playBeep();
      setScanState({ phase: 'found', product });
      // Navigate to product after a short delay
      setTimeout(() => onScanCompleted(product), 1200);
    } catch (err: any) {
      if (err?.status === 404 || err?.message?.includes('404') || err?.message?.includes('not found')) {
        setScanState({ phase: 'not_found', code });
      } else {
        setScanState({ phase: 'error', message: 'Erro ao consultar o banco de dados.' });
      }
    }
  }, [playBeep, onScanCompleted]);

  const resetScanner = useCallback(() => {
    processingRef.current = false;
    nativeLoopRef.current = true;
    setScanState({ phase: 'idle' });
  }, []);

  // Start camera
  useEffect(() => {
    let localStream: MediaStream | null = null;

    async function startCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        localStream = mediaStream;
        setStream(mediaStream);
        setCameraError(null);
        if (videoRef.current) videoRef.current.srcObject = mediaStream;
      } catch (err: any) {
        setCameraError(
          err.name === 'NotAllowedError'
            ? 'Permissão de câmera negada. Toque no cadeado na barra do navegador para permitir.'
            : 'Câmera não disponível neste dispositivo.',
        );
      }
    }

    startCamera();
    return () => {
      localStream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // BarcodeDetector (Chrome/Android native — fastest path)
  useEffect(() => {
    if (!stream || !('BarcodeDetector' in window)) return;

    let detector: any;
    try {
      detector = new (window as any).BarcodeDetector({
        formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'qr_code'],
      });
    } catch (_) { return; }

    nativeLoopRef.current = true;

    const loop = async () => {
      if (!nativeLoopRef.current || !videoRef.current) return;
      const video = videoRef.current;
      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        try {
          const results = await detector.detect(video);
          if (results?.length > 0) {
            handleCode(results[0].rawValue);
            return;
          }
        } catch (_) {}
      }
      if (nativeLoopRef.current) requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop);
    return () => { nativeLoopRef.current = false; };
  }, [stream, handleCode]);

  // ZXing fallback (Safari / Firefox / desktop)
  useEffect(() => {
    if (!stream || 'BarcodeDetector' in window) return;
    if (!videoRef.current) return;

    const reader = new BrowserMultiFormatReader();

    reader.decodeFromStream(stream, videoRef.current, (result, err, controls) => {
      if (!zxingControlsRef.current && controls) zxingControlsRef.current = controls;
      if (result && !processingRef.current) {
        handleCode(result.getText());
      }
      if (err && !(err instanceof NotFoundException)) {
        // frame decode errors are normal, ignore
      }
    });

    return () => {
      try { zxingControlsRef.current?.stop(); } catch (_) {}
    };
  }, [stream, handleCode]);

  // Upload image fallback
  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    if ('BarcodeDetector' in window) {
      try {
        const img = new Image();
        img.src = URL.createObjectURL(file);
        await new Promise((res) => { img.onload = res; });
        const detector = new (window as any).BarcodeDetector({
          formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'qr_code'],
        });
        const results = await detector.detect(img);
        if (results?.length > 0) { handleCode(results[0].rawValue); return; }
      } catch (_) {}
    }

    // ZXing image decode
    try {
      const reader = new BrowserMultiFormatReader();
      const imgEl = document.createElement('img');
      imgEl.src = URL.createObjectURL(file);
      await new Promise((res) => { imgEl.onload = res; });
      const result = await reader.decodeFromImageElement(imgEl);
      handleCode(result.getText());
    } catch (_) {
      setScanState({ phase: 'error', message: 'Nenhum código de barras encontrado na imagem.' });
    }
  };

  return (
    <div className="w-full max-w-md mx-auto relative h-screen bg-black overflow-hidden flex flex-col font-sans">

      {/* Live camera feed */}
      <div className="absolute inset-0 z-0 bg-slate-950">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
        {/* Dimming overlay when not idle */}
        {scanState.phase !== 'idle' && (
          <div className="absolute inset-0 bg-black/50" />
        )}
      </div>

      {/* Scanner frame — only shown while idle */}
      {scanState.phase === 'idle' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center -mt-20 pointer-events-none">
          <div className="relative w-64 h-48 border border-white/20 rounded-2xl shadow-[0_0_0_1200px_rgba(0,0,0,0.55)]">
            {/* Sweep laser */}
            <motion.div
              initial={{ y: 4 }}
              animate={{ y: [4, 180, 4] }}
              transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}
              className="absolute left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_10px_rgba(52,211,153,0.8)] z-20"
            />
            {/* Corner brackets */}
            <div className="absolute top-3 left-3 w-5 h-5 border-t-[3px] border-l-[3px] border-emerald-400 rounded-tl" />
            <div className="absolute top-3 right-3 w-5 h-5 border-t-[3px] border-r-[3px] border-emerald-400 rounded-tr" />
            <div className="absolute bottom-3 left-3 w-5 h-5 border-b-[3px] border-l-[3px] border-emerald-400 rounded-bl" />
            <div className="absolute bottom-3 right-3 w-5 h-5 border-b-[3px] border-r-[3px] border-emerald-400 rounded-br" />
          </div>
          <p className="mt-5 text-white text-xs font-semibold tracking-widest uppercase bg-black/40 px-4 py-1.5 rounded-full border border-white/10 backdrop-blur-sm">
            Aponte para o código de barras
          </p>

          {cameraError && (
            <div className="mt-4 mx-6 p-3 bg-red-950/90 border border-red-500/30 rounded-xl text-center max-w-xs backdrop-blur-md">
              <div className="flex items-center justify-center gap-1.5 mb-1 text-red-400 font-semibold text-xs">
                <AlertCircle size={13} />
                <span>Câmera indisponível</span>
              </div>
              <p className="text-[10px] text-slate-300 leading-relaxed">{cameraError}</p>
              <p className="text-[10px] text-slate-400 mt-2">Use o botão de upload para escanear uma foto.</p>
            </div>
          )}
        </div>
      )}

      {/* Manual code input panel */}
      <AnimatePresence>
        {showManualInput && scanState.phase === 'idle' && (
          <motion.div
            key="manual-input"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="absolute top-20 left-0 w-full z-40 px-5"
          >
            <div className="bg-slate-900/95 border border-amber-400/30 rounded-2xl p-4 backdrop-blur-md shadow-xl">
              <p className="text-amber-300 font-bold text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Keyboard size={12} />
                Inserir código manualmente
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value.replace(/\D/g, ''))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && manualCode.trim()) {
                      handleCode(manualCode.trim());
                      setManualCode('');
                      setShowManualInput(false);
                    }
                  }}
                  placeholder="Ex: 7891234560001"
                  className="flex-1 bg-slate-800 text-white font-mono text-sm px-3 py-2.5 rounded-xl border border-slate-700 outline-none focus:border-amber-400/60 placeholder:text-slate-600"
                  autoFocus
                />
                <button
                  onClick={() => {
                    if (manualCode.trim()) {
                      handleCode(manualCode.trim());
                      setManualCode('');
                      setShowManualInput(false);
                    }
                  }}
                  className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-white font-bold text-sm rounded-xl transition-colors cursor-pointer"
                >
                  OK
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result overlay */}
      <div className="absolute bottom-28 left-0 w-full z-30 px-5 flex flex-col items-center gap-3">
        <AnimatePresence>
          {scanState.phase === 'checking' && (
            <motion.div
              key="checking"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full max-w-sm bg-slate-900/95 border border-slate-700 rounded-2xl p-4 backdrop-blur-md shadow-xl"
            >
              <div className="flex items-center gap-3">
                <RefreshCw size={16} className="text-emerald-400 animate-spin flex-shrink-0" />
                <div>
                  <p className="text-white font-bold text-sm">Consultando banco de dados...</p>
                  <p className="font-mono text-emerald-400 text-[11px] mt-0.5">{scanState.code}</p>
                </div>
              </div>
              <div className="mt-3 space-y-2">
                {['Buscando produto pelo código EAN', 'Verificando histórico de preços', 'Carregando comparativos'].map((label, i) => (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.35 }}
                    className="flex items-center gap-2 text-slate-400 text-[11px]"
                  >
                    <RefreshCw size={10} className="animate-spin text-emerald-500" />
                    {label}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {scanState.phase === 'found' && (
            <motion.div
              key="found"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-sm bg-emerald-950/95 border border-emerald-500/40 rounded-2xl p-4 backdrop-blur-md shadow-xl"
            >
              <div className="flex items-center gap-2 mb-3">
                <Check size={16} className="text-emerald-400" />
                <span className="text-emerald-300 font-bold text-xs uppercase tracking-wider">Produto Encontrado!</span>
              </div>
              <p className="text-white font-extrabold text-base">{scanState.product.name}</p>
              <p className="text-emerald-300 text-xs mt-0.5">{scanState.product.brand} · {scanState.product.size}</p>
              <div className="mt-3 flex items-center gap-3">
                <div>
                  <p className="text-[10px] text-emerald-400/70 uppercase font-semibold">Melhor preço</p>
                  <p className="text-emerald-300 font-extrabold text-lg">
                    R$ {(scanState.product.bestPrice ?? scanState.product.currentPrice).toFixed(2)}
                  </p>
                </div>
                {scanState.product.bestPriceAt && (
                  <span className="text-[10px] text-slate-400">em {scanState.product.bestPriceAt}</span>
                )}
              </div>
              <p className="text-[10px] text-emerald-400/60 mt-2">Abrindo detalhes...</p>
            </motion.div>
          )}

          {scanState.phase === 'not_found' && (
            <motion.div
              key="not_found"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-sm bg-slate-900/95 border border-slate-700 rounded-2xl p-4 backdrop-blur-md shadow-xl"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <PackageSearch size={16} className="text-amber-400 flex-shrink-0" />
                  <span className="text-white font-bold text-sm">Produto não cadastrado</span>
                </div>
                <button onClick={resetScanner} className="text-slate-400 hover:text-white transition-colors">
                  <X size={16} />
                </button>
              </div>
              <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
                Código <span className="font-mono text-amber-400">{scanState.code}</span> não foi encontrado no banco de dados. Este produto ainda não tem preços registrados.
              </p>
              <button
                onClick={resetScanner}
                className="mt-3 w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl transition-colors cursor-pointer"
              >
                Escanear outro produto
              </button>
            </motion.div>
          )}

          {scanState.phase === 'error' && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-sm bg-red-950/95 border border-red-500/30 rounded-2xl p-4 backdrop-blur-md shadow-xl"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertCircle size={16} className="text-red-400" />
                  <span className="text-white font-bold text-sm">Erro</span>
                </div>
                <button onClick={resetScanner} className="text-slate-400 hover:text-white transition-colors">
                  <X size={16} />
                </button>
              </div>
              <p className="text-red-300 text-xs mt-1">{scanState.error as string ?? (scanState as any).message}</p>
              <button
                onClick={resetScanner}
                className="mt-3 w-full py-2.5 bg-slate-700 hover:bg-slate-600 text-white font-bold text-sm rounded-xl transition-colors cursor-pointer"
              >
                Tentar novamente
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Top bar controls */}
      <div className="absolute top-6 left-0 w-full px-5 z-40 flex justify-between items-center">
        <div className="flex items-center gap-2 bg-black/40 border border-white/10 px-3 py-1.5 rounded-full backdrop-blur-md">
          <Scan size={13} className="text-emerald-400" />
          <span className="font-bold text-[10px] text-white tracking-wider uppercase">Leitor Inteligente</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundEnabled((s) => !s)}
            className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center border transition-all cursor-pointer ${
              soundEnabled
                ? 'bg-white/15 text-white border-white/20'
                : 'bg-red-500/20 text-red-300 border-red-500/30'
            }`}
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-9 h-9 rounded-full bg-white/15 text-white border border-white/20 hover:bg-white/25 backdrop-blur-md flex items-center justify-center transition-all cursor-pointer"
            title="Importar foto com código de barras"
          >
            <Upload size={14} />
          </button>

          <button
            onClick={() => setShowManualInput((v) => !v)}
            className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center border transition-all cursor-pointer ${
              showManualInput
                ? 'bg-amber-400/30 text-amber-300 border-amber-400/40'
                : 'bg-white/15 text-white border-white/20 hover:bg-white/25'
            }`}
            title="Inserir código manualmente"
          >
            <Keyboard size={14} />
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
    </div>
  );
}
