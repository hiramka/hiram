import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowUpRight,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Folder,
  Terminal
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { soundFx } from '../utils/soundEffects';
import { web3Socket, Web3Data } from '../utils/web3Socket';

interface HeroProps {
  onOpenContact: () => void;
  onOpenMiniGame: () => void;
  onOpenResume: () => void;
  onOpenTerminal: () => void;
  onOpenFolder: () => void;
  darkMode?: boolean;
  onToggleTheme?: () => void;
}

interface Position {
  x: number;
  y: number;
}

export const Hero: React.FC<HeroProps> = ({
  onOpenContact,
  onOpenMiniGame,
  onOpenResume,
  onOpenTerminal,
  onOpenFolder,
  darkMode = true,
  onToggleTheme,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [web3Data, setWeb3Data] = useState<Web3Data>(web3Socket.getData());
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);

  useEffect(() => {
    const unsub = web3Socket.subscribe((data) => setWeb3Data(data));
    return () => unsub();
  }, []);

  // Responsive layout computation to prevent overlaps on any viewport
  const getInitialPositions = (): { [key: string]: Position } => {
    const width = typeof window !== 'undefined' ? Math.min(window.innerWidth - 64, 1100) : 1000;

    if (width < 960) {
      // Tablet / Medium screens
      return {
        coffee: { x: 15, y: 15 },
        profileCard: { x: 110, y: 15 },
        stickyNote: { x: 410, y: 15 },
        lamp: { x: 630, y: 15 },
        phone: { x: 20, y: 440 },
        folder: { x: 160, y: 440 },
        terminal: { x: 450, y: 410 },
      };
    }

    // Large desktop standard blueprint layout
    return {
      coffee: { x: 20, y: 20 },
      profileCard: { x: 140, y: 15 },
      stickyNote: { x: 460, y: 20 },
      lamp: { x: 710, y: 20 },
      phone: { x: 20, y: 450 },
      folder: { x: 170, y: 450 },
      terminal: { x: 570, y: 410 },
    };
  };

  const [positions, setPositions] = useState<{ [key: string]: Position }>(getInitialPositions);
  const [activeDrag, setActiveDrag] = useState<string | null>(null);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pointerOriginRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const didDragRef = useRef(false);
  const hasCustomPositionsRef = useRef(false);
  const [phoneRinging, setPhoneRinging] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!activeDrag && !hasCustomPositionsRef.current) {
        setPositions(getInitialPositions());
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeDrag]);

  const resetPositions = () => {
    hasCustomPositionsRef.current = false;
    setPositions(getInitialPositions());
  };

  const handlePointerDown = (id: string, e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-no-drag="true"]')) return;
    setActiveDrag(id);
    didDragRef.current = false;
    pointerOriginRef.current = { x: e.clientX, y: e.clientY };
    dragStartRef.current = {
      x: e.clientX - positions[id].x,
      y: e.clientY - positions[id].y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (id: string, e: React.PointerEvent<HTMLDivElement>) => {
    if (activeDrag !== id) return;
    const distance = Math.hypot(
      e.clientX - pointerOriginRef.current.x,
      e.clientY - pointerOriginRef.current.y
    );
    if (!didDragRef.current && distance < 5) return;

    didDragRef.current = true;
    hasCustomPositionsRef.current = true;
    const newX = e.clientX - dragStartRef.current.x;
    const newY = e.clientY - dragStartRef.current.y;

    const maxW = containerRef.current ? containerRef.current.clientWidth - 100 : 1000;
    const maxH = containerRef.current ? containerRef.current.clientHeight - 80 : 700;

    setPositions((prev) => ({
      ...prev,
      [id]: { x: Math.max(-10, Math.min(maxW, newX)), y: Math.max(-10, Math.min(maxH, newY)) },
    }));
  };

  const handlePointerUp = (id: string, e: React.PointerEvent<HTMLDivElement>) => {
    if (activeDrag === id) {
      setActiveDrag(null);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const runIfNotDragged = (action: () => void) => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    action();
  };

  return (
    <section id="home" className="relative min-h-[580px] md:min-h-[720px] w-full pt-4 pb-8 md:pb-12 overflow-hidden">
      {/* Top Controls Bar */}
      <div className="flex items-center justify-between mb-4 text-xs font-mono text-slate-400 gap-2 flex-wrap">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-blue-400 font-semibold">
            <Sparkles size={14} /> CANVAS BLUEPRINT WORKSPACE
          </span>

          {/* Live Binance Spot WebSocket Badge */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#0d1424] border border-[#1e2e4a] text-[11px] font-mono shadow-sm">
            <span className="relative flex h-2 w-2">
              {web3Data.status === 'connected' && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  web3Data.status === 'connected'
                    ? 'bg-emerald-500'
                    : web3Data.status === 'offline'
                    ? 'bg-rose-500'
                    : 'bg-amber-400'
                }`}
              ></span>
            </span>
            <span
              className={`font-bold ${
                web3Data.status === 'connected'
                  ? 'text-emerald-400'
                  : web3Data.status === 'offline'
                  ? 'text-rose-400'
                  : 'text-amber-400'
              }`}
            >
              {web3Data.status === 'connected' ? 'LIVE WS' : web3Data.status.toUpperCase()}
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-200 font-bold">
              ETH {web3Data.ethPrice ? `$${web3Data.ethPrice}` : '--'}
            </span>
            <span className="hidden sm:inline text-slate-600">|</span>
            <span className="hidden sm:inline text-sky-400">
              SOL {web3Data.solPrice ? `$${web3Data.solPrice}` : '--'}
            </span>
          </div>
        </div>

        {!isMobile && (
          <button
            onClick={resetPositions}
            className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer btn-tactile"
          >
            <RotateCcw size={12} /> Reset Canvas Items
          </button>
        )}
      </div>

      {isMobile ? (
        /* Mobile-Optimized Layout */
        <div className="w-full rounded-3xl border border-slate-800/80 bg-[#070a13]/70 backdrop-blur-xl p-5 space-y-6">
          {/* Profile Card Header */}
          <div className="relative max-w-xs mx-auto p-5 rounded-[28px] bg-[#0d1526]/95 border-2 border-[#1e2d4a] shadow-2xl text-center space-y-3">
            <div className="relative w-24 h-24 mx-auto rounded-2xl overflow-hidden ring-2 ring-blue-500/30">
              <img
                src="/images/me-small.jpg"
                alt={PORTFOLIO_DATA.personal.name}
                width={96}
                height={96}
                className="w-full h-full object-cover"
                loading="eager"
              />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center justify-center gap-1.5">
                <h2 className="text-base font-bold font-display text-white">{PORTFOLIO_DATA.personal.name}</h2>
                <span className="w-4 h-4 rounded-full bg-[#00d084] text-slate-950 text-[10px] font-bold flex items-center justify-center shadow-md">✓</span>
              </div>
              <p className="text-[11px] font-mono text-slate-400">{PORTFOLIO_DATA.personal.title}</p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                onClick={onOpenContact}
                className="btn-tactile px-4 py-2 rounded-full bg-white text-slate-950 font-bold text-xs shadow-lg flex items-center gap-1 cursor-pointer"
              >
                LET'S TALK <ArrowUpRight size={13} className="arrow-icon" />
              </button>
              <a
                href={`https://wa.me/${PORTFOLIO_DATA.personal.whatsappNumber}?text=${encodeURIComponent(PORTFOLIO_DATA.personal.whatsappMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-tactile w-8 h-8 rounded-full bg-white/90 text-slate-950 flex items-center justify-center shadow-lg"
                title="WhatsApp Direct"
              >
                <MessageSquare size={14} className="fill-emerald-600 text-emerald-600" />
              </a>
            </div>
          </div>

          {/* Main Editorial Headline */}
          <div className="text-center space-y-3 pt-2">
            <p className="text-[11px] font-mono tracking-widest text-slate-400 uppercase">
              • {PORTFOLIO_DATA.personal.eyebrow}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight tracking-tight">
              {PORTFOLIO_DATA.personal.headlinePrefix}
              <span className="font-serif italic bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
                {PORTFOLIO_DATA.personal.headlineAccent1}
              </span>
              <br />
              {PORTFOLIO_DATA.personal.headlineMiddle}
              <span className="text-[#ff5533]">{PORTFOLIO_DATA.personal.headlineAccent2}</span>
            </h1>

            {/* Action Buttons Below Headline */}
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={onOpenMiniGame}
                className="btn-tactile px-5 py-2.5 rounded-full bg-[#18181b] text-white font-bold text-xs shadow-xl cursor-pointer flex items-center gap-1.5 hover:bg-black"
              >
                PLAY A ROUND ↓
              </button>
              <button
                onClick={onOpenResume}
                className="btn-tactile px-5 py-2.5 rounded-full bg-white/70 backdrop-blur-md border border-slate-300 text-slate-900 font-bold text-xs shadow-sm cursor-pointer flex items-center gap-1.5 hover:bg-white"
              >
                ↓ RÉSUMÉ
              </button>
            </div>
          </div>

          {/* Interactive Mobile Desk Tools Tray */}
          <div className="pt-3 border-t border-slate-800/80">
            <p className="text-[11px] font-mono text-center text-slate-400 mb-2.5">
              ⚡ Interactive Tools (Tap to test):
            </p>
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2 text-center">
              {/* Coffee */}
              <button
                type="button"
                onClick={() => {
                  soundFx.playCoffeeSip();
                  void import('canvas-confetti').then((m) => m.default({ particleCount: 30, spread: 45, origin: { y: 0.6 } }));
                }}
                className="p-2 rounded-2xl bg-[#0d1424] border border-[#1e2e4a] flex flex-col items-center gap-1 active:scale-95 transition-transform cursor-pointer"
                title="Sip Coffee"
              >
                <img src="/images/coffee1.webp" alt="Coffee" width={24} height={32} className="w-6 h-8 object-contain" />
                <span className="text-[9px] sm:text-[10px] font-mono text-slate-300 font-bold">Coffee</span>
              </button>

              {/* Lamp */}
              <button
                type="button"
                onClick={() => {
                  soundFx.playLampSwitch();
                  onToggleTheme?.();
                }}
                className="p-2 rounded-2xl bg-[#0d1424] border border-[#1e2e4a] flex flex-col items-center gap-1 active:scale-95 transition-transform cursor-pointer"
                title="Toggle Theme"
              >
                <img src="/images/bluelamp1.webp" alt="Lamp" width={28} height={32} className="w-7 h-8 object-contain" />
                <span className="text-[9px] sm:text-[10px] font-mono text-slate-300 font-bold">Mood</span>
              </button>

              {/* Shipped Projects Folder */}
              <button
                type="button"
                onClick={() => {
                  soundFx.playFolderOpen();
                  onOpenFolder();
                }}
                className="p-2 rounded-2xl bg-[#0d1424] border border-[#1e2e4a] flex flex-col items-center gap-1 active:scale-95 transition-transform cursor-pointer"
                title="Shipped Projects"
              >
                <div className="w-7 h-8 rounded-lg bg-gradient-to-tr from-sky-500 to-blue-400 border border-sky-300 flex items-center justify-center text-white">
                  <Folder size={15} />
                </div>
                <span className="text-[9px] sm:text-[10px] font-mono text-slate-300 font-bold">Projects</span>
              </button>

              {/* Phone */}
              <button
                type="button"
                onClick={() => {
                  soundFx.playPhoneRing();
                  setPhoneRinging(true);
                  onOpenContact();
                  setTimeout(() => setPhoneRinging(false), 2000);
                }}
                className="p-2 rounded-2xl bg-[#0d1424] border border-[#1e2e4a] flex flex-col items-center gap-1 active:scale-95 transition-transform cursor-pointer"
                title="Contact"
              >
                <img src="/images/blue_phone.webp" alt="Phone" width={28} height={32} className={`w-7 h-8 object-contain ${phoneRinging ? 'animate-bounce' : ''}`} />
                <span className="text-[9px] sm:text-[10px] font-mono text-slate-300 font-bold">Contact</span>
              </button>

              {/* Terminal */}
              <button
                type="button"
                onClick={() => {
                  soundFx.playTerminalClack();
                  onOpenTerminal();
                }}
                className="p-2 rounded-2xl bg-[#0d1424] border border-[#1e2e4a] flex flex-col items-center gap-1 active:scale-95 transition-transform cursor-pointer"
                title="Terminal"
              >
                <div className="w-7 h-8 rounded-lg bg-sky-950 border border-sky-400 flex items-center justify-center text-sky-400">
                  <Terminal size={15} />
                </div>
                <span className="text-[9px] sm:text-[10px] font-mono text-slate-300 font-bold">Terminal</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Desktop Interactive Blueprint Canvas Area */
        <div
          ref={containerRef}
          className="relative w-full min-h-[660px] rounded-3xl border border-slate-800/80 bg-[#070a13]/70 backdrop-blur-xl p-4 sm:p-8 overflow-hidden"
        >
        {/* 1. Coffee Cup */}
        <div
          className="draggable-item text-center group z-20"
          style={{
            transform: `translate3d(${positions.coffee.x}px, ${positions.coffee.y}px, 0)`,
          }}
          onPointerDown={(e) => handlePointerDown('coffee', e)}
          onPointerMove={(e) => handlePointerMove('coffee', e)}
          onPointerUp={(e) => handlePointerUp('coffee', e)}
        >
          <button
            type="button"
            onClick={() => runIfNotDragged(() => {
              soundFx.playCoffeeSip();
              void import('canvas-confetti').then((m) => m.default({ particleCount: 40, spread: 50, origin: { x: 0.2, y: 0.2 } }));
            })}
            aria-label="Sip coffee"
            title="Click for coffee ☕"
            className="animate-float-slow bg-transparent border-0 p-0 cursor-pointer"
          >
            <div className="relative w-16 h-20 mx-auto flex items-center justify-center filter drop-shadow-2xl hover:scale-110 transition-transform cursor-grab active:cursor-grabbing">
              <img
                src="/images/coffee1.webp"
                alt="Coffee Cup"
                width={56}
                height={72}
                className="w-14 h-[72px] object-contain pointer-events-none"
              />
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#0d1424] text-white text-[10px] font-mono font-bold shadow-xl border border-slate-700/80 inline-block mt-1">
              Move me around
            </span>
          </button>
        </div>

        {/* 2. Official Profile Card Widget */}
        <div
          className="draggable-item z-30"
          style={{
            transform: `translate3d(${positions.profileCard.x}px, ${positions.profileCard.y}px, 0)`,
          }}
          onPointerDown={(e) => handlePointerDown('profileCard', e)}
          onPointerMove={(e) => handlePointerMove('profileCard', e)}
          onPointerUp={(e) => handlePointerUp('profileCard', e)}
        >
          <div className="relative w-[270px] p-5 rounded-[28px] bg-[#0d1526]/95 border-2 border-[#1e2d4a] shadow-2xl shadow-blue-950/40 text-center space-y-4 hover:border-blue-500/50 transition-colors">
            <div className="absolute -top-5 -left-5 z-40 pointer-events-none">
              <svg className="w-8 h-8 text-[#2563eb] fill-current filter drop-shadow-md transform -rotate-12" viewBox="0 0 24 24">
                <path d="M3 3l7 18 3-7 7-3L3 3z" />
              </svg>
            </div>

            <div className="relative w-28 h-28 mx-auto rounded-2xl overflow-hidden ring-2 ring-blue-500/30">
              <img
                src="/images/me-small.jpg"
                alt={PORTFOLIO_DATA.personal.name}
                width={112}
                height={112}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-center gap-1.5">
                <h2 className="text-lg font-bold font-display text-white">{PORTFOLIO_DATA.personal.name}</h2>
                <span className="w-5 h-5 rounded-full bg-[#00d084] text-slate-950 text-xs font-bold flex items-center justify-center shadow-md">✓</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                data-no-drag="true"
                onClick={onOpenContact}
                className="btn-tactile px-5 py-2.5 rounded-full bg-white text-slate-950 font-bold text-xs shadow-lg flex items-center gap-1 cursor-pointer"
              >
                LET'S TALK <ArrowUpRight size={14} className="arrow-icon" />
              </button>
              <a
                data-no-drag="true"
                href={`https://wa.me/${PORTFOLIO_DATA.personal.whatsappNumber}?text=${encodeURIComponent(PORTFOLIO_DATA.personal.whatsappMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Direct"
                className="btn-tactile w-9 h-9 rounded-full bg-white/90 text-slate-950 flex items-center justify-center shadow-lg"
                title="WhatsApp Direct"
              >
                <MessageSquare size={16} className="fill-emerald-600 text-emerald-600" />
              </a>
            </div>
          </div>
        </div>

        {/* 3. Sticky Post-it Note Widget */}
        <div
          className="draggable-item text-center z-20"
          style={{
            transform: `translate3d(${positions.stickyNote.x}px, ${positions.stickyNote.y}px, 0)`,
          }}
          onPointerDown={(e) => handlePointerDown('stickyNote', e)}
          onPointerMove={(e) => handlePointerMove('stickyNote', e)}
          onPointerUp={(e) => handlePointerUp('stickyNote', e)}
        >
          <div className="animate-float-medium">
            <div className="relative w-[210px] p-5 rounded-2xl bg-white border border-slate-200 shadow-2xl text-left font-sans text-xs space-y-1.5 text-slate-900">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-12 h-4 bg-slate-900 rounded-sm shadow-sm" />

              <div className="font-semibold text-slate-900 pt-1 text-sm">Ship it.</div>
              <div className="font-semibold text-slate-900 text-sm">Ask why twice.</div>
              <div className="font-semibold text-slate-900 text-sm">Fewer moving parts.</div>
              <div className="text-[#ff5533] italic font-bold text-sm pt-1">{PORTFOLIO_DATA.personal.yearsLabel}</div>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#0d1424] text-white text-[10px] font-mono font-bold shadow-xl border border-slate-700/80 inline-block mt-2">
              Move me around
            </span>
          </div>
        </div>

        {/* 4. Desk Lamp (Light/Dark Mode Toggle) */}
        <div
          className="draggable-item text-center z-30"
          style={{
            transform: `translate3d(${positions.lamp.x}px, ${positions.lamp.y}px, 0)`,
          }}
          onPointerDown={(e) => handlePointerDown('lamp', e)}
          onPointerMove={(e) => handlePointerMove('lamp', e)}
          onPointerUp={(e) => handlePointerUp('lamp', e)}
        >
          <button
            type="button"
            onClick={() => runIfNotDragged(() => {
              soundFx.playLampSwitch();
              onToggleTheme?.();
            })}
            aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={darkMode ? 'Switch to Light Mode 💡' : 'Switch to Dark Mode 🌙'}
            className="animate-float-reverse bg-transparent border-0 p-0 cursor-pointer"
          >
            <div className="relative group cursor-pointer inline-block">
              {darkMode && (
                <div className="absolute -inset-8 bg-yellow-400/30 rounded-full blur-2xl pointer-events-none" />
              )}
              <img
                src="/images/bluelamp1.webp"
                alt="Desk Lamp"
                width={104}
                height={104}
                className={`w-[104px] h-[104px] object-contain filter drop-shadow-2xl transition-all pointer-events-none ${darkMode ? 'brightness-125 scale-105' : 'brightness-90 opacity-80'}`}
              />
            </div>
            <span className="px-3 py-1 rounded-full bg-[#0d1424] text-white text-[10px] font-mono font-bold shadow-xl border border-slate-700/80 block w-max mx-auto mt-1 cursor-pointer hover:border-yellow-400 transition-colors">
              Switch the mood
            </span>
          </button>
        </div>

        {/* 5. Vintage Phone (Hotline / Contact Modal) */}
        <div
          className="draggable-item text-center z-30"
          style={{
            transform: `translate3d(${positions.phone.x}px, ${positions.phone.y}px, 0)`,
          }}
          onPointerDown={(e) => handlePointerDown('phone', e)}
          onPointerMove={(e) => handlePointerMove('phone', e)}
          onPointerUp={(e) => handlePointerUp('phone', e)}
        >
          <button
            type="button"
            onClick={() => runIfNotDragged(() => {
              soundFx.playPhoneRing();
              setPhoneRinging(true);
              onOpenContact();
              setTimeout(() => setPhoneRinging(false), 2000);
            })}
            aria-label="Open contact dialog"
            title="Click to open Contact 📞"
            className="animate-float-slow bg-transparent border-0 p-0 cursor-pointer"
          >
            <div className="relative inline-block cursor-pointer">
              <div className={`${phoneRinging ? 'animate-bounce' : 'hover:scale-110 transition-transform'}`}>
                <img
                  src="/images/blue_phone.webp"
                  alt="Retro Phone"
                  width={88}
                  height={88}
                  className="w-[88px] h-[88px] object-contain filter drop-shadow-2xl pointer-events-none"
                />
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#0d1424] text-white text-[10px] font-mono font-bold shadow-xl border border-slate-700/80 block w-max mx-auto mt-1">
              Get in touch
            </span>
          </button>
        </div>

        {/* 6. Blue Shipped Projects Folder */}
        <div
          className="draggable-item text-center z-30"
          style={{
            transform: `translate3d(${positions.folder.x}px, ${positions.folder.y}px, 0)`,
          }}
          onPointerDown={(e) => handlePointerDown('folder', e)}
          onPointerMove={(e) => handlePointerMove('folder', e)}
          onPointerUp={(e) => handlePointerUp('folder', e)}
        >
          <button
            type="button"
            onClick={() => runIfNotDragged(() => {
              soundFx.playFolderOpen();
              onOpenFolder();
            })}
            aria-label="Open shipped projects directory"
            title="Click to open Shipped Projects 📁"
            className="animate-float-medium bg-transparent border-0 p-0 cursor-pointer"
          >
            <div className="cursor-pointer hover:scale-110 transition-transform inline-block">
              <div className="w-20 h-16 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-400 border-2 border-sky-300 shadow-xl shadow-sky-500/30 flex items-center justify-center">
                <Folder size={32} className="text-white fill-white/80" />
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#0d1424] text-white text-[10px] font-mono font-bold shadow-xl border border-slate-700/80 block w-max mx-auto mt-2">
              Shipped Projects
            </span>
          </button>
        </div>

        {/* 7. Interactive Terminal Window */}
        <div
          className="draggable-item text-center z-30"
          style={{
            transform: `translate3d(${positions.terminal.x}px, ${positions.terminal.y}px, 0)`,
          }}
          onPointerDown={(e) => handlePointerDown('terminal', e)}
          onPointerMove={(e) => handlePointerMove('terminal', e)}
          onPointerUp={(e) => handlePointerUp('terminal', e)}
        >
          <button
            type="button"
            onClick={() => runIfNotDragged(() => {
              soundFx.playTerminalClack();
              onOpenTerminal();
            })}
            aria-label="Open interactive terminal"
            className="bg-transparent border-0 p-0 text-center cursor-pointer"
          >
            <div className="relative w-[280px] p-4 rounded-2xl bg-[#e0f2fe]/95 border border-sky-300 shadow-2xl font-mono text-xs cursor-pointer space-y-2 hover:border-sky-400 transition-colors text-left">
              <div className="flex items-center justify-between border-b border-sky-200 pb-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 inline-block" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block" />
                </div>
                <span className="text-[11px] text-sky-800 font-bold">{PORTFOLIO_DATA.personal.name.split(' ')[0]} ~ zsh</span>
              </div>

              <div className="space-y-1.5 text-[11px]">
                <div>
                  <span className="text-blue-600 font-bold">~ $ who_am_i</span>
                  <p className="text-slate-800 font-medium pl-2">
                    {PORTFOLIO_DATA.personal.title} · {PORTFOLIO_DATA.personal.location} · {PORTFOLIO_DATA.personal.yearsOfExperience}
                  </p>
                </div>
                <div>
                  <span className="text-blue-600 font-bold">~ $ focus</span>
                  <p className="text-slate-800 font-medium pl-2">{PORTFOLIO_DATA.personal.focus}</p>
                </div>
                <div className="text-blue-600 font-bold animate-pulse">~ $ _</div>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#0d1424] text-white text-[10px] font-mono font-bold shadow-xl border border-slate-700/80 inline-block mt-2">
              Move me around
            </span>
          </button>
        </div>

        {/* Center Main Editorial Headline */}
        <div className="pt-48 sm:pt-60 md:pt-64 pb-12 max-w-3xl mx-auto text-center space-y-4 relative z-10 pointer-events-auto">
          <p className="text-xs font-mono tracking-widest text-slate-400 uppercase">
            • {PORTFOLIO_DATA.personal.eyebrow}
          </p>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-white leading-[1.18] tracking-tight">
            {PORTFOLIO_DATA.personal.headlinePrefix}
            <span className="font-serif italic bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
              {PORTFOLIO_DATA.personal.headlineAccent1}
            </span>
            <br />
            {PORTFOLIO_DATA.personal.headlineMiddle}
            <span className="text-[#ff5533] font-extrabold block">{PORTFOLIO_DATA.personal.headlineAccent2}</span>
          </h1>

          {/* Action Buttons Below Headline */}
          <div className="flex items-center justify-center gap-3 pt-4">
            <button
              onClick={onOpenMiniGame}
              className="btn-tactile px-6 py-3 rounded-full bg-[#18181b] text-white font-bold text-xs shadow-xl cursor-pointer flex items-center gap-1.5 hover:bg-black"
            >
              PLAY A ROUND ↓
            </button>
            <button
              onClick={onOpenResume}
              className="btn-tactile px-6 py-3 rounded-full bg-white/60 backdrop-blur-md border border-slate-300 text-slate-900 font-bold text-xs shadow-sm cursor-pointer flex items-center gap-1.5 hover:bg-white"
            >
              ↓ RÉSUMÉ
            </button>
          </div>

          <p className="text-[11px] font-mono text-slate-500 pt-2">
            try dragging items around.
          </p>
        </div>
      </div>
      )}
    </section>
  );
};
