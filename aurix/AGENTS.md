# AURIX — project rules for coding agents

AURIX is a concept earphone store. React 19 + TypeScript + Vite + Three.js + framer-motion. No backend.

## Commands
- `npm install`, then `npm run dev`
- `npm run build` must pass before a task is called done
- `npm run build:single` writes `dist-single/index.html`, which opens by double-click

## Map
- `src/data.ts` products and colourways (single source of truth)
- `src/lib/models.ts` all 3D models, built in code
- `src/lib/thumbs.ts` product pictures rendered from those models
- `src/lib/audio.ts` Web Audio synth, equaliser, noise and panning
- `src/lib/store.ts` localStorage persistence
- `src/components/` one section or dialog group each
- `src/styles.css` all styles; colours come from CSS variables, `--accent` follows the colourway

## Rules
- Keep the site honest: it is a demo. No invented reviews, ratings or sales counts.
- Never collect card numbers or put secret keys in frontend code.
- Every control must work. Do not add placeholder buttons.
- Keep keyboard access, visible focus and `prefers-reduced-motion` support.
- Pause animation loops when off screen.
- Check layouts at 390px and 1440px wide.
