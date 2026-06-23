"use client";
import { useState, useCallback, useEffect } from "react";
import Link from "next/link";

const ROWS = 6;
const COLS = 7;

type Player = "red" | "yellow" | null;

function createEmpty(): Player[][] {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

function checkWin(board: Player[][], player: Player): boolean {
  // Horizontal
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      if (board[r][c] === player && board[r][c+1] === player && board[r][c+2] === player && board[r][c+3] === player) return true;
    }
  }
  // Vertical
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c < COLS; c++) {
      if (board[r][c] === player && board[r+1][c] === player && board[r+2][c] === player && board[r+3][c] === player) return true;
    }
  }
  // Diagonal down-right
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      if (board[r][c] === player && board[r+1][c+1] === player && board[r+2][c+2] === player && board[r+3][c+3] === player) return true;
    }
  }
  // Diagonal up-right
  for (let r = 3; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      if (board[r][c] === player && board[r-1][c+1] === player && board[r-2][c+2] === player && board[r-3][c+3] === player) return true;
    }
  }
  return false;
}

function isFull(board: Player[][]): boolean {
  return board[0].every((c) => c !== null);
}

export default function ConnectFour() {
  const [board, setBoard] = useState<Player[][]>(createEmpty());
  const [currentPlayer, setCurrentPlayer] = useState<Player>("red");
  const [winner, setWinner] = useState<Player | null>(null);
  const [draw, setDraw] = useState(false);
  const [hoverCol, setHoverCol] = useState<number | null>(null);
  const [score, setScore] = useState({ red: 0, yellow: 0 });

  const init = useCallback(() => {
    setBoard(createEmpty());
    setCurrentPlayer("red");
    setWinner(null);
    setDraw(false);
    setHoverCol(null);
  }, []);

  function dropPiece(col: number) {
    if (winner || draw) return;
    if (board[0][col] !== null) return; // Column full

    const newBoard = board.map((row) => [...row]);
    let row = ROWS - 1;
    while (row >= 0 && newBoard[row][col] !== null) row--;
    newBoard[row][col] = currentPlayer;
    setBoard(newBoard);

    if (checkWin(newBoard, currentPlayer)) {
      setWinner(currentPlayer);
      if (currentPlayer === 'red') {
        setScore((s) => ({ ...s, red: s.red + 1 }));
      } else {
        setScore((s) => ({ ...s, yellow: s.yellow + 1 }));
      }
    } else if (isFull(newBoard)) {
      setDraw(true);
    } else {
      setCurrentPlayer(currentPlayer === "red" ? "yellow" : "red");
    }
  }

  function getDropRow(col: number): number | null {
    if (winner || draw) return null;
    if (board[0][col] !== null) return null;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r][col] === null) return r;
    }
    return null;
  }

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <Link href="/" className="text-[#2eaadc] hover:text-[#37352f] mb-4 text-sm">← Back</Link>
      <h1 className="text-4xl font-bold text-[#37352f] mb-2">🔴🟡 Connect Four</h1>

      <div className="flex gap-6 text-[#37352f] mb-4 text-sm">
        <div className={`${currentPlayer === "red" && !winner && !draw ? "font-bold" : ""}`}>
          🔴 Red: <span className="font-bold text-[#2eaadc]">{score.red}</span>
        </div>
        <div className={`${currentPlayer === "yellow" && !winner && !draw ? "font-bold" : ""}`}>
          🟡 Yellow: <span className="font-bold text-[#37352f]">{score.yellow}</span>
        </div>
      </div>

      {!winner && !draw && (
        <p className="text-[#787774] mb-2">
          Turn: {currentPlayer === "red" ? "🔴 Red" : "🟡 Yellow"} — Click column to drop
        </p>
      )}

      <div
        className="grid gap-1 bg-white p-2"
        style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
      >
        {/* Drop indicator */}
        {Array.from({ length: COLS }).map((_, c) => {
          const dropRow = getDropRow(c);
          return (
            <div key={`ind-${c}`} className="h-3 sm:h-4 flex items-center justify-center">
              {dropRow !== null && hoverCol === c && (
                <div className={`w-3 h-3 rounded-full ${currentPlayer === "red" ? "bg-[#2eaadc]" : "bg-[#37352f]"}`} />
              )}
            </div>
          );
        })}
      </div>

      <div
        className="grid gap-1 bg-white border border-[#e3e2de] rounded-[4px] p-2 mb-4"
        style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)`, width: "min(350px, 90vw)" }}
      >
        {board.flat().map((cell, i) => {
          const col = i % COLS;
          const row = Math.floor(i / COLS);
          return (
            <button
              key={i}
              onClick={() => dropPiece(col)}
              onMouseEnter={() => setHoverCol(col)}
              onMouseLeave={() => setHoverCol(null)}
              onTouchStart={() => { setHoverCol(col); }}
              className={`aspect-square rounded-full transition-all ${
                cell === "red"
                  ? "bg-[#2eaadc]"
                  : cell === "yellow"
                  ? "bg-[#37352f]"
                  : "bg-[#f7f6f3] hover:bg-[#f0efeb] cursor-pointer"
              } border-2 border-[#e3e2de]`}
            />
          );
        })}
      </div>

      {winner && (
        <p className="text-xl mb-4 font-bold text-[#37352f]">
          {winner === "red" ? "🔴" : "🟡"} Wins!
        </p>
      )}
      {draw && (
        <p className="text-xl mb-4 text-[#787774] font-bold">🤝 Draw!</p>
      )}

      <button onClick={init} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
        🔄 New Game
      </button>
    </main>
  );
}
