"""Country catalog, admin-level terminology, and boundary loading helpers."""
from __future__ import annotations

from typing import Dict, List, Optional

import acadgis as agis

# Friendly level-1 / level-2 / level-3 labels for common countries
_LEVEL_LABELS: Dict[str, tuple[str, str, str]] = {
    "Bangladesh": ("Division", "District (optional)", "Sub-district / Upazila"),
    "India": ("State / UT", "District (optional)", "Sub-district / Tehsil / City"),
    "United States": ("State", "County (optional)", "Sub-county / City"),
    "Iraq": ("Governorate", "District (optional)", "Sub-district"),
    "United Kingdom": ("Country / Nation", "County / Unitary (optional)", "District / Ward"),
    "Canada": ("Province / Territory", "Census Division (optional)", "Sub-division"),
    "China": ("Province / Municipality", "Prefecture (optional)", "County"),
    "Japan": ("Prefecture", "Sub-prefecture / City (optional)", "Ward / Town"),
    "Germany": ("State (Bundesland)", "District (optional)", "Municipality"),
    "France": ("Region", "Department (optional)", "Arrondissement"),
    "Brazil": ("State", "Municipality (optional)", "District"),
    "Australia": ("State / Territory", "LGA (optional)", "Suburb"),
}

_BUNDLED_COUNTRIES = {"Bangladesh", "India", "Iraq", "United States"}


def list_countries() -> List[dict]:
    """Return all available countries from pygadm (or bundled fallback)."""
    countries: Dict[str, dict] = {}
    try:
        import pygadm

        df = pygadm._df()
        pairs = df[["GID_0", "NAME_0"]].dropna().drop_duplicates()
        for iso3, name in pairs.itertuples(index=False):
            name_str = str(name).strip()
            iso_str = str(iso3).strip()
            if not name_str:
                continue
            existing = countries.get(name_str)
            # Keep canonical ISO3 codes (e.g. IND) instead of GADM Z-series views
            if existing and (not existing["iso3"].startswith("Z") or iso_str.startswith("Z")):
                continue
            lvl_names = _LEVEL_LABELS.get(
                name_str, ("State / Province", "District (optional)", "Sub-district / City")
            )
            countries[name_str] = {
                "name": name_str,
                "iso3": iso_str,
                "bundled": name_str in _BUNDLED_COUNTRIES,
                "levelLabels": list(lvl_names),
            }
    except Exception:
        # Offline fallback if pygadm is unavailable
        fallback = [
            ("BGD", "Bangladesh"),
            ("IND", "India"),
            ("IRQ", "Iraq"),
            ("USA", "United States"),
        ]
        for iso3, name_str in fallback:
            lvl_names = _LEVEL_LABELS.get(
                name_str, ("State / Province", "District (optional)", "Sub-district / City")
            )
            countries[name_str] = {
                "name": name_str,
                "iso3": iso_str,
                "bundled": True,
                "levelLabels": list(lvl_names),
            }

    return sorted(countries.values(), key=lambda c: c["name"].lower())


def load_admin_geojson(
    country: str,
    level: int = 1,
    within: Optional[str] = None,
    parent: Optional[str] = None,
    download: bool = True,
    simplify_tol: Optional[float] = None,
) -> dict:
    """Load boundaries for ``country`` at ``level`` and return GeoJSON dict + metadata."""
    gdf = agis.load_boundaries(country, level, within=within, parent=parent, download=download)
    if gdf is None or len(gdf) == 0:
        raise ValueError(f"No boundaries returned for {country!r} at level {level}.")

    # Determine name column
    try:
        ncol = agis.name_column(gdf, level)
    except Exception:
        ncol = next((c for c in gdf.columns if c.upper().startswith("NAME")), None)

    # Keep lightweight geometry copy for fast canvas interaction if requested
    out = gdf.copy()
    if simplify_tol and simplify_tol > 0:
        out["geometry"] = out.geometry.simplify(simplify_tol, preserve_topology=True)

    # Convert to GeoJSON dictionary
    import json

    geojson_obj = json.loads(out.to_json())
    names = sorted({str(v) for v in gdf[ncol].dropna().tolist()}) if ncol else []
    bounds = [float(x) for x in gdf.total_bounds]  # [minx, miny, maxx, maxy]

    # Compute centroids for label / dot placement
    centroids = []
    for idx, row in gdf.iterrows():
        geom = row.geometry
        if geom is None or geom.is_empty:
            continue
        pt = geom.representative_point()
        label = str(row[ncol]) if ncol else str(idx)
        centroids.append({"name": label, "lon": float(pt.x), "lat": float(pt.y)})

    return {
        "country": country,
        "level": int(level),
        "nameColumn": ncol,
        "names": names,
        "bounds": bounds,
        "featureCount": len(gdf),
        "centroids": centroids,
        "geojson": geojson_obj,
    }
