"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";

const COLORS = [
  { name: "green", active: "bg-[#2eaadc]", inactive: "bg-[#f0efeb]", sound: 261 },
  { name: "red", active: "bg-[#37352f]", inactive: "bg-[#f0efeb]", sound: 329 },
  { name: "yellow", active: "bg-[#2eaadc]", inactive: "bg-[#f0efeb]", sound: 392 },
  { name: "blue", active: "bg-[#37352f]", inactive: "bg-[#f0efeb]", sound: 523 },
];

export default function SimonSays() {
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerIndex, setPlayerIndex] = useState(0);
  const [phase, setPhase] = useState<"start" | "showing" | "playing" | "gameover">("start");
  const [activeColor, setActiveColor] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const getCtx = useCallback(() => {
    if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    return audioCtxRef.current;
  }, []);

  function playTone(freq: number) {
    try {
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch {}
  }

  const showSequence = useCallback(async (seq: number[]) => {
    setPhase("showing");
    for (let i = 0; i < seq.length; i++) {
      await new Promise((r) => setTimeout(r, 300));
      setActiveColor(seq[i]);
      playTone(COLORS[seq[i]].sound);
      await new Promise((r) => setTimeout(r, 400));
      setActiveColor(null);
    }
    setPhase("playing");
    setPlayerIndex(0);
  }, []);

  function startGame() {
    const first = Math.floor(Math.random() * 4);
    const seq = [first];
    setSequence(seq);
    setScore(0);
    setPlayerIndex(0);
    setTimeout(() => showSequence(seq), 500);
  }

  function handleColorClick(index: number) {
    if (phase !== "playing") return;
    playTone(COLORS[index].sound);
    setActiveColor(index);
    setTimeout(() => setActiveColor(null), 200);

    if (index !== sequence[playerIndex]) {
      setPhase("gameover");
      setHighScore((h) => Math.max(h, score));
      return;
    }

    const nextIdx = playerIndex + 1;
    if (nextIdx >= sequence.length) {
      const newScore = score + 1;
      setScore(newScore);
      const newSeq = [...sequence, Math.floor(Math.random() * 4)];
      setSequence(newSeq);
      setTimeout(() => showSequence(newSeq), 600);
    } else {
      setPlayerIndex(nextIdx);
    }
  }

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <Link href="/" className="text-[#2eaadc] hover:text-[#37352f] mb-4 text-sm">← Back</Link>
      <h1 className="text-4xl font-bold text-[#37352f] mb-2">🎵 Simon Says</h1>
      <p className="text-[#787774] mb-1">Score: <span className="font-bold text-[#37352f]">{score}</span></p>
      <p className="text-[#b4b4b0] mb-4 text-sm">High Score: {highScore}</p>

      <div className="relative w-64 h-64 sm:w-72 sm:h-72 mb-6">
        <div className="absolute inset-0 rounded-full bg-white border-4 border-[#e3e2de]" />
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-2 p-3">
          {COLORS.map((c, i) => (
            <button
              key={c.name}
              onTouchStart={(e) => { e.preventDefault(); handleColorClick(i); }}
              onClick={() => handleColorClick(i)}
              className={`rounded-full transition-all duration-100 ${
                activeColor === i ? c.active : c.inactive
              } ${phase === "playing" ? "cursor-pointer" : "cursor-not-allowed"} border-4 border-[#e3e2de]`}
            />
          ))}
        </div>
      </div>

      <div className="text-center">
        {phase === "start" && (
          <button onClick={startGame} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
            ▶️ Start
          </button>
        )}
        {phase === "showing" && (
          <p className="text-[#787774]">👀 Watch the pattern...</p>
        )}
        {phase === "playing" && (
          <p className="text-[#787774] text-sm">Repeat the pattern!</p>
        )}
        {phase === "gameover" && (
          <div>
            <p className="text-[#37352f] text-xl mb-4">💀 Game Over! Score: {score}</p>
            <button onClick={startGame} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
              🔄 Try Again
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
