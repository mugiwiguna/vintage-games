"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

const SIZE = 4;
const TOTAL = SIZE * SIZE;

function isSolvable(tiles: number[]): boolean {
  let inv = 0;
  const arr = tiles.filter((t) => t !== 0);
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] > arr[j]) inv++;
    }
  }
  const blankRow = SIZE - Math.floor(tiles.indexOf(0) / SIZE);
  return SIZE % 2 === 0 ? (inv + blankRow) % 2 === 0 : inv % 2 === 0;
}

function shuffleArray(): number[] {
  let arr: number[];
  do {
    arr = Array.from({ length: TOTAL }, (_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  } while (!isSolvable(arr));
  return arr;
}

export default function PuzzleSlider() {
  const [tiles, setTiles] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [started, setStarted] = useState(false);
  const [won, setWon] = useState(false);

  const init = useCallback(() => {
    const shuffled = shuffleArray();
    setTiles(shuffled);
    setMoves(0);
    setWon(false);
    setStarted(true);
  }, []);

  useEffect(() => { init(); }, [init]);

  function isWon(arr: number[]): boolean {
    return arr.every((t, i) => t === (i + 1) % TOTAL);
  }

  function handleTileClick(index: number) {
    if (won || !started) return;
    const blank = tiles.indexOf(0);
    const blankRow = Math.floor(blank / SIZE);
    const blankCol = blank % SIZE;
    const tileRow = Math.floor(index / SIZE);
    const tileCol = index % SIZE;

    const isAdjacent =
      (Math.abs(blankRow - tileRow) === 1 && blankCol === tileCol) ||
      (Math.abs(blankCol - tileCol) === 1 && blankRow === tileRow);

    if (!isAdjacent) return;

    const newTiles = [...tiles];
    [newTiles[blank], newTiles[index]] = [newTiles[index], newTiles[blank]];
    setTiles(newTiles);
    const newMoves = moves + 1;
    setMoves(newMoves);

    if (isWon(newTiles)) {
      setWon(true);
    }
  }

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <Link href="/" className="text-[#2eaadc] hover:text-[#37352f] mb-4 text-sm">← Back</Link>
      <h1 className="text-4xl font-bold text-[#37352f] mb-2">🧩 Puzzle Slider</h1>
      <p className="text-[#787774] mb-1">Moves: <span className="font-bold text-[#37352f]">{moves}</span></p>

      <div
        className="grid gap-[1px] bg-[#e3e2de] p-[1px] border border-[#e3e2de] rounded-[4px] mb-4"
        style={{ gridTemplateColumns: `repeat(${SIZE}, 1fr)`, width: "min(320px, 85vw)" }}
      >
        {tiles.map((tile, i) => (
          <button
            key={i}
            onClick={() => handleTileClick(i)}
            disabled={!started}
            className={`aspect-square rounded-none text-xl sm:text-2xl font-bold transition-all flex items-center justify-center ${
              tile === 0
                ? "bg-white cursor-default"
                : won
                ? "bg-[#2eaadc] text-white cursor-default"
                : "bg-white border border-[#e3e2de] hover:bg-[#f7f6f3] text-[#37352f] cursor-pointer"
            }`}
          >
            {tile !== 0 ? tile : ""}
          </button>
        ))}
      </div>

      {won && (
        <p className="text-[#37352f] text-xl mb-4">🎉 Solved! {moves} moves</p>
      )}

      <button onClick={init} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
        🔄 Shuffle
      </button>
    </main>
  );
}
