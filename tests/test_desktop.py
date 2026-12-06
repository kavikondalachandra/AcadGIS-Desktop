"""Tests for AcadGIS-Desktop backend API, metadata, downloader, and export pipeline."""
import io
import json

import pytest

from acadgis_desktop import get_metadata
from acadgis_desktop.app import main as desktop_main
from acadgis_desktop.countries import list_countries, load_admin_geojson
from acadgis_desktop.renderer import export_svg_document, parse_uploaded_csv
from acadgis_desktop.server import create_app


def test_metadata_citations_and_credits():
    meta = get_metadata()
    assert meta["appName"] == "AcadGIS-Desktop"
    assert meta["license"] == "Apache-2.0"
    assert "K.S.Chandra" in meta["redesignCredit"]
    assert "kavikondalaschandra@gmail.com" in meta["redesignCredit"]
    assert meta["sourceSiteUrl"] == "https://acadgis.com"
    assert meta["sourceGithubUrl"] == "https://github.com/riponcm/AcadGIS"
    assert "arXiv:2607.10017" in meta["citationApa"]
    assert "malo2026acadgis" in meta["citationBibtex"]
    assert any(c["email"] == "riponce.buet@gmail.com" for c in meta["collaborators"])
    assert "Windows 10" in meta["systemRequirements"]["os"]


def test_countries_and_admin_geojson():
    countries = list_countries()
    by_name = {c["name"]: c for c in countries}
    assert "Bangladesh" in by_name
    assert "India" in by_name
    assert by_name["India"]["iso3"] == "IND"
    assert by_name["India"]["bundled"] is True
    data = load_admin_geojson("Bangladesh", level=1, download=False, simplify_tol=0.01)
    assert data["featureCount"] >= 7
    assert "Dhaka" in data["names"]
    assert len(data["bounds"]) == 4
    assert len(data["centroids"]) >= 7


def test_india_official_boundary_and_no_defacto_option():
    from pathlib import Path
    import acadgis as agis

    adm0 = load_admin_geojson("India", level=0, download=False)
    # Official Survey of India northern latitude extends above 36.8N (no de facto truncation)
    assert adm0["bounds"][3] > 36.8

    adm1 = load_admin_geojson("India", level=1, download=False)
    assert adm1["bounds"][3] > 36.8
    assert adm1["featureCount"] == 36
    assert "Ladakh" in adm1["names"]
    assert "Jammu & Kashmir" in adm1["names"]

    # Level 3 sub-districts / cities work completely offline with parent-state disambiguation
    adm3_all = load_admin_geojson("India", level=3, download=False, simplify_tol=0.01)
    assert adm3_all["bounds"][3] > 36.8
    assert adm3_all["featureCount"] > 5000

    hyd = load_admin_geojson("India", level=3, within="Hyderabad", parent="Telangana", download=False)
    assert hyd["featureCount"] >= 5
    assert "Charminar" in hyd["names"]

    aur_mh = load_admin_geojson("India", level=3, within="Aurangabad", parent="Maharashtra", download=False)
    aur_br = load_admin_geojson("India", level=3, within="Aurangabad", parent="Bihar", download=False)
    assert "Paithan" in aur_mh["names"]
    assert "Paithan" not in aur_br["names"]
    assert "Daudnagar" in aur_br["names"]

    # Bundled cities work offline
    places = agis.load_places(download=False)
    assert len(places) > 100
    assert places["name"].str.contains("Delhi|Mumbai|Kolkata", regex=True, na=False).any()

    ui_dir = Path(__file__).resolve().parent.parent / "acadgis_desktop" / "ui"
    for fname in ("index.html", "app.js"):
        txt = (ui_dir / fname).read_text(encoding="utf-8")
        assert "de facto" not in txt.lower()
        assert "defacto" not in txt.lower()


def test_csv_upload_parser():
    csv_bytes = b"name,lon,lat,temp\nDhaka,90.41,23.81,31.2\nSylhet,91.87,24.89,28.5\n"
    res = parse_uploaded_csv(csv_bytes, "sites.csv")
    assert res["count"] == 2
    assert res["lonColumn"] == "lon"
    assert res["latColumn"] == "lat"
    assert res["points"][0]["label"] == "Dhaka"


def test_flask_api_routes_and_exports():
    app = create_app()
    client = app.test_client()

    assert client.get("/").status_code == 200
    health = client.get("/api/health").get_json()
    assert health["status"] == "ok"

    conn = client.get("/api/connectivity")
    assert conn.status_code == 200
    assert "online" in conn.get_json()

    b_resp = client.get("/api/boundaries?country=Iraq&level=1&download=false")
    assert b_resp.status_code == 200
    assert "Babil" in b_resp.get_json()["names"]

    ind_l3 = client.get("/api/boundaries?country=India&level=3&within=Pune&parent=Maharashtra&download=false")
    assert ind_l3.status_code == 200
    assert "Haveli" in ind_l3.get_json()["names"]

    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200">'
        '<rect width="300" height="200" fill="#ffffff"/>'
        '<circle cx="150" cy="100" r="40" fill="#10b981"/>'
        "</svg>"
    )
    for fmt in ("png", "svg", "pdf"):
        r = client.post(
            "/api/export",
            data=json.dumps({"svg": svg, "format": fmt, "quality": "high"}),
            content_type="application/json",
        )
        assert r.status_code == 200
        assert len(r.data) > 50


def test_export_quality_modes():
    svg = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80"><rect width="120" height="80" fill="#fff"/></svg>'
    hi = export_svg_document(svg, "png", "high")
    med = export_svg_document(svg, "png", "medium")
    sm = export_svg_document(svg, "png", "small")
    assert len(hi) > len(med) >= len(sm)


def test_headless_smoke():
    assert desktop_main(["--headless-smoke"]) == 0
