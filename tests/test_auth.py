"""Tests for local bcrypt authentication, session persistence, and saved projects."""
import json
import sqlite3

import pytest

from acadgis_desktop.auth import (
    auth_db_path,
    get_session_user,
    login_user,
    logout_session,
    register_user,
)
from acadgis_desktop.server import create_app


@pytest.fixture(autouse=True)
def isolated_auth_env(tmp_path, monkeypatch):
    monkeypatch.setenv("ACADGIS_AUTH_DB", str(tmp_path / "auth.db"))
    monkeypatch.setenv("ACADGIS_SESSION_FILE", str(tmp_path / "current_session.json"))


def test_register_hashes_password_with_bcrypt_and_creates_session():
    res = register_user(
        "kschandra",
        "kavikondalaschandra@gmail.com",
        "StrongPass123!",
        display_name="K. S. Chandra",
        affiliation="Research Lab",
    )
    assert res["user"]["username"] == "kschandra"
    assert res["user"]["displayName"] == "K. S. Chandra"
    assert "password_hash" not in res["user"]

    # Confirm password is stored as a bcrypt hash, never plaintext
    conn = sqlite3.connect(str(auth_db_path()))
    row = conn.execute("SELECT password_hash FROM users WHERE username='kschandra'").fetchone()
    conn.close()
    assert row[0].startswith("$2")
    assert "StrongPass123!" not in row[0]

    assert get_session_user(res["token"])["username"] == "kschandra"


def test_register_validation_and_duplicates():
    with pytest.raises(ValueError, match="Username"):
        register_user("a", "a@b.com", "StrongPass123!")
    with pytest.raises(ValueError, match="email"):
        register_user("validuser", "not-an-email", "StrongPass123!")
    with pytest.raises(ValueError, match="8 characters"):
        register_user("validuser", "a@b.com", "short")

    register_user("alice", "alice@example.com", "StrongPass123!")
    with pytest.raises(ValueError, match="already registered"):
        register_user("alice", "other@example.com", "StrongPass123!")
    with pytest.raises(ValueError, match="already registered"):
        register_user("bob", "alice@example.com", "StrongPass123!")


def test_login_by_username_or_email_and_logout():
    register_user("researcher1", "res1@example.edu", "MySecret99!")

    r1 = login_user("researcher1", "MySecret99!")
    assert r1["user"]["username"] == "researcher1"

    r2 = login_user("RES1@EXAMPLE.EDU", "MySecret99!")
    assert r2["user"]["id"] == r1["user"]["id"]

    with pytest.raises(ValueError, match="Invalid"):
        login_user("researcher1", "WrongPassword")

    logout_session(r2["token"])
    assert get_session_user(r2["token"]) is None


def test_auth_http_flow_guest_login_profile_and_project_isolation():
    app = create_app()
    client_a = app.test_client()
    client_b = app.test_client()

    # Starts in guest mode
    me = client_a.get("/api/auth/me").get_json()
    assert me["authenticated"] is False
    assert me["mode"] == "guest"

    # Protected routes require sign-in
    assert client_a.get("/api/projects").status_code == 401

    # Register User A
    reg_a = client_a.post(
        "/api/auth/register",
        data=json.dumps({
            "username": "usera",
            "email": "usera@example.com",
            "password": "PasswordA1!",
            "displayName": "User A",
            "rememberMe": False,
        }),
        content_type="application/json",
    )
    assert reg_a.status_code == 201
    assert reg_a.get_json()["authenticated"] is True

    # Save a map project as User A
    save_r = client_a.post(
        "/api/projects",
        data=json.dumps({
            "name": "India Official Map",
            "template": "two",
            "country": "India",
            "state": {"template": "two", "location": {"country": "India"}},
        }),
        content_type="application/json",
    )
    assert save_r.status_code == 200
    pid = save_r.get_json()["project"]["id"]

    # Update profile + change password
    prof_r = client_a.post(
        "/api/auth/profile",
        data=json.dumps({
            "displayName": "Dr. User A",
            "affiliation": "GIS Institute",
            "currentPassword": "PasswordA1!",
            "newPassword": "NewPasswordA2!",
        }),
        content_type="application/json",
    )
    assert prof_r.status_code == 200
    assert prof_r.get_json()["user"]["displayName"] == "Dr. User A"

    # Sign out -> Guest mode
    out_r = client_a.post("/api/auth/logout")
    assert out_r.status_code == 200
    assert out_r.get_json()["mode"] == "guest"
    assert client_a.get("/api/projects").status_code == 401

    # Register User B and verify User B cannot access/delete User A's project
    client_b.post(
        "/api/auth/register",
        data=json.dumps({
            "username": "userb",
            "email": "userb@example.com",
            "password": "PasswordB1!",
            "rememberMe": False,
        }),
        content_type="application/json",
    )
    assert client_b.get(f"/api/projects/{pid}").status_code == 404
    assert client_b.delete(f"/api/projects/{pid}").status_code == 404

    # Log User A back in with new password and load project
    relogin = client_a.post(
        "/api/auth/login",
        data=json.dumps({"identifier": "usera", "password": "NewPasswordA2!", "rememberMe": False}),
        content_type="application/json",
    )
    assert relogin.status_code == 200
    loaded = client_a.get(f"/api/projects/{pid}")
    assert loaded.status_code == 200
    assert loaded.get_json()["project"]["country"] == "India"
