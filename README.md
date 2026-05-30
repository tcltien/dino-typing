# Dino Typing Runner - Smooth Action Version

A browser typing runner inspired by Chrome Dino.

## Gameplay

- Dino runs automatically.
- Cactus requires a typed word to jump.
- Bird requires a typed word to duck.
- Obstacles keep moving after being cleared, so the motion feels closer to Chrome Dino.
- Level increases every 5 cleared obstacles.
- Speed uses delta-time with `requestAnimationFrame` for smoother animation.

## Run

```bash
npm install
npm run dev
```

Open the Vite URL, usually `http://localhost:5173`.

## Tech

- React
- TypeScript
- Vite
- Canvas API
- requestAnimationFrame game loop
