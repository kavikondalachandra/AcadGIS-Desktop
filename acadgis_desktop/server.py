"""Local Flask server powering the AcadGIS-Desktop UI and GIS backend API."""
from __future__ import annotations

import io
import os
import sys
import tempfile
import threading
from pathlib import Path
from typing import Optional

from flask import Flask, jsonify, request, send_file, send_from_directory
from werkzeug.serving import make_server

from . import get_metadata
from .auth import (
    delete_user_project,
    get_session_user,
    get_user_project,
    list_user_projects,
    load_desktop_token,
    login_user,
    logout_session,
    register_user,
    save_user_project,
    update_profile,
)
from .countries import list_countries, load_admin_geojson
from .downloader import (
    cache_root,
    download_dem_geotiff,
    download_from_url,
    download_gadm_boundaries,
    download_natural_earth,
    download_osm_vector,
    download_sentinel2_ndvi,
    download_worldcover_geotiff,
    downloads_dir,
    list_cached_files,
    purge_cache,
)
from .renderer import (
    export_svg_document,
    fetch_vector_overlays,
    load_local_vector_file,
    parse_uploaded_csv,
    render_frame_raster_layer,
)


def resource_root() -> Path:
    """Return root directory containing UI assets and brand icons (supports PyInstaller)."""
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return Path(sys._MEIPASS)
    return Path(__file__).resolve().parent.parent


def create_app() -> Flask:
    root = resource_root()
    ui_dir = root / "acadgis_desktop" / "ui"
    brand_dir = root / "brand"

    app = Flask(__name__, static_folder=str(ui_dir), static_url_path="/static")
    app.config["MAX_CONTENT_LENGTH"] = 250 * 1024 * 1024  # 250 MB uploads

    @app.get("/")
    def index():
        return send_from_directory(ui_dir, "index.html")

    @app.get("/brand/<path:filename>")
    def serve_brand(filename: str):
        return send_from_directory(brand_dir, filename)

    @app.get("/api/health")
    def api_health():
        return jsonify({"status": "ok", "metadata": get_metadata()})

    @app.get("/api/connectivity")
    def api_connectivity():
        import requests

        probe_urls = [
            "https://geodata.ucdavis.edu",
            "https://acadgis.com",
            "https://tile.openstreetmap.org/0/0/0.png",
        ]
        last_err = None
        for url in probe_urls:
            try:
                r = requests.head(
                    url,
                    timeout=3.0,
                    allow_redirects=True,
                    headers={"User-Agent": "AcadGIS-Desktop/3.0"},
                )
                if r.status_code < 500:
                    return jsonify({"online": True, "checkedUrl": url, "statusCode": r.status_code})
            except Exception as exc:
                last_err = str(exc)
        return jsonify({"online": False, "checkedUrl": None, "error": last_err or "Unreachable"})

    @app.get("/api/metadata")
    def api_metadata():
        return jsonify(get_metadata())

    @app.get("/api/countries")
    def api_countries():
        return jsonify({"countries": list_countries()})

    @app.get("/api/boundaries")
    def api_boundaries():
        country = request.args.get("country", "").strip()
        if not country:
            return jsonify({"error": "country parameter is required"}), 400
        level = int(request.args.get("level", "1"))
        within = request.args.get("within") or None
        parent = request.args.get("parent") or None
        download = request.args.get("download", "true").lower() != "false"
        simplify_raw = request.args.get("simplify")
        simplify_tol = float(simplify_raw) if simplify_raw else None
        try:
            data = load_admin_geojson(
                country=country,
                level=level,
                within=within,
                parent=parent,
                download=download,
                simplify_tol=simplify_tol,
            )
            return jsonify(data)
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.post("/api/frame-raster")
    def api_frame_raster():
        payload = request.get_json(force=True, silent=True) or {}
        try:
            res = render_frame_raster_layer(payload)
            return jsonify(res)
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.post("/api/frame-vectors")
    def api_frame_vectors():
        payload = request.get_json(force=True, silent=True) or {}
        try:
            res = fetch_vector_overlays(payload)
            return jsonify(res)
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.post("/api/upload/csv")
    def api_upload_csv():
        if "file" not in request.files:
            return jsonify({"error": "No file uploaded"}), 400
        f = request.files["file"]
        try:
            res = parse_uploaded_csv(f.read(), f.filename or "points.csv")
            return jsonify(res)
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.post("/api/upload/vector")
    def api_upload_vector():
        if "file" not in request.files:
            return jsonify({"error": "No vector file uploaded"}), 400
        f = request.files["file"]
        fname = Path(f.filename or "layer.geojson").name
        target = downloads_dir() / f"local_{fname}"
        f.save(target)
        try:
            res = load_local_vector_file(str(target))
            return jsonify(res)
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.post("/api/upload/raster")
    def api_upload_raster():
        if "file" not in request.files:
            return jsonify({"error": "No raster file uploaded"}), 400
        f = request.files["file"]
        fname = Path(f.filename or "raster.tif").name
        target = downloads_dir() / f"local_{fname}"
        f.save(target)
        try:
            from .downloader import _inspect_gis_file

            return jsonify(_inspect_gis_file(target))
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.get("/api/cache/list")
    def api_cache_list():
        return jsonify({
            "cacheDir": str(cache_root()),
            "downloadsDir": str(downloads_dir()),
            "files": list_cached_files(),
        })

    @app.post("/api/cache/purge")
    def api_cache_purge():
        return jsonify(purge_cache())

    @app.post("/api/cache/open-folder")
    def api_cache_open_folder():
        folder = downloads_dir()
        try:
            if sys.platform == "win32":
                os.startfile(str(folder))
            return jsonify({"ok": True, "path": str(folder)})
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.post("/api/cache/load-vector")
    def api_cache_load_vector():
        payload = request.get_json(force=True, silent=True) or {}
        path = payload.get("path", "")
        try:
            p = Path(path).resolve()
            root = cache_root().resolve()
            if root not in p.parents and p != root:
                return jsonify({"error": "File is outside cache directory"}), 403
            return jsonify(load_local_vector_file(str(p)))
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.get("/api/cache/download-file")
    def api_cache_download_file():
        path = request.args.get("path", "")
        p = Path(path).resolve()
        root = cache_root().resolve()
        if (root not in p.parents and p != root) or not p.is_file():
            return jsonify({"error": "Invalid cached file path"}), 404
        return send_file(p, as_attachment=True, download_name=p.name)

    @app.post("/api/download/gadm")
    def api_dl_gadm():
        p = request.get_json(force=True, silent=True) or {}
        try:
            res = download_gadm_boundaries(
                country=p["country"],
                level=int(p.get("level", 1)),
                within=p.get("within") or None,
                fmt=p.get("format", "geojson"),
            )
            return jsonify(res)
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.post("/api/download/dem")
    def api_dl_dem():
        p = request.get_json(force=True, silent=True) or {}
        try:
            res = download_dem_geotiff(
                area=p.get("area") or None,
                bbox=p.get("bbox") or None,
                within=p.get("within") or None,
                max_size=int(p.get("maxSize", 1400)),
                clip=bool(p.get("clip", True)),
            )
            return jsonify(res)
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.post("/api/download/worldcover")
    def api_dl_worldcover():
        p = request.get_json(force=True, silent=True) or {}
        try:
            res = download_worldcover_geotiff(
                area=p.get("area") or None,
                bbox=p.get("bbox") or None,
                within=p.get("within") or None,
                year=int(p.get("year", 2021)),
            )
            return jsonify(res)
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.post("/api/download/ndvi")
    def api_dl_ndvi():
        p = request.get_json(force=True, silent=True) or {}
        try:
            res = download_sentinel2_ndvi(
                area=p.get("area") or None,
                bbox=p.get("bbox") or None,
                within=p.get("within") or None,
                start=p.get("start", "2024-01-01"),
                end=p.get("end", "2026-12-31"),
                max_cloud=float(p.get("maxCloud", 15)),
            )
            return jsonify(res)
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.post("/api/download/osm")
    def api_dl_osm():
        p = request.get_json(force=True, silent=True) or {}
        try:
            res = download_osm_vector(
                kind=p.get("kind", "rivers"),
                area=p.get("area") or None,
                bbox=p.get("bbox") or None,
                within=p.get("within") or None,
                fmt=p.get("format", "geojson"),
            )
            return jsonify(res)
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.post("/api/download/natural-earth")
    def api_dl_ne():
        p = request.get_json(force=True, silent=True) or {}
        try:
            res = download_natural_earth(dataset=p.get("dataset", "rivers_10m"))
            return jsonify(res)
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.post("/api/download/url")
    def api_dl_url():
        p = request.get_json(force=True, silent=True) or {}
        try:
            res = download_from_url(url=p["url"], filename=p.get("filename") or None)
            return jsonify(res)
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.post("/api/export")
    def api_export():
        p = request.get_json(force=True, silent=True) or {}
        svg_text = p.get("svg", "")
        fmt = (p.get("format") or "png").lower()
        quality = (p.get("quality") or "high").lower()
        filename = p.get("filename") or f"acadgis_map.{fmt}"
        if not svg_text:
            return jsonify({"error": "Missing SVG content"}), 400
        try:
            data = export_svg_document(svg_text, fmt=fmt, quality=quality)
            mime_map = {
                "png": "image/png",
                "jpg": "image/jpeg",
                "jpeg": "image/jpeg",
                "svg": "image/svg+xml",
                "pdf": "application/pdf",
            }
            if fmt == "png" and quality == "small":
                ext = "jpg"
                mime = "image/jpeg"
                if filename.lower().endswith(".png"):
                    filename = filename[:-4] + ".jpg"
            else:
                ext = fmt
                mime = mime_map.get(ext, "application/octet-stream")
            return send_file(
                io.BytesIO(data),
                mimetype=mime,
                as_attachment=True,
                download_name=filename,
            )
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    # ----------------------------------------------------------------------- #
    # Authentication & User Projects API
    # ----------------------------------------------------------------------- #
    def _extract_token() -> Optional[str]:
        tok = request.cookies.get("acadgis_session") or request.headers.get("X-Session-Token")
        if not tok:
            auth_hdr = request.headers.get("Authorization", "")
            if auth_hdr.lower().startswith("bearer "):
                tok = auth_hdr[7:].strip()
        if not tok:
            tok = load_desktop_token()
        return tok or None

    def _set_session_cookie(resp, token: Optional[str]):
        if token:
            resp.set_cookie("acadgis_session", token, httponly=True, samesite="Lax", max_age=30 * 86400)
        else:
            resp.delete_cookie("acadgis_session")
        return resp

    def _require_user():
        user = get_session_user(_extract_token())
        if not user:
            return None, (jsonify({"error": "Authentication required. Please sign in."}), 401)
        return user, None

    @app.get("/api/auth/me")
    def api_auth_me():
        user = get_session_user(_extract_token())
        return jsonify({
            "authenticated": bool(user),
            "mode": "user" if user else "guest",
            "user": user,
        })

    @app.post("/api/auth/register")
    def api_auth_register():
        p = request.get_json(force=True, silent=True) or {}
        try:
            res = register_user(
                username=p.get("username", ""),
                email=p.get("email", ""),
                password=p.get("password", ""),
                display_name=p.get("displayName", ""),
                affiliation=p.get("affiliation", ""),
                remember_me=bool(p.get("rememberMe", True)),
            )
            resp = jsonify({"authenticated": True, "mode": "user", "user": res["user"]})
            return _set_session_cookie(resp, res["token"]), 201
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.post("/api/auth/login")
    def api_auth_login():
        p = request.get_json(force=True, silent=True) or {}
        try:
            res = login_user(
                identifier=p.get("identifier", ""),
                password=p.get("password", ""),
                remember_me=bool(p.get("rememberMe", True)),
            )
            resp = jsonify({"authenticated": True, "mode": "user", "user": res["user"]})
            return _set_session_cookie(resp, res["token"])
        except Exception as exc:
            return jsonify({"error": str(exc)}), 401

    @app.post("/api/auth/logout")
    @app.post("/api/auth/guest")
    def api_auth_logout():
        logout_session(_extract_token())
        resp = jsonify({"authenticated": False, "mode": "guest", "user": None})
        return _set_session_cookie(resp, None)

    @app.post("/api/auth/profile")
    def api_auth_profile():
        user, err = _require_user()
        if err:
            return err
        p = request.get_json(force=True, silent=True) or {}
        try:
            updated = update_profile(
                user["id"],
                display_name=p.get("displayName"),
                affiliation=p.get("affiliation"),
                current_password=p.get("currentPassword"),
                new_password=p.get("newPassword"),
            )
            return jsonify({"user": updated})
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.get("/api/projects")
    def api_projects_list():
        user, err = _require_user()
        if err:
            return err
        return jsonify({"projects": list_user_projects(user["id"])})

    @app.post("/api/projects")
    def api_projects_save():
        user, err = _require_user()
        if err:
            return err
        p = request.get_json(force=True, silent=True) or {}
        try:
            saved = save_user_project(
                user["id"],
                name=p.get("name", ""),
                template=p.get("template", "two"),
                country=p.get("country", ""),
                state_dict=p.get("state") or {},
                project_id=p.get("id"),
            )
            return jsonify({"project": saved})
        except PermissionError as exc:
            return jsonify({"error": str(exc)}), 403
        except Exception as exc:
            return jsonify({"error": str(exc)}), 400

    @app.get("/api/projects/<int:project_id>")
    def api_projects_get(project_id: int):
        user, err = _require_user()
        if err:
            return err
        try:
            return jsonify({"project": get_user_project(user["id"], project_id)})
        except PermissionError as exc:
            return jsonify({"error": str(exc)}), 404

    @app.delete("/api/projects/<int:project_id>")
    def api_projects_delete(project_id: int):
        user, err = _require_user()
        if err:
            return err
        try:
            delete_user_project(user["id"], project_id)
            return jsonify({"deleted": True, "id": project_id})
        except PermissionError as exc:
            return jsonify({"error": str(exc)}), 404

    return app


class ServerThread(threading.Thread):
    """Background WSGI server bound to 127.0.0.1 on an ephemeral port."""

    def __init__(self, host: str = "127.0.0.1", port: int = 0) -> None:
        super().__init__(daemon=True)
        self.flask_app = create_app()
        self.server = make_server(host, port, self.flask_app, threaded=True)
        self.port = self.server.server_port
        self.url = f"http://{host}:{self.port}"

    def run(self) -> None:
        self.server.serve_forever()

    def shutdown(self) -> None:
        self.server.shutdown()
