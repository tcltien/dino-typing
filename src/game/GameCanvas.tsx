import { useEffect, useRef } from 'react';
import type { DinoAction, GameState } from './gameTypes';

type Props = {
  game: GameState;
};

const ACTION_DURATION_MS = 520;

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function getJumpOffset(action: DinoAction, actionUntil: number | null) {
  if (action !== 'jump' || !actionUntil) return 0;
  const remaining = Math.max(0, actionUntil - Date.now());
  const progress = 1 - remaining / ACTION_DURATION_MS;
  return -Math.sin(Math.PI * progress) * 92;
}

function drawDino(ctx: CanvasRenderingContext2D, x: number, groundY: number, timestamp: number, action: DinoAction, actionUntil: number | null) {
  const jumpOffset = getJumpOffset(action, actionUntil);
  const isDuck = action === 'duck';
  const frame = Math.floor(timestamp / 90) % 2;
  const footA = frame === 0 ? 18 : 10;
  const footB = frame === 0 ? 10 : 18;
  const bodyW = isDuck ? 64 : 42;
  const bodyH = isDuck ? 26 : 48;
  const bodyX = x;
  const bodyY = groundY - bodyH + jumpOffset;

  ctx.save();
  ctx.fillStyle = '#535353';

  // tail
  ctx.fillRect(bodyX - 12, bodyY + 10, 14, 8);
  ctx.fillRect(bodyX - 20, bodyY + 6, 10, 7);

  // body
  ctx.fillRect(bodyX, bodyY, bodyW, bodyH);

  // head / neck
  if (isDuck) {
    ctx.fillRect(bodyX + 42, bodyY - 12, 30, 24);
    ctx.fillRect(bodyX + 68, bodyY - 6, 12, 6);
  } else {
    ctx.fillRect(bodyX + 25, bodyY - 32, 30, 30);
    ctx.fillRect(bodyX + 48, bodyY - 24, 12, 7);
    ctx.fillRect(bodyX + 22, bodyY - 8, 15, 20);
  }

  // arms
  ctx.fillRect(bodyX + 30, bodyY + 18, 13, 5);

  // legs
  if (action === 'jump') {
    ctx.fillRect(bodyX + 8, bodyY + bodyH, 9, 14);
    ctx.fillRect(bodyX + 27, bodyY + bodyH, 9, 14);
  } else {
    ctx.fillRect(bodyX + 8, bodyY + bodyH, 9, footA);
    ctx.fillRect(bodyX + 27, bodyY + bodyH, 9, footB);
    ctx.fillRect(bodyX + 6, bodyY + bodyH + footA - 2, 16, 5);
    ctx.fillRect(bodyX + 25, bodyY + bodyH + footB - 2, 16, 5);
  }

  // eye cutout
  ctx.fillStyle = '#f7f7f7';
  ctx.fillRect(isDuck ? bodyX + 62 : bodyX + 45, isDuck ? bodyY - 7 : bodyY - 24, 4, 4);
  ctx.restore();
}

function drawCactus(ctx: CanvasRenderingContext2D, x: number, groundY: number) {
  ctx.fillStyle = '#535353';
  ctx.fillRect(x, groundY - 58, 15, 58);
  ctx.fillRect(x - 14, groundY - 40, 14, 8);
  ctx.fillRect(x - 14, groundY - 49, 7, 16);
  ctx.fillRect(x + 15, groundY - 30, 15, 8);
  ctx.fillRect(x + 23, groundY - 43, 7, 20);
}

function drawBird(ctx: CanvasRenderingContext2D, x: number, y: number, timestamp: number) {
  const flap = Math.floor(timestamp / 120) % 2 === 0 ? -10 : 9;
  ctx.fillStyle = '#535353';
  ctx.fillRect(x, y, 36, 16);
  ctx.fillRect(x + 32, y + 5, 14, 5);
  ctx.fillRect(x + 8, y + flap, 22, 7);
  ctx.fillStyle = '#f7f7f7';
  ctx.fillRect(x + 27, y + 4, 4, 4);
}

function drawWordTag(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, action: 'jump' | 'duck', cleared: boolean) {
  ctx.save();
  ctx.font = '800 21px ui-monospace, SFMono-Regular, Consolas, monospace';
  const metrics = ctx.measureText(text);
  const width = metrics.width + 30;
  const height = 39;

  ctx.globalAlpha = cleared ? 0.42 : 1;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = cleared ? '#8a8a8a' : action === 'jump' ? '#535353' : '#111827';
  ctx.lineWidth = 2;
  roundRect(ctx, x - width / 2, y - height, width, height, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2f2f2f';
  ctx.fillText(text, x - metrics.width / 2, y - 13);

  if (cleared) {
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - width / 2 + 12, y - 20);
    ctx.lineTo(x + width / 2 - 12, y - 20);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGround(ctx: CanvasRenderingContext2D, width: number, groundY: number, worldOffset: number) {
  ctx.strokeStyle = '#535353';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(width, groundY);
  ctx.stroke();

  ctx.fillStyle = '#777';
  for (let i = 0; i < 22; i += 1) {
    const rockX = ((i * 74 - worldOffset) % (width + 80)) - 40;
    const y = groundY + 12 + (i % 3) * 8;
    ctx.fillRect(rockX, y, 18 + (i % 2) * 8, 2);
  }
}

function drawClouds(ctx: CanvasRenderingContext2D, width: number, worldOffset: number) {
  ctx.strokeStyle = '#b8b8b8';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const x = ((i * 210 - worldOffset * 0.24) % (width + 250)) - 110;
    const y = 42 + (i % 3) * 28;
    ctx.beginPath();
    ctx.moveTo(x, y + 15);
    ctx.lineTo(x + 18, y + 15);
    ctx.quadraticCurveTo(x + 25, y - 2, x + 42, y + 8);
    ctx.quadraticCurveTo(x + 58, y - 8, x + 75, y + 15);
    ctx.lineTo(x + 108, y + 15);
    ctx.stroke();
  }
}

export default function GameCanvas({ game }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gameRef = useRef(game);
  gameRef.current = game;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const render = (timestamp: number) => {
      const g = gameRef.current;
      const width = canvas.width;
      const height = canvas.height;
      const groundY = 250;
      const dinoX = 76;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#f7f7f7';
      ctx.fillRect(0, 0, width, height);

      drawClouds(ctx, width, g.worldOffset);
      drawGround(ctx, width, groundY, g.worldOffset);
      drawDino(ctx, dinoX, groundY, timestamp, g.dinoAction, g.actionUntil);

      if (g.obstacle && g.status !== 'idle') {
        const obstacleX = dinoX + g.obstacle.distance;
        if (g.obstacle.cleared) {
          ctx.save();
          ctx.globalAlpha = 0.52;
        }

        if (g.obstacle.type === 'cactus') {
          drawCactus(ctx, obstacleX, groundY);
          drawWordTag(ctx, g.obstacle.word, obstacleX + 8, groundY - 78, 'jump', g.obstacle.cleared);
        } else {
          drawBird(ctx, obstacleX, groundY - 100, timestamp);
          drawWordTag(ctx, g.obstacle.word, obstacleX + 21, groundY - 124, 'duck', g.obstacle.cleared);
        }

        if (g.obstacle.cleared) ctx.restore();
      }

      ctx.fillStyle = '#535353';
      ctx.font = '800 15px system-ui, sans-serif';
      ctx.fillText(`LEVEL ${g.level}`, 22, 30);
      ctx.fillText(`SPEED ${(g.speed / 235).toFixed(1)}x`, 22, 52);

      if (g.status === 'idle') {
        ctx.fillStyle = '#535353';
        ctx.font = '900 34px system-ui, sans-serif';
        ctx.fillText('DINO TYPING RUNNER', 226, 116);
        ctx.font = '600 16px system-ui, sans-serif';
        ctx.fillText('Type the word to jump over cactus or duck under bird.', 230, 151);
        ctx.fillText('Press Enter to start.', 354, 178);
      }

      if (g.status === 'gameover') {
        ctx.fillStyle = 'rgba(247, 247, 247, 0.76)';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#535353';
        ctx.font = '900 38px system-ui, sans-serif';
        ctx.fillText('GAME OVER', 317, 134);
        ctx.font = '700 16px system-ui, sans-serif';
        ctx.fillText('Press Enter or Start to retry.', 322, 168);
      }

      if (g.lastMistakeAt && Date.now() - g.lastMistakeAt < 130) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.13)';
        ctx.fillRect(0, 0, width, height);
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={canvasRef} width={860} height={310} className="game-canvas" />;
}
