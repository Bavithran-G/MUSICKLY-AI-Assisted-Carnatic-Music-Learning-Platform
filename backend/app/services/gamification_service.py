"""Persistent SQLite-backed Per-User Gamification & Progress Engine for MUSICKLY."""

from __future__ import annotations

import sqlite3
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from app.services.carnatic_dataset_service import get_curriculum

DB_PATH = Path(__file__).resolve().parent.parent / "database" / "gamification.db"

REWARD_CONFIG: dict[str, int] = {
    "lesson_complete_xp": 20,
    "lesson_three_star_bonus_xp": 10,
    "practice_complete_xp": 10,
    "quiz_min_xp": 5,
    "quiz_max_xp": 30,
    "course_complete_xp": 100,
    "daily_lesson_quest_xp": 15,
    "daily_challenge_quest_xp": 10,
}

MUSICAL_LEVELS = [
    {"level": 1, "name": "Musical Beginner", "min_xp": 0},
    {"level": 2, "name": "Swara Explorer", "min_xp": 100},
    {"level": 3, "name": "Rhythm Learner", "min_xp": 250},
    {"level": 4, "name": "Melody Builder", "min_xp": 500},
    {"level": 5, "name": "Raga Explorer", "min_xp": 850},
    {"level": 6, "name": "Music Enthusiast", "min_xp": 1300},
    {"level": 7, "name": "Advanced Practitioner", "min_xp": 1900},
    {"level": 8, "name": "Vidwan Aspirant", "min_xp": 2600},
]

ACHIEVEMENTS_CATALOG = [
    {"id": "first_swara", "title": "First Swara", "description": "Complete your first lesson.", "category": "Beginner"},
    {"id": "musical_explorer", "title": "Musical Explorer", "description": "Complete 5 lessons.", "category": "Beginner"},
    {"id": "perfect_pitch", "title": "Perfect Challenge", "description": "Earn 3 stars on any lesson.", "category": "Beginner"},
    {"id": "daily_performer", "title": "Daily Performer", "description": "Maintain a 7-day learning streak.", "category": "Practice"},
    {"id": "swara_champion", "title": "Swara Champion", "description": "Complete 15 lessons.", "category": "Practice"},
    {"id": "raga_explorer", "title": "Raga Explorer", "description": "Reach 500 XP.", "category": "Advanced"},
    {"id": "vidwan_journey", "title": "Vidwan's Journey", "description": "Reach 1,500 XP.", "category": "Advanced"},
]

_RESET_MIGRATION_KEY = "reset_progress_v1_per_user"


def _get_conn() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with _get_conn() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS system_migrations (
                migration_key TEXT PRIMARY KEY,
                applied_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS user_progress (
                user_id TEXT PRIMARY KEY,
                total_xp INTEGER NOT NULL DEFAULT 0,
                current_streak INTEGER NOT NULL DEFAULT 0,
                longest_streak INTEGER NOT NULL DEFAULT 0,
                last_activity_date TEXT
            );

            CREATE TABLE IF NOT EXISTS lesson_completions (
                user_id TEXT NOT NULL,
                lesson_id TEXT NOT NULL,
                stars INTEGER NOT NULL DEFAULT 1,
                completed_at TEXT NOT NULL,
                PRIMARY KEY (user_id, lesson_id)
            );

            CREATE TABLE IF NOT EXISTS xp_transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                event_key TEXT NOT NULL,
                amount INTEGER NOT NULL,
                reason TEXT NOT NULL,
                created_at TEXT NOT NULL,
                UNIQUE (user_id, event_key)
            );

            CREATE TABLE IF NOT EXISTS unlocked_achievements (
                user_id TEXT NOT NULL,
                achievement_id TEXT NOT NULL,
                unlocked_at TEXT NOT NULL,
                PRIMARY KEY (user_id, achievement_id)
            );

            CREATE TABLE IF NOT EXISTS daily_quests (
                user_id TEXT NOT NULL,
                quest_date TEXT NOT NULL,
                quest_id TEXT NOT NULL,
                completed INTEGER NOT NULL DEFAULT 0,
                PRIMARY KEY (user_id, quest_date, quest_id)
            );

            CREATE TABLE IF NOT EXISTS practice_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                activity_type TEXT NOT NULL,
                activity_id TEXT NOT NULL,
                title TEXT NOT NULL,
                accuracy REAL NOT NULL DEFAULT 0,
                duration_seconds INTEGER NOT NULL DEFAULT 0,
                xp_earned INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS quiz_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                quiz_type TEXT NOT NULL,
                quiz_id TEXT NOT NULL,
                title TEXT NOT NULL,
                score INTEGER NOT NULL DEFAULT 0,
                max_score INTEGER NOT NULL DEFAULT 0,
                accuracy REAL NOT NULL DEFAULT 0,
                stars INTEGER NOT NULL DEFAULT 1,
                xp_earned INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            );
            """
        )

        # One-time reset of legacy shared/hardcoded progress without touching users/auth tables
        already_reset = conn.execute(
            "SELECT 1 FROM system_migrations WHERE migration_key = ?",
            (_RESET_MIGRATION_KEY,),
        ).fetchone()
        if not already_reset:
            conn.executescript(
                """
                DELETE FROM user_progress;
                DELETE FROM lesson_completions;
                DELETE FROM xp_transactions;
                DELETE FROM unlocked_achievements;
                DELETE FROM daily_quests;
                DELETE FROM practice_history;
                DELETE FROM quiz_history;
                """
            )
            now_iso = datetime.now(timezone.utc).isoformat()
            conn.execute(
                "INSERT INTO system_migrations (migration_key, applied_at) VALUES (?, ?)",
                (_RESET_MIGRATION_KEY, now_iso),
            )
            conn.commit()


def _ensure_user_row(conn: sqlite3.Connection, user_id: str) -> None:
    conn.execute(
        "INSERT OR IGNORE INTO user_progress (user_id, total_xp, current_streak, longest_streak) VALUES (?, 0, 0, 0)",
        (user_id,),
    )


def _compute_level(total_xp: int) -> dict[str, Any]:
    current = MUSICAL_LEVELS[0]
    next_lvl = None
    for idx, lvl in enumerate(MUSICAL_LEVELS):
        if total_xp >= lvl["min_xp"]:
            current = lvl
            next_lvl = MUSICAL_LEVELS[idx + 1] if idx + 1 < len(MUSICAL_LEVELS) else None

    if next_lvl:
        span = max(1, next_lvl["min_xp"] - current["min_xp"])
        xp_into = max(0, total_xp - current["min_xp"])
        progress_pct = min(100, round((xp_into / span) * 100))
    else:
        span = 0
        xp_into = total_xp - current["min_xp"]
        progress_pct = 100

    return {
        "level": current["level"],
        "name": current["name"],
        "min_xp": current["min_xp"],
        "next_level": next_lvl,
        "xp_into_level": xp_into,
        "xp_for_next_level": span,
        "progress_pct": progress_pct,
    }


def _update_streak(conn: sqlite3.Connection, user_id: str, today_str: str) -> None:
    row = conn.execute(
        "SELECT current_streak, longest_streak, last_activity_date FROM user_progress WHERE user_id = ?",
        (user_id,),
    ).fetchone()
    if not row:
        return
    last_date = row["last_activity_date"]
    streak = row["current_streak"]
    longest = row["longest_streak"]

    if last_date == today_str:
        return
    yesterday_str = (date.fromisoformat(today_str) - timedelta(days=1)).isoformat()
    if last_date == yesterday_str:
        streak += 1
    else:
        streak = 1
    longest = max(longest, streak)
    conn.execute(
        "UPDATE user_progress SET current_streak = ?, longest_streak = ?, last_activity_date = ? WHERE user_id = ?",
        (streak, longest, today_str, user_id),
    )


def _award_xp_once(
    conn: sqlite3.Connection,
    user_id: str,
    event_key: str,
    amount: int,
    reason: str,
    today_str: str,
) -> int:
    if amount <= 0:
        return 0
    cur = conn.execute(
        "INSERT OR IGNORE INTO xp_transactions (user_id, event_key, amount, reason, created_at) VALUES (?, ?, ?, ?, ?)",
        (user_id, event_key, amount, reason, today_str),
    )
    if cur.rowcount > 0:
        conn.execute(
            "UPDATE user_progress SET total_xp = total_xp + ? WHERE user_id = ?",
            (amount, user_id),
        )
        return amount
    return 0


def _evaluate_achievements(conn: sqlite3.Connection, user_id: str, today_str: str) -> list[str]:
    prog = conn.execute(
        "SELECT total_xp, current_streak FROM user_progress WHERE user_id = ?",
        (user_id,),
    ).fetchone()
    lesson_count = conn.execute(
        "SELECT COUNT(*) AS c FROM lesson_completions WHERE user_id = ?",
        (user_id,),
    ).fetchone()["c"]
    has_three_stars = (
        conn.execute(
            "SELECT 1 FROM lesson_completions WHERE user_id = ? AND stars >= 3 LIMIT 1",
            (user_id,),
        ).fetchone()
        is not None
    )

    checks = {
        "first_swara": lesson_count >= 1,
        "musical_explorer": lesson_count >= 5,
        "perfect_pitch": has_three_stars,
        "daily_performer": prog["current_streak"] >= 7,
        "swara_champion": lesson_count >= 15,
        "raga_explorer": prog["total_xp"] >= 500,
        "vidwan_journey": prog["total_xp"] >= 1500,
    }

    newly_unlocked: list[str] = []
    for ach_id, earned in checks.items():
        if earned:
            cur = conn.execute(
                "INSERT OR IGNORE INTO unlocked_achievements (user_id, achievement_id, unlocked_at) VALUES (?, ?, ?)",
                (user_id, ach_id, today_str),
            )
            if cur.rowcount > 0:
                newly_unlocked.append(ach_id)
    return newly_unlocked


def _completed_modules_for_user(completed_lesson_ids: set[str]) -> list[str]:
    try:
        curriculum = get_curriculum()
        modules = curriculum.get("modules", [])
        completed_mods = []
        for mod in modules:
            lesson_ids = mod.get("lesson_ids", [])
            if lesson_ids and all(lid in completed_lesson_ids for lid in lesson_ids):
                completed_mods.append(mod["module_id"])
        return completed_mods
    except Exception:
        return []


def get_gamification_state(user_id: str) -> dict[str, Any]:
    init_db()
    today_str = date.today().isoformat()
    with _get_conn() as conn:
        _ensure_user_row(conn, user_id)
        conn.commit()
        prog = conn.execute(
            "SELECT total_xp, current_streak, longest_streak, last_activity_date FROM user_progress WHERE user_id = ?",
            (user_id,),
        ).fetchone()
        lessons_rows = conn.execute(
            "SELECT lesson_id, stars FROM lesson_completions WHERE user_id = ?",
            (user_id,),
        ).fetchall()
        unlocked_rows = conn.execute(
            "SELECT achievement_id, unlocked_at FROM unlocked_achievements WHERE user_id = ?",
            (user_id,),
        ).fetchall()
        quest_rows = conn.execute(
            "SELECT quest_id, completed FROM daily_quests WHERE user_id = ? AND quest_date = ?",
            (user_id, today_str),
        ).fetchall()
        practice_rows = conn.execute(
            "SELECT activity_type, activity_id, title, accuracy, duration_seconds, xp_earned, created_at "
            "FROM practice_history WHERE user_id = ? ORDER BY id DESC LIMIT 20",
            (user_id,),
        ).fetchall()
        quiz_rows = conn.execute(
            "SELECT quiz_type, quiz_id, title, score, max_score, accuracy, stars, xp_earned, created_at "
            "FROM quiz_history WHERE user_id = ? ORDER BY id DESC LIMIT 20",
            (user_id,),
        ).fetchall()
        practice_count = conn.execute(
            "SELECT COUNT(*) AS c FROM practice_history WHERE user_id = ?",
            (user_id,),
        ).fetchone()["c"]
        quiz_count = conn.execute(
            "SELECT COUNT(*) AS c FROM quiz_history WHERE user_id = ?",
            (user_id,),
        ).fetchone()["c"]

    unlocked_map = {r["achievement_id"]: r["unlocked_at"] for r in unlocked_rows}
    achievements = [
        {**a, "unlocked": a["id"] in unlocked_map, "unlocked_at": unlocked_map.get(a["id"])}
        for a in ACHIEVEMENTS_CATALOG
    ]

    quest_map = {r["quest_id"]: bool(r["completed"]) for r in quest_rows}
    daily_quests = [
        {
            "id": "daily_lesson",
            "title": "Complete 1 lesson today",
            "xp": REWARD_CONFIG["daily_lesson_quest_xp"],
            "completed": quest_map.get("daily_lesson", False),
        },
        {
            "id": "daily_challenge",
            "title": "Complete a practice or game challenge",
            "xp": REWARD_CONFIG["daily_challenge_quest_xp"],
            "completed": quest_map.get("daily_challenge", False),
        },
    ]

    completed_lessons = {r["lesson_id"]: r["stars"] for r in lessons_rows}
    completed_courses = _completed_modules_for_user(set(completed_lessons.keys()))
    total_stars = sum(completed_lessons.values())

    accuracies = [r["accuracy"] for r in practice_rows] + [r["accuracy"] for r in quiz_rows]
    avg_accuracy = round(sum(accuracies) / len(accuracies), 1) if accuracies else 0

    return {
        "user_id": user_id,
        "total_xp": prog["total_xp"],
        "level_info": _compute_level(prog["total_xp"]),
        "total_stars": total_stars,
        "current_streak": prog["current_streak"],
        "longest_streak": prog["longest_streak"],
        "completed_lessons": completed_lessons,
        "completed_lessons_count": len(completed_lessons),
        "completed_courses": completed_courses,
        "completed_courses_count": len(completed_courses),
        "achievements": achievements,
        "daily_quests": daily_quests,
        "practice_history": [dict(r) for r in practice_rows],
        "quiz_history": [dict(r) for r in quiz_rows],
        "practice_count": practice_count,
        "quiz_count": quiz_count,
        "average_accuracy": avg_accuracy,
        "reward_config": REWARD_CONFIG,
    }


def record_lesson_completion(
    lesson_id: str,
    stars: int = 1,
    user_id: str = "",
) -> dict[str, Any]:
    init_db()
    stars = max(1, min(3, stars))
    today_str = date.today().isoformat()
    prev_state = get_gamification_state(user_id)
    prev_level = prev_state["level_info"]["level"]

    with _get_conn() as conn:
        _ensure_user_row(conn, user_id)
        existing = conn.execute(
            "SELECT stars FROM lesson_completions WHERE user_id = ? AND lesson_id = ?",
            (user_id, lesson_id),
        ).fetchone()
        if existing:
            new_stars = max(existing["stars"], stars)
            conn.execute(
                "UPDATE lesson_completions SET stars = ? WHERE user_id = ? AND lesson_id = ?",
                (new_stars, user_id, lesson_id),
            )
        else:
            conn.execute(
                "INSERT INTO lesson_completions (user_id, lesson_id, stars, completed_at) VALUES (?, ?, ?, ?)",
                (user_id, lesson_id, stars, today_str),
            )

        _update_streak(conn, user_id, today_str)
        earned_xp = _award_xp_once(
            conn,
            user_id,
            f"lesson:{lesson_id}",
            REWARD_CONFIG["lesson_complete_xp"],
            f"Completed lesson {lesson_id}",
            today_str,
        )
        if stars == 3:
            earned_xp += _award_xp_once(
                conn,
                user_id,
                f"lesson_perfect:{lesson_id}",
                REWARD_CONFIG["lesson_three_star_bonus_xp"],
                f"3-star mastery on {lesson_id}",
                today_str,
            )

        # Check if any module/course is now 100% completed
        done_rows = conn.execute(
            "SELECT lesson_id FROM lesson_completions WHERE user_id = ?",
            (user_id,),
        ).fetchall()
        done_set = {r["lesson_id"] for r in done_rows}
        for mod_id in _completed_modules_for_user(done_set):
            earned_xp += _award_xp_once(
                conn,
                user_id,
                f"course:{mod_id}",
                REWARD_CONFIG["course_complete_xp"],
                f"Completed course {mod_id}",
                today_str,
            )

        # Complete daily_lesson quest
        conn.execute(
            "INSERT OR IGNORE INTO daily_quests (user_id, quest_date, quest_id, completed) VALUES (?, ?, 'daily_lesson', 1)",
            (user_id, today_str),
        )
        earned_xp += _award_xp_once(
            conn,
            user_id,
            f"quest:{today_str}:daily_lesson",
            REWARD_CONFIG["daily_lesson_quest_xp"],
            "Daily quest: Complete 1 lesson",
            today_str,
        )

        newly_unlocked = _evaluate_achievements(conn, user_id, today_str)
        conn.commit()

    state = get_gamification_state(user_id)
    state["earned_xp"] = earned_xp
    state["newly_unlocked"] = newly_unlocked
    state["leveled_up"] = state["level_info"]["level"] > prev_level
    return state


def record_practice_completion(
    activity_type: str,
    activity_id: str,
    title: str,
    accuracy: float = 0.0,
    duration_seconds: int = 0,
    user_id: str = "",
) -> dict[str, Any]:
    init_db()
    today_str = date.today().isoformat()
    now_iso = datetime.now(timezone.utc).isoformat()
    clamped_acc = max(0.0, min(100.0, float(accuracy)))
    clamped_dur = max(0, int(duration_seconds))
    prev_state = get_gamification_state(user_id)
    prev_level = prev_state["level_info"]["level"]

    with _get_conn() as conn:
        _ensure_user_row(conn, user_id)
        _update_streak(conn, user_id, today_str)

        event_key = f"practice:{activity_type}:{activity_id}:{today_str}"
        earned_xp = _award_xp_once(
            conn,
            user_id,
            event_key,
            REWARD_CONFIG["practice_complete_xp"],
            f"Practice session: {title}",
            today_str,
        )

        conn.execute(
            """
            INSERT INTO practice_history
                (user_id, activity_type, activity_id, title, accuracy, duration_seconds, xp_earned, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (user_id, activity_type, activity_id, title, clamped_acc, clamped_dur, earned_xp, now_iso),
        )

        conn.execute(
            "INSERT OR IGNORE INTO daily_quests (user_id, quest_date, quest_id, completed) VALUES (?, ?, 'daily_challenge', 1)",
            (user_id, today_str),
        )
        earned_xp += _award_xp_once(
            conn,
            user_id,
            f"quest:{today_str}:daily_challenge",
            REWARD_CONFIG["daily_challenge_quest_xp"],
            "Daily quest: Practice or game challenge",
            today_str,
        )

        newly_unlocked = _evaluate_achievements(conn, user_id, today_str)
        conn.commit()

    state = get_gamification_state(user_id)
    state["earned_xp"] = earned_xp
    state["newly_unlocked"] = newly_unlocked
    state["leveled_up"] = state["level_info"]["level"] > prev_level
    return state


def record_quiz_completion(
    quiz_type: str,
    quiz_id: str,
    title: str,
    score: int = 0,
    max_score: int = 100,
    accuracy: float = 0.0,
    repeatable_daily: bool = False,
    user_id: str = "",
) -> dict[str, Any]:
    init_db()
    today_str = date.today().isoformat()
    now_iso = datetime.now(timezone.utc).isoformat()
    clamped_acc = max(0.0, min(100.0, float(accuracy)))
    clamped_score = max(0, int(score))
    clamped_max = max(1, int(max_score))

    if clamped_acc >= 85:
        stars = 3
    elif clamped_acc >= 60:
        stars = 2
    elif clamped_acc > 0 or clamped_score > 0:
        stars = 1
    else:
        stars = 0

    if stars == 0:
        perf_xp = 0
    else:
        min_xp = REWARD_CONFIG["quiz_min_xp"]
        max_xp = REWARD_CONFIG["quiz_max_xp"]
        perf_xp = round(min_xp + (max_xp - min_xp) * (clamped_acc / 100.0))

    prev_state = get_gamification_state(user_id)
    prev_level = prev_state["level_info"]["level"]

    with _get_conn() as conn:
        _ensure_user_row(conn, user_id)
        _update_streak(conn, user_id, today_str)

        event_key = (
            f"quiz:{quiz_type}:{quiz_id}:{today_str}"
            if repeatable_daily
            else f"quiz:{quiz_type}:{quiz_id}"
        )
        earned_xp = _award_xp_once(
            conn,
            user_id,
            event_key,
            perf_xp,
            f"Quiz/Game: {title}",
            today_str,
        )

        conn.execute(
            """
            INSERT INTO quiz_history
                (user_id, quiz_type, quiz_id, title, score, max_score, accuracy, stars, xp_earned, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (user_id, quiz_type, quiz_id, title, clamped_score, clamped_max, clamped_acc, stars, earned_xp, now_iso),
        )

        if stars > 0:
            conn.execute(
                "INSERT OR IGNORE INTO daily_quests (user_id, quest_date, quest_id, completed) VALUES (?, ?, 'daily_challenge', 1)",
                (user_id, today_str),
            )
            earned_xp += _award_xp_once(
                conn,
                user_id,
                f"quest:{today_str}:daily_challenge",
                REWARD_CONFIG["daily_challenge_quest_xp"],
                "Daily quest: Practice or game challenge",
                today_str,
            )

        newly_unlocked = _evaluate_achievements(conn, user_id, today_str)
        conn.commit()

    state = get_gamification_state(user_id)
    state["earned_xp"] = earned_xp
    state["stars_earned"] = stars
    state["newly_unlocked"] = newly_unlocked
    state["leveled_up"] = state["level_info"]["level"] > prev_level
    return state


def record_challenge_activity(user_id: str) -> dict[str, Any]:
    init_db()
    today_str = date.today().isoformat()
    prev_state = get_gamification_state(user_id)
    prev_level = prev_state["level_info"]["level"]

    with _get_conn() as conn:
        _ensure_user_row(conn, user_id)
        _update_streak(conn, user_id, today_str)
        conn.execute(
            "INSERT OR IGNORE INTO daily_quests (user_id, quest_date, quest_id, completed) VALUES (?, ?, 'daily_challenge', 1)",
            (user_id, today_str),
        )
        earned_xp = _award_xp_once(
            conn,
            user_id,
            f"quest:{today_str}:daily_challenge",
            REWARD_CONFIG["daily_challenge_quest_xp"],
            "Daily quest: Challenge practice",
            today_str,
        )
        newly_unlocked = _evaluate_achievements(conn, user_id, today_str)
        conn.commit()

    state = get_gamification_state(user_id)
    state["earned_xp"] = earned_xp
    state["newly_unlocked"] = newly_unlocked
    state["leveled_up"] = state["level_info"]["level"] > prev_level
    return state
