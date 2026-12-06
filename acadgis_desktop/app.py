"""Native Windows desktop shell (PyQt6 + QWebEngineView) for AcadGIS-Desktop."""
from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

from . import APP_NAME, __version__
from .server import ServerThread, resource_root


def _build_qt_classes():
    """Import PyQt6 lazily so headless/CLI environments work without libEGL."""
    from PyQt6.QtCore import QUrl
    from PyQt6.QtGui import QDesktopServices, QIcon
    from PyQt6.QtWidgets import QApplication, QFileDialog, QMainWindow
    from PyQt6.QtWebEngineCore import QWebEngineDownloadRequest, QWebEnginePage, QWebEngineSettings
    from PyQt6.QtWebEngineWidgets import QWebEngineView

    class _ExternalLinkPage(QWebEnginePage):
        """Transient page that intercepts target=_blank / window.open() URLs cleanly."""

        def __init__(self, owner: "DesktopWebPage") -> None:
            super().__init__(owner.profile(), owner)
            self._owner = owner

        def acceptNavigationRequest(self, url: QUrl, nav_type, is_main_frame: bool) -> bool:
            s = url.toString()
            if s.startswith(self._owner.local_origin):
                self._owner.load(url)
            elif url.scheme() in ("http", "https", "mailto"):
                QDesktopServices.openUrl(url)
            self._owner._pending_popups.discard(self)
            self.deleteLater()
            return False

    class DesktopWebPage(QWebEnginePage):
        """Open external http/https/mailto links (including target=_blank) in OS browser."""

        def __init__(self, local_origin: str, parent=None) -> None:
            super().__init__(parent)
            self.local_origin = local_origin
            self._pending_popups: set[_ExternalLinkPage] = set()

        def acceptNavigationRequest(self, url: QUrl, nav_type, is_main_frame: bool) -> bool:
            s = url.toString()
            if s.startswith(self.local_origin) or s.startswith("data:") or s.startswith("blob:"):
                return True
            if url.scheme() in ("http", "https", "mailto"):
                QDesktopServices.openUrl(url)
                return False
            return super().acceptNavigationRequest(url, nav_type, is_main_frame)

        def createWindow(self, _win_type):
            popup = _ExternalLinkPage(self)
            self._pending_popups.add(popup)
            return popup

    class AcadGISMainWindow(QMainWindow):
        """Main desktop window hosting the AcadGIS-Desktop interactive workspace."""

        def __init__(self, server_url: str) -> None:
            super().__init__()
            self.server_url = server_url
            self.setWindowTitle(f"{APP_NAME} v{__version__} — Publication-Ready Academic GIS Studio")
            self.resize(1460, 920)
            self.setMinimumSize(1180, 740)

            icon_path = resource_root() / "brand" / "png" / "icon-256.png"
            if icon_path.exists():
                self.setWindowIcon(QIcon(str(icon_path)))

            self.web = QWebEngineView(self)
            page = DesktopWebPage(server_url, self.web)
            settings = page.settings()
            settings.setAttribute(QWebEngineSettings.WebAttribute.LocalContentCanAccessRemoteUrls, True)
            settings.setAttribute(QWebEngineSettings.WebAttribute.JavascriptCanOpenWindows, True)
            self.web.setPage(page)

            profile = self.web.page().profile()
            profile.downloadRequested.connect(self._on_download_requested)

            self.web.load(QUrl(server_url))
            self.setCentralWidget(self.web)

        def _on_download_requested(self, download: QWebEngineDownloadRequest) -> None:
            suggested = download.downloadFileName() or "acadgis_export.png"
            default_dir = str(Path.home() / "Downloads" / suggested)
            ext = Path(suggested).suffix.lower()
            filt_map = {
                ".png": "PNG Image (*.png);;All Files (*)",
                ".jpg": "JPEG Image (*.jpg);;All Files (*)",
                ".jpeg": "JPEG Image (*.jpeg);;All Files (*)",
                ".svg": "SVG Vector (*.svg);;All Files (*)",
                ".pdf": "PDF Document (*.pdf);;All Files (*)",
                ".tif": "GeoTIFF Raster (*.tif *.tiff);;All Files (*)",
                ".geojson": "GeoJSON (*.geojson);;All Files (*)",
                ".gpkg": "GeoPackage (*.gpkg);;All Files (*)",
            }
            filt = filt_map.get(ext, "All Files (*)")
            chosen, _ = QFileDialog.getSaveFileName(self, "Save File", default_dir, filt)
            if not chosen:
                download.cancel()
                return
            p = Path(chosen)
            download.setDownloadDirectory(str(p.parent))
            download.setDownloadFileName(p.name)
            download.accept()

    return QApplication, QIcon, DesktopWebPage, AcadGISMainWindow


def __getattr__(name: str):
    if name in ("DesktopWebPage", "AcadGISMainWindow"):
        _, _, desktop_page, main_win = _build_qt_classes()
        return desktop_page if name == "DesktopWebPage" else main_win
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(prog="acadgis-desktop")
    parser.add_argument("--port", type=int, default=0, help="Local server port (default: auto)")
    parser.add_argument(
        "--headless-smoke",
        action="store_true",
        help="Start server, verify /api/health, and exit cleanly (for CI smoke tests)",
    )
    parser.add_argument(
        "--verify-online",
        action="store_true",
        help="Verify TLS & external GIS connectivity inside this runtime and exit cleanly",
    )
    args = parser.parse_args(argv)

    server = ServerThread(port=args.port)
    server.start()

    if args.headless_smoke or args.verify_online:
        import urllib.request
        import json

        with urllib.request.urlopen(f"{server.url}/api/health", timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        assert data.get("status") == "ok"
        if args.verify_online:
            with urllib.request.urlopen(f"{server.url}/api/connectivity", timeout=15) as cresp:
                cdata = json.loads(cresp.read().decode("utf-8"))
            print(json.dumps(cdata))
            assert cdata.get("online") is True, f"Online check failed: {cdata}"
        server.shutdown()
        return 0

    # Ensure crisp HiDPI rendering on Windows
    os.environ.setdefault("QT_ENABLE_HIGHDPI_SCALING", "1")
    QApplication, QIcon, _, AcadGISMainWindow = _build_qt_classes()
    app = QApplication(sys.argv if argv is None else [sys.argv[0], *argv])
    app.setApplicationName(APP_NAME)
    app.setOrganizationName("AcadGIS-Desktop")

    icon_path = resource_root() / "brand" / "png" / "icon-256.png"
    if icon_path.exists():
        app.setWindowIcon(QIcon(str(icon_path)))

    win = AcadGISMainWindow(server.url)
    win.show()
    exit_code = app.exec()
    server.shutdown()
    return exit_code


if __name__ == "__main__":
    raise SystemExit(main())
