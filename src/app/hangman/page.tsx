"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const WORDS = [
  "REACT", "NEXTJS", "JAVASCRIPT", "TYPESCRIPT", "PYTHON",
  "PROGRAMMING", "DEVELOPER", "COMPUTER", "ALGORITHM", "DATABASE",
  "FUNCTION", "VARIABLE", "INTERNET", "SOFTWARE", "HARDWARE",
  "KEYBOARD", "MONITOR", "NETWORK", "SERVER", "BROWSER",
];

const HANGMAN_STAGES = [
  "  +---+\n  |   |\n      |\n      |\n      |\n      |\n=========",
  "  +---+\n  |   |\n  O   |\n      |\n      |\n      |\n=========",
  "  +---+\n  |   |\n  O   |\n  |   |\n      |\n      |\n=========",
  "  +---+\n  |   |\n  O   |\n /|   |\n      |\n      |\n=========",
  "  +---+\n  |   |\n  O   |\n /|\\  |\n      |\n      |\n=========",
  "  +---+\n  |   |\n  O   |\n /|\\  |\n /    |\n      |\n=========",
  "  +---+\n  |   |\n  O   |\n /|\\  |\n / \\  |\n      |\n=========",
];

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function Hangman() {
  const [word, setWord] = useState("");
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [wrong, setWrong] = useState(0);
  const [gameState, setGameState] = useState<"playing" | "won" | "lost">("playing");

  function init() {
    const w = WORDS[Math.floor(Math.random() * WORDS.length)];
    setWord(w);
    setGuessed(new Set());
    setWrong(0);
    setGameState("playing");
  }

  useEffect(() => { init(); }, []);

  function guessLetter(letter: string) {
    if (gameState !== "playing") return;
    if (guessed.has(letter)) return;
    const newGuessed = new Set(guessed);
    newGuessed.add(letter);
    setGuessed(newGuessed);

    if (!word.includes(letter)) {
      const newWrong = wrong + 1;
      setWrong(newWrong);
      if (newWrong >= HANGMAN_STAGES.length - 1) {
        setGameState("lost");
      }
    } else {
      const allLetters = new Set(word.split(""));
      const allGuessed = [...newGuessed].filter((l) => allLetters.has(l));
      if (allLetters.size === allGuessed.length) {
        setGameState("won");
      }
    }
  }

  const displayWord = word
    .split("")
    .map((l) => (guessed.has(l) ? l : "_"))
    .join(" ");

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <Link href="/" className="text-[#2eaadc] hover:text-[#37352f] mb-4 text-sm">← Back</Link>
      <h1 className="text-4xl font-bold text-[#37352f] mb-4">💀 Hangman</h1>

      <pre className="text-[#37352f] font-mono text-sm sm:text-base mb-4 leading-tight">
        {HANGMAN_STAGES[wrong]}
      </pre>

      <p className="text-3xl sm:text-4xl font-bold text-[#37352f] tracking-widest mb-4 font-mono">
        {displayWord}
      </p>

      {gameState === "won" && (
        <p className="text-[#2eaadc] text-xl mb-4">🎉 You win!</p>
      )}
      {gameState === "lost" && (
        <p className="text-[#37352f] text-xl mb-4">
          💀 Game Over! Word: <span className="font-bold">{word}</span>
        </p>
      )}

      <div className="flex flex-wrap justify-center gap-1.5 max-w-md mb-4">
        {ALPHABET.map((letter) => {
          const used = guessed.has(letter);
          return (
            <button
              key={letter}
              onClick={() => guessLetter(letter)}
              disabled={used || gameState !== "playing"}
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-[4px] text-sm sm:text-base font-bold transition-all ${
                used
                  ? "bg-[#f7f6f3] text-[#b4b4b0] cursor-not-allowed"
                  : "bg-white border border-[#d3d2ce] hover:bg-[#f7f6f3] text-[#37352f]"
              }`}
            >
              {letter}
            </button>
          );
        })}
      </div>

      <button
        onClick={init}
        className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors"
      >
        🔄 New Game
      </button>
    </main>
  );
}
