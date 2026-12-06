"""Local desktop user authentication, session persistence, and saved projects store."""
from __future__ import annotations

import json
import os
import re
import secrets
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

import bcrypt

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
_USER_RE = re.compile(r"^[a-zA-Z0-9_.-]{3,32}$")
_SESSION_TTL_DAYS = 30


def _acadgis_home() -> Path:
    d = Path(os.environ.get("ACADGIS_HOME", Path.home() / ".acadgis"))
    d.mkdir(parents=True, exist_ok=True)
    return d


def auth_db_path() -> Path:
    env = os.environ.get("ACADGIS_AUTH_DB")
    if env:
        p = Path(env)
        p.parent.mkdir(parents=True, exist_ok=True)
        return p
    return _acadgis_home() / "auth.db"


def session_file_path() -> Path:
    env = os.environ.get("ACADGIS_SESSION_FILE")
    if env:
        p = Path(env)
        p.parent.mkdir(parents=True, exist_ok=True)
        return p
    return _acadgis_home() / "current_session.json"


@contextmanager
def _connect():
    conn = sqlite3.connect(str(auth_db_path()), timeout=10)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db() -> None:
    """Create authentication and saved-projects tables if they do not exist."""
    with _connect() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                email TEXT NOT NULL UNIQUE,
                display_name TEXT NOT NULL,
                affiliation TEXT NOT NULL DEFAULT '',
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL,
                last_login_at TEXT
            );

            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                remember_me INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS saved_projects (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                name TEXT NOT NULL,
                template TEXT NOT NULL,
                country TEXT NOT NULL DEFAULT '',
                state_json TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            """
        )


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _sanitize_user(row: sqlite3.Row) -> Dict[str, Any]:
    return {
        "id": row["id"],
        "username": row["username"],
        "email": row["email"],
        "displayName": row["display_name"],
        "affiliation": row["affiliation"],
        "createdAt": row["created_at"],
        "lastLoginAt": row["last_login_at"],
    }


def persist_desktop_token(token: Optional[str]) -> None:
    """Save or clear the local desktop remember-me session token."""
    sf = session_file_path()
    if not token:
        if sf.exists():
            sf.unlink(missing_ok=True)
        return
    sf.write_text(json.dumps({"token": token}), encoding="utf-8")


def load_desktop_token() -> Optional[str]:
    """Read the persisted desktop session token if present."""
    sf = session_file_path()
    if not sf.exists():
        return None
    try:
        data = json.loads(sf.read_text(encoding="utf-8"))
        tok = data.get("token")
        return str(tok) if tok else None
    except Exception:
        return None


def _create_session(conn: sqlite3.Connection, user_id: int, remember_me: bool) -> str:
    token = secrets.token_urlsafe(32)
    now = datetime.now(timezone.utc)
    ttl = timedelta(days=_SESSION_TTL_DAYS if remember_me else 1)
    conn.execute(
        "INSERT INTO sessions (token, user_id, remember_me, created_at, expires_at) VALUES (?, ?, ?, ?, ?)",
        (token, user_id, 1 if remember_me else 0, now.isoformat(), (now + ttl).isoformat()),
    )
    return token


def register_user(
    username: str,
    email: str,
    password: str,
    *,
    display_name: str = "",
    affiliation: str = "",
    remember_me: bool = True,
) -> Dict[str, Any]:
    """Register a new local desktop user and start an authenticated session."""
    init_db()
    uname = (username or "").strip().lower()
    mail = (email or "").strip().lower()
    dname = (display_name or "").strip() or (username or "").strip()
    aff = (affiliation or "").strip()

    if not _USER_RE.match(uname):
        raise ValueError("Username must be 3–32 characters (letters, numbers, _, ., -).")
    if not _EMAIL_RE.match(mail):
        raise ValueError("Please enter a valid email address.")
    if not password or len(password) < 8:
        raise ValueError("Password must be at least 8 characters long.")

    pw_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    now = _now_iso()

    with _connect() as conn:
        existing = conn.execute(
            "SELECT username, email FROM users WHERE username = ? OR email = ?",
            (uname, mail),
        ).fetchone()
        if existing:
            if existing["username"] == uname:
                raise ValueError(f"Username {uname!r} is already registered.")
            raise ValueError(f"Email {mail!r} is already registered.")

        cur = conn.execute(
            """
            INSERT INTO users (username, email, display_name, affiliation, password_hash, created_at, last_login_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (uname, mail, dname, aff, pw_hash, now, now),
        )
        user_id = cur.lastrowid
        token = _create_session(conn, user_id, remember_me=remember_me)
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()

    if remember_me:
        persist_desktop_token(token)
    return {"token": token, "user": _sanitize_user(row)}


def login_user(
    identifier: str,
    password: str,
    *,
    remember_me: bool = True,
) -> Dict[str, Any]:
    """Authenticate by username or email and return session token + user profile."""
    init_db()
    ident = (identifier or "").strip().lower()
    if not ident or not password:
        raise ValueError("Username/email and password are required.")

    with _connect() as conn:
        row = conn.execute(
            "SELECT * FROM users WHERE username = ? OR email = ?",
            (ident, ident),
        ).fetchone()
        if not row:
            raise ValueError("Invalid username/email or password.")
        if not bcrypt.checkpw(password.encode("utf-8"), row["password_hash"].encode("utf-8")):
            raise ValueError("Invalid username/email or password.")

        conn.execute("UPDATE users SET last_login_at = ? WHERE id = ?", (_now_iso(), row["id"]))
        token = _create_session(conn, row["id"], remember_me=remember_me)
        updated = conn.execute("SELECT * FROM users WHERE id = ?", (row["id"],)).fetchone()

    if remember_me:
        persist_desktop_token(token)
    return {"token": token, "user": _sanitize_user(updated)}


def get_session_user(token: Optional[str]) -> Optional[Dict[str, Any]]:
    """Return the user dict for a valid unexpired token, or None."""
    if not token:
        return None
    init_db()
    with _connect() as conn:
        row = conn.execute(
            """
            SELECT u.*, s.expires_at
            FROM sessions s
            JOIN users u ON u.id = s.user_id
            WHERE s.token = ?
            """,
            (token,),
        ).fetchone()
        if not row:
            return None
        try:
            exp = datetime.fromisoformat(row["expires_at"])
        except Exception:
            exp = datetime.min.replace(tzinfo=timezone.utc)
        if exp <= datetime.now(timezone.utc):
            conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
            return None
        return _sanitize_user(row)


def logout_session(token: Optional[str]) -> None:
    """Revoke a session token and clear any persisted desktop session."""
    init_db()
    if token:
        with _connect() as conn:
            conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
    if load_desktop_token() == token or token is None:
        persist_desktop_token(None)


def update_profile(
    user_id: int,
    *,
    display_name: Optional[str] = None,
    affiliation: Optional[str] = None,
    current_password: Optional[str] = None,
    new_password: Optional[str] = None,
) -> Dict[str, Any]:
    """Update profile fields and optionally change password."""
    init_db()
    with _connect() as conn:
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        if not row:
            raise ValueError("User not found.")

        dname = (display_name if display_name is not None else row["display_name"]).strip()
        if not dname:
            raise ValueError("Display name cannot be empty.")
        aff = (affiliation if affiliation is not None else row["affiliation"]).strip()
        pw_hash = row["password_hash"]

        if new_password:
            if not current_password or not bcrypt.checkpw(
                current_password.encode("utf-8"), pw_hash.encode("utf-8")
            ):
                raise ValueError("Current password is incorrect.")
            if len(new_password) < 8:
                raise ValueError("New password must be at least 8 characters long.")
            pw_hash = bcrypt.hashpw(new_password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

        conn.execute(
            "UPDATE users SET display_name = ?, affiliation = ?, password_hash = ? WHERE id = ?",
            (dname, aff, pw_hash, user_id),
        )
        updated = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    return _sanitize_user(updated)


# --------------------------------------------------------------------------- #
# Saved User Projects
# --------------------------------------------------------------------------- #
def save_user_project(
    user_id: int,
    name: str,
    template: str,
    country: str,
    state_dict: Dict[str, Any],
    *,
    project_id: Optional[int] = None,
) -> Dict[str, Any]:
    """Save or update a map project owned by ``user_id``."""
    init_db()
    clean_name = (name or "").strip()
    if not clean_name:
        raise ValueError("Project name is required.")
    payload = json.dumps(state_dict)
    now = _now_iso()

    with _connect() as conn:
        if project_id is not None:
            existing = conn.execute(
                "SELECT id FROM saved_projects WHERE id = ? AND user_id = ?",
                (project_id, user_id),
            ).fetchone()
            if not existing:
                raise PermissionError("Project not found or access denied.")
            conn.execute(
                """
                UPDATE saved_projects
                SET name = ?, template = ?, country = ?, state_json = ?, updated_at = ?
                WHERE id = ? AND user_id = ?
                """,
                (clean_name, template, country or "", payload, now, project_id, user_id),
            )
            pid = project_id
        else:
            cur = conn.execute(
                """
                INSERT INTO saved_projects (user_id, name, template, country, state_json, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (user_id, clean_name, template, country or "", payload, now),
            )
            pid = cur.lastrowid

        row = conn.execute(
            "SELECT id, name, template, country, updated_at FROM saved_projects WHERE id = ?",
            (pid,),
        ).fetchone()
    return {
        "id": row["id"],
        "name": row["name"],
        "template": row["template"],
        "country": row["country"],
        "updatedAt": row["updated_at"],
    }


def list_user_projects(user_id: int) -> List[Dict[str, Any]]:
    """List saved projects belonging to ``user_id``."""
    init_db()
    with _connect() as conn:
        rows = conn.execute(
            """
            SELECT id, name, template, country, updated_at
            FROM saved_projects
            WHERE user_id = ?
            ORDER BY updated_at DESC
            """,
            (user_id,),
        ).fetchall()
    return [
        {
            "id": r["id"],
            "name": r["name"],
            "template": r["template"],
            "country": r["country"],
            "updatedAt": r["updated_at"],
        }
        for r in rows
    ]


def get_user_project(user_id: int, project_id: int) -> Dict[str, Any]:
    """Load full saved project JSON owned by ``user_id``."""
    init_db()
    with _connect() as conn:
        row = conn.execute(
            "SELECT * FROM saved_projects WHERE id = ? AND user_id = ?",
            (project_id, user_id),
        ).fetchone()
    if not row:
        raise PermissionError("Project not found or access denied.")
    return {
        "id": row["id"],
        "name": row["name"],
        "template": row["template"],
        "country": row["country"],
        "updatedAt": row["updated_at"],
        "state": json.loads(row["state_json"]),
    }


def delete_user_project(user_id: int, project_id: int) -> None:
    """Delete a saved project owned by ``user_id``."""
    init_db()
    with _connect() as conn:
        cur = conn.execute(
            "DELETE FROM saved_projects WHERE id = ? AND user_id = ?",
            (project_id, user_id),
        )
    if cur.rowcount == 0:
        raise PermissionError("Project not found or access denied.")
