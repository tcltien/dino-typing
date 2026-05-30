export const WORD_BANK = [
  'backend', 'frontend', 'system', 'cache', 'database', 'message', 'queue',
  'event', 'lambda', 'docker', 'spring', 'nodejs', 'react', 'typescript',
  'redis', 'kafka', 'index', 'query', 'thread', 'async', 'promise', 'server',
  'cloud', 'deploy', 'monitor', 'scaling', 'latency', 'security', 'gateway',
  'worker', 'service', 'memory', 'runtime', 'cluster', 'replica', 'payload',
  'request', 'response', 'socket', 'stream', 'leaderboard', 'typing', 'runner',
  'canvas', 'browser', 'network', 'storage', 'session', 'token', 'vector',
];

export function generateRoundWords(count = 25): string[] {
  const words = [...WORD_BANK];

  for (let i = words.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [words[i], words[j]] = [words[j], words[i]];
  }

  return words.slice(0, count);
}
