"use client";
import { useState, useCallback, useEffect } from "react";
import Link from "next/link";

const ROWS = 9;
const COLS = 9;
const MINES = 10;

type Cell = {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adjacent: number;
};

function createBoard(): Cell[][] {
  const board: Cell[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({
      mine: false,
      revealed: false,
      flagged: false,
      adjacent: 0,
    }))
  );

  // Place mines
  let placed = 0;
  while (placed < MINES) {
    const r = Math.floor(Math.random() * ROWS);
    const c = Math.floor(Math.random() * COLS);
    if (!board[r][c].mine) {
      board[r][c].mine = true;
      placed++;
    }
  }

  // Calculate adjacent
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (board[r][c].mine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc].mine) count++;
        }
      }
      board[r][c].adjacent = count;
    }
  }

  return board;
}

function reveal(board: Cell[][], r: number, c: number): Cell[][] {
  const newBoard = board.map((row) => row.map((cell) => ({ ...cell })));
  const stack = [[r, c]];
  while (stack.length > 0) {
    const [cr, cc] = stack.pop()!;
    if (cr < 0 || cr >= ROWS || cc < 0 || cc >= COLS) continue;
    if (newBoard[cr][cc].revealed || newBoard[cr][cc].flagged) continue;
    newBoard[cr][cc].revealed = true;
    if (newBoard[cr][cc].adjacent === 0 && !newBoard[cr][cc].mine) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          stack.push([cr + dr, cc + dc]);
        }
      }
    }
  }
  return newBoard;
}

const NUMBER_COLORS: Record<number, string> = {
  1: "text-[#2eaadc]", 2: "text-green-600", 3: "text-red-500",
  4: "text-purple-600", 5: "text-[#37352f]", 6: "text-cyan-600",
  7: "text-[#787774]", 8: "text-[#b4b4b0]",
};

export default function Minesweeper() {
  const [board, setBoard] = useState<Cell[][]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [minesLeft, setMinesLeft] = useState(MINES);
  const [started, setStarted] = useState(false);

  const init = useCallback(() => {
    setBoard(createBoard());
    setGameOver(false);
    setWon(false);
    setMinesLeft(MINES);
    setStarted(true);
  }, []);

  useEffect(() => { init(); }, [init]);

  function handleClick(r: number, c: number) {
    if (gameOver || won) return;
    if (!started) return;
    const cell = board[r][c];
    if (cell.revealed || cell.flagged) return;

    let newBoard: Cell[][];
    if (cell.mine) {
      // Game over - reveal all mines
      newBoard = board.map((row) =>
        row.map((cl) => (cl.mine ? { ...cl, revealed: true } : { ...cl }))
      );
      setBoard(newBoard);
      setGameOver(true);
      return;
    }

    newBoard = reveal(board, r, c);
    setBoard(newBoard);

    // Check win
    let revealedCount = 0;
    for (const row of newBoard) {
      for (const cell of row) {
        if (cell.revealed) revealedCount++;
      }
    }
    if (revealedCount === ROWS * COLS - MINES) {
      setWon(true);
    }
  }

  function handleRightClick(e: React.MouseEvent, r: number, c: number) {
    e.preventDefault();
    if (gameOver || won) return;
    if (!started) return;
    const cell = board[r][c];
    if (cell.revealed) return;

    const newBoard = board.map((row) => row.map((cl) => ({ ...cl })));
    newBoard[r][c].flagged = !newBoard[r][c].flagged;
    setBoard(newBoard);
    setMinesLeft((m) => m + (newBoard[r][c].flagged ? -1 : 1));
  }

  function handleTouch(r: number, c: number) {
    if (gameOver || won) return;
    if (!started) return;
    const cell = board[r][c];
    // On mobile: if already revealed, do nothing. If not revealed, reveal on first tap.
    // Long press would be flag, but for simplicity on mobile we add a flag toggle button.
    handleClick(r, c);
  }

  function toggleFlag(r: number, c: number) {
    if (gameOver || won) return;
    if (!started) return;
    const cell = board[r][c];
    if (cell.revealed) return;
    const newBoard = board.map((row) => row.map((cl) => ({ ...cl })));
    newBoard[r][c].flagged = !newBoard[r][c].flagged;
    setBoard(newBoard);
    setMinesLeft((m) => m + (newBoard[r][c].flagged ? -1 : 1));
  }

  if (board.length === 0) return null;

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <Link href="/" className="text-[#2eaadc] hover:text-[#37352f] mb-4 text-sm">← Back</Link>
      <h1 className="text-4xl font-bold text-[#37352f] mb-2">💣 Minesweeper</h1>
      <p className="text-[#787774] mb-2">Mines: <span className="font-bold text-[#37352f]">{minesLeft}</span></p>

      <div className="grid gap-[1px] bg-[#e3e2de] p-[1px] border border-[#e3e2de] rounded-[4px] mb-4" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
        {board.flat().map((cell, i) => {
          const r = Math.floor(i / COLS);
          const c = i % COLS;
          return (
            <button
              key={i}
              onContextMenu={(e) => handleRightClick(e, r, c)}
              onClick={() => handleClick(r, c)}
              className={`w-8 h-8 sm:w-9 sm:h-9 text-xs sm:text-sm font-bold flex items-center justify-center transition-all ${
                cell.revealed
                  ? cell.mine
                    ? "bg-red-100 text-red-600"
                    : "bg-[#f7f6f3] text-[#37352f]"
                  : cell.flagged
                  ? "bg-[#f0efeb] text-[#787774]"
                  : "bg-white hover:bg-[#f7f6f3] text-[#37352f] cursor-pointer"
              }`}
            >
              {cell.revealed
                ? cell.mine
                  ? "💣"
                  : cell.adjacent > 0
                  ? <span className={NUMBER_COLORS[cell.adjacent]}>{cell.adjacent}</span>
                  : ""
                : cell.flagged
                ? "🚩"
                : ""}
            </button>
          );
        })}
      </div>

      {gameOver && (
        <p className="text-[#37352f] text-xl mb-4">💀 Hit a mine!</p>
      )}
      {won && (
        <p className="text-[#37352f] text-xl mb-4">🎉 You win!</p>
      )}

      <div className="flex gap-3">
        <button onClick={init} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
          🔄 New Game
        </button>
        {/* Mobile flag toggle helper */}
        <button
          onClick={() => {}}
          className="sm:hidden px-4 py-3 bg-white border border-[#d3d2ce] text-[#37352f] rounded-[4px] text-sm hover:bg-[#f7f6f3] transition-colors"
          onTouchStart={() => {}}
        >
          🚩 Right-click to flag
        </button>
      </div>
    </main>
  );
}
