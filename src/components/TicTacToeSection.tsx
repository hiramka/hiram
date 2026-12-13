import React, { useState, useRef, useEffect } from 'react';
import { RefreshCw, Cpu } from 'lucide-react';
import {
  Difficulty,
  calculateWinnerResult,
  getAIMove,
} from '../utils/ticTacToeAi';

const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; description: string; badgeClass: string }
> = {
  casual: {
    label: 'Casual',
    description: 'Warm-up heuristic AI — leaves openings for clever traps.',
    badgeClass: 'text-emerald-400',
  },
  hard: {
    label: 'Hard',
    description: 'Tactical AI — always blocks threats and plays deep Minimax 85% of turns.',
    badgeClass: 'text-amber-400',
  },
  unbeatable: {
    label: 'Unbeatable',
    description: 'Full Minimax engine with alpha-beta pruning — best you can earn is a draw.',
    badgeClass: 'text-rose-400',
  },
};

export const TicTacToeSection: React.FC = () => {
  const [difficulty, setDifficulty] = useState<Difficulty>('hard');
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [winner, setWinner] = useState<'X' | 'O' | 'DRAW' | null>(null);
  const [winningLine, setWinningLine] = useState<number[]>([]);
  const [starter, setStarter] = useState<'X' | 'O'>('X');
  const [score, setScore] = useState({ human: 0, ai: 0, draws: 0 });
  const aiTimerRef = useRef<number | null>(null);

  const clearAiTimer = () => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAiTimer();
  }, []);

  const startFreshBoard = (nextStarter: 'X' | 'O', activeDifficulty: Difficulty) => {
    clearAiTimer();
    setStarter(nextStarter);
    setWinner(null);
    setWinningLine([]);

    const emptyBoard = Array(9).fill(null);

    if (nextStarter === 'O') {
      setIsXNext(false);
      setBoard(emptyBoard);
      aiTimerRef.current = window.setTimeout(() => {
        aiTimerRef.current = null;
        const firstMove = getAIMove(emptyBoard, activeDifficulty) ?? 4;
        const b = Array(9).fill(null);
        b[firstMove] = 'O';
        setBoard(b);
        setIsXNext(true);
      }, 400);
    } else {
      setBoard(emptyBoard);
      setIsXNext(true);
    }
  };

  const handleCellClick = (index: number) => {
    if (board[index] || winner || !isXNext) return;

    const nextBoard = [...board];
    nextBoard[index] = 'X';
    setBoard(nextBoard);

    const winResult = calculateWinnerResult(nextBoard);
    if (winResult) {
      setWinner(winResult.winner);
      setWinningLine(winResult.line);
      setScore((prev) => ({ ...prev, human: prev.human + 1 }));
      void import('canvas-confetti').then((m) =>
        m.default({ particleCount: 100, spread: 70, origin: { y: 0.6 } })
      );
      return;
    }

    if (nextBoard.every((cell) => cell !== null)) {
      setWinner('DRAW');
      setScore((prev) => ({ ...prev, draws: prev.draws + 1 }));
      return;
    }

    // AI turn (O)
    setIsXNext(false);
    clearAiTimer();
    const activeDifficulty = difficulty;
    aiTimerRef.current = window.setTimeout(() => {
      aiTimerRef.current = null;
      const aiIndex = getAIMove(nextBoard, activeDifficulty);

      if (aiIndex !== null) {
        const aiBoard = [...nextBoard];
        aiBoard[aiIndex] = 'O';
        setBoard(aiBoard);

        const aiWinResult = calculateWinnerResult(aiBoard);
        if (aiWinResult) {
          setWinner(aiWinResult.winner);
          setWinningLine(aiWinResult.line);
          setScore((prev) => ({ ...prev, ai: prev.ai + 1 }));
        } else if (aiBoard.every((cell) => cell !== null)) {
          setWinner('DRAW');
          setScore((prev) => ({ ...prev, draws: prev.draws + 1 }));
        }
      }
      setIsXNext(true);
    }, 450);
  };

  const resetGame = () => {
    const nextStarter = starter === 'X' ? 'O' : 'X';
    startFreshBoard(nextStarter, difficulty);
  };

  const handleDifficultyChange = (nextDifficulty: Difficulty) => {
    if (nextDifficulty === difficulty) return;
    setDifficulty(nextDifficulty);
    startFreshBoard('X', nextDifficulty);
  };

  return (
    <section id="playground" className="py-16 border-t border-[#1e2e4a] text-center">
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-center gap-2 text-xs font-mono tracking-widest text-slate-400 uppercase">
          <Cpu size={14} className="text-blue-400" />
          LET'S PLAY WITH ME
        </div>

        <h2 className="text-4xl font-extrabold font-display text-white">
          Tic-tac-toe, on the house.
        </h2>

        <p className="text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
          You're X, Hiram is playing O.{' '}
          <span className="text-slate-200 font-medium">
            {DIFFICULTY_META[difficulty].description}
          </span>
        </p>

        {/* Difficulty Selector */}
        <div
          role="group"
          aria-label="AI Difficulty"
          className="inline-flex items-center gap-1 p-1 rounded-full bg-[#0d1424] border border-[#1e2e4a]"
        >
          {(['casual', 'hard', 'unbeatable'] as Difficulty[]).map((level) => {
            const isSelected = difficulty === level;
            return (
              <button
                key={level}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleDifficultyChange(level)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {DIFFICULTY_META[level].label}
              </button>
            );
          })}
        </div>

        {/* Live Score Counter Badge */}
        <div>
          <div className="inline-flex items-center gap-4 px-4 py-1.5 rounded-full bg-[#101828] border border-[#1e2e4a] text-xs font-mono shadow-md">
            <span className="text-blue-400 font-bold">You (X): {score.human}</span>
            <span className="text-slate-600">|</span>
            <span className="text-emerald-400 font-bold">Hiram (O): {score.ai}</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">Ties: {score.draws}</span>
          </div>
        </div>

        {/* Turn & Match Status */}
        <div className="text-xs font-mono font-bold text-blue-400 pt-1">
          {winner ? (
            winner === 'DRAW' ? (
              <span className="text-yellow-400">It's a draw! 🤝</span>
            ) : winner === 'X' ? (
              <span className="text-emerald-400">🎉 You Won! Impressive move.</span>
            ) : (
              <span className="text-rose-400">Hiram (O) won this round! 🏆</span>
            )
          ) : isXNext ? (
            <span>Your turn — you're <span className="text-blue-400">X</span> {starter === 'O' ? '(Hiram opened)' : ''}</span>
          ) : (
            <span className="text-slate-400 animate-pulse">Hiram is calculating...</span>
          )}
        </div>

        {/* Game Board Container */}
        <div className="w-[320px] h-[320px] mx-auto my-5 p-3 rounded-2xl border-2 border-slate-200/80 bg-[#12192b] shadow-2xl">
          <div className="grid grid-cols-3 grid-rows-3 w-full h-full border border-blue-500/30 rounded-xl overflow-hidden divide-x divide-y divide-blue-500/30">
            {board.map((cell, idx) => {
              const isWinningCell = winningLine.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(cell || winner || !isXNext)}
                  onClick={() => handleCellClick(idx)}
                  aria-label={`Row ${Math.floor(idx / 3) + 1} column ${(idx % 3) + 1}: ${cell ?? 'empty'}`}
                  className={`flex items-center justify-center text-4xl font-bold font-mono transition-colors hover:bg-blue-500/10 cursor-pointer disabled:cursor-default ${
                    isWinningCell
                      ? winner === 'X'
                        ? 'bg-emerald-500/20'
                        : 'bg-rose-500/20'
                      : ''
                  }`}
                >
                  <span className={cell === 'X' ? 'text-blue-400' : 'text-emerald-400'}>
                    {cell}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={resetGame}
            className="px-5 py-2.5 rounded-full bg-[#121a2d] border border-[#1e2e4a] text-slate-300 hover:text-white hover:border-blue-500 transition-all cursor-pointer shadow-lg inline-flex items-center gap-2 text-xs font-mono font-bold btn-tactile"
            title="Reset Game and alternate starter"
          >
            <RefreshCw size={15} /> Play Next Round ({starter === 'X' ? 'Hiram starts' : 'You start'})
          </button>
        </div>
      </div>
    </section>
  );
};
