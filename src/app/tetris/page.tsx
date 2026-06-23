"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";

const COLS = 10;
const ROWS = 20;
const BLOCK = 24;
const BOARD_W = COLS * BLOCK;
const BOARD_H = ROWS * BLOCK;

const SHAPES: number[][][] = [
  [[1,1,1,1]], // I
  [[1,1],[1,1]], // O
  [[0,1,0],[1,1,1]], // T
  [[1,0,0],[1,1,1]], // L
  [[0,0,1],[1,1,1]], // J
  [[0,1,1],[1,1,0]], // S
  [[1,1,0],[0,1,1]], // Z
];

const COLORS = ["#00f0f0", "#f0f000", "#a000f0", "#f0a000", "#0000f0", "#00f000", "#f00000"];

type Piece = {
  shape: number[][];
  color: string;
  x: number;
  y: number;
};

function randomPiece(): Piece {
  const idx = Math.floor(Math.random() * SHAPES.length);
  const shape = SHAPES[idx].map((r) => [...r]);
  return { shape, color: COLORS[idx], x: Math.floor((COLS - shape[0].length) / 2), y: 0 };
}

function rotateCW(shape: number[][]): number[][] {
  const h = shape.length, w = shape[0].length;
  return Array.from({ length: w }, (_, r) => Array.from({ length: h }, (_, c) => shape[h - 1 - c][r]));
}

function collide(board: number[][], piece: Piece): boolean {
  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[0].length; c++) {
      if (!piece.shape[r][c]) continue;
      const bx = piece.x + c, by = piece.y + r;
      if (bx < 0 || bx >= COLS || by >= ROWS) return true;
      if (by >= 0 && board[by][bx] !== 0) return true;
    }
  }
  return false;
}

function lock(board: number[][], piece: Piece): number[][] {
  const newBoard = board.map((r) => [...r]);
  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[0].length; c++) {
      if (!piece.shape[r][c]) continue;
      const by = piece.y + r;
      if (by >= 0) newBoard[by][piece.x + c] = 1;
    }
  }
  return newBoard;
}

function clearLines(board: number[][]): { board: number[][]; cleared: number } {
  let cleared = 0;
  const newBoard = board.filter((row) => {
    const full = row.every((c) => c !== 0);
    if (full) cleared++;
    return !full;
  });
  while (newBoard.length < ROWS) newBoard.unshift(Array(COLS).fill(0));
  return { board: newBoard, cleared };
}

export default function Tetris() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const gameRef = useRef({
    board: Array.from({ length: ROWS }, () => Array(COLS).fill(0)) as number[][],
    piece: null as Piece | null,
    running: false,
    dropTimer: 0,
    score: 0,
    level: 1,
    lines: 0,
    keys: { left: false, right: false, down: false },
  });
  const frameRef = useRef(0);

  const spawn = useCallback(() => {
    const g = gameRef.current;
    const p = randomPiece();
    if (collide(g.board, p)) {
      g.running = false;
      setGameOver(true);
      return null;
    }
    return p;
  }, []);

  const init = useCallback(() => {
    const g = gameRef.current;
    g.board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    g.piece = randomPiece();
    g.running = true;
    g.dropTimer = 0;
    g.score = 0;
    g.level = 1;
    g.lines = 0;
    g.keys = { left: false, right: false, down: false };
    setScore(0);
    setLevel(1);
    setGameOver(false);
    setStarted(true);
  }, []);

  useEffect(() => {
    if (!started) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const g = gameRef.current;
    let lastTime = 0;

    const loop = (time: number) => {
      if (!g.running) return;

      const dt = time - lastTime;
      lastTime = time;

      // Handle held keys
      const keySpeed = 6;
      if (g.keys.left && g.piece) {
        const moved = { ...g.piece, x: g.piece.x - 1 };
        if (!collide(g.board, moved)) g.piece = moved;
      }
      if (g.keys.right && g.piece) {
        const moved = { ...g.piece, x: g.piece.x + 1 };
        if (!collide(g.board, moved)) g.piece = moved;
      }

      // Auto drop
      const dropInterval = Math.max(50, 500 - (g.level - 1) * 40);
      g.dropTimer += dt;
      if (g.dropTimer > dropInterval) {
        g.dropTimer = 0;
        if (g.piece) {
          const moved = { ...g.piece, y: g.piece.y + 1 };
          if (!collide(g.board, moved)) {
            g.piece = moved;
          } else {
            // Lock piece
            g.board = lock(g.board, g.piece);
            const { board, cleared } = clearLines(g.board);
            g.board = board;
            if (cleared > 0) {
              g.lines += cleared;
              g.score += cleared * 100 * g.level;
              setScore(g.score);
              g.level = Math.floor(g.lines / 10) + 1;
              setLevel(g.level);
            }
            g.piece = spawn();
          }
        }
      }

      // Draw
      ctx.clearRect(0, 0, BOARD_W, BOARD_H);

      // Background
      ctx.fillStyle = "#0a0a1a";
      ctx.fillRect(0, 0, BOARD_W, BOARD_H);

      // Grid
      ctx.strokeStyle = "rgba(255,255,255,0.05)";
      ctx.lineWidth = 0.5;
      for (let r = 0; r <= ROWS; r++) {
        ctx.beginPath();
        ctx.moveTo(0, r * BLOCK);
        ctx.lineTo(BOARD_W, r * BLOCK);
        ctx.stroke();
      }
      for (let c = 0; c <= COLS; c++) {
        ctx.beginPath();
        ctx.moveTo(c * BLOCK, 0);
        ctx.lineTo(c * BLOCK, BOARD_H);
        ctx.stroke();
      }

      // Board blocks
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (g.board[r][c]) {
            ctx.fillStyle = "#6366f1";
            ctx.fillRect(c * BLOCK + 1, r * BLOCK + 1, BLOCK - 2, BLOCK - 2);
          }
        }
      }

      // Current piece
      if (g.piece) {
        for (let r = 0; r < g.piece.shape.length; r++) {
          for (let c = 0; c < g.piece.shape[0].length; c++) {
            if (g.piece.shape[r][c]) {
              const bx = (g.piece.x + c) * BLOCK;
              const by = (g.piece.y + r) * BLOCK;
              ctx.fillStyle = g.piece.color;
              ctx.fillRect(bx + 1, by + 1, BLOCK - 2, BLOCK - 2);
              ctx.strokeStyle = "rgba(255,255,255,0.3)";
              ctx.lineWidth = 1;
              ctx.strokeRect(bx + 1, by + 1, BLOCK - 2, BLOCK - 2);
            }
          }
        }
      }

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameRef.current);
  }, [started, spawn]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const g = gameRef.current;
      if (!g.running || !g.piece) return;
      const piece = g.piece;
      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault();
          const left = { ...piece, x: piece.x - 1 };
          if (!collide(g.board, left)) g.piece = left;
          g.keys.left = true;
          break;
        case "ArrowRight":
          e.preventDefault();
          const right = { ...piece, x: piece.x + 1 };
          if (!collide(g.board, right)) g.piece = right;
          g.keys.right = true;
          break;
        case "ArrowDown":
          e.preventDefault();
          g.keys.down = true;
          const down = { ...piece, y: piece.y + 1 };
          if (!collide(g.board, down)) g.piece = down;
          break;
        case "ArrowUp":
          e.preventDefault();
          const rotated = rotateCW(piece.shape);
          const rotPiece = { ...piece, shape: rotated };
          if (!collide(g.board, rotPiece)) g.piece = rotPiece;
          break;
      }
    };
    const handleUp = (e: KeyboardEvent) => {
      const g = gameRef.current;
      if (e.key === "ArrowLeft") g.keys.left = false;
      if (e.key === "ArrowRight") g.keys.right = false;
      if (e.key === "ArrowDown") g.keys.down = false;
    };
    window.addEventListener("keydown", handleKey);
    window.addEventListener("keyup", handleUp);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("keyup", handleUp);
    };
  }, []);

  function dpadAction(action: string) {
    const g = gameRef.current;
    if (!g.running || !g.piece) return;
    const piece = g.piece;
    switch (action) {
      case "left": {
        const left = { ...piece, x: piece.x - 1 };
        if (!collide(g.board, left)) g.piece = left;
        break;
      }
      case "right": {
        const right = { ...piece, x: piece.x + 1 };
        if (!collide(g.board, right)) g.piece = right;
        break;
      }
      case "down": {
        const down = { ...piece, y: piece.y + 1 };
        if (!collide(g.board, down)) g.piece = down;
        break;
      }
      case "rotate": {
        const rotated = rotateCW(piece.shape);
        const rotPiece = { ...piece, shape: rotated };
        if (!collide(g.board, rotPiece)) g.piece = rotPiece;
        break;
      }
    }
  }

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <Link href="/" className="text-[#2eaadc] hover:text-[#37352f] mb-4 text-sm">← Back</Link>
      <h1 className="text-4xl font-bold text-[#37352f] mb-2">🟦 Tetris</h1>
      <div className="flex gap-4 text-[#37352f] mb-4 text-sm">
        <div>Score: <span className="font-bold text-[#2eaadc]">{score}</span></div>
        <div>Level: <span className="font-bold text-[#37352f]">{level}</span></div>
      </div>

      <canvas
        ref={canvasRef}
        width={BOARD_W}
        height={BOARD_H}
        className="rounded-[4px] border border-[#e3e2de] bg-white mb-2"
        style={{ width: "min(240px, 70vw)", height: "auto" }}
      />

      {/* Virtual D-pad */}
      <div className="flex flex-col items-center gap-2 sm:hidden mb-4">
        <button
          onTouchStart={(e) => { e.preventDefault(); dpadAction("rotate"); }}
          className="w-14 h-14 bg-white border border-[#d3d2ce] rounded-[4px] flex items-center justify-center text-[#37352f] text-xl select-none active:bg-[#f7f6f3]"
        >
          🔄
        </button>
        <div className="flex gap-6">
          <button
            onTouchStart={(e) => { e.preventDefault(); dpadAction("left"); }}
            className="w-14 h-14 bg-white border border-[#d3d2ce] rounded-[4px] flex items-center justify-center text-[#37352f] text-2xl select-none active:bg-[#f7f6f3]"
          >
            ◀
          </button>
          <button
            onTouchStart={(e) => { e.preventDefault(); dpadAction("down"); }}
            className="w-14 h-14 bg-white border border-[#d3d2ce] rounded-[4px] flex items-center justify-center text-[#37352f] text-2xl select-none active:bg-[#f7f6f3]"
          >
            ▼
          </button>
          <button
            onTouchStart={(e) => { e.preventDefault(); dpadAction("right"); }}
            className="w-14 h-14 bg-white border border-[#d3d2ce] rounded-[4px] flex items-center justify-center text-[#37352f] text-2xl select-none active:bg-[#f7f6f3]"
          >
            ▶
          </button>
        </div>
      </div>

      {!started ? (
        <button onClick={init} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
          ▶️ Start
        </button>
      ) : gameOver ? (
        <div className="text-center">
          <p className="text-[#37352f] text-xl mb-4">💀 Game Over! Score: {score}</p>
          <button onClick={init} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
            🔄 Try Again
          </button>
        </div>
      ) : (
        <p className="text-[#787774] text-sm hidden sm:block">Arrow keys to move, Up to rotate</p>
      )}
    </main>
  );
}
