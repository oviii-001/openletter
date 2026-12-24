<div align="center">

<img src="docs/logo.svg" alt="Openletter Logo" width="76" />

# Openletter

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-149eca?style=flat&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06b6d4?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore%20%26%20Auth-ffca28?style=flat&logo=firebase&logoColor=000)](https://firebase.google.com)
[![Vitest](https://img.shields.io/badge/Tests-Vitest-6e9f18?style=flat&logo=vitest&logoColor=white)](https://vitest.dev)

**A minimal, real-time anonymous message wall for the end of 2026 — flat obsidian surfaces, crisp hairlines, and instant replies.**

[🌐 Live Site](https://openletter-2026.web.app) • [✨ Features](#features) • [🏗️ Architecture](#project-structure) • [🔒 Security](#firestore-data-model--security) • [🔧 Setup](#local-development)

<br />

![Openletter live preview](docs/preview.png)

</div>

---

## Why I Built This

I wanted a quiet, distraction-free year-end wall without accounts, ads, or bloated social chrome. Everything uses flat obsidian surfaces, `1px` hairlines, subtle accent reply bands, and an interactive ripple grid—zero drop shadows, zero nested cards.

## Features

- **Anonymous posting:** Write a note (3–500 characters) with an optional display alias (up to 32 characters). Validated with Zod on the client and enforced server-side in Firestore Security Rules, with a 15-second cooldown between posts.
- **Google Keep-style masonry wall:** Real-time Firestore updates distributed left-to-right across responsive vertical columns via `ResizeObserver` so shorter notes pack tightly with no vertical row gaps.
- **Love reactions:** Heart-only reaction toggle with optimistic UI, local persistence, rollback on error, double-click burst feedback, and atomic Firestore `increment(±1)` updates.
- **Focus modal & public comments:** Click any note to read the full message, attached reply, and live anonymous comments thread (`messages/{id}/comments`, 1–300 chars, 5-second cooldown).
- **Accent themes & ripple background:** Floating pill header with instant Red / Sky / Sage accent switching, one-click link copy, and a reduced-motion-aware pointer ripple grid.
- **Owner controls (Google Sign-In):** Strictly gated to the verified owner email (`ismamhasanovi@gmail.com`) in both UI and `firestore.rules`:
  - Attach, edit, or remove inline replies.
  - Drag and drop cards across columns to persist a custom `sortOrder`.
  - Toggle a **3D pushpin badge** (`pinned`) without changing a note's position on the wall.
  - Delete spam notes or individual comments with atomic `commentCount` decrements.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, static export) |
| UI | React 19, TypeScript (`strict: true`), Tailwind CSS v4 |
| Validation | Zod v4 |
| Backend & Hosting | Firebase Cloud Firestore, Firebase Auth (Google Sign-In), Firebase Hosting |
| Testing | Vitest, React Testing Library, jsdom |
| CI/CD | GitHub Actions (`ci.yml`, `deploy.yml`) |

## Project Structure

```text
openletter/
├── docs/
│   └── preview.png               # Live site screenshot used in this README
├── src/
│   ├── app/
│   │   ├── globals.css           # Design tokens, flat themes & animations
│   │   ├── layout.tsx            # Geist fonts & metadata
│   │   └── page.tsx              # Entry route
│   ├── components/
│   │   ├── BackgroundRippleEffect.tsx
│   │   ├── CreateNoteForm.tsx    # Anonymous note composer
│   │   ├── FloatingHeader.tsx    # Pill nav, accent switcher, copy link
│   │   ├── NoteComments.tsx      # Real-time public comment thread
│   │   ├── NoteModal.tsx         # Full-note dialog, replies & moderation
│   │   ├── NoteTile.tsx          # Compact masonry card with drag & pin
│   │   ├── OpenletterApp.tsx     # State orchestration & masonry layout
│   │   ├── OwnerAuthButton.tsx   # Google Sign-In/Out for the wall owner
│   │   └── ReactionIcons.tsx     # Heart, comment & 3D SVG pushpin icons
│   ├── hooks/
│   │   └── useLoveReaction.ts    # Optimistic reaction state & rollback
│   └── lib/
│       ├── firebase.ts           # Lazy Firebase app/db/auth initialization
│       ├── letters.ts            # Domain schemas, mappers & Firestore API
│       └── reactions-storage.ts  # LocalStorage tracking for loved notes
├── firestore.rules               # Strict schema & owner-only rules
├── firebase.json                 # Hosting headers, clean URLs & rules config
└── .github/workflows/deploy.yml  # Build, test & deploy to Firebase
```

## Firestore Data Model & Security

All rules live in [`firestore.rules`](firestore.rules) with a default-deny fallback for everything else.

- **`messages/{messageId}`** — public read and anonymous create (`body`, `category`, `senderAlias`, `surface`, `createdAt == request.time`, `reply: null`, `reactions: { heart: 0 }`, `commentCount: 0`).
  - Public updates are restricted to incrementing/decrementing `reactions.heart` by exactly `±1` (floor `0`) or incrementing `commentCount` by `+1`.
  - Owner-only updates (`email == ismamhasanovi@gmail.com` and `email_verified == true`) handle `reply`, `sortOrder`, `pinned`, `commentCount` decrements, and deletes.
  - Legacy documents carrying older reaction keys (`fire`, `laugh`, `wow`, `tears`) or missing optional fields remain readable and updatable without breaking validation.
- **`messages/{messageId}/comments/{commentId}`** — public read and anonymous create (only when the parent message exists), immutable (no updates), owner-only delete.

## Local Development

### Prerequisites

- Node.js 22+
- A Firebase project with Cloud Firestore and Authentication (Google provider) enabled

### Setup

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/oviii-001/openletter.git
   cd openletter
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your Firebase web app config:

   ```bash
   cp .env.example .env.local
   ```

   Required environment variables:

   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
   NEXT_PUBLIC_FIREBASE_APP_ID=
   ```

3. Start the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start local Next.js dev server |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest unit & component tests |
| `npm run build` | Generate production static export into `out/` |

## Deployment

Pushes to `master` (or `main`) trigger [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which runs lint, TypeScript checks, tests, builds the static export (`output: "export"`), deploys to **Firebase Hosting** (`openletter-2026`), and releases [`firestore.rules`](firestore.rules) to Cloud Firestore.

## Author

Built by **Ismam Hasan Ovi** — [ismam-hasan-ovi.web.app](https://ismam-hasan-ovi.web.app/)
