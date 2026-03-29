import { useEffect, useRef, useState } from "react";

interface SnakeGameProps {
  onGameEnd: (score: number) => void;
}

const CELL = 20;
const COLS = 30;
const ROWS = 20;
const W = COLS * CELL;
const H = ROWS * CELL;
const SPEED = 130;

type Dir = "UP" | "DOWN" | "LEFT" | "RIGHT";
type Pt = { x: number; y: number };

function randFood(snake: Pt[]): Pt {
  let p: Pt;
  do {
    p = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS),
    };
  } while (snake.some((s) => s.x === p.x && s.y === p.y));
  return p;
}

export default function SnakeGame({ onGameEnd }: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onGameEndRef = useRef(onGameEnd);
  onGameEndRef.current = onGameEnd;

  const stateRef = useRef({
    snake: [
      { x: 15, y: 10 },
      { x: 14, y: 10 },
      { x: 13, y: 10 },
    ] as Pt[],
    dir: "RIGHT" as Dir,
    nextDir: "RIGHT" as Dir,
    food: { x: 20, y: 5 } as Pt,
    score: 0,
    gameOver: false,
    started: false,
  });

  const [displayScore, setDisplayScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const s = stateRef.current;
      ctx.fillStyle = "#0B0F16";
      ctx.fillRect(0, 0, W, H);

      // Subtle grid
      ctx.strokeStyle = "rgba(40,215,255,0.04)";
      ctx.lineWidth = 0.5;
      for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.moveTo(x * CELL, 0);
        ctx.lineTo(x * CELL, H);
        ctx.stroke();
      }
      for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * CELL);
        ctx.lineTo(W, y * CELL);
        ctx.stroke();
      }

      // Snake
      s.snake.forEach((seg, i) => {
        if (i === 0) {
          ctx.shadowColor = "#28D7FF";
          ctx.shadowBlur = 16;
          ctx.fillStyle = "#28D7FF";
        } else {
          ctx.shadowBlur = 0;
          ctx.fillStyle = `rgba(40,215,255,${Math.max(0.3, 0.8 - i * 0.03)})`;
        }
        ctx.fillRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4);
      });
      ctx.shadowBlur = 0;

      // Food
      ctx.shadowColor = "#FF3BD4";
      ctx.shadowBlur = 20;
      ctx.fillStyle = "#FF3BD4";
      ctx.beginPath();
      ctx.arc(
        s.food.x * CELL + CELL / 2,
        s.food.y * CELL + CELL / 2,
        CELL / 2 - 2,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.shadowBlur = 0;

      // Overlays
      if (!s.started && !s.gameOver) {
        ctx.fillStyle = "rgba(11,15,22,0.75)";
        ctx.fillRect(0, 0, W, H);
        ctx.shadowColor = "#28D7FF";
        ctx.shadowBlur = 20;
        ctx.fillStyle = "#28D7FF";
        ctx.font = "bold 22px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("PRESS ARROW KEYS TO START", W / 2, H / 2);
        ctx.shadowBlur = 0;
      }

      if (s.gameOver) {
        ctx.fillStyle = "rgba(11,15,22,0.85)";
        ctx.fillRect(0, 0, W, H);
        ctx.shadowColor = "#FF3BD4";
        ctx.shadowBlur = 24;
        ctx.fillStyle = "#FF3BD4";
        ctx.font = "bold 40px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("GAME OVER", W / 2, H / 2 - 24);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#EAF0FF";
        ctx.font = "20px 'JetBrains Mono', monospace";
        ctx.fillText(`SCORE: ${s.score}`, W / 2, H / 2 + 18);
      }
    };

    const tick = () => {
      const s = stateRef.current;
      if (s.gameOver || !s.started) {
        draw();
        return;
      }

      s.dir = s.nextDir;
      const head = s.snake[0];
      let nx: number;
      let ny: number;
      if (s.dir === "UP") {
        nx = head.x;
        ny = head.y - 1;
      } else if (s.dir === "DOWN") {
        nx = head.x;
        ny = head.y + 1;
      } else if (s.dir === "LEFT") {
        nx = head.x - 1;
        ny = head.y;
      } else {
        nx = head.x + 1;
        ny = head.y;
      }

      if (
        nx < 0 ||
        nx >= COLS ||
        ny < 0 ||
        ny >= ROWS ||
        s.snake.some((seg) => seg.x === nx && seg.y === ny)
      ) {
        s.gameOver = true;
        setGameOver(true);
        onGameEndRef.current(s.score);
        draw();
        return;
      }

      const ate = nx === s.food.x && ny === s.food.y;
      s.snake = [{ x: nx, y: ny }, ...s.snake];
      if (!ate) {
        s.snake.pop();
      } else {
        s.score++;
        setDisplayScore(s.score);
        s.food = randFood(s.snake);
      }
      draw();
    };

    draw();
    const interval = setInterval(tick, SPEED);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (s.gameOver) return;
      const opposites: Record<Dir, Dir> = {
        UP: "DOWN",
        DOWN: "UP",
        LEFT: "RIGHT",
        RIGHT: "LEFT",
      };
      const keyMap: Record<string, Dir> = {
        ArrowUp: "UP",
        ArrowDown: "DOWN",
        ArrowLeft: "LEFT",
        ArrowRight: "RIGHT",
      };
      const newDir = keyMap[e.key];
      if (!newDir) return;
      e.preventDefault();
      if (newDir !== opposites[s.dir]) {
        s.nextDir = newDir;
        if (!s.started) s.started = true;
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const restart = () => {
    const s = stateRef.current;
    s.snake = [
      { x: 15, y: 10 },
      { x: 14, y: 10 },
      { x: 13, y: 10 },
    ];
    s.dir = "RIGHT";
    s.nextDir = "RIGHT";
    s.food = { x: 20, y: 5 };
    s.score = 0;
    s.gameOver = false;
    s.started = false;
    setDisplayScore(0);
    setGameOver(false);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground text-xs uppercase tracking-widest font-mono">
            Score
          </span>
          <span
            className="text-primary font-bold text-2xl font-mono"
            style={{ textShadow: "0 0 12px oklch(0.818 0.165 205)" }}
          >
            {displayScore}
          </span>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className="rounded border border-border"
        style={{ boxShadow: "0 0 30px rgba(40,215,255,0.12)" }}
      />
      <p className="text-muted-foreground text-xs uppercase tracking-wider">
        Arrow keys to move
      </p>
      {gameOver && (
        <button
          type="button"
          onClick={restart}
          className="px-6 py-2 uppercase tracking-widest text-sm font-bold rounded border border-primary text-primary hover:bg-primary/10 transition-colors"
          style={{ boxShadow: "0 0 12px rgba(40,215,255,0.3)" }}
        >
          Restart
        </button>
      )}
    </div>
  );
}
