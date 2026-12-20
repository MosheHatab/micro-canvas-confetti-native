# AGENTS.md — Agent Guide

Guide for AI agents (Claude Code, Cursor, others) working in this repository.

## Project summary

React Native confetti and coin bursts, plus a "collect" flight that shrinks
pieces into a target view. Zero runtime dependencies beyond the `react` and
`react-native` peers. Shares presets and physics with the web package
`micro-canvas-confetti-physics`.

## Architecture

```
src/api.ts             → public confetti(), confetti.promise/collect, reset(), measureCenter()
src/engine.ts          → ParticleEngine: framework-free store of slots (one per piece)
src/host/ParticleHost  → the single overlay view; steps the engine each frame and writes
                         transforms straight to native views (setNativeProps), not via React state
src/physics/           → spawn/integrate/cull, collect flight sampling, drag, wobble
src/sequence.ts        → timed bursts
src/utils/validation   → option parsing and clamping
src/constants.ts       → every tuning number lives here
tests/                 → Vitest unit tests (engine and physics run without React Native)
example/               → Expo playground app
```

## Rules

- No magic numbers in physics or engine code: add a named constant to `src/constants.ts`.
- No per-frame allocations in the hot path (`engine.step`, `ParticleHost` tick): reuse objects.
- Lifetimes and motion are time-based (`dt`), never "per frame".
- One `<ParticleHost>` draws at a time; the engine ignores a second one.
- No new runtime dependencies. Peer dependencies stay `react` and `react-native` only.
- User-visible changes need a changeset (`npm run changeset`).

## Commands

- `npm test`: unit tests
- `npm run typecheck`, `npm run lint`
- `npm run build`: builds `lib/` with react-native-builder-bob
- `npm run check:package`: publint
- Example app: `cd example && npm install && npx expo start`

## Do not

- Drive animation through React state (it re-renders every piece every frame).
- Change public API behavior without a changeset that says so.
