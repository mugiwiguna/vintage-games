"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";

const CANVAS_W = 400;
const CANVAS_H = 550;
const PADDLE_W = 80;
const PADDLE_H = 12;
const BALL_R = 7;
const BRICK_ROWS = 6;
const BRICK_COLS = 8;
const BRICK_W = 42;
const BRICK_H = 18;
const BRICK_PAD = 4;
const BRICK_TOP = 50;
const PADDLE_Y = CANVAS_H - 30;

const BRICK_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#a855f7"];

type Ball = { x: number; y: number; dx: number; dy: number };
type Brick = { x: number; y: number; w: number; h: number; alive: boolean };

export default function Breakout() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [won, setWon] = useState(false);
  const gameRef = useRef({
    paddle: CANVAS_W / 2 - PADDLE_W / 2,
    ball: { x: CANVAS_W / 2, y: PADDLE_Y - BALL_R, dx: 3, dy: -3 } as Ball,
    bricks: [] as Brick[],
    running: false,
    paddleDir: 0, // -1 left, 0 none, 1 right
    score: 0,
    lives: 3,
  });
  const frameRef = useRef(0);

  function initBricks(): Brick[] {
    const bricks: Brick[] = [];
    for (let r = 0; r < BRICK_ROWS; r++) {
      for (let c = 0; c < BRICK_COLS; c++) {
        bricks.push({
          x: 10 + c * (BRICK_W + BRICK_PAD),
          y: BRICK_TOP + r * (BRICK_H + BRICK_PAD),
          w: BRICK_W,
          h: BRICK_H,
          alive: true,
        });
      }
    }
    return bricks;
  }

  const init = useCallback(() => {
    const g = gameRef.current;
    g.paddle = CANVAS_W / 2 - PADDLE_W / 2;
    g.ball = { x: CANVAS_W / 2, y: PADDLE_Y - BALL_R, dx: 3, dy: -3 };
    g.bricks = initBricks();
    g.running = true;
    g.paddleDir = 0;
    g.score = 0;
    g.lives = 3;
    setScore(0);
    setLives(3);
    setGameOver(false);
    setWon(false);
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

      // Move paddle
      g.paddle += g.paddleDir * 5;
      g.paddle = Math.max(0, Math.min(CANVAS_W - PADDLE_W, g.paddle));

      // Move ball
      g.ball.x += g.ball.dx;
      g.ball.y += g.ball.dy;

      // Wall collisions
      if (g.ball.x - BALL_R < 0 || g.ball.x + BALL_R > CANVAS_W) g.ball.dx *= -1;
      if (g.ball.y - BALL_R < 0) g.ball.dy *= -1;

      // Paddle collision
      if (
        g.ball.y + BALL_R >= PADDLE_Y &&
        g.ball.y + BALL_R <= PADDLE_Y + PADDLE_H &&
        g.ball.x >= g.paddle &&
        g.ball.x <= g.paddle + PADDLE_W
      ) {
        g.ball.dy = -Math.abs(g.ball.dy);
        // Angle based on where ball hits paddle
        const hit = (g.ball.x - g.paddle) / PADDLE_W;
        g.ball.dx = 2 + hit * 4;
      }

      // Bottom
      if (g.ball.y + BALL_R > CANVAS_H) {
        g.lives--;
        setLives(g.lives);
        if (g.lives <= 0) {
          g.running = false;
          setGameOver(true);
          return;
        }
        // Reset ball
        g.ball = { x: CANVAS_W / 2, y: PADDLE_Y - BALL_R, dx: 3, dy: -3 };
        g.paddle = CANVAS_W / 2 - PADDLE_W / 2;
      }

      // Brick collisions
      let allDead = true;
      for (const brick of g.bricks) {
        if (!brick.alive) continue;
        allDead = false;
        if (
          g.ball.x + BALL_R > brick.x &&
          g.ball.x - BALL_R < brick.x + brick.w &&
          g.ball.y + BALL_R > brick.y &&
          g.ball.y - BALL_R < brick.y + brick.h
        ) {
          brick.alive = false;
          g.ball.dy *= -1;
          g.score += 10;
          setScore(g.score);
        }
      }
      if (allDead) {
        g.running = false;
        setWon(true);
        return;
      }

      // Draw
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // Background
      ctx.fillStyle = "#0a0a1a";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Bricks
      for (const brick of g.bricks) {
        if (!brick.alive) continue;
        const row = Math.floor((brick.y - BRICK_TOP) / (BRICK_H + BRICK_PAD));
        ctx.fillStyle = BRICK_COLORS[row % BRICK_COLORS.length];
        ctx.fillRect(brick.x, brick.y, brick.w, brick.h);
        ctx.strokeStyle = "rgba(255,255,255,0.2)";
        ctx.lineWidth = 1;
        ctx.strokeRect(brick.x, brick.y, brick.w, brick.h);
      }

      // Paddle
      ctx.fillStyle = "#818cf8";
      ctx.beginPath();
      ctx.roundRect(g.paddle, PADDLE_Y, PADDLE_W, PADDLE_H, 6);
      ctx.fill();

      // Ball
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(g.ball.x, g.ball.y, BALL_R, 0, Math.PI * 2);
      ctx.fill();

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameRef.current);
  }, [started]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        gameRef.current.paddleDir = e.key === "ArrowLeft" ? -1 : 1;
      }
    };
    const handleUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        gameRef.current.paddleDir = 0;
      }
    };
    window.addEventListener("keydown", handleKey);
    window.addEventListener("keyup", handleUp);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("keyup", handleUp);
    };
  }, []);

  function touchStart(dir: number) {
    gameRef.current.paddleDir = dir;
  }
  function touchEnd() {
    gameRef.current.paddleDir = 0;
  }

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <Link href="/" className="text-[#2eaadc] hover:text-[#37352f] mb-4 text-sm">← Back</Link>
      <h1 className="text-4xl font-bold text-[#37352f] mb-2">🧱 Breakout</h1>
      <div className="flex gap-6 text-[#37352f] mb-4">
        <div>Score: <span className="font-bold text-[#2eaadc]">{score}</span></div>
        <div>Lives: <span className="font-bold text-[#37352f]">{lives}</span></div>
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
          <p className="text-[#37352f] text-xl mb-4">💀 Game Over! Score: {score}</p>
          <button onClick={init} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
            🔄 Try Again
          </button>
        </div>
      ) : won ? (
        <div className="text-center">
          <p className="text-[#37352f] text-xl mb-4">🎉 You win!</p>
          <button onClick={init} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
            🔄 Play Again
          </button>
        </div>
      ) : (
        <p className="text-[#787774] text-sm">Arrow keys or screen buttons</p>
      )}
    </main>
  );
}
