export type Difficulty = 'casual' | 'hard' | 'unbeatable';

export const WINNING_LINES: readonly [number, number, number][] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
  [0, 4, 8], [2, 4, 6],            // diagonals
];

export interface WinResult {
  winner: 'X' | 'O';
  line: [number, number, number];
}

export function calculateWinnerResult(squares: (string | null)[]): WinResult | null {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a] as 'X' | 'O', line };
    }
  }
  return null;
}

function findCompletingMove(squares: (string | null)[], mark: 'X' | 'O'): number | null {
  for (const [a, b, c] of WINNING_LINES) {
    const vals = [squares[a], squares[b], squares[c]];
    if (vals.filter((v) => v === mark).length === 2 && vals.includes(null)) {
      return [a, b, c].find((idx) => squares[idx] === null) ?? null;
    }
  }
  return null;
}

function minimax(
  board: (string | null)[],
  depth: number,
  isMaximizing: boolean,
  alpha: number,
  beta: number
): number {
  const result = calculateWinnerResult(board);
  if (result) {
    return result.winner === 'O' ? 10 - depth : depth - 10;
  }
  if (board.every((cell) => cell !== null)) {
    return 0;
  }

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = 'O';
        const score = minimax(board, depth + 1, false, alpha, beta);
        board[i] = null;
        best = Math.max(best, score);
        alpha = Math.max(alpha, best);
        if (beta <= alpha) break;
      }
    }
    return best;
  }

  let best = Infinity;
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      board[i] = 'X';
      const score = minimax(board, depth + 1, true, alpha, beta);
      board[i] = null;
      best = Math.min(best, score);
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
  }
  return best;
}

/**
 * Computes an optimal move for AI ('O') via alpha-beta Minimax,
 * breaking ties randomly so openings stay varied.
 */
export function getMinimaxMove(currentBoard: (string | null)[]): number | null {
  const emptyIndices = currentBoard
    .map((val, idx) => (val === null ? idx : null))
    .filter((val): val is number => val !== null);

  if (emptyIndices.length === 0) return null;

  // Fast-path opening on an empty board to avoid scanning all 9! states
  if (emptyIndices.length === 9) {
    const strongOpenings = [4, 0, 2, 6, 8];
    return strongOpenings[Math.floor(Math.random() * strongOpenings.length)];
  }

  const working = [...currentBoard];
  let bestScore = -Infinity;
  let bestMoves: number[] = [];

  for (const idx of emptyIndices) {
    working[idx] = 'O';
    const score = minimax(working, 0, false, -Infinity, Infinity);
    working[idx] = null;

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [idx];
    } else if (score === bestScore) {
      bestMoves.push(idx);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)] ?? null;
}

export function getAIMove(
  currentBoard: (string | null)[],
  difficulty: Difficulty
): number | null {
  // Always take an immediate winning move on every level
  const winMove = findCompletingMove(currentBoard, 'O');
  if (winMove !== null) return winMove;

  if (difficulty === 'unbeatable') {
    return getMinimaxMove(currentBoard);
  }

  if (difficulty === 'hard') {
    // Always block immediate 3-in-a-row threats
    const blockMove = findCompletingMove(currentBoard, 'X');
    if (blockMove !== null) return blockMove;

    // 85% optimal Minimax tactical play; 15% positional fallback to allow rare clever wins
    if (Math.random() < 0.85) {
      return getMinimaxMove(currentBoard);
    }
  } else {
    // Casual (~45% win-rate heuristic)
    const blockMove = findCompletingMove(currentBoard, 'X');
    if (blockMove !== null && Math.random() < 0.8) {
      return blockMove;
    }
    if (currentBoard[4] === null && Math.random() < 0.75) {
      return 4;
    }
  }

  const corners = [0, 2, 6, 8].filter((idx) => currentBoard[idx] === null);
  if (corners.length > 0 && Math.random() < 0.75) {
    return corners[Math.floor(Math.random() * corners.length)];
  }

  const empty = currentBoard
    .map((val, idx) => (val === null ? idx : null))
    .filter((val): val is number => val !== null);

  if (empty.length === 0) return null;
  return empty[Math.floor(Math.random() * empty.length)];
}
