import { calculateAccuracy, calculateWpm } from '../game/scoring';
import type { GameState } from '../game/gameTypes';

type Props = {
  game: GameState;
};

export default function GameHUD({ game }: Props) {
  const now = (game.status === 'finished' || game.status === 'gameover') && game.endTime ? game.endTime : Date.now();
  const elapsedMs = game.startTime ? Math.max(0, now - game.startTime) : 0;
  const seconds = Math.floor(elapsedMs / 1000);

  return (
    <div className="hud-grid">
      <div className="hud-card"><span>Score</span><strong>{game.score}</strong></div>
      <div className="hud-card"><span>Level</span><strong>{game.level}</strong></div>
      <div className="hud-card"><span>Speed</span><strong>{(game.speed / 235).toFixed(1)}x</strong></div>
      <div className="hud-card"><span>WPM</span><strong>{calculateWpm(game.correctChars, elapsedMs)}</strong></div>
      <div className="hud-card"><span>Accuracy</span><strong>{calculateAccuracy(game.correctChars, game.mistakes)}%</strong></div>
      <div className="hud-card"><span>Mistakes</span><strong>{game.mistakes}</strong></div>
      <div className="hud-card"><span>Combo</span><strong>x{game.combo}</strong></div>
      <div className="hud-card"><span>Time</span><strong>{seconds}s</strong></div>
    </div>
  );
}
