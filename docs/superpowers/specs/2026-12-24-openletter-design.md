# Openletter — Design Document

**Date:** 2026-12-24
**Author:** Ismam Hasan Ovi (with agent design synthesis)
**Status:** Approved

## Intent & Why

As 2026 closes (December 24, 2026), **Openletter** gives anyone—friends, followers, or strangers—a frictionless public space to leave **Ismam Hasan Ovi** an anonymous piece of advice, a question, or a random note. Everyone can read the live wall, and only Ovi can reply or remove spam.

## Goals, Non-Goals & Anti-Goals

**Goals:**
- Zero-login anonymous submission with immediate publication to the live wall.
- Three clear categories (`advice`, `question`, `random`) with live filtering.
- Owner-only reply and moderation via Firebase Auth (Google Sign-In, verified email check).
- Strict `firestore.rules` schema validation and owner-only write guards.
- Distinctive editorial zine aesthetic using flat colors, subtle year-end gradients, and `1px` hairlines.
- Full secret hygiene (`.env.local` ignored, `.env.example` committed).

**Non-Goals:**
- Public threaded comments, likes, or visitor-to-visitor replies.
- User accounts or login flows for anonymous senders.
- Multi-user multi-wall SaaS hosting.

**Anti-Goals (would count as failure):**
- Generic AI-slop SaaS UI with glowing purple-blue gradients, `box-shadow` elevation, or nested cards.
- Leaking Firebase API config into git history.
- Allowing non-owners to edit or delete messages.

## Constraints

- Windows host locked `New folder (2)` while the IDE held it open, so the project lives at `c:\Users\USERAS\Desktop\openletter`.
- Google Photos redirected to `accounts.google.com`, so the masthead includes a clean flat monogram fallback that automatically displays `/images/ovi-portrait.jpg` once dropped in.

## Approaches Considered

1. **Approach A (Chosen): Next.js (App Router) + Firebase Client SDK + Strict Firestore Rules**
   - Real-time `onSnapshot` wall, zero server service-account keys, clean Open Graph metadata, simple hosting.
   - Tradeoff: Spam mitigation uses Firestore schema validation + client cooldown (with optional Firebase App Check later) instead of server IP rate-limiting.
2. **Approach B (Rejected): Next.js Route Handlers + Firebase Admin SDK**
   - Allows IP rate-limiting, but requires managing private service-account credentials and a serverful/serverless Node runtime.

## Architecture & Data Model

Firestore collection `messages/{messageId}`:
- `body`: `string` (3–500 chars, trimmed ≥ 3)
- `category`: `'advice' | 'question' | 'random'`
- `senderAlias`: `string` (0–32 chars; defaults to `"Anonymous"` on display)
- `surface`: `'paper' | 'sand' | 'sage' | 'blush' | 'dusk'`
- `createdAt`: `Timestamp` (`serverTimestamp()`, validated `== request.time`)
- `reply`: `{ body: string (1–500 chars), repliedAt: Timestamp } | null`

Security rules (`firestore.rules`):
- `read`: public.
- `create`: public with strict key whitelist, bounds, enums, `createdAt == request.time`, `reply == null`.
- `update`: strictly `ismamhasanovi@gmail.com` (`email_verified == true`), only `reply` field changed.
- `delete`: strictly `ismamhasanovi@gmail.com` (`email_verified == true`).
- Default deny everything else.

## Visual System

- Editorial zine palette: warm paper ground (`#F6F3EC`), charcoal ink (`#171614`), muted ink (`#5C5852`), hairline (`#D8D2C5`), winter-solstice masthead gradient (warm cream -> soft amber/dusk flat wash).
- Five flat letter surfaces (`paper`, `sand`, `sage`, `blush`, `dusk`) with subtle tint contrast.
- Typography: `Instrument Serif` (display), `Plus Jakarta Sans` (body/UI), `JetBrains Mono` (edition date/index only).
- Zero `box-shadow`, zero `drop-shadow`, zero nested bordered cards. Replies sit beneath the letter separated by a `1px` top hairline and `2px` left ink accent bar.

## Left to the Builder

- Exact responsive column spans for the asymmetric editorial wall.
- Optional future addition of Firebase App Check and `public/images/ovi-portrait.jpg`.
