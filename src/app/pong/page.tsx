"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";

const CANVAS_W = 400;
const CANVAS_H = 400;
const PADDLE_W = 10;
const PADDLE_H = 70;
const BALL_SIZE = 10;
const PADDLE_SPEED = 4;
const AI_SPEED = 3;

export default function Pong() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState({ player: 0, ai: 0 });
  const gameRef = useRef({
    playerY: CANVAS_H / 2 - PADDLE_H / 2,
    aiY: CANVAS_H / 2 - PADDLE_H / 2,
    ball: { x: CANVAS_W / 2, y: CANVAS_H / 2, dx: 4, dy: 3 },
    running: false,
    dir: 0,
    score: { player: 0, ai: 0 },
  });
  const frameRef = useRef(0);

  const init = useCallback(() => {
    const g = gameRef.current;
    g.playerY = CANVAS_H / 2 - PADDLE_H / 2;
    g.aiY = CANVAS_H / 2 - PADDLE_H / 2;
    g.ball = { x: CANVAS_W / 2, y: CANVAS_H / 2, dx: Math.random() > 0.5 ? 4 : -4, dy: Math.random() > 0.5 ? 3 : -3 };
    g.running = true;
    g.dir = 0;
    g.score = { player: 0, ai: 0 };
    setScore({ player: 0, ai: 0 });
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

      // Move player paddle
      g.playerY += g.dir * PADDLE_SPEED;
      g.playerY = Math.max(0, Math.min(CANVAS_H - PADDLE_H, g.playerY));

      // AI paddle
      const aiCenter = g.aiY + PADDLE_H / 2;
      if (aiCenter < g.ball.y - 10) g.aiY += AI_SPEED;
      else if (aiCenter > g.ball.y + 10) g.aiY -= AI_SPEED;
      g.aiY = Math.max(0, Math.min(CANVAS_H - PADDLE_H, g.aiY));

      // Move ball
      g.ball.x += g.ball.dx;
      g.ball.y += g.ball.dy;

      // Ball wall collisions (top/bottom)
      if (g.ball.y <= 0 || g.ball.y + BALL_SIZE >= CANVAS_H) {
        g.ball.dy *= -1;
        g.ball.y = Math.max(0, Math.min(CANVAS_H - BALL_SIZE, g.ball.y));
      }

      // Ball vs player paddle
      if (
        g.ball.x <= PADDLE_W &&
        g.ball.y + BALL_SIZE > g.playerY &&
        g.ball.y < g.playerY + PADDLE_H &&
        g.ball.dx < 0
      ) {
        g.ball.dx = -g.ball.dx;
        // Add slight angle variation
        const hitPos = (g.ball.y + BALL_SIZE / 2 - g.playerY) / PADDLE_H;
        g.ball.dy = (hitPos - 0.5) * 6;
        g.ball.x = PADDLE_W + 1;
      }

      // Ball vs AI paddle
      if (
        g.ball.x + BALL_SIZE >= CANVAS_W - PADDLE_W &&
        g.ball.y + BALL_SIZE > g.aiY &&
        g.ball.y < g.aiY + PADDLE_H &&
        g.ball.dx > 0
      ) {
        g.ball.dx = -g.ball.dx;
        const hitPos = (g.ball.y + BALL_SIZE / 2 - g.aiY) / PADDLE_H;
        g.ball.dy = (hitPos - 0.5) * 6;
        g.ball.x = CANVAS_W - PADDLE_W - BALL_SIZE - 1;
      }

      // Scoring
      if (g.ball.x < -10) {
        g.score.ai++;
        setScore({ ...g.score });
        if (g.score.ai >= 5) {
          g.running = false;
          setGameOver(true);
          return;
        }
        resetBall(g);
      }
      if (g.ball.x > CANVAS_W + 10) {
        g.score.player++;
        setScore({ ...g.score });
        if (g.score.player >= 5) {
          g.running = false;
          setGameOver(true);
          return;
        }
        resetBall(g);
      }

      // Draw
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // Background
      ctx.fillStyle = "#0a0a1a";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Center line
      ctx.setLineDash([10, 10]);
      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(CANVAS_W / 2, 0);
      ctx.lineTo(CANVAS_W / 2, CANVAS_H);
      ctx.stroke();
      ctx.setLineDash([]);

      // Player paddle
      ctx.fillStyle = "#22d3ee";
      ctx.fillRect(5, g.playerY, PADDLE_W, PADDLE_H);
      ctx.fillStyle = "#0891b2";
      ctx.fillRect(5, g.playerY, 3, PADDLE_H);

      // AI paddle
      ctx.fillStyle = "#f472b6";
      ctx.fillRect(CANVAS_W - 5 - PADDLE_W, g.aiY, PADDLE_W, PADDLE_H);
      ctx.fillStyle = "#db2777";
      ctx.fillRect(CANVAS_W - 8, g.aiY, 3, PADDLE_H);

      // Ball
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(g.ball.x + BALL_SIZE / 2, g.ball.y + BALL_SIZE / 2, BALL_SIZE / 2, 0, Math.PI * 2);
      ctx.fill();

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameRef.current);
  }, [started]);

  function resetBall(g: any) {
    g.ball = {
      x: CANVAS_W / 2 - BALL_SIZE / 2,
      y: Math.random() * (CANVAS_H - 40) + 20,
      dx: Math.random() > 0.5 ? 4 : -4,
      dy: Math.random() > 0.5 ? 3 : -3,
    };
    g.playerY = CANVAS_H / 2 - PADDLE_H / 2;
    g.aiY = CANVAS_H / 2 - PADDLE_H / 2;
  }

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp") { e.preventDefault(); gameRef.current.dir = -1; }
      if (e.key === "ArrowDown") { e.preventDefault(); gameRef.current.dir = 1; }
    };
    const handleUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "ArrowDown") gameRef.current.dir = 0;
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
      <h1 className="text-4xl font-bold text-[#37352f] mb-2">🏓 Pong</h1>
      <div className="flex gap-8 text-[#37352f] mb-4">
        <div>You: <span className="font-bold text-[#2eaadc]">{score.player}</span></div>
        <div>AI: <span className="font-bold text-[#37352f]">{score.ai}</span></div>
      </div>

      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        className="rounded-[4px] border border-[#e3e2de] bg-white mb-2"
        style={{ width: "min(400px, 90vw)", height: "auto" }}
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
          ▲
        </button>
        <button
          onTouchStart={(e) => { e.preventDefault(); touchStart(1); }}
          onTouchEnd={(e) => { e.preventDefault(); touchEnd(); }}
          onMouseDown={() => touchStart(1)}
          onMouseUp={() => touchEnd()}
          onMouseLeave={() => touchEnd()}
          className="w-20 h-14 bg-white border border-[#d3d2ce] rounded-[4px] flex items-center justify-center text-[#37352f] text-2xl select-none active:bg-[#f7f6f3]"
        >
          ▼
        </button>
      </div>

      {!started ? (
        <button onClick={init} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
          ▶️ Start
        </button>
      ) : gameOver ? (
        <div className="text-center">
          <p className="text-xl mb-4 text-[#37352f]">
            {score.player > score.ai ? "🎉 You Win!" : "💀 AI Wins!"}
          </p>
          <p className="text-[#787774] mb-4">
            {score.player} - {score.ai}
          </p>
          <button onClick={init} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
            🔄 Play Again
          </button>
        </div>
      ) : (
        <p className="text-[#787774] text-sm">Up/Down keys or screen buttons</p>
      )}
    </main>
  );
}
