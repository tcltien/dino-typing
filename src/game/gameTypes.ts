export type GameStatus = 'idle' | 'running' | 'finished' | 'gameover';

export type DinoAction = 'run' | 'jump' | 'duck';
export type ObstacleType = 'cactus' | 'bird';

export type Obstacle = {
  id: number;
  type: ObstacleType;
  requiredAction: Exclude<DinoAction, 'run'>;
  word: string;
  distance: number;
  cleared: boolean;
};

export type GameState = {
  status: GameStatus;
  roundWords: string[];
  currentWordIndex: number;
  currentInput: string;
  correctChars: number;
  mistakes: number;
  score: number;
  combo: number;
  bestCombo: number;
  worldOffset: number;
  startTime: number | null;
  endTime: number | null;
  lastMistakeAt: number | null;
  level: number;
  speed: number;
  obstacle: Obstacle | null;
  dinoAction: DinoAction;
  actionUntil: number | null;
  clearedWords: number;
  gameOverReason: string | null;
};
