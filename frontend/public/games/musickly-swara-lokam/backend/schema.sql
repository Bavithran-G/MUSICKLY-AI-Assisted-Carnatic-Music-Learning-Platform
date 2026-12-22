-- ============================================================
-- MUSICKLY – SWARA LOKAM PostgreSQL Integration Schema
-- Reuse MUSICKLY's existing `users` table via user_id FK.
-- ============================================================

CREATE TABLE IF NOT EXISTS swara_approved_ragas (
  id                TEXT PRIMARY KEY,              -- e.g. 'shankarabharanam'
  rank_order        SMALLINT NOT NULL UNIQUE CHECK (rank_order BETWEEN 1 AND 20),
  name              TEXT NOT NULL,
  full_name         TEXT NOT NULL,
  classification    TEXT NOT NULL CHECK (classification IN ('Melakarta', 'Janya')),
  difficulty        TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  parent_melakarta  TEXT NOT NULL,
  arohanam_json     JSONB NOT NULL,
  avarohanam_json   JSONB NOT NULL,
  structure_type    TEXT NOT NULL,
  explanation_en    TEXT NOT NULL,
  explanation_ta    TEXT NOT NULL,
  verified_audio_url TEXT,
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS swara_player_profiles (
  user_id           TEXT PRIMARY KEY,              -- FK to MUSICKLY users.id
  xp                INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0),
  gems              INTEGER NOT NULL DEFAULT 20 CHECK (gems >= 0),
  streak            INTEGER NOT NULL DEFAULT 1,
  last_active_date  DATE NOT NULL DEFAULT CURRENT_DATE,
  equipped_avatar   TEXT NOT NULL DEFAULT 'avatar-peacock',
  equipped_theme    TEXT NOT NULL DEFAULT 'royal-ivory',
  preferences_json  JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS swara_level_progress (
  user_id           TEXT NOT NULL REFERENCES swara_player_profiles(user_id) ON DELETE CASCADE,
  level_id          SMALLINT NOT NULL CHECK (level_id BETWEEN 1 AND 35),
  stars             SMALLINT NOT NULL CHECK (stars BETWEEN 0 AND 3),
  best_correct      SMALLINT NOT NULL,
  total_questions   SMALLINT NOT NULL,
  reward_claimed    BOOLEAN NOT NULL DEFAULT TRUE,
  perfect_claimed   BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, level_id)
);

CREATE TABLE IF NOT EXISTS swara_collected_keys (
  user_id           TEXT NOT NULL REFERENCES swara_player_profiles(user_id) ON DELETE CASCADE,
  key_id            TEXT NOT NULL,
  collected_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, key_id)
);

CREATE TABLE IF NOT EXISTS swara_raga_stats (
  user_id           TEXT NOT NULL REFERENCES swara_player_profiles(user_id) ON DELETE CASCADE,
  raga_id           TEXT NOT NULL REFERENCES swara_approved_ragas(id),
  correct_count     INTEGER NOT NULL DEFAULT 0,
  wrong_count       INTEGER NOT NULL DEFAULT 0,
  is_learned        BOOLEAN NOT NULL DEFAULT FALSE,
  is_favorite       BOOLEAN NOT NULL DEFAULT FALSE,
  last_reviewed_at  TIMESTAMPTZ,
  PRIMARY KEY (user_id, raga_id)
);

CREATE TABLE IF NOT EXISTS swara_custom_questions (
  id                TEXT PRIMARY KEY,
  raga_id           TEXT NOT NULL REFERENCES swara_approved_ragas(id), -- enforces 20-raga limit
  game_type         TEXT NOT NULL,
  prompt            TEXT NOT NULL,
  options_json      JSONB NOT NULL,
  answer            TEXT NOT NULL,
  explanation       TEXT NOT NULL,
  difficulty        TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  approved          BOOLEAN NOT NULL DEFAULT FALSE,
  created_by        TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS swara_daily_completions (
  user_id           TEXT NOT NULL REFERENCES swara_player_profiles(user_id) ON DELETE CASCADE,
  mission_date      DATE NOT NULL,
  mission_id        TEXT NOT NULL,
  completed_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, mission_date, mission_id)
);
