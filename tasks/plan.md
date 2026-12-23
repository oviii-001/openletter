# Implementation Plan: Openletter

## Overview
Build **Openletter**, a December 24, 2026 anonymous message wall using Next.js (App Router), TypeScript, Tailwind CSS v4, Zod, and Firebase (`openletter-2026`). Tasks are tracked as GitHub Issues on `oviii-001/openletter`.

## Architecture Decisions
- **Approach A:** Next.js App Router + Firebase Client SDK + strict `firestore.rules` (authored via `firestore-rules-author`).
- **Editorial flat UI:** Zero `box-shadow`, zero nested cards, flat color blocks and subtle year-end gradients.
- **Secrets:** `.env.local` gitignored; `.env.example` committed.

## Task List

### Phase 1: Foundation
- [x] Task 1: Workspace scaffold, git init, Matt Pocock repo docs, design doc (`c:\Users\USERAS\Desktop\openletter`)
- [ ] Task 2: Firebase project `openletter-2026`, Firestore DB, `firestore.rules`, typed client & domain schemas

### Checkpoint: Foundation
- [ ] `firestore.rules` validated and deployed
- [ ] `.env.local` populated and verified ignored by git

### Phase 2: Core Features
- [ ] Task 3: Editorial zine design system, fonts, tokens, and Dec 24, 2026 masthead (with portrait slot)
- [ ] Task 4: Anonymous Letter composer slice (Zod validation, category, surface, alias, cooldown)
- [ ] Task 5: Live public Wall slice (`onSnapshot`, category filter, loading/empty/error/content states)
- [ ] Task 6: Owner Google Sign-In, inline Reply editor, and two-step Delete moderation

### Checkpoint: Core Features
- [ ] Anonymous posting, live updates, filtering, reply, and delete flows verified

### Phase 3: Verification & Ship
- [ ] Task 7: Vitest unit/component tests, Open Graph metadata, ESLint, Hallmark audit, build, and GitHub push

### Checkpoint: Complete
- [ ] All tests pass, lint clean, build succeeds, zero secrets committed

## Risks and Mitigations
| Risk | Impact | Mitigation |
| --- | --- | --- |
| Unauthenticated `create` spam | Med | Strict schema rules + 15s client cooldown + owner Delete + App Check recommended for launch |
| Windows lock on `New folder (2)` | Low | Created sibling `c:\Users\USERAS\Desktop\openletter`; user can delete empty folder after reopening |
| Google Photos auth wall | Low | Flat editorial monogram slot auto-renders `/images/ovi-portrait.jpg` when provided |

## Open Questions
- Enable Google Sign-In provider in Firebase Console (`openletter-2026` → Authentication → Sign-in method) if not already enabled.
- Drop a portrait image at `public/images/ovi-portrait.jpg` when ready.
