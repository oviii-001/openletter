# Implementation Plan: Openletter

## Overview
Build **Openletter**, a December 24, 2026 anonymous message wall using Next.js (App Router), TypeScript, Tailwind CSS v4, Zod, and Firebase (`openletter-2026`). Tasks are tracked as GitHub Issues on `oviii-001/openletter`.

## Architecture Decisions
- **Approach A:** Next.js App Router + Firebase Client SDK + strict `firestore.rules` (authored via `firestore-rules-author`).
- **Editorial flat UI:** Zero `box-shadow`, zero nested cards, flat color blocks and subtle year-end gradients.
- **Secrets:** `.env.local` gitignored; `.env.example` committed.

## Task List

### Phase 1: Foundation
- [x] Task 1 ([#1](https://github.com/oviii-001/openletter/issues/1)): Workspace scaffold, git init, Matt Pocock repo docs, design doc (`c:\Users\USERAS\Desktop\openletter`)
- [x] Task 2 ([#2](https://github.com/oviii-001/openletter/issues/2)): Firebase project `openletter-2026`, Firestore DB (`asia-south1`), `firestore.rules`, typed client & domain schemas

### Checkpoint: Foundation
- [x] `firestore.rules` validated and deployed
- [x] `.env.local` populated and verified ignored by git

### Phase 2: Core Features
- [x] Task 3 ([#3](https://github.com/oviii-001/openletter/issues/3)): Editorial zine design system, fonts, tokens, and Dec 24, 2026 masthead (with portrait slot)
- [x] Task 4 ([#4](https://github.com/oviii-001/openletter/issues/4)): Anonymous Letter composer slice (Zod validation, category, surface, alias, cooldown)
- [x] Task 5 ([#5](https://github.com/oviii-001/openletter/issues/5)): Live public Wall slice (`onSnapshot`, category filter, loading/empty/error/content states)
- [x] Task 6 ([#6](https://github.com/oviii-001/openletter/issues/6)): Owner Google Sign-In, inline Reply editor, and two-step Delete moderation

### Checkpoint: Core Features
- [x] Anonymous posting, live updates, filtering, reply, and delete flows implemented and covered by unit/component tests

### Phase 3: Verification & Ship
- [x] Task 7 ([#7](https://github.com/oviii-001/openletter/issues/7)): Vitest unit/component tests (12/12 passing), Open Graph metadata, ESLint (0 errors / 0 warnings), Hallmark floor audit (0 FAIL / 0 WARN), production build, and GitHub push

### Checkpoint: Complete
- [x] All tests pass, lint clean, build succeeds, zero secrets committed

## Risks and Mitigations
| Risk | Impact | Mitigation |
| --- | --- | --- |
| Unauthenticated `create` spam | Med | Strict schema rules + 15s client cooldown + owner Delete + App Check recommended for launch |
| Windows lock on `New folder (2)` | Low | Created sibling `c:\Users\USERAS\Desktop\openletter`; user can delete empty folder after reopening |
| Google Photos auth wall | Low | Flat editorial monogram slot auto-renders `/images/ovi-portrait.jpg` when provided |

## Manual Follow-Ups
- Enable **Google Sign-In** in Firebase Console (`openletter-2026` → Authentication → Sign-in method) so owner reply/delete works.
- Drop a portrait image at `public/images/ovi-portrait.jpg` when ready.
