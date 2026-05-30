import { calculateAccuracy, calculateWpm } from '../game/scoring';
import type { GameState } from '../game/gameTypes';

type Props = {
  game: GameState;
  onRestart: () => void;
};

export default function ResultModal({ game, onRestart }: Props) {
  if ((game.status !== 'finished' && game.status !== 'gameover') || !game.startTime || !game.endTime) return null;

  const elapsedMs = game.endTime - game.startTime;
  const isGameOver = game.status === 'gameover';

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <h2>{isGameOver ? 'Game over' : 'Round completed'}</h2>
        <p>{isGameOver ? game.gameOverReason : `You finished ${game.roundWords.length} obstacles.`}</p>
        <div className="result-grid">
          <div><span>Score</span><strong>{game.score}</strong></div>
          <div><span>Level</span><strong>{game.level}</strong></div>
          <div><span>WPM</span><strong>{calculateWpm(game.correctChars, elapsedMs)}</strong></div>
          <div><span>Accuracy</span><strong>{calculateAccuracy(game.correctChars, game.mistakes)}%</strong></div>
          <div><span>Best combo</span><strong>x{game.bestCombo}</strong></div>
          <div><span>Cleared</span><strong>{Math.min(game.clearedWords, game.roundWords.length)} / {game.roundWords.length}</strong></div>
        </div>
        <button onClick={onRestart}>Play again</button>
      </div>
    </div>
  );
}
