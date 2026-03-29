import { useEffect, useRef, useState } from "react";

interface BrickBreakerProps {
  onGameEnd: (score: number) => void;
}

const W = 600;
const H = 400;
const PADDLE_W = 100;
const PADDLE_H = 12;
const BALL_R = 8;
const BRICK_COLS = 8;
const BRICK_ROWS = 4;
const BRICK_W = 62;
const BRICK_H = 20;
const BRICK_GAP = 5;
const BRICK_START_X =
  (W - (BRICK_COLS * BRICK_W + (BRICK_COLS - 1) * BRICK_GAP)) / 2;
const BRICK_START_Y = 48;

const BRICK_COLORS = [
  ["#FF3BD4", "rgba(255,59,212,0.7)"],
  ["#28D7FF", "rgba(40,215,255,0.7)"],
  ["#a78bfa", "rgba(167,139,250,0.7)"],
  ["#34d399", "rgba(52,211,153,0.7)"],
];

export default function BrickBreaker({ onGameEnd }: BrickBreakerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onGameEndRef = useRef(onGameEnd);
  onGameEndRef.current = onGameEnd;

  const stateRef = useRef({
    paddleX: (W - PADDLE_W) / 2,
    ballX: W / 2,
    ballY: H - 60,
    vx: 3.5,
    vy: -3.5,
    score: 0,
    lives: 3,
    gameOver: false,
    won: false,
    started: false,
    bricks: Array.from({ length: BRICK_ROWS }, () =>
      Array(BRICK_COLS).fill(true),
    ) as boolean[][],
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

      // Grid bg
      ctx.strokeStyle = "rgba(40,215,255,0.04)";
      ctx.lineWidth = 0.5;
      for (let x = 0; x <= W; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y <= H; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Bricks
      s.bricks.forEach((row, r) => {
        row.forEach((alive, c) => {
          if (!alive) return;
          const bx = BRICK_START_X + c * (BRICK_W + BRICK_GAP);
          const by = BRICK_START_Y + r * (BRICK_H + BRICK_GAP);
          const [color, glow] = BRICK_COLORS[r];
          ctx.shadowColor = color;
          ctx.shadowBlur = 8;
          ctx.fillStyle = glow;
          ctx.fillRect(bx, by, BRICK_W, BRICK_H);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.strokeRect(bx, by, BRICK_W, BRICK_H);
        });
      });
      ctx.shadowBlur = 0;

      // Paddle
      ctx.shadowColor = "#28D7FF";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#28D7FF";
      ctx.fillRect(s.paddleX, H - PADDLE_H - 8, PADDLE_W, PADDLE_H);
      ctx.shadowBlur = 0;

      // Ball
      ctx.shadowColor = "#EAF0FF";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#EAF0FF";
      ctx.beginPath();
      ctx.arc(s.ballX, s.ballY, BALL_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Score / lives
      ctx.fillStyle = "rgba(40,215,255,0.7)";
      ctx.font = "12px 'JetBrains Mono', monospace";
      ctx.textAlign = "left";
      ctx.fillText(`SCORE: ${s.score}`, 12, 20);
      ctx.textAlign = "right";
      ctx.fillText(`LIVES: ${"♥".repeat(s.lives)}`, W - 12, 20);

      if (!s.started && !s.gameOver) {
        ctx.fillStyle = "rgba(11,15,22,0.75)";
        ctx.fillRect(0, 0, W, H);
        ctx.shadowColor = "#28D7FF";
        ctx.shadowBlur = 20;
        ctx.fillStyle = "#28D7FF";
        ctx.font = "bold 20px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("CLICK TO START", W / 2, H / 2);
        ctx.fillText("MOVE MOUSE TO CONTROL PADDLE", W / 2, H / 2 + 32);
        ctx.shadowBlur = 0;
      }

      if (s.gameOver) {
        ctx.fillStyle = "rgba(11,15,22,0.85)";
        ctx.fillRect(0, 0, W, H);
        ctx.shadowColor = s.won ? "#28D7FF" : "#FF3BD4";
        ctx.shadowBlur = 24;
        ctx.fillStyle = s.won ? "#28D7FF" : "#FF3BD4";
        ctx.font = "bold 40px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText(s.won ? "YOU WIN!" : "GAME OVER", W / 2, H / 2 - 24);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#EAF0FF";
        ctx.font = "20px 'JetBrains Mono', monospace";
        ctx.fillText(`SCORE: ${s.score}`, W / 2, H / 2 + 18);
      }
    };

    let animId: number;
    const loop = () => {
      const s = stateRef.current;
      if (!s.gameOver && s.started) {
        // Move ball
        s.ballX += s.vx;
        s.ballY += s.vy;

        // Wall collisions
        if (s.ballX - BALL_R <= 0) {
          s.ballX = BALL_R;
          s.vx = Math.abs(s.vx);
        }
        if (s.ballX + BALL_R >= W) {
          s.ballX = W - BALL_R;
          s.vx = -Math.abs(s.vx);
        }
        if (s.ballY - BALL_R <= 0) {
          s.ballY = BALL_R;
          s.vy = Math.abs(s.vy);
        }

        // Paddle collision
        const paddleTop = H - PADDLE_H - 8;
        if (
          s.ballY + BALL_R >= paddleTop &&
          s.ballY + BALL_R <= paddleTop + PADDLE_H + s.vy &&
          s.ballX >= s.paddleX - BALL_R &&
          s.ballX <= s.paddleX + PADDLE_W + BALL_R
        ) {
          s.vy = -Math.abs(s.vy);
          const hit = (s.ballX - (s.paddleX + PADDLE_W / 2)) / (PADDLE_W / 2);
          s.vx = hit * 5;
        }

        // Ball out of bounds
        if (s.ballY > H + 20) {
          s.lives--;
          if (s.lives <= 0) {
            s.gameOver = true;
            setGameOver(true);
            onGameEndRef.current(s.score);
          } else {
            s.ballX = W / 2;
            s.ballY = H - 60;
            s.vx = 3.5;
            s.vy = -3.5;
            s.started = false;
          }
        }

        // Brick collisions
        s.bricks.forEach((row, r) => {
          row.forEach((alive, c) => {
            if (!alive) return;
            const bx = BRICK_START_X + c * (BRICK_W + BRICK_GAP);
            const by = BRICK_START_Y + r * (BRICK_H + BRICK_GAP);
            if (
              s.ballX + BALL_R > bx &&
              s.ballX - BALL_R < bx + BRICK_W &&
              s.ballY + BALL_R > by &&
              s.ballY - BALL_R < by + BRICK_H
            ) {
              s.bricks[r][c] = false;
              s.score++;
              setDisplayScore(s.score);
              s.vy = -s.vy;
              // Check win
              if (s.bricks.every((row2) => row2.every((b) => !b))) {
                s.won = true;
                s.gameOver = true;
                setGameOver(true);
                onGameEndRef.current(s.score);
              }
            }
          });
        });
      }

      draw();
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = W / rect.width;
      const x = (e.clientX - rect.left) * scaleX;
      stateRef.current.paddleX = Math.max(
        0,
        Math.min(W - PADDLE_W, x - PADDLE_W / 2),
      );
    };
    const handleClick = () => {
      if (!stateRef.current.gameOver) {
        stateRef.current.started = true;
      }
    };
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("click", handleClick);
    return () => {
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("click", handleClick);
    };
  }, []);

  const restart = () => {
    const s = stateRef.current;
    s.paddleX = (W - PADDLE_W) / 2;
    s.ballX = W / 2;
    s.ballY = H - 60;
    s.vx = 3.5;
    s.vy = -3.5;
    s.score = 0;
    s.lives = 3;
    s.gameOver = false;
    s.won = false;
    s.started = false;
    s.bricks = Array.from({ length: BRICK_ROWS }, () =>
      Array(BRICK_COLS).fill(true),
    );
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
        className="rounded border border-border cursor-none"
        style={{ boxShadow: "0 0 30px rgba(40,215,255,0.12)" }}
      />
      <p className="text-muted-foreground text-xs uppercase tracking-wider">
        Move mouse to control paddle · Click to start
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
