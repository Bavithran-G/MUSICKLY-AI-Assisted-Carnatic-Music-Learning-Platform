"""SQLite-backed authentication service for MUSICKLY."""

from __future__ import annotations

import hashlib
import hmac
import secrets
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

DB_PATH = Path(__file__).resolve().parent.parent / "database" / "gamification.db"


class AuthError(Exception):
    """Raised when authentication or registration fails."""


def _get_conn() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_auth_db() -> None:
    with _get_conn() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                salt TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS user_sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                email TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            """
        )


def _hash_password(password: str, salt: str) -> str:
    return hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt.encode("utf-8"), 120_000
    ).hex()


def register_user(email: str, password: str) -> dict[str, Any]:
    init_auth_db()
    clean_email = email.strip().lower()
    if "@" not in clean_email or "." not in clean_email:
        raise AuthError("Please enter a valid email address.")
    if len(password) < 6:
        raise AuthError("Password must be at least 6 characters.")

    salt = secrets.token_hex(16)
    pw_hash = _hash_password(password, salt)
    now = datetime.now(timezone.utc).isoformat()

    with _get_conn() as conn:
        existing = conn.execute(
            "SELECT id FROM users WHERE email = ?", (clean_email,)
        ).fetchone()
        if existing:
            raise AuthError("An account with this email already exists.")

        cur = conn.execute(
            "INSERT INTO users (email, password_hash, salt, created_at) VALUES (?, ?, ?, ?)",
            (clean_email, pw_hash, salt, now),
        )
        user_id = cur.lastrowid
        token = secrets.token_urlsafe(32)
        conn.execute(
            "INSERT INTO user_sessions (token, user_id, email, created_at) VALUES (?, ?, ?, ?)",
            (token, user_id, clean_email, now),
        )
        conn.commit()

    return {"token": token, "user": {"id": user_id, "email": clean_email}}


def login_user(email: str, password: str) -> dict[str, Any]:
    init_auth_db()
    clean_email = email.strip().lower()
    with _get_conn() as conn:
        user = conn.execute(
            "SELECT id, email, password_hash, salt FROM users WHERE email = ?",
            (clean_email,),
        ).fetchone()
        if not user:
            raise AuthError("Invalid email or password.")

        candidate = _hash_password(password, user["salt"])
        if not hmac.compare_digest(candidate, user["password_hash"]):
            raise AuthError("Invalid email or password.")

        token = secrets.token_urlsafe(32)
        now = datetime.now(timezone.utc).isoformat()
        conn.execute(
            "INSERT INTO user_sessions (token, user_id, email, created_at) VALUES (?, ?, ?, ?)",
            (token, user["id"], user["email"], now),
        )
        conn.commit()

    return {"token": token, "user": {"id": user["id"], "email": user["email"]}}


def get_session_user(token: str) -> Optional[dict[str, Any]]:
    init_auth_db()
    if not token:
        return None
    with _get_conn() as conn:
        row = conn.execute(
            "SELECT user_id, email FROM user_sessions WHERE token = ?",
            (token,),
        ).fetchone()
    if not row:
        return None
    return {"id": row["user_id"], "email": row["email"]}


def logout_session(token: str) -> None:
    init_auth_db()
    if not token:
        return
    with _get_conn() as conn:
        conn.execute("DELETE FROM user_sessions WHERE token = ?", (token,))
        conn.commit()
