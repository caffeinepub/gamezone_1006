import { useCallback, useState } from "react";

interface MemoryMatchProps {
  onGameEnd: (score: number) => void;
}

const EMOJIS = ["🎮", "🕹️", "🏆", "⚡", "🌟", "💎", "🔥", "🎯"];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface Card {
  id: string;
  emoji: string;
}
function initCards(): Card[] {
  const pairs = [...EMOJIS, ...EMOJIS];
  return shuffle(pairs).map((emoji, i) => ({ id: `slot-${i}`, emoji }));
}

export default function MemoryMatch({ onGameEnd }: MemoryMatchProps) {
  const [cards] = useState<Card[]>(initCards);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [isChecking, setIsChecking] = useState(false);
  const [won, setWon] = useState(false);

  const handleClick = useCallback(
    (idx: number) => {
      if (isChecking) return;
      if (flipped.includes(idx)) return;
      if (matched.includes(idx)) return;
      if (flipped.length === 2) return;

      const newFlipped = [...flipped, idx];
      setFlipped(newFlipped);

      if (newFlipped.length === 2) {
        const newMoves = moves + 1;
        setMoves(newMoves);
        setIsChecking(true);

        if (cards[newFlipped[0]] === cards[newFlipped[1]]) {
          const newMatched = [...matched, ...newFlipped];
          setTimeout(() => {
            setMatched(newMatched);
            setFlipped([]);
            setIsChecking(false);
            if (newMatched.length === cards.length) {
              setWon(true);
              onGameEnd(Math.max(0, 800 - newMoves * 10));
            }
          }, 500);
        } else {
          setTimeout(() => {
            setFlipped([]);
            setIsChecking(false);
          }, 900);
        }
      }
    },
    [isChecking, flipped, matched, moves, cards, onGameEnd],
  );

  const restart = () => {
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setIsChecking(false);
    setWon(false);
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground text-xs uppercase tracking-widest font-mono">
            Moves
          </span>
          <span
            className="text-primary font-bold text-2xl font-mono"
            style={{ textShadow: "0 0 12px oklch(0.818 0.165 205)" }}
          >
            {moves}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground text-xs uppercase tracking-widest font-mono">
            Matched
          </span>
          <span
            className="text-accent font-bold text-2xl font-mono"
            style={{ textShadow: "0 0 12px oklch(0.649 0.283 320)" }}
          >
            {matched.length / 2} / {EMOJIS.length}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {cards.map((card, idx) => {
          const { id: cardId, emoji } = card;
          const isFlipped = flipped.includes(idx) || matched.includes(idx);
          const isMatchedCard = matched.includes(idx);
          return (
            <button
              type="button"
              key={cardId}
              onClick={() => handleClick(idx)}
              className="w-20 h-20 rounded relative"
              style={{ perspective: "600px" }}
              disabled={isChecking && !isFlipped}
            >
              <div
                style={{
                  transformStyle: "preserve-3d",
                  transition: "transform 0.4s ease",
                  transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                  width: "100%",
                  height: "100%",
                  position: "relative",
                }}
              >
                {/* Card back - question mark */}
                <div
                  style={{ backfaceVisibility: "hidden" }}
                  className="absolute inset-0 rounded flex items-center justify-center bg-secondary border border-border hover:border-primary/50 transition-colors"
                >
                  <span className="text-muted-foreground text-2xl font-bold">
                    ?
                  </span>
                </div>
                {/* Card front - emoji */}
                <div
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                    ...(isMatchedCard
                      ? { boxShadow: "0 0 12px rgba(40,215,255,0.3)" }
                      : {}),
                  }}
                  className={`absolute inset-0 rounded flex items-center justify-center text-3xl ${
                    isMatchedCard
                      ? "bg-primary/10 border border-primary"
                      : "bg-secondary border border-accent/50"
                  }`}
                >
                  {emoji}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {won && (
        <div className="text-center space-y-3">
          <p
            className="text-primary font-bold text-xl uppercase tracking-widest"
            style={{ textShadow: "0 0 16px oklch(0.818 0.165 205)" }}
          >
            🏆 You Won!
          </p>
          <p className="text-muted-foreground text-sm">
            Completed in {moves} moves · Score: {Math.max(0, 800 - moves * 10)}
          </p>
          <button
            type="button"
            onClick={restart}
            className="px-6 py-2 uppercase tracking-widest text-sm font-bold rounded border border-primary text-primary hover:bg-primary/10 transition-colors"
          >
            Play Again
          </button>
        </div>
      )}

      {!won && (
        <p className="text-muted-foreground text-xs uppercase tracking-wider">
          Click cards to find matching pairs
        </p>
      )}
    </div>
  );
}
