import { Toaster } from "@/components/ui/sonner";
import {
  Grid3X3,
  Home,
  LogIn,
  LogOut,
  Search,
  Trophy,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import GameModal, { type GameData } from "./components/GameModal";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useGameScores } from "./hooks/useQueries";

const GAMES: GameData[] = [
  {
    id: 1,
    title: "Snake",
    category: "Arcade",
    description:
      "Guide your snake to eat food and grow longer. Avoid walls and your own tail!",
    gradient: "from-cyan-500 to-green-500",
    stars: 5,
    playerCount: "24.3K",
  },
  {
    id: 2,
    title: "Memory Match",
    category: "Puzzle",
    description:
      "Flip cards and find matching pairs. Test your memory across 8 emoji pairs.",
    gradient: "from-purple-500 to-pink-500",
    stars: 4,
    playerCount: "18.7K",
  },
  {
    id: 3,
    title: "Brick Breaker",
    category: "Arcade",
    description:
      "Break all bricks with your bouncing ball. Control the paddle to survive.",
    gradient: "from-orange-500 to-red-500",
    stars: 5,
    playerCount: "31.2K",
  },
  {
    id: 4,
    title: "Neon Runner",
    category: "Action",
    description:
      "An endless runner through neon-lit cyberpunk corridors. Jump obstacles, collect power-ups.",
    gradient: "from-cyan-400 to-blue-600",
    stars: 4,
    playerCount: "15.9K",
  },
  {
    id: 5,
    title: "Color Flood",
    category: "Puzzle",
    description:
      "Flood fill the board with your color. Capture the entire grid in minimum moves.",
    gradient: "from-yellow-400 to-orange-500",
    stars: 4,
    playerCount: "9.4K",
  },
  {
    id: 6,
    title: "Space Shooter",
    category: "Action",
    description:
      "Destroy waves of alien ships in deep space. Dodge projectiles and rack up combos.",
    gradient: "from-indigo-500 to-purple-700",
    stars: 5,
    playerCount: "42.1K",
  },
  {
    id: 7,
    title: "Tetris Blocks",
    category: "Puzzle",
    description:
      "Stack falling blocks and clear complete lines. Classic puzzle action with a neon twist.",
    gradient: "from-teal-400 to-cyan-600",
    stars: 5,
    playerCount: "67.8K",
  },
  {
    id: 8,
    title: "Drift Racer",
    category: "Racing",
    description:
      "Race neon supercars through Tokyo-inspired circuits. Master drift mechanics for bonus speed.",
    gradient: "from-red-500 to-pink-600",
    stars: 4,
    playerCount: "22.6K",
  },
];

const FEATURED_INDICES = [0, 5, 6]; // Snake, Space Shooter, Tetris
const CATEGORIES = ["ALL", "ACTION", "PUZZLE", "ARCADE", "RACING"];

type NavPage = "home" | "games" | "leaderboard";

function StarRating({ stars }: { stars: number }) {
  return (
    <span className="text-yellow-400 text-sm">
      {"★".repeat(stars)}
      {"☆".repeat(5 - stars)}
    </span>
  );
}

function GameCard({
  game,
  onPlay,
  index,
}: { game: GameData; onPlay: (g: GameData) => void; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="group rounded-lg border border-border bg-card overflow-hidden cursor-pointer hover:border-primary/40 transition-all duration-300"
      style={{
        boxShadow:
          "0 0 0 1px rgba(40,215,255,0.05), 0 4px 20px rgba(0,0,0,0.5)",
      }}
    >
      {/* Thumbnail */}
      <div
        className={`aspect-video bg-gradient-to-br ${game.gradient} relative overflow-hidden`}
      >
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
        <div className="absolute bottom-2 right-2">
          <span className="text-xs uppercase tracking-wider px-2 py-0.5 rounded bg-black/50 text-white/80">
            {game.category}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 space-y-3">
        <h3 className="font-display font-bold uppercase tracking-widest text-foreground text-sm group-hover:text-primary transition-colors">
          {game.title}
        </h3>
        <div className="flex items-center justify-between">
          <StarRating stars={game.stars} />
          <span className="text-muted-foreground text-xs font-mono">
            {game.playerCount} players
          </span>
        </div>
        <button
          type="button"
          onClick={() => onPlay(game)}
          className="w-full py-2 rounded text-xs font-bold uppercase tracking-widest border border-primary/60 text-primary hover:bg-primary/10 transition-all duration-200"
          style={{ boxShadow: "0 0 8px rgba(40,215,255,0.2)" }}
          data-ocid={`games.item.${game.id}`}
        >
          Play Now
        </button>
      </div>
    </motion.div>
  );
}

function HeroSection({ onPlay }: { onPlay: (g: GameData) => void }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(
      () => setIdx((i) => (i + 1) % FEATURED_INDICES.length),
      4000,
    );
    return () => clearInterval(t);
  }, []);

  const game = GAMES[FEATURED_INDICES[idx]];

  return (
    <div
      className="relative rounded-xl overflow-hidden mb-8 border border-border"
      style={{ minHeight: 280 }}
    >
      {/* Gradient bg */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${game.gradient} opacity-20`}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />

      {/* Dot indicators */}
      <div className="absolute top-4 right-4 flex gap-2 z-10">
        {FEATURED_INDICES.map((_, i) => (
          <button
            type="button"
            key={FEATURED_INDICES[i]}
            onClick={() => setIdx(i)}
            className={`w-2 h-2 rounded-full transition-all ${
              i === idx
                ? "bg-primary scale-125"
                : "bg-border hover:bg-muted-foreground"
            }`}
            style={
              i === idx ? { boxShadow: "0 0 8px rgba(40,215,255,0.8)" } : {}
            }
            data-ocid={"hero.tab"}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={game.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.4 }}
          className="relative z-10 p-8 md:p-12 flex flex-col justify-center gap-4"
          style={{ minHeight: 280 }}
        >
          <div className="flex items-center gap-3">
            <span
              className="text-xs font-mono uppercase tracking-widest text-primary border border-primary/40 px-2 py-0.5 rounded"
              style={{ boxShadow: "0 0 8px rgba(40,215,255,0.2)" }}
            >
              Featured
            </span>
            <span className="text-xs text-muted-foreground uppercase tracking-wider">
              {game.category}
            </span>
          </div>
          <h2
            className="text-4xl md:text-5xl font-display font-extrabold uppercase tracking-widest text-foreground"
            style={{ textShadow: "0 0 40px rgba(40,215,255,0.3)" }}
          >
            {game.title}
          </h2>
          <p className="text-muted-foreground max-w-md text-sm leading-relaxed">
            {game.description}
          </p>
          <div className="flex items-center gap-4 mt-2">
            <button
              type="button"
              onClick={() => onPlay(game)}
              className="px-6 py-2.5 rounded font-bold uppercase tracking-widest text-sm transition-all"
              style={{
                background: "oklch(0.818 0.165 205)",
                color: "oklch(0.098 0.024 260)",
                boxShadow: "0 0 20px rgba(40,215,255,0.5)",
              }}
              data-ocid="hero.primary_button"
            >
              Play Now
            </button>
            <button
              type="button"
              onClick={() => onPlay(game)}
              className="px-6 py-2.5 rounded font-bold uppercase tracking-widest text-sm border border-border text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all"
              data-ocid="hero.secondary_button"
            >
              View Details
            </button>
            <div className="flex items-center gap-2 text-sm">
              <StarRating stars={game.stars} />
              <span className="text-muted-foreground font-mono text-xs">
                {game.playerCount}
              </span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function LeaderboardPage() {
  const [selectedGameId, setSelectedGameId] = useState<number>(1);
  const { data: scores, isLoading } = useGameScores(BigInt(selectedGameId));

  const sorted = scores
    ? [...scores].sort((a, b) => Number(b.score) - Number(a.score)).slice(0, 20)
    : [];
  const selectedGame = GAMES.find((g) => g.id === selectedGameId)!;

  return (
    <div className="space-y-6" data-ocid="leaderboard.page">
      <div>
        <h2
          className="text-3xl font-display font-extrabold uppercase tracking-widest text-foreground"
          style={{ textShadow: "0 0 30px rgba(255,59,212,0.4)" }}
        >
          Leaderboards
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Top scores across all games
        </p>
      </div>

      {/* Game selector */}
      <div className="flex flex-wrap gap-2">
        {GAMES.map((g) => (
          <button
            type="button"
            key={g.id}
            onClick={() => setSelectedGameId(g.id)}
            className={`px-4 py-1.5 rounded text-xs font-bold uppercase tracking-wider border transition-all ${
              selectedGameId === g.id
                ? "border-accent text-accent bg-accent/10"
                : "border-border text-muted-foreground hover:border-border/80"
            }`}
            style={
              selectedGameId === g.id
                ? { boxShadow: "0 0 12px rgba(255,59,212,0.3)" }
                : {}
            }
            data-ocid="leaderboard.tab"
          >
            {g.title}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border overflow-hidden">
        <div className={`h-1 bg-gradient-to-r ${selectedGame.gradient}`} />
        {isLoading ? (
          <div
            className="flex items-center justify-center py-16"
            data-ocid="leaderboard.loading_state"
          >
            <div className="text-primary animate-pulse font-mono text-sm">
              Loading scores…
            </div>
          </div>
        ) : sorted.length === 0 ? (
          <div
            className="text-center py-16 text-muted-foreground"
            data-ocid="leaderboard.empty_state"
          >
            <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm uppercase tracking-wider">
              No scores yet for {selectedGame.title}
            </p>
          </div>
        ) : (
          <table className="w-full text-sm" data-ocid="leaderboard.table">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="text-left px-6 py-3 text-muted-foreground uppercase tracking-wider text-xs font-medium">
                  Rank
                </th>
                <th className="text-left px-6 py-3 text-muted-foreground uppercase tracking-wider text-xs font-medium">
                  Player
                </th>
                <th className="text-right px-6 py-3 text-muted-foreground uppercase tracking-wider text-xs font-medium">
                  Score
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((entry, i) => (
                <tr
                  key={`${entry.user.toString().slice(0, 10)}-${String(entry.score)}`}
                  className="border-b border-border/40 last:border-0 hover:bg-secondary/20 transition-colors"
                  data-ocid={`leaderboard.row.${i + 1}`}
                >
                  <td className="px-6 py-4">
                    <span
                      className={`font-mono font-bold text-lg ${
                        i === 0
                          ? "text-yellow-400"
                          : i === 1
                            ? "text-zinc-300"
                            : i === 2
                              ? "text-amber-600"
                              : "text-muted-foreground"
                      }`}
                    >
                      {i === 0
                        ? "🥇"
                        : i === 1
                          ? "🥈"
                          : i === 2
                            ? "🥉"
                            : `#${i + 1}`}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-foreground font-mono text-xs">
                    {entry.user.toString().slice(0, 12)}…
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-primary font-mono font-bold text-base">
                      {Number(entry.score).toLocaleString()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [activeNav, setActiveNav] = useState<NavPage>("home");
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGame, setSelectedGame] = useState<GameData | null>(null);

  const { login, clear, identity, isInitializing } = useInternetIdentity();
  const isLoggedIn = !!identity;

  const filteredGames = GAMES.filter((g) => {
    const catMatch =
      activeCategory === "ALL" || g.category.toUpperCase() === activeCategory;
    const searchMatch = g.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return catMatch && searchMatch;
  });

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside
        className="fixed left-0 top-0 h-full w-16 flex flex-col items-center py-6 gap-1 z-50 border-r border-border"
        style={{ background: "oklch(0.114 0.026 260)" }}
      >
        {/* Logo */}
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center mb-4"
          style={{
            background: "oklch(0.818 0.165 205 / 0.15)",
            boxShadow: "0 0 12px rgba(40,215,255,0.3)",
          }}
        >
          <Zap size={20} className="text-primary" />
        </div>

        <nav className="flex flex-col gap-1 flex-1">
          {(
            [
              { page: "home" as NavPage, icon: Home, label: "Home" },
              { page: "games" as NavPage, icon: Grid3X3, label: "Games" },
              {
                page: "leaderboard" as NavPage,
                icon: Trophy,
                label: "Leaderboard",
              },
            ] as const
          ).map(({ page, icon: Icon, label }) => (
            <button
              type="button"
              key={page}
              onClick={() => setActiveNav(page)}
              title={label}
              className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
                activeNav === page
                  ? "text-primary bg-primary/10"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              }`}
              style={
                activeNav === page
                  ? { boxShadow: "0 0 12px rgba(40,215,255,0.3)" }
                  : {}
              }
              data-ocid={`nav.${page}.link`}
            >
              <Icon size={18} />
            </button>
          ))}
        </nav>

        {/* Auth */}
        {!isInitializing && (
          <button
            type="button"
            onClick={isLoggedIn ? clear : login}
            title={isLoggedIn ? "Logout" : "Login"}
            className="w-10 h-10 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all"
            data-ocid="nav.auth.button"
          >
            {isLoggedIn ? <LogOut size={18} /> : <LogIn size={18} />}
          </button>
        )}
      </aside>

      {/* Main */}
      <div className="ml-16 flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <header
          className="sticky top-0 z-40 flex items-center gap-4 px-6 h-14 border-b border-border"
          style={{
            background: "oklch(0.114 0.026 260 / 0.95)",
            backdropFilter: "blur(12px)",
            boxShadow: "0 1px 0 rgba(40,215,255,0.08)",
          }}
        >
          {/* Brand */}
          <h1
            className="font-display font-extrabold uppercase tracking-widest text-xl flex-shrink-0"
            style={{
              background: "linear-gradient(135deg, #28D7FF 0%, #FF3BD4 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            GAMEZONE
          </h1>

          {/* Category nav */}
          <nav className="hidden md:flex items-center gap-1">
            {CATEGORIES.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => {
                  setActiveCategory(cat);
                  setActiveNav("games");
                }}
                className={`px-3 py-1 rounded text-xs font-bold uppercase tracking-wider transition-all ${
                  activeCategory === cat && activeNav !== "leaderboard"
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-ocid={`header.${cat.toLowerCase()}.tab`}
              >
                {cat}
              </button>
            ))}
          </nav>

          {/* Search */}
          <div className="flex-1 max-w-sm ml-auto relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              placeholder="Search games…"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setActiveNav("games");
              }}
              className="w-full pl-8 pr-3 py-1.5 rounded-md text-sm bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 transition-colors"
              data-ocid="header.search_input"
            />
          </div>

          {/* Login status */}
          {isLoggedIn && (
            <div className="hidden md:flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full bg-primary animate-pulse"
                style={{ boxShadow: "0 0 6px rgba(40,215,255,0.8)" }}
              />
              <span className="text-xs text-muted-foreground font-mono">
                {identity?.getPrincipal().toString().slice(0, 8)}…
              </span>
            </div>
          )}
        </header>

        {/* Content */}
        <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
          {activeNav === "leaderboard" ? (
            <LeaderboardPage />
          ) : (
            <>
              {activeNav === "home" && <HeroSection onPlay={setSelectedGame} />}

              {/* Category filter (mobile) */}
              <div className="flex md:hidden gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
                {CATEGORIES.map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`flex-shrink-0 px-3 py-1 rounded text-xs font-bold uppercase tracking-wider border transition-all ${
                      activeCategory === cat
                        ? "border-primary text-primary bg-primary/10"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Games grid header */}
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2
                    className="text-xl font-display font-extrabold uppercase tracking-widest text-foreground"
                    style={{ textShadow: "0 0 20px rgba(40,215,255,0.2)" }}
                  >
                    {activeCategory === "ALL" ? "All Games" : activeCategory}
                  </h2>
                  <p className="text-muted-foreground text-xs font-mono mt-0.5">
                    {filteredGames.length} game
                    {filteredGames.length !== 1 ? "s" : ""} available
                  </p>
                </div>
              </div>

              {/* Games grid */}
              {filteredGames.length === 0 ? (
                <div
                  className="text-center py-20 text-muted-foreground"
                  data-ocid="games.empty_state"
                >
                  <Grid3X3 className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm uppercase tracking-wider">
                    No games found
                  </p>
                </div>
              ) : (
                <div
                  className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
                  data-ocid="games.list"
                >
                  {filteredGames.map((game, i) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      onPlay={setSelectedGame}
                      index={i}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-border px-6 py-4 text-center">
          <p className="text-muted-foreground text-xs">
            © {new Date().getFullYear()}. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </div>

      {/* Game Modal */}
      <GameModal game={selectedGame} onClose={() => setSelectedGame(null)} />

      <Toaster />
    </div>
  );
}
