# MUSICKLY – SWARA LOKAM

**The Magical Carnatic Music Adventure**

An immersive, modular, browser-native Carnatic music adventure game designed for seamless integration into the **MUSICKLY** ecosystem.

## Quick Start

Open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari). No build step or external package installation is required—the app runs natively over both `file://` and HTTP static servers.

## What Is Included

- **SWARA LOKAM Home Screen**: Illustrated musical palace hero, floating swaras, Continue Adventure priority CTA, quick navigation tiles, 7 Magical Keys tracker, and spaced-repetition recommendations.
- **Interactive 7-World Adventure Map (35 Playable Levels)**:
  1. **Swara Village** (Levels 1–5) → Swara Key
  2. **Rhythm Forest** (Levels 6–10) → Rhythm Key
  3. **Musical Mystery Mansion** (Levels 11–15) → Melody Key
  4. **Raga Kingdom** (Levels 16–20) → Raga Key
  5. **Composition Palace** (Levels 21–25) → Composition Key
  6. **Gamaka Mountains** (Levels 26–30) → Gamaka Key
  7. **Grand Music Palace** (Levels 31–35, featuring **The Silent Shadow** 7-shield finale & printable **SWARA LOKAM MASTER** certificate) → Grand Music Key
- **All 15 Distinct Interactive Mini-Games**: Missing Swara, Incorrect Swara, Swara Memory, Identify Raga, Arohanam Order Puzzle, Avarohanam Order Puzzle, Raga Detective, Interactive 13-Key Carnatic Piano, Mridangam Rhythm Challenge, Match the Pairs, Musical Treasure Hunt, Raga Comparison Puzzle, Musical Door Puzzle, Echo Challenge, and Guardian Arena.
- **Strictly Enforced 20 Approved Ragas** (`src/data/ragas.js`): Exact rank, classification (`Melakarta` / `Janya`), difficulty (`Easy` / `Medium` / `Hard`), verified arohanam/avarohanam, parent melakarta, bilingual **English + தமிழ் (Tamil)** explanations, and verified classical compositions.
- **Learning Mode**: Independent of adventure progression, with 8 categories (`Learn Swaras`, `Learn Ragas`, `Learn Arohanam`, `Learn Avarohanam`, `Learn Rhythm`, `Listening Practice`, `Raga Comparison`, `Revision Practice`).
- **Raga Library & Comparison Tool**: Search, filter by type/difficulty, sort, favorites, detailed modals, and side-by-side comparison highlighting common vs. unique swaras.
- **Gamification & Player Dashboard**: XP rules (preventing duplicate completion rewards on replay), 1–3 star ratings, Musical Gems shop (avatars & themes), 8 achievements, daily missions with streak tracking, and raga-wise accuracy dashboard.
- **Admin Content Management**: Strict 20-raga validator, custom question review/approval queue, and teacher-approved audio URL attachment.
- **Accessibility**: Responsive desktop/tablet/mobile layout, keyboard-accessible controls, `Esc` modal closing, unlimited audio replay, slow playback (`0.68×`), reduced-motion toggle, no mandatory timers, and reset confirmation.

## Audio Transparency

Because no pre-recorded teacher-approved audio library was provided in the workspace, SWARA LOKAM ships with a **live Web Audio Carnatic synthesis engine** (`src/engine/audio.js`):
- Selectable consistent tonic (`Sa`: C to G)
- Exact just-intonation Carnatic swarasthana ratios
- Optional Tanpura Shruti drone (`Pa–Sa–Sa–Sa`)
- Optional subtle gamaka-inspired vibrato
- Mridangam-inspired percussion synthesis (`TA`, `DHI`, `TOM`, `NAM`, `REST`)

Every synthesized playback displays a clear **"Synthesized Swara Reference"** badge. To attach verified teacher-approved recordings (MP3/OGG), use either **Admin → Attach Verified Raga Audio URL** or populate `window.SwaraLokam.AUDIO_REGISTRY[ragaId]` in `src/data/ragas.js`.

## Verified Dataset Sources

Raga arohanam/avarohanam structures, parent melakartas, and classic kriti associations were cross-checked from public Carnatic reference sources including `karnatik.com`, `ragasurabhi.com`, `rasika.life`, `shivkumar.org`, and Wikipedia Carnatic archives.

## Integrating into an Existing MUSICKLY Codebase

1. **Database**: Apply `backend/schema.sql` against your existing PostgreSQL database and link `user_id` to MUSICKLY's `users.id`.
2. **State Adapter**: Replace `StorageAdapter.load()` / `save()` in `src/engine/state.js` with API calls to your authenticated MUSICKLY backend endpoints (and mirror reward validation server-side).
3. **Auth**: Pass the authenticated MUSICKLY user into `state.user`.
