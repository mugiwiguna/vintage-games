"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";

const SENTENCES = [
  "The quick brown fox jumps over the lazy dog",
  "Programming is the art of telling a computer what to do",
  "Practice makes perfect when learning to type faster",
  "A journey of a thousand miles begins with a single step",
  "The best time to plant a tree was twenty years ago",
  "Innovation distinguishes between a leader and a follower",
  "Success is not final failure is not fatal it is the courage to continue that counts",
  "The only way to do great work is to love what you do",
  "Life is what happens when you are busy making other plans",
  "In the middle of difficulty lies opportunity",
  "The purpose of our lives is to be happy",
  "Get busy living or get busy dying",
  "You miss one hundred percent of the shots you do not take",
  "Whether you think you can or you think you cannot you are right",
  "The future belongs to those who believe in the beauty of their dreams",
  "Simplicity is the ultimate sophistication",
  "Time you enjoy wasting is not wasted time",
  "The only impossible journey is the one you never begin",
  "Creativity is intelligence having fun",
  "Have no fear of perfection you will never reach it",
];

export default function TypingSpeed() {
  const [sentence, setSentence] = useState("");
  const [input, setInput] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [finished, setFinished] = useState(false);
  const [charIndex, setCharIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const init = useCallback(() => {
    const s = SENTENCES[Math.floor(Math.random() * SENTENCES.length)];
    setSentence(s);
    setInput("");
    setStartTime(null);
    setWpm(0);
    setAccuracy(100);
    setFinished(false);
    setCharIndex(0);
  }, []);

  useEffect(() => { init(); }, [init]);

  function handleInput(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    if (finished) return;

    if (!startTime && val.length > 0) {
      setStartTime(Date.now());
    }

    setInput(val);
    setCharIndex(val.length);

    // Check if complete
    if (val.length >= sentence.length) {
      const elapsed = (Date.now() - (startTime || Date.now())) / 1000 / 60;
      const words = sentence.split(" ").length;
      const calcWpm = Math.round(words / elapsed);
      setWpm(calcWpm);

      // Calculate accuracy
      let correct = 0;
      for (let i = 0; i < sentence.length && i < val.length; i++) {
        if (val[i] === sentence[i]) correct++;
      }
      const acc = Math.round((correct / sentence.length) * 100);
      setAccuracy(acc);
      setFinished(true);
    } else {
      // Update live WPM
      if (startTime) {
        const elapsed = (Date.now() - startTime) / 1000 / 60;
        if (elapsed > 0) {
          const wordsTyped = val.split(" ").length;
          setWpm(Math.round(wordsTyped / elapsed));
        }
      }

      // Live accuracy
      let correct = 0;
      for (let i = 0; i < val.length; i++) {
        if (val[i] === sentence[i]) correct++;
      }
      if (val.length > 0) {
        setAccuracy(Math.round((correct / val.length) * 100));
      }
    }
  }

  function focusInput() {
    inputRef.current?.focus();
  }

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <Link href="/" className="text-[#2eaadc] hover:text-[#37352f] mb-4 text-sm">← Back</Link>
      <h1 className="text-4xl font-bold text-[#37352f] mb-2">⌨️ Typing Speed</h1>

      <div className="flex gap-6 text-[#37352f] mb-4">
        <div>WPM: <span className="font-bold text-[#2eaadc]">{wpm}</span></div>
        <div>Accuracy: <span className="font-bold text-[#37352f]">{accuracy}%</span></div>
      </div>

      <div
        className="bg-white border border-[#e3e2de] rounded-[4px] p-4 sm:p-6 mb-4 max-w-lg w-full cursor-text"
        onClick={focusInput}
      >
        <p className="text-lg sm:text-xl leading-relaxed mb-4">
          {sentence.split("").map((char, i) => {
            let color = "text-[#b4b4b0]";
            if (i < input.length) {
              color = input[i] === char ? "text-[#2eaadc]" : "text-red-500";
            } else if (i === input.length) {
              color = "text-[#37352f] bg-[#f7f6f3]";
            } else {
              color = "text-[#b4b4b0]";
            }
            return (
              <span key={i} className={`${color} transition-colors`}>
                {char}
              </span>
            );
          })}
        </p>

        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={handleInput}
          className="w-full bg-white border border-[#e3e2de] rounded-[4px] px-4 py-2 text-[#37352f] text-lg outline-none focus:border-[#2eaadc]"
          placeholder="Type here..."
          autoComplete="off"
          autoFocus
          disabled={finished}
        />
      </div>

      {finished && (
        <div className="text-center mb-4">
          <p className="text-[#37352f] text-xl mb-2">🎉 Finished!</p>
          <p className="text-[#787774]">
            Speed: <span className="font-bold text-[#2eaadc]">{wpm} WPM</span> |{" "}
            Accuracy: <span className="font-bold text-[#37352f]">{accuracy}%</span>
          </p>
        </div>
      )}

      <button onClick={init} className="px-6 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] transition-colors">
        🔄 Try Again
      </button>
    </main>
  );
}
