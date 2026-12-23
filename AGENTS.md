# Openletter

Year-end anonymous message wall for **Ismam Hasan Ovi** (December 24, 2026). Visitors post anonymous advice, questions, or random notes that publish immediately to a public editorial wall; only the owner (`ismamhasanovi@gmail.com`) can reply or remove spam.

## Stack

- **Framework:** Next.js (App Router), React 19, TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 + CSS custom properties in `src/app/globals.css`
- **Validation:** Zod
- **Backend:** Firebase Cloud Firestore + Firebase Auth (Google Sign-In)
- **Testing:** Vitest + React Testing Library + jsdom

## Commands

- `npm run dev` — start local dev server
- `npm run lint` — run ESLint
- `npm test` — run Vitest unit & component tests
- `npm run build` — production build & type-check

## UI Constraints

- **Editorial zine aesthetic:** flat color blocks, subtle year-end gradients, crisp `1px` hairlines.
- **Strictly forbidden:** `box-shadow`, Tailwind `shadow-*`/`drop-shadow-*`, elevation layers, nested bordered cards, purple-to-blue gradients.
- All secrets live in `.env.local` (never committed). Keep `.env.example` in sync with required env vars.

## Agent skills

### Issue tracker

GitHub Issues on `oviii-001/openletter` (via `gh` CLI). See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` and `docs/adr/` at the repo root). See `docs/agents/domain.md`.
