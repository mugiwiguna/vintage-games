"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

export default function WhackAMole() {
  const [moles, setMoles] = useState<boolean[]>(Array(9).fill(false));
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const popMole = useCallback(() => {
    const idx = Math.floor(Math.random() * 9);
    setMoles((prev) => {
      const next = [...prev];
      next[idx] = true;
      return next;
    });
    setTimeout(() => {
      setMoles((prev) => {
        const next = [...prev];
        next[idx] = false;
        return next;
      });
    }, 1000 + Math.random() * 500);
  }, []);

  useEffect(() => {
    if (!started || gameOver) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setGameOver(true);
          setStarted(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    const moleTimer = setInterval(popMole, 800);
    return () => { clearInterval(timer); clearInterval(moleTimer); };
  }, [started, gameOver, popMole]);

  function whack(idx: number) {
    if (!moles[idx] || gameOver) return;
    setScore((s) => s + 1);
    setMoles((prev) => {
      const next = [...prev];
      next[idx] = false;
      return next;
    });
  }

  function start() {
    setScore(0);
    setTimeLeft(30);
    setGameOver(false);
    setStarted(true);
    setMoles(Array(9).fill(false));
  }

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <Link href="/" className="text-[#2eaadc] hover:text-[#37352f] mb-6 text-sm">← Back</Link>
      <h1 className="text-4xl font-bold text-[#37352f] mb-2">🔨 Whack a Mole</h1>
      <div className="flex gap-8 text-[#37352f] mb-6">
        <div>Score: <span className="font-bold text-[#2eaadc]">{score}</span></div>
        <div>Time: <span className="font-bold text-[#37352f]">{timeLeft}s</span></div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {moles.map((isUp, i) => (
          <button
            key={i}
            onClick={() => whack(i)}
            className={`w-24 h-24 sm:w-28 sm:h-28 text-5xl rounded-[4px] border border-[#e3e2de] transition-all duration-150 ${
              isUp
                ? "bg-[#f7f6f3] hover:bg-[#f0efeb] scale-110 shadow-sm"
                : "bg-white cursor-default"
            }`}
          >
            {isUp ? "🐹" : "🕳️"}
          </button>
        ))}
      </div>

      {!started && !gameOver && (
        <button onClick={start} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] text-lg transition-colors">
          ▶️ Start
        </button>
      )}
      {gameOver && (
        <div className="text-center">
          <p className="text-[#37352f] text-2xl mb-4">🎉 Done! Score: {score}</p>
          <button onClick={start} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
            🔄 Play Again
          </button>
        </div>
      )}
      {started && !gameOver && (
        <p className="text-[#787774] text-sm">Click the moles! 🐹</p>
      )}
    </main>
  );
}
