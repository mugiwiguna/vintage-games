import Link from "next/link";

const games = [
  { name: "Tic Tac Toe", emoji: "❌⭕", description: "Classic X vs O game", href: "/tic-tac-toe" },
  { name: "Snake", emoji: "🐍", description: "Eat food, grow longer!", href: "/snake" },
  { name: "Memory", emoji: "🧠", description: "Match the cards", href: "/memory" },
  { name: "2048", emoji: "🔢", description: "Merge tiles to reach 2048", href: "/game-2048" },
  { name: "Whack a Mole", emoji: "🔨", description: "Hit the moles!", href: "/whack-a-mole" },
  { name: "Flappy Bird", emoji: "🐦", description: "Tap to fly, dodge pipes", href: "/flappy-bird" },
  { name: "Breakout", emoji: "🧱", description: "Break all the bricks", href: "/breakout" },
  { name: "Minesweeper", emoji: "💣", description: "Find mines without blowing up", href: "/minesweeper" },
  { name: "Connect Four", emoji: "🔴🟡", description: "Drop pieces, 4 in a row", href: "/connect-four" },
  { name: "Tetris", emoji: "🟦", description: "Stack falling blocks", href: "/tetris" },
  { name: "Hangman", emoji: "💀", description: "Guess the word before it's too late", href: "/hangman" },
  { name: "Simon Says", emoji: "🎵", description: "Repeat the color pattern", href: "/simon-says" },
  { name: "Puzzle Slider", emoji: "🧩", description: "Slide tiles to order 1-15", href: "/puzzle-slider" },
  { name: "Doodle Jump", emoji: "🦘", description: "Jump upward, avoid falling", href: "/doodle-jump" },
  { name: "Typing Speed", emoji: "⌨️", description: "Type fast and accurately", href: "/typing-speed" },
  { name: "Pong", emoji: "🏓", description: "Classic paddle vs AI", href: "/pong" },
  { name: "Highway Rush", emoji: "🏎️", description: "3D car racing, dodge traffic!", href: "/highway-rush" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur-[12px] border-b border-[#e3e2de] px-6 py-3 flex items-center justify-between">
        <Link href="/" className="text-[1.1rem] font-bold text-[#37352f] tracking-tight no-underline">
          game<span className="text-[#2eaadc]">center</span>
        </Link>
        <Link
          href="https://mugijates.my.id"
          className="text-sm text-[#787774] no-underline hover:text-[#37352f] transition-colors"
        >
          ← Back
        </Link>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-extrabold text-[#37352f] tracking-tight mb-2">
            Game Center
          </h1>
          <p className="text-[#787774] text-base">
            17 games — pick one and play.
          </p>
        </div>

        {/* Games Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {games.map((game) => (
            <Link key={game.name} href={game.href} className="no-underline">
              <div className="group bg-white border border-[#e3e2de] rounded-[4px] p-4 cursor-pointer transition-all duration-200 hover:border-[#d3d2ce] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:-translate-y-[2px]">
                <div className="text-2xl mb-2">{game.emoji}</div>
                <h2 className="text-[0.95rem] font-bold text-[#37352f] mb-1">
                  {game.name}
                </h2>
                <p className="text-[#787774] text-[0.82rem] leading-snug">
                  {game.description}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Footer */}
        <footer className="mt-16 pt-6 border-t border-[#e3e2de] text-center text-[#787774] text-xs">
          Built with curiosity · mugijates.my.id
        </footer>
      </div>
    </main>
  );
}
