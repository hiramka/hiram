import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { TicTacToeSection } from '../TicTacToeSection';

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
});
