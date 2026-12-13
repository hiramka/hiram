import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { TicTacToeSection } from '../TicTacToeSection';
import {
  getAIMove,
  getMinimaxMove,
  calculateWinnerResult,
} from '../../utils/ticTacToeAi';

describe('TicTacToeSection', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('cancels pending AI timer when resetting mid-turn', () => {
    render(<TicTacToeSection />);

    // Click first cell as X
    const cell1 = screen.getByRole('button', { name: 'Row 1 column 1: empty' });
    fireEvent.click(cell1);

    // Immediately click Play Next Round before the 450ms AI timer fires
    const resetBtn = screen.getByRole('button', { name: /Play Next Round/i });
    fireEvent.click(resetBtn);

    // Fast-forward timers: only the new round's starter move (if O starts) should run, not stale X+O
    act(() => {
      vi.advanceTimersByTime(500);
    });

    // Cell 1 should not be stuck with the stale X from the cancelled round
    expect(screen.getByRole('button', { name: /Row 1 column 1:/i }).textContent).not.toBe('X');
  });

  it('switches difficulty levels cleanly', () => {
    render(<TicTacToeSection />);

    const hardBtn = screen.getByRole('button', { name: 'Hard' });
    const unbeatableBtn = screen.getByRole('button', { name: 'Unbeatable' });

    expect(hardBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(unbeatableBtn);
    expect(unbeatableBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Full Minimax engine/i)).toBeInTheDocument();
  });

  it('takes immediate winning moves and blocks opponent threats on Hard & Unbeatable', () => {
    // O has 0 and 1, empty at 2 -> must win at 2
    const winBoard = ['O', 'O', null, 'X', 'X', null, null, null, null];
    expect(getAIMove(winBoard, 'hard')).toBe(2);
    expect(getAIMove(winBoard, 'unbeatable')).toBe(2);

    // X threatens 0-4-8 diagonal -> O must block at 8
    const blockBoard = ['X', 'O', null, null, 'X', null, null, null, null];
    expect(getAIMove(blockBoard, 'hard')).toBe(8);
    expect(getAIMove(blockBoard, 'unbeatable')).toBe(8);
  });

  it('never loses a game under full Minimax (Unbeatable) play', () => {
    const checkAllHumanBranches = (board: (string | null)[], isHumanTurn: boolean) => {
      const result = calculateWinnerResult(board);
      if (result) {
        expect(result.winner).not.toBe('X');
        return;
      }
      if (board.every((c) => c !== null)) return;

      if (isHumanTurn) {
        for (let i = 0; i < 9; i++) {
          if (board[i] === null) {
            board[i] = 'X';
            checkAllHumanBranches(board, false);
            board[i] = null;
          }
        }
      } else {
        const aiMove = getMinimaxMove(board);
        expect(aiMove).not.toBeNull();
        if (aiMove !== null) {
          board[aiMove] = 'O';
          checkAllHumanBranches(board, true);
          board[aiMove] = null;
        }
      }
    };

    // Test human opening in center, corner, and edge against Unbeatable AI
    for (const firstHumanMove of [4, 0, 1]) {
      const board = Array<string | null>(9).fill(null);
      board[firstHumanMove] = 'X';
      checkAllHumanBranches(board, false);
    }
  });
});
