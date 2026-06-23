"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";

const GRAVITY = 0.5;
const JUMP = -8;
const PIPE_WIDTH = 50;
const PIPE_GAP = 130;
const PIPE_SPEED = 2.5;
const BIRD_SIZE = 16;
const CANVAS_W = 350;
const CANVAS_H = 500;

type Pipe = { x: number; topH: number; scored: boolean };

export default function FlappyBird() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const gameRef = useRef({ bird: 0, vel: 0, pipes: [] as Pipe[], score: 0, running: false });
  const frameRef = useRef(0);

  const init = useCallback(() => {
    const g = gameRef.current;
    g.bird = CANVAS_H / 2;
    g.vel = 0;
    g.pipes = [];
    g.score = 0;
    g.running = true;
    setScore(0);
    setGameOver(false);
    setStarted(true);
  }, []);

  function jump() {
    if (!gameRef.current.running) return;
    gameRef.current.vel = JUMP;
  }

  useEffect(() => {
    if (!started) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const g = gameRef.current;

    const loop = () => {
      if (!g.running) return;

      // Physics
      g.vel += GRAVITY;
      g.bird += g.vel;

      // Spawn pipes
      const lastPipe = g.pipes[g.pipes.length - 1];
      if (!lastPipe || lastPipe.x < CANVAS_W - 200) {
        const topH = 50 + Math.random() * (CANVAS_H - PIPE_GAP - 100);
        g.pipes.push({ x: CANVAS_W, topH, scored: false });
      }

      // Move pipes
      for (const p of g.pipes) p.x -= PIPE_SPEED;

      // Score & collisions
      const birdX = 60;
      const birdY = g.bird;
      const birdR = BIRD_SIZE / 2;

      for (const p of g.pipes) {
        // Score
        if (!p.scored && p.x + PIPE_WIDTH < birdX) {
          p.scored = true;
          g.score++;
          setScore(g.score);
          if (g.score > highScore) setHighScore(g.score);
        }

        // Collision with pipes
        const inPipeX = birdX + birdR > p.x && birdX - birdR < p.x + PIPE_WIDTH;
        if (inPipeX) {
          const inTopPipe = birdY - birdR < p.topH;
          const inBottomPipe = birdY + birdR > p.topH + PIPE_GAP;
          if (inTopPipe || inBottomPipe) {
            g.running = false;
            setGameOver(true);
          }
        }
      }

      // Remove off-screen pipes
      g.pipes = g.pipes.filter((p) => p.x + PIPE_WIDTH > 0);

      // Boundary collision
      if (g.bird < 0 || g.bird > CANVAS_H) {
        g.running = false;
        setGameOver(true);
      }

      // Draw
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      sky.addColorStop(0, "#1a1a4e");
      sky.addColorStop(1, "#0f0f2e");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Ground
      ctx.fillStyle = "#2d5a1e";
      ctx.fillRect(0, CANVAS_H - 20, CANVAS_W, 20);
      ctx.fillStyle = "#1a3d12";
      ctx.fillRect(0, CANVAS_H - 23, CANVAS_W, 3);

      // Pipes
      for (const p of g.pipes) {
        // Top pipe
        ctx.fillStyle = "#4ade80";
        ctx.fillRect(p.x, 0, PIPE_WIDTH, p.topH);
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(p.x - 3, p.topH - 20, PIPE_WIDTH + 6, 20);

        // Bottom pipe
        ctx.fillStyle = "#4ade80";
        ctx.fillRect(p.x, p.topH + PIPE_GAP, PIPE_WIDTH, CANVAS_H - p.topH - PIPE_GAP - 20);
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(p.x - 3, p.topH + PIPE_GAP, PIPE_WIDTH + 6, 20);
      }

      // Bird
      const bx = birdX, by = g.bird;
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(bx, by, birdR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.arc(bx + 4, by - 2, 4, 0, Math.PI * 2);
      ctx.fill();
      // Eye
      ctx.fillStyle = "white";
      ctx.beginPath();
      ctx.arc(bx + 6, by - 4, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "black";
      ctx.beginPath();
      ctx.arc(bx + 8, by - 4, 1.5, 0, Math.PI * 2);
      ctx.fill();

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameRef.current);
  }, [started, highScore]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        if (gameRef.current.running) jump();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <Link href="/" className="text-[#2eaadc] hover:text-[#37352f] mb-4 text-sm">← Back</Link>
      <h1 className="text-4xl font-bold text-[#37352f] mb-2">🐦 Flappy Bird</h1>
      <p className="text-[#787774] mb-2">
        Score: <span className="font-bold text-[#37352f]">{score}</span>
        {highScore > 0 && <span className="text-[#b4b4b0] ml-3">Best: {highScore}</span>}
      </p>

      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        className="rounded-[4px] border border-[#e3e2de] bg-white mb-4"
        onClick={() => { if (started && !gameOver) jump(); }}
        onTouchStart={(e) => { e.preventDefault(); if (started && !gameOver) jump(); }}
      />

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
        <>
          <p className="text-[#787774] text-sm mb-2">Tap/Space/Up to fly</p>
          <p className="text-[#787774] text-xs">Tap screen to jump</p>
        </>
      )}
    </main>
  );
}
