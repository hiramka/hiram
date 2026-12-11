import React, { useState, useCallback } from 'react';
import { X, Gamepad2, RefreshCw, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useDialogModal } from '../hooks/useDialogModal';

interface MiniGameModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface MemoryCard {
  id: number;
  icon: string;
  name: string;
  uniqueId: number;
}

const CARDS_DATA = [
  { id: 1, icon: '⚛️', name: 'React' },
  { id: 2, icon: '⚡', name: 'Vite' },
  { id: 3, icon: '🐍', name: 'Python' },
  { id: 4, icon: '🚀', name: 'Next.js' },
  { id: 5, icon: '🤖', name: 'Gemini AI' },
  { id: 6, icon: '🐳', name: 'Docker' },
];

function createShuffledDeck(): MemoryCard[] {
  return [...CARDS_DATA, ...CARDS_DATA]
    .map((item, index) => ({ ...item, uniqueId: index }))
    .sort(() => Math.random() - 0.5);
}

export const MiniGameModal: React.FC<MiniGameModalProps> = ({ isOpen, onClose }) => {
  const [cards, setCards] = useState<MemoryCard[]>(createShuffledDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  const initGame = useCallback(() => {
    setCards(createShuffledDeck());
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  }, []);

  const handleClose = useCallback(() => {
    initGame();
    onClose();
  }, [initGame, onClose]);

  const dialogRef = useDialogModal(isOpen, handleClose);

  const handleCardClick = (index: number) => {
    if (flipped.length === 2 || flipped.includes(index) || matched.includes(index)) return;

    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [first, second] = newFlipped;
      if (cards[first].id === cards[second].id) {
        setMatched((prev) => {
          const next = [...prev, first, second];
          if (next.length === cards.length) {
            confetti({ particleCount: 150, spread: 80, origin: { y: 0.5 } });
          }
          return next;
        });
        setFlipped([]);
      } else {
        setTimeout(() => setFlipped([]), 900);
      }
    }
  };

  if (!isOpen) return null;

  const isGameOver = matched.length === cards.length && cards.length > 0;

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="minigame-modal-title"
        tabIndex={-1}
        className="modal-content p-6 sm:p-8 relative outline-none"
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close memory game"
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-2 mb-2 text-purple-400 font-mono text-xs font-bold uppercase">
          <Gamepad2 size={16} /> Dev Memory Match Game
        </div>

        <h2
          id="minigame-modal-title"
          className="text-2xl font-bold font-display text-white mb-2"
        >
          Play a Quick Round 🎮
        </h2>
        <p className="text-sm text-slate-300 mb-6">
          Match pairs of tech stack icons! Can you beat it in under 10 moves?
        </p>

        {/* Stats */}
        <div className="flex items-center justify-between mb-6 px-4 py-2 rounded-xl bg-[#0d1424] border border-[#1e2e4a] text-xs font-mono">
          <span>
            Moves: <strong className="text-blue-400">{moves}</strong>
          </span>
          <span>
            Matched:{' '}
            <strong className="text-emerald-400">
              {matched.length / 2} / {CARDS_DATA.length}
            </strong>
          </span>
          <button
            type="button"
            onClick={initGame}
            className="flex items-center gap-1 text-purple-400 hover:underline cursor-pointer"
          >
            <RefreshCw size={12} /> Restart
          </button>
        </div>

        {/* Game Grid */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          {cards.map((card, idx) => {
            const isFlipped = flipped.includes(idx) || matched.includes(idx);

            return (
              <button
                key={card.uniqueId}
                type="button"
                onClick={() => handleCardClick(idx)}
                aria-label={isFlipped ? `${card.name} card` : `Hidden card ${idx + 1}`}
                aria-pressed={isFlipped}
                className={`h-20 rounded-xl flex items-center justify-center text-2xl font-bold cursor-pointer transition-all duration-300 transform border ${
                  isFlipped
                    ? 'bg-blue-600 text-white border-blue-400 shadow-lg rotate-0'
                    : 'bg-[#121a2d] border-[#1e2e4a] hover:border-blue-500 hover:scale-105'
                }`}
              >
                {isFlipped ? card.icon : '❓'}
              </button>
            );
          })}
        </div>

        {/* Victory Message */}
        {isGameOver && (
          <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-center space-y-2">
            <div className="flex items-center justify-center gap-2 text-lg font-bold">
              <Trophy size={20} className="text-amber-400" /> YOU WON IN {moves} MOVES!
            </div>
            <p className="text-xs">Great focus! Ready to build something together?</p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 px-5 inline-block cursor-pointer transition-colors"
            >
              Back to Portfolio
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
