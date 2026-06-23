"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

type Grid = number[][];

const COLORS: Record<number, string> = {
  0: "bg-white", 2: "bg-[#f7f6f3] text-[#37352f]", 4: "bg-[#f0efeb] text-[#37352f]",
  8: "bg-[#2eaadc] text-white", 16: "bg-[#2eaadc]/80 text-white", 32: "bg-[#37352f] text-white",
  64: "bg-[#37352f]/80 text-white", 128: "bg-[#2eaadc] text-white", 256: "bg-[#2eaadc] text-white",
  512: "bg-[#37352f] text-white", 1024: "bg-[#37352f] text-white", 2048: "bg-[#2eaadc] text-white",
};

function createEmpty(): Grid { return Array.from({ length: 4 }, () => Array(4).fill(0)); }

function addRandom(grid: Grid): Grid {
  const empty: [number, number][] = [];
  grid.forEach((row, r) => row.forEach((v, c) => { if (v === 0) empty.push([r, c]); }));
  if (empty.length === 0) return grid;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const newGrid = grid.map((row) => [...row]);
  newGrid[r][c] = Math.random() < 0.9 ? 2 : 4;
  return newGrid;
}

function slide(row: number[]): { row: number[]; score: number } {
  let filtered = row.filter((v) => v !== 0);
  let score = 0;
  for (let i = 0; i < filtered.length - 1; i++) {
    if (filtered[i] === filtered[i + 1]) {
      filtered[i] *= 2;
      score += filtered[i];
      filtered.splice(i + 1, 1);
    }
  }
  while (filtered.length < 4) filtered.push(0);
  return { row: filtered, score };
}

function moveLeft(grid: Grid): { grid: Grid; score: number; moved: boolean } {
  let total = 0;
  let moved = false;
  const newGrid = grid.map((row) => {
    const { row: newRow, score } = slide([...row]);
    total += score;
    if (newRow.some((v, i) => v !== row[i])) moved = true;
    return newRow;
  });
  return { grid: newGrid, score: total, moved };
}

function rotate(grid: Grid): Grid {
  return grid[0].map((_, c) => grid.map((row) => row[c]).reverse());
}

function move(grid: Grid, dir: string): { grid: Grid; score: number; moved: boolean } {
  let rotations = { left: 0, up: 1, right: 2, down: 3 }[dir] || 0;
  let g = grid;
  for (let i = 0; i < rotations; i++) g = rotate(g);
  const result = moveLeft(g);
  for (let i = 0; i < (4 - rotations) % 4; i++) result.grid = rotate(result.grid);
  return result;
}

function canMove(grid: Grid): boolean {
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === 0) return true;
      if (c < 3 && grid[r][c] === grid[r][c + 1]) return true;
      if (r < 3 && grid[r][c] === grid[r + 1][c]) return true;
    }
  return false;
}

export default function Game2048() {
  const [grid, setGrid] = useState<Grid>(createEmpty);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const init = useCallback(() => {
    const g = addRandom(addRandom(createEmpty()));
    setGrid(g);
    setScore(0);
    setGameOver(false);
  }, []);

  useEffect(() => { init(); }, [init]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const dirMap: Record<string, string> = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
      const dir = dirMap[e.key];
      if (!dir) return;
      e.preventDefault();
      const result = move(grid, dir);
      if (result.moved) {
        const newGrid = addRandom(result.grid);
        setGrid(newGrid);
        setScore((s) => {
          const ns = s + result.score;
          setBest((b) => Math.max(b, ns));
          return ns;
        });
        if (!canMove(newGrid)) setGameOver(true);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [grid]);

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <Link href="/" className="text-[#2eaadc] hover:text-[#37352f] mb-6 text-sm">Back</Link>
      <h1 className="text-4xl font-bold text-[#37352f] mb-2">2048</h1>
      <div className="flex gap-6 text-[#37352f] mb-4">
        <div>Score: <span className="font-bold text-[#2eaadc]">{score}</span></div>
        <div>Best: <span className="font-bold text-[#37352f]">{best}</span></div>
      </div>

      <div className="grid grid-cols-4 gap-2 bg-[#f7f6f3] p-3 rounded-[4px] border border-[#e3e2de] mb-4">
        {grid.flat().map((val, i) => (
          <div
            key={i}
            className={`w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center rounded-[4px] text-xl sm:text-2xl font-bold transition-all border border-[#e3e2de] ${COLORS[val] || "bg-[#2eaadc] text-white"}`}
          >
            {val || ""}
          </div>
        ))}
      </div>

      {gameOver ? (
        <div className="text-center">
          <p className="text-[#37352f] text-xl mb-4">Game Over! Score: {score}</p>
          <button onClick={init} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
            Play Again
          </button>
        </div>
      ) : (
        <p className="text-[#787774] text-sm">Arrow keys to move</p>
      )}
    </main>
  );
}
