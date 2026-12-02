# Scientific Calculus

A modern, advanced scientific calculator. React + TypeScript client, Express API, and a single shared
expression engine so the live preview and the confirmed result always agree.

## Features

- **Scientific functions** — `sin`, `cos`, `tan` (plus inverses via `2nd`), `sinh`/`cosh`/`tanh`, `ln`, `log`,
  `log2`, `sqrt`, `cbrt`, `abs`, `exp`
- **Algebra** — powers (`x^y`, `x²`, `x³`), roots, factorial (`n!`, including non-integers via the gamma function),
  percent, implicit multiplication (`2pi`, `3(4+1)`), parentheses, unary minus
- **Constants & state** — `π`, `e`, `τ`, `φ`, `Ans` (previous answer)
- **DEG / RAD** angle mode, `2nd` function layer, memory (`MC`, `MR`, `M+`, `M−`)
- **Live preview** while typing, confirmed evaluation through the API on `=`
- **History** with one-click reuse, persisted with the angle mode and memory in `localStorage`
- **Keyboard support** — digits, `+ − * / ^ ! % ( )`, `Enter` to evaluate, `Backspace`, `Esc`

## Scripts

```bash
npm install
npm run dev      # Vite dev server on :5173, proxies /api to :3000
npm run build    # typecheck + production build into dist/
npm start        # Express server on :3000 (PORT to override) serving dist/ and /api
npm test         # engine unit tests (node:test)
```

## API

| Method | Route           | Body                                        | Response                              |
| ------ | --------------- | ------------------------------------------- | ------------------------------------- |
| `GET`  | `/api/health`   | –                                           | `{ ok, service, engine }`             |
| `POST` | `/api/evaluate` | `{ expression, angleMode, ans }`            | `{ ok, value, formatted, angleMode }` |

Errors return `{ ok: false, error }` with status `400` (bad request) or `422` (invalid expression).

## Engine

`shared/engine.js` is a dependency-free recursive-descent parser used by both the browser and the server.
Grammar: `expression → term → unary → power → postfix → primary`, with right-associative powers and implicit
multiplication. `evaluate(expression, { angleMode, ans })` returns `{ ok: true, value, formatted }` or
`{ ok: false, error }`.
