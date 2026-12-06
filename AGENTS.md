# AGENTS.md

## Project overview

`iqama-ui` is the React frontend for the Iqama Engine. The engine is the source of truth for prayer and iqama times, Hijri dates, and validation. The UI displays engine data and submits admin changes; it must not independently calculate prayer or iqama times.

## Stack

- React 19 and React Router 6
- Vite 8 with Rolldown and `@vitejs/plugin-react` 6
- TypeScript 7 (strict mode)
- Vitest 5.1 with jsdom, Testing Library, MSW, and fast-check
- Oxlint for linting; Prettier for formatting
- Tailwind CSS 4 and vite-plugin-pwa 2

Vite 8 requires Node.js 20.19+ or 22.12+. Use Node.js 22.12 or newer (CI uses Node 22).

## Commands

```bash
npm install
cp .env.example .env
npm run dev
npm run lint
npm test
npm run build
```

## Conventions

- All backend calls go through `apiFetch` in `src/api/api-client.ts` from service functions in `src/services/`. Admin calls set `requiresAuth: true`.
- Keep pure business logic in `src/logic/`, with tests. Do not put React in pure logic modules.
- Mobile first: support 360px widths, avoid horizontal overflow, and keep interactive targets at least 44px.
- Use semantic controls, accessible labels and roles, keyboard support, and Escape handling for dialogs.
- Keep user-visible strings in both `src/i18n/en.ts` and `src/i18n/ar.ts`.
- Keep TypeScript strict. Avoid `any` unless there is a documented reason.
- The UI must not calculate prayer or iqama times; those come from iqama-engine.
- Do not add dependencies for small tasks.

## PR rules

- Branch from `main`; open PRs into `main`. Never push directly to `main`.
- Use short conventional commit messages, e.g. `chore(tooling): upgrade frontend toolchain`.
- Before opening a PR, run `npm run lint`, `npm test`, and `npm run build`. State clearly when execution is unavailable.
- Never commit `.env` files or secrets. `.env.example` is the only allowed env file.

## Review checklist

1. The engine remains the source of truth for prayer/iqama times and Hijri dates.
2. API calls use services and `apiFetch`; errors are surfaced.
3. UI types match the engine contract and optional fields remain optional.
4. Accessibility and keyboard behavior are preserved.
5. The UI works at 360px without horizontal overflow.
6. No secrets are added to source or public `VITE_*` variables.
7. CSP changes are deliberate; do not loosen `default-src` or `script-src` casually.
8. New logic includes tests. Do not delete or weaken tests to make a PR pass.
9. Keep changes scoped to the requested task.
