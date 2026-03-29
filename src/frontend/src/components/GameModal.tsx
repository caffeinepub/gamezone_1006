import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Trophy, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGameScores, useSubmitScore } from "../hooks/useQueries";
import BrickBreaker from "./games/BrickBreaker";
import MemoryMatch from "./games/MemoryMatch";
import SnakeGame from "./games/SnakeGame";

export interface GameData {
  id: number;
  title: string;
  category: string;
  description: string;
  gradient: string;
  stars: number;
  playerCount: string;
}

interface GameModalProps {
  game: GameData | null;
  onClose: () => void;
}

function truncatePrincipal(p: string) {
  if (p.length <= 12) return p;
  return `${p.slice(0, 6)}…${p.slice(-4)}`;
}

export default function GameModal({ game, onClose }: GameModalProps) {
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const { loginStatus, login, identity } = useInternetIdentity();
  const isLoggedIn = !!identity;

  const gameId = game ? BigInt(game.id) : null;
  const { data: scores, isLoading: scoresLoading } = useGameScores(gameId);
  const submitScore = useSubmitScore();

  const handleGameEnd = (score: number) => {
    setFinalScore(score);
  };

  const handleSubmitScore = async () => {
    if (finalScore === null || !game) return;
    if (!isLoggedIn) {
      await login();
      return;
    }
    try {
      await submitScore.mutateAsync({
        gameId: BigInt(game.id),
        score: BigInt(finalScore),
      });
      setSubmitted(true);
      toast.success("Score submitted!", {
        description: `${game.title}: ${finalScore} pts`,
      });
    } catch {
      toast.error("Failed to submit score");
    }
  };

  const handleClose = () => {
    setFinalScore(null);
    setSubmitted(false);
    onClose();
  };

  const renderGame = () => {
    if (!game) return null;
    switch (game.id) {
      case 1:
        return <SnakeGame onGameEnd={handleGameEnd} />;
      case 2:
        return <MemoryMatch onGameEnd={handleGameEnd} />;
      case 3:
        return <BrickBreaker onGameEnd={handleGameEnd} />;
      default:
        return (
          <div className="flex flex-col items-center justify-center gap-6 py-12">
            <div
              className={`w-32 h-32 rounded-xl bg-gradient-to-br ${game.gradient} flex items-center justify-center text-5xl`}
            >
              🎮
            </div>
            <div className="text-center space-y-3">
              <h3
                className="text-2xl font-bold uppercase tracking-widest text-foreground"
                style={{ textShadow: "0 0 20px oklch(0.818 0.165 205 / 0.5)" }}
              >
                Coming Soon
              </h3>
              <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
                {game.description}
              </p>
            </div>
          </div>
        );
    }
  };

  const sortedScores = scores
    ? [...scores].sort((a, b) => Number(b.score) - Number(a.score)).slice(0, 10)
    : [];

  return (
    <Dialog open={!!game} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent
        className="max-w-3xl w-full p-0 border-border overflow-hidden"
        style={{
          background: "oklch(0.114 0.026 260)",
          boxShadow:
            "0 0 60px rgba(40,215,255,0.15), 0 0 0 1px rgba(40,215,255,0.15)",
        }}
        data-ocid="game.modal"
      >
        {/* Header */}
        <DialogHeader className="px-6 py-4 border-b border-border flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <DialogTitle
              className="text-foreground font-display font-bold uppercase tracking-widest text-lg"
              style={{ textShadow: "0 0 16px oklch(0.818 0.165 205 / 0.6)" }}
            >
              {game?.title}
            </DialogTitle>
            <span className="text-xs uppercase tracking-wider px-2 py-0.5 rounded border border-primary/40 text-primary">
              {game?.category}
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-muted-foreground hover:text-foreground transition-colors p-1"
            data-ocid="game.close_button"
          >
            <X size={18} />
          </button>
        </DialogHeader>

        <ScrollArea className="max-h-[80vh]">
          <div className="p-6 space-y-6">
            {/* Game */}
            <div className="flex justify-center overflow-x-auto">
              {renderGame()}
            </div>

            {/* Score / Submit */}
            {finalScore !== null && (
              <div
                className="rounded-lg border border-primary/30 p-4 flex items-center justify-between"
                style={{ background: "oklch(0.818 0.165 205 / 0.06)" }}
                data-ocid="game.success_state"
              >
                <div>
                  <p className="text-muted-foreground text-xs uppercase tracking-wider">
                    Final Score
                  </p>
                  <p
                    className="text-primary font-bold text-3xl font-mono"
                    style={{ textShadow: "0 0 16px oklch(0.818 0.165 205)" }}
                  >
                    {finalScore}
                  </p>
                </div>
                {!submitted ? (
                  <button
                    type="button"
                    onClick={handleSubmitScore}
                    disabled={
                      submitScore.isPending || loginStatus === "logging-in"
                    }
                    className="px-5 py-2 rounded font-bold uppercase tracking-widest text-sm disabled:opacity-50 transition-all"
                    style={{
                      background: "oklch(0.818 0.165 205)",
                      color: "oklch(0.098 0.024 260)",
                      boxShadow: "0 0 16px rgba(40,215,255,0.4)",
                    }}
                    data-ocid="game.submit_button"
                  >
                    {submitScore.isPending ? (
                      <>
                        <Loader2 className="inline w-4 h-4 animate-spin mr-2" />
                        Submitting…
                      </>
                    ) : !isLoggedIn ? (
                      "Login & Submit"
                    ) : (
                      "Submit Score"
                    )}
                  </button>
                ) : (
                  <span className="text-primary text-sm font-mono uppercase tracking-wider">
                    ✓ Submitted
                  </span>
                )}
              </div>
            )}

            {/* Leaderboard */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Trophy size={16} className="text-accent" />
                <h3 className="text-foreground font-bold uppercase tracking-widest text-sm">
                  Leaderboard
                </h3>
              </div>
              {scoresLoading ? (
                <div
                  className="flex items-center justify-center py-8"
                  data-ocid="game.loading_state"
                >
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : sortedScores.length === 0 ? (
                <div
                  className="text-center py-8 text-muted-foreground text-sm"
                  data-ocid="game.empty_state"
                >
                  No scores yet. Be the first!
                </div>
              ) : (
                <div className="rounded-lg border border-border overflow-hidden">
                  <table className="w-full text-sm" data-ocid="game.table">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left px-4 py-2 text-muted-foreground uppercase tracking-wider text-xs font-medium">
                          Rank
                        </th>
                        <th className="text-left px-4 py-2 text-muted-foreground uppercase tracking-wider text-xs font-medium">
                          Player
                        </th>
                        <th className="text-right px-4 py-2 text-muted-foreground uppercase tracking-wider text-xs font-medium">
                          Score
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedScores.map((entry, i) => (
                        <tr
                          key={`${entry.user.toString().slice(0, 10)}-${String(entry.score)}`}
                          className="border-b border-border/50 last:border-0 hover:bg-secondary/30 transition-colors"
                          data-ocid={`game.row.${i + 1}`}
                        >
                          <td className="px-4 py-3">
                            <span
                              className={`font-mono font-bold ${
                                i === 0
                                  ? "text-yellow-400"
                                  : i === 1
                                    ? "text-zinc-300"
                                    : i === 2
                                      ? "text-amber-600"
                                      : "text-muted-foreground"
                              }`}
                            >
                              #{i + 1}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-foreground font-mono text-xs">
                            {truncatePrincipal(entry.user.toString())}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className="text-primary font-mono font-bold">
                              {Number(entry.score).toLocaleString()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
