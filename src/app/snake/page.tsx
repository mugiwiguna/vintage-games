"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

const GRID = 20;
const SPEED = 120;

type Point = { x: number; y: number };

export default function Snake() {
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [dir, setDir] = useState<Point>({ x: 1, y: 0 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [started, setStarted] = useState(false);

  const spawnFood = useCallback((currentSnake: Point[]) => {
    let pos: Point;
    do {
      pos = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
    } while (currentSnake.some((s) => s.x === pos.x && s.y === pos.y));
    setFood(pos);
  }, []);

  useEffect(() => {
    if (!started || gameOver) return;
    const handle = setInterval(() => {
      setSnake((prev) => {
        const head = { x: (prev[0].x + dir.x + GRID) % GRID, y: (prev[0].y + dir.y + GRID) % GRID };
        if (prev.some((s) => s.x === head.x && s.y === head.y)) {
          setGameOver(true);
          return prev;
        }
        const newSnake = [head, ...prev];
        if (head.x === food.x && head.y === food.y) {
          setScore((s) => s + 10);
          spawnFood([head, ...prev]);
        } else {
          newSnake.pop();
        }
        return newSnake;
      });
    }, SPEED);
    return () => clearInterval(handle);
  }, [dir, food, gameOver, started]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const keyMap: Record<string, Point> = {
        ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
      };
      const newDir = keyMap[e.key];
      if (newDir && (newDir.x + dir.x !== 0 || newDir.y + dir.y !== 0)) {
        e.preventDefault();
        setDir(newDir);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [dir]);

  function reset() {
    setSnake([{ x: 10, y: 10 }]);
    setDir({ x: 1, y: 0 });
    setGameOver(false);
    setScore(0);
    setStarted(true);
  }

  function changeDir(x: number, y: number) {
    setDir((prev) => {
      if (x + prev.x !== 0 || y + prev.y !== 0) {
        return { x, y };
      }
      return prev;
    });
  }

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <Link href="/" className="text-[#2eaadc] hover:text-[#37352f] mb-6 text-sm">Back</Link>
      <h1 className="text-4xl font-bold text-[#37352f] mb-2">Snake</h1>
      <p className="text-[#787774] mb-4">Score: <span className="font-bold text-[#37352f]">{score}</span></p>

      <div
        className="grid bg-[#f7f6f3] border border-[#e3e2de] rounded-[4px] mb-4"
        style={{ gridTemplateColumns: `repeat(${GRID}, 1fr)`, width: "min(400px, 90vw)", aspectRatio: "1" }}
      >
        {Array.from({ length: GRID * GRID }).map((_, i) => {
          const x = i % GRID, y = Math.floor(i / GRID);
          const isHead = snake[0]?.x === x && snake[0]?.y === y;
          const isBody = snake.some((s) => s.x === x && s.y === y);
          const isFood = food.x === x && food.y === y;
          return (
            <div key={i} className={`border border-[#e3e2de]/50 ${
              isHead ? "bg-[#2eaadc]" : isBody ? "bg-[#37352f]" : isFood ? "bg-red-500" : "bg-white"
            }`} />
          );
        })}
      </div>

      {/* Virtual D-pad for mobile */}
      <div className="flex flex-col items-center gap-2 sm:hidden mb-4">
        <button
          onTouchStart={(e) => { e.preventDefault(); changeDir(0, -1); }}
          className="w-16 h-14 bg-white border border-[#d3d2ce] rounded-[4px] flex items-center justify-center text-[#37352f] text-2xl select-none active:bg-[#f7f6f3]"
        >
          ^
        </button>
        <div className="flex gap-8">
          <button
            onTouchStart={(e) => { e.preventDefault(); changeDir(-1, 0); }}
            className="w-16 h-14 bg-white border border-[#d3d2ce] rounded-[4px] flex items-center justify-center text-[#37352f] text-2xl select-none active:bg-[#f7f6f3]"
          >
            &lt;
          </button>
          <button
            onTouchStart={(e) => { e.preventDefault(); changeDir(0, 1); }}
            className="w-16 h-14 bg-white border border-[#d3d2ce] rounded-[4px] flex items-center justify-center text-[#37352f] text-2xl select-none active:bg-[#f7f6f3]"
          >
            v
          </button>
          <button
            onTouchStart={(e) => { e.preventDefault(); changeDir(1, 0); }}
            className="w-16 h-14 bg-white border border-[#d3d2ce] rounded-[4px] flex items-center justify-center text-[#37352f] text-2xl select-none active:bg-[#f7f6f3]"
          >
            &gt;
          </button>
        </div>
      </div>

      {!started ? (
        <button onClick={() => { setStarted(true); spawnFood([{ x: 10, y: 10 }]); }} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] text-lg transition-colors">
          Start
        </button>
      ) : gameOver ? (
        <div className="text-center">
          <p className="text-[#37352f] text-xl mb-4">Game Over! Score: {score}</p>
          <button onClick={reset} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
            Play Again
          </button>
        </div>
      ) : (
        <p className="text-[#787774] text-sm">Arrow keys to move</p>
      )}
    </main>
  );
}
