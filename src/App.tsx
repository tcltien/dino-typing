import { useCallback, useEffect, useMemo, useReducer } from 'react';
import GameCanvas from './game/GameCanvas';
import GameHUD from './components/GameHUD';
import TypingWord from './components/TypingWord';
import ResultModal from './components/ResultModal';
import { generateRoundWords } from './data/words';
import type { DinoAction, GameState, Obstacle } from './game/gameTypes';

type Action =
  | { type: 'START' }
  | { type: 'TYPE_CHAR'; char: string }
  | { type: 'TICK'; now: number; deltaMs: number }
  | { type: 'RESET' };

const ROUND_SIZE = 25;
const SPAWN_DISTANCE = 760;
const COLLISION_DISTANCE = 64;
const DESPAWN_DISTANCE = -150;
const BASE_SPEED = 235; // px / second
const SPEED_STEP = 34;
const ACTION_DURATION_MS = 520;

const initialState: GameState = {
  status: 'idle',
  roundWords: [],
  currentWordIndex: 0,
  currentInput: '',
  correctChars: 0,
  mistakes: 0,
  score: 0,
  combo: 0,
  bestCombo: 0,
  worldOffset: 0,
  startTime: null,
  endTime: null,
  lastMistakeAt: null,
  level: 1,
  speed: BASE_SPEED,
  obstacle: null,
  dinoAction: 'run',
  actionUntil: null,
  clearedWords: 0,
  gameOverReason: null,
};

function getLevel(clearedWords: number) {
  return Math.floor(clearedWords / 5) + 1;
}

function getSpeed(level: number) {
  return BASE_SPEED + (level - 1) * SPEED_STEP;
}

function createObstacle(words: string[], index: number): Obstacle | null {
  const word = words[index];
  if (!word) return null;

  const requiredAction = index % 3 === 1 ? 'duck' : 'jump';
  const type = requiredAction === 'jump' ? 'cactus' : 'bird';

  return {
    id: index,
    type,
    requiredAction,
    word,
    distance: SPAWN_DISTANCE,
    cleared: false,
  };
}

function createRunningState(): GameState {
  const roundWords = generateRoundWords(ROUND_SIZE);
  const level = 1;

  return {
    ...initialState,
    status: 'running',
    roundWords,
    startTime: Date.now(),
    level,
    speed: getSpeed(level),
    obstacle: createObstacle(roundWords, 0),
  };
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'START':
    case 'RESET':
      return createRunningState();

    case 'TICK': {
      if (state.status !== 'running') return state;

      const dt = Math.min(action.deltaMs, 40) / 1000;
      const nextDinoAction: DinoAction = state.actionUntil && action.now < state.actionUntil ? state.dinoAction : 'run';
      const nextObstacle = state.obstacle
        ? { ...state.obstacle, distance: state.obstacle.distance - state.speed * dt }
        : null;

      if (nextObstacle && !nextObstacle.cleared && nextObstacle.distance <= COLLISION_DISTANCE) {
        return {
          ...state,
          status: 'gameover',
          obstacle: nextObstacle,
          dinoAction: nextDinoAction,
          endTime: action.now,
          gameOverReason: `Bạn chưa gõ xong từ “${nextObstacle.word}” để ${nextObstacle.requiredAction === 'jump' ? 'nhảy' : 'cúi đầu'} né obstacle.`,
        };
      }

      if (nextObstacle?.cleared && nextObstacle.distance <= DESPAWN_DISTANCE) {
        const nextIndex = state.currentWordIndex + 1;
        const completedRound = nextIndex >= state.roundWords.length;
        const clearedWords = state.clearedWords + 1;

        if (completedRound) {
          return {
            ...state,
            status: 'finished',
            obstacle: null,
            currentWordIndex: nextIndex,
            currentInput: '',
            clearedWords,
            dinoAction: nextDinoAction,
            endTime: action.now,
          };
        }

        const level = getLevel(clearedWords);
        const speed = getSpeed(level);

        return {
          ...state,
          currentWordIndex: nextIndex,
          currentInput: '',
          obstacle: createObstacle(state.roundWords, nextIndex),
          clearedWords,
          level,
          speed,
          dinoAction: nextDinoAction,
          actionUntil: nextDinoAction === 'run' ? null : state.actionUntil,
          worldOffset: state.worldOffset + state.speed * dt,
        };
      }

      return {
        ...state,
        obstacle: nextObstacle,
        dinoAction: nextDinoAction,
        actionUntil: nextDinoAction === 'run' ? null : state.actionUntil,
        worldOffset: state.worldOffset + state.speed * dt,
      };
    }

    case 'TYPE_CHAR': {
      if (state.status !== 'running') return state;
      if (!state.obstacle || state.obstacle.cleared) return state;

      const currentWord = state.obstacle.word;
      const expectedChar = currentWord[state.currentInput.length];
      const isCorrect = action.char === expectedChar;

      if (!isCorrect) {
        return {
          ...state,
          mistakes: state.mistakes + 1,
          combo: 0,
          lastMistakeAt: Date.now(),
        };
      }

      const nextInput = state.currentInput + action.char;
      const nextCombo = state.combo + 1;
      const completedWord = nextInput === currentWord;
      const nextCorrectChars = state.correctChars + 1;
      const scoreGain = 10 + Math.min(nextCombo, 30);

      if (!completedWord) {
        return {
          ...state,
          currentInput: nextInput,
          correctChars: nextCorrectChars,
          score: state.score + scoreGain,
          combo: nextCombo,
          bestCombo: Math.max(state.bestCombo, nextCombo),
        };
      }

      const now = Date.now();
      const dodgeAction = state.obstacle.requiredAction;
      const timingBonus = Math.max(0, Math.round(state.obstacle.distance));

      return {
        ...state,
        currentInput: nextInput,
        correctChars: nextCorrectChars,
        score: state.score + scoreGain + 80 + timingBonus,
        combo: nextCombo,
        bestCombo: Math.max(state.bestCombo, nextCombo),
        obstacle: { ...state.obstacle, cleared: true },
        dinoAction: dodgeAction,
        actionUntil: now + ACTION_DURATION_MS,
      };
    }

    default:
      return state;
  }
}

export default function App() {
  const [game, dispatch] = useReducer(reducer, initialState);

  const currentWord = useMemo(() => {
    return game.obstacle?.word ?? game.roundWords[game.currentWordIndex] ?? '';
  }, [game.obstacle, game.roundWords, game.currentWordIndex]);

  const currentAction = game.obstacle?.requiredAction ?? 'jump';
  const wordIsCleared = Boolean(game.obstacle?.cleared);

  const startGame = useCallback(() => dispatch({ type: 'START' }), []);
  const restartGame = useCallback(() => dispatch({ type: 'RESET' }), []);

  useEffect(() => {
    if (game.status !== 'running') return;

    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      dispatch({ type: 'TICK', now: Date.now(), deltaMs: now - last });
      last = now;
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [game.status]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      if (event.key === 'Enter' && game.status !== 'running') {
        event.preventDefault();
        dispatch({ type: 'START' });
        return;
      }

      if (game.status !== 'running') return;

      if (event.key.length === 1 && /^[a-zA-Z0-9]$/.test(event.key)) {
        event.preventDefault();
        dispatch({ type: 'TYPE_CHAR', char: event.key.toLowerCase() });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [game.status]);

  const progress = game.roundWords.length > 0 ? `${Math.min(game.clearedWords + 1, game.roundWords.length)} / ${game.roundWords.length}` : `0 / ${ROUND_SIZE}`;

  return (
    <main className="app-shell">
      <section className="hero-card">
        <div className="title-row">
          <div>
            <p className="eyebrow">Web typing game</p>
            <h1>Dino Typing Runner</h1>
          </div>
          <button onClick={game.status === 'running' ? restartGame : startGame}>
            {game.status === 'running' ? 'Restart' : 'Start'}
          </button>
        </div>

        <GameCanvas game={game} />

        <GameHUD game={game} />

        {game.status === 'running' ? (
          <>
            <div className={`action-banner ${currentAction} ${wordIsCleared ? 'cleared' : ''}`}>
              <span>{wordIsCleared ? 'Cleared' : currentAction === 'jump' ? 'Cactus ahead' : 'Bird ahead'}</span>
              <strong>{wordIsCleared ? 'Good! Chuẩn bị obstacle tiếp theo' : currentAction === 'jump' ? 'Gõ xong từ để NHẢY' : 'Gõ xong từ để CÚI ĐẦU'}</strong>
            </div>
            <TypingWord word={currentWord} input={game.currentInput} cleared={wordIsCleared} />
            <div className="progress-row">
              <span>Progress</span>
              <strong>{progress}</strong>
            </div>
          </>
        ) : (
          <div className="instruction-card">
            <strong>How to play</strong>
            <p>Press Start or Enter. Dino tự chạy như Chrome Dino. Mỗi obstacle có một từ: gõ đúng hết từ trước khi chạm obstacle để Dino tự nhảy hoặc cúi đầu né. Obstacle sẽ trôi qua tự nhiên rồi mới spawn cái tiếp theo.</p>
          </div>
        )}
      </section>

      <ResultModal game={game} onRestart={restartGame} />
    </main>
  );
}
