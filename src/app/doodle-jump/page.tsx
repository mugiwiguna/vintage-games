"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";

const CANVAS_W = 350;
const CANVAS_H = 550;
const PLAYER_W = 24;
const PLAYER_H = 24;
const PLATFORM_W = 60;
const PLATFORM_H = 12;
const GRAVITY = 0.5;
const JUMP_STRENGTH = -11;
const MOVE_SPEED = 5;

type Platform = { x: number; y: number; w: number };

export default function DoodleJump() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const gameRef = useRef({
    player: { x: CANVAS_W / 2 - PLAYER_W / 2, y: CANVAS_H - 100, vy: 0 },
    platforms: [] as Platform[],
    camera: 0,
    running: false,
    dir: 0, // -1 left, 0 none, 1 right
    score: 0,
  });
  const frameRef = useRef(0);

  const init = useCallback(() => {
    const g = gameRef.current;
    const platforms: Platform[] = [];
    // Starting platform
    platforms.push({ x: CANVAS_W / 2 - PLATFORM_W / 2, y: CANVAS_H - 30, w: PLATFORM_W });
    // Generate platforms upward
    for (let i = 1; i < 20; i++) {
      platforms.push({
        x: Math.random() * (CANVAS_W - PLATFORM_W),
        y: CANVAS_H - i * 60,
        w: PLATFORM_W,
      });
    }
    g.platforms = platforms;
    g.player = { x: CANVAS_W / 2 - PLAYER_W / 2, y: CANVAS_H - 100, vy: 0 };
    g.camera = 0;
    g.running = true;
    g.dir = 0;
    g.score = 0;
    setScore(0);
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

    const loop = () => {
      if (!g.running) return;

      // Movement
      g.player.x += g.dir * MOVE_SPEED;
      if (g.player.x < 0) g.player.x = CANVAS_W - PLAYER_W;
      if (g.player.x > CANVAS_W) g.player.x = 0;

      // Gravity
      g.player.vy += GRAVITY;
      g.player.y += g.player.vy;

      // Platform collision (only when falling)
      if (g.player.vy > 0) {
        for (const p of g.platforms) {
          if (
            g.player.y + PLAYER_H >= p.y &&
            g.player.y + PLAYER_H <= p.y + PLATFORM_H + Math.abs(g.player.vy) &&
            g.player.x + PLAYER_W > p.x &&
            g.player.x < p.x + p.w
          ) {
            g.player.vy = JUMP_STRENGTH;
          }
        }
      }

      // Camera
      const targetCam = g.player.y - CANVAS_H * 0.6;
      if (targetCam < g.camera) {
        g.camera = targetCam;
        g.score = Math.max(g.score, Math.floor(-g.camera / 10));
        setScore(g.score);
      }

      // Generate new platforms
      const topY = g.camera;
      const lastPlatformY = g.platforms.reduce((min, p) => Math.min(min, p.y), Infinity);
      while (lastPlatformY > topY - 100) {
        const newY = lastPlatformY - 40 - Math.random() * 40;
        g.platforms.push({
          x: Math.random() * (CANVAS_W - PLATFORM_W),
          y: newY,
          w: PLATFORM_W,
        });
      }

      // Remove off-screen platforms
      g.platforms = g.platforms.filter((p) => p.y < g.camera + CANVAS_H + 50);

      // Fall off screen
      if (g.player.y > g.camera + CANVAS_H + 50) {
        g.running = false;
        setHighScore((h) => Math.max(h, g.score));
        setGameOver(true);
        return;
      }

      // Draw
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // Background
      const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      sky.addColorStop(0, "#1a1a4e");
      sky.addColorStop(1, "#0f0f2e");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Platforms
      for (const p of g.platforms) {
        const sy = p.y - g.camera;
        if (sy < -20 || sy > CANVAS_H + 20) continue;
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(p.x, sy, p.w, PLATFORM_H);
        ctx.fillStyle = "#16a34a";
        ctx.fillRect(p.x, sy, p.w, 3);
      }

      // Player (doodle character)
      const px = g.player.x;
      const py = g.player.y - g.camera;
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(px + PLAYER_W / 2, py + PLAYER_H / 2, PLAYER_W / 2, 0, Math.PI * 2);
      ctx.fill();
      // Eyes
      ctx.fillStyle = "white";
      ctx.beginPath();
      ctx.arc(px + PLAYER_W * 0.35, py + PLAYER_H * 0.35, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px + PLAYER_W * 0.65, py + PLAYER_H * 0.35, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "black";
      ctx.beginPath();
      ctx.arc(px + PLAYER_W * 0.35, py + PLAYER_H * 0.35, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px + PLAYER_W * 0.65, py + PLAYER_H * 0.35, 1.5, 0, Math.PI * 2);
      ctx.fill();

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameRef.current);
  }, [started]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); gameRef.current.dir = -1; }
      if (e.key === "ArrowRight") { e.preventDefault(); gameRef.current.dir = 1; }
    };
    const handleUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") gameRef.current.dir = 0;
    };
    window.addEventListener("keydown", handleKey);
    window.addEventListener("keyup", handleUp);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("keyup", handleUp);
    };
  }, []);

  function touchStart(dir: number) { gameRef.current.dir = dir; }
  function touchEnd() { gameRef.current.dir = 0; }

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <Link href="/" className="text-[#2eaadc] hover:text-[#37352f] mb-4 text-sm">← Back</Link>
      <h1 className="text-4xl font-bold text-[#37352f] mb-2">🦘 Doodle Jump</h1>
      <p className="text-[#787774] mb-4">
        Score: <span className="font-bold text-[#37352f]">{score}</span>
        {highScore > 0 && <span className="text-[#b4b4b0] ml-3">Best: {highScore}</span>}
      </p>

      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        className="rounded-[4px] border border-[#e3e2de] bg-white mb-2"
        style={{ width: "min(350px, 90vw)", height: "auto" }}
      />

      {/* Virtual D-pad for mobile */}
      <div className="flex gap-4 sm:hidden mb-4">
        <button
          onTouchStart={(e) => { e.preventDefault(); touchStart(-1); }}
          onTouchEnd={(e) => { e.preventDefault(); touchEnd(); }}
          onMouseDown={() => touchStart(-1)}
          onMouseUp={() => touchEnd()}
          onMouseLeave={() => touchEnd()}
          className="w-20 h-14 bg-white border border-[#d3d2ce] rounded-[4px] flex items-center justify-center text-[#37352f] text-2xl select-none active:bg-[#f7f6f3]"
        >
          ◀
        </button>
        <button
          onTouchStart={(e) => { e.preventDefault(); touchStart(1); }}
          onTouchEnd={(e) => { e.preventDefault(); touchEnd(); }}
          onMouseDown={() => touchStart(1)}
          onMouseUp={() => touchEnd()}
          onMouseLeave={() => touchEnd()}
          className="w-20 h-14 bg-white border border-[#d3d2ce] rounded-[4px] flex items-center justify-center text-[#37352f] text-2xl select-none active:bg-[#f7f6f3]"
        >
          ▶
        </button>
      </div>

      {!started ? (
        <button onClick={init} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
          ▶️ Start
        </button>
      ) : gameOver ? (
        <div className="text-center">
          <p className="text-[#37352f] text-xl mb-4">💀 Fell! Score: {score}</p>
          <button onClick={init} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
            🔄 Try Again
          </button>
        </div>
      ) : (
        <p className="text-[#787774] text-sm">Arrow keys or screen buttons</p>
      )}
    </main>
  );
}
