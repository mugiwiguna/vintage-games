"use client";
import { useState } from "react";
import Link from "next/link";

export default function TicTacToe() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isX, setIsX] = useState(true);
  const [score, setScore] = useState({ x: 0, o: 0 });

  const winner = calculateWinner(board);
  const isDraw = !winner && board.every((cell) => cell !== null);

  function handleClick(i: number) {
    if (board[i] || winner) return;
    const newBoard = [...board];
    newBoard[i] = isX ? "X" : "O";
    setBoard(newBoard);
    setIsX(!isX);

    const w = calculateWinner(newBoard);
    if (w) setScore((prev) => ({ ...prev, [w.toLowerCase()]: prev[w.toLowerCase() as keyof typeof prev] + 1 }));
  }

  function reset() {
    setBoard(Array(9).fill(null));
    setIsX(true);
  }

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <Link href="/" className="text-[#2eaadc] hover:text-[#37352f] mb-6 text-sm">← Back</Link>
      <h1 className="text-4xl font-bold text-[#37352f] mb-4">❌⭕ Tic Tac Toe</h1>

      <div className="flex gap-8 mb-6 text-[#37352f]">
        <div>X: <span className="font-bold text-[#2eaadc]">{score.x}</span></div>
        <div>O: <span className="font-bold text-[#37352f]">{score.o}</span></div>
      </div>

      <div className="text-[#37352f] text-xl mb-4 h-8">
        {winner ? `🎉 ${winner} wins!` : isDraw ? "🤝 Draw!" : `Turn: ${isX ? "X" : "O"}`}
      </div>

      <div className="grid grid-cols-3 gap-2 mb-6">
        {board.map((cell, i) => (
          <button
            key={i}
            onClick={() => handleClick(i)}
            className={`w-24 h-24 text-3xl font-bold rounded-[4px] border border-[#e3e2de] transition-all ${
              cell === "X" ? "bg-[#2eaadc] text-white" :
              cell === "O" ? "bg-[#37352f] text-white" :
              "bg-white hover:bg-[#f7f6f3] text-[#37352f]"
            }`}
          >
            {cell}
          </button>
        ))}
      </div>

      <button onClick={reset} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
        🔄 Reset
      </button>
    </main>
  );
}

function calculateWinner(squares: (string | null)[]) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];
  for (const [a, b, c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) return squares[a];
  }
  return null;
}
