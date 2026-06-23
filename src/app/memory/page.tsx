"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const EMOJIS = ["🎮", "🎲", "🎯", "🏀", "🎪", "🎨", "🎭", "🎪"];

type Card = { id: number; emoji: string; flipped: boolean; matched: boolean };

export default function Memory() {
  const [cards, setCards] = useState<Card[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);

  useEffect(() => { initGame(); }, []);

  function initGame() {
    const pairs = [...EMOJIS, ...EMOJIS];
    const shuffled = pairs.sort(() => Math.random() - 0.5).map((emoji, i) => ({
      id: i, emoji, flipped: false, matched: false,
    }));
    setCards(shuffled);
    setFlipped([]);
    setMoves(0);
    setWon(false);
  }

  function flipCard(id: number) {
    if (flipped.length === 2 || cards[id].flipped || cards[id].matched) return;
    const newCards = [...cards];
    newCards[id].flipped = true;
    setCards(newCards);
    const newFlipped = [...flipped, id];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = newFlipped;
      if (cards[a].emoji === cards[b].emoji) {
        setTimeout(() => {
          const updated = [...newCards];
          updated[a].matched = true;
          updated[b].matched = true;
          setCards(updated);
          setFlipped([]);
          if (updated.every((c) => c.matched)) setWon(true);
        }, 500);
      } else {
        setTimeout(() => {
          const updated = [...newCards];
          updated[a].flipped = false;
          updated[b].flipped = false;
          setCards(updated);
          setFlipped([]);
        }, 800);
      }
    }
  }

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <Link href="/" className="text-[#2eaadc] hover:text-[#37352f] mb-6 text-sm">← Back</Link>
      <h1 className="text-4xl font-bold text-[#37352f] mb-2">🧠 Memory</h1>
      <p className="text-[#787774] mb-4">Moves: <span className="font-bold text-[#37352f]">{moves}</span></p>

      {won && (
        <div className="text-center mb-4">
          <p className="text-[#37352f] text-2xl mb-2">🎉 Won! Finished in {moves} moves</p>
          <button onClick={initGame} className="px-4 py-2 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
            🔄 Play Again
          </button>
        </div>
      )}

      <div className="grid grid-cols-4 gap-3 mb-6">
        {cards.map((card) => (
          <button
            key={card.id}
            onClick={() => flipCard(card.id)}
            className={`w-20 h-20 sm:w-24 sm:h-24 text-3xl rounded-[4px] transition-all transform ${
              card.flipped || card.matched
                ? card.matched ? "bg-[#2eaadc] text-white" : "bg-[#f7f6f3] border border-[#e3e2de]"
                : "bg-[#37352f] hover:opacity-90 text-white"
            } border border-[#e3e2de]`}
          >
            {card.flipped || card.matched ? card.emoji : "?"}
          </button>
        ))}
      </div>

      {!won && (
        <button onClick={initGame} className="px-4 py-2 bg-transparent border border-[#d3d2ce] text-[#37352f] rounded-[4px] text-sm hover:bg-[#f7f6f3] transition-colors">
          🔄 Reset
        </button>
      )}
    </main>
  );
}
