"""Backend GIS layer renderer (basemaps, DEM, WorldCover, NDVI, OSM, custom files)
and publication exporter (PNG, SVG, PDF).
"""
from __future__ import annotations

import base64
import io
import json
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import geopandas as gpd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from shapely.geometry import box

import acadgis as agis


# Basemap tile provider registry matching the web app's 9 sources
def _get_basemap_source(style: str):
    import xyzservices.providers as P

    mapping = {
        "carto_light": P.CartoDB.Positron,
        "light": P.CartoDB.Positron,
        "carto_voyager": P.CartoDB.Voyager,
        "toner": P.CartoDB.Voyager,
        "carto_dark": P.CartoDB.DarkMatter,
        "dark": P.CartoDB.DarkMatter,
        "satellite": P.Esri.WorldImagery,
        "topographic": P.OpenTopoMap,
        "terrain": P.OpenTopoMap,
        "osm": P.OpenStreetMap.Mapnik,
        "ocean": P.Esri.OceanBasemap,
        "gebco": (
            "https://www.gebco.net/data_and_products/gebco_web_services/"
            "web_map_service/mapserv?request=GetMap&service=WMS&version=1.3.0"
            "&layers=GEBCO_LATEST&styles=&format=image/png&transparent=true"
            "&crs=EPSG:3857&width=256&height=256&bbox={xmin},{ymin},{xmax},{ymax}"
        ),
    }
    return mapping.get((style or "").lower())


def render_frame_raster_layer(spec: Dict[str, Any]) -> Dict[str, Any]:
    """Render requested raster/basemap layers for a map frame to transparent PNG data URI."""
    bounds = spec.get("bounds")
    if not bounds or len(bounds) != 4:
        raise ValueError("Frame bounds [minx, miny, maxx, maxy] required.")
    minx, miny, maxx, maxy = map(float, bounds)
    px_w = max(200, min(1800, int(spec.get("width", 700))))
    px_h = max(200, min(1800, int(spec.get("height", 700))))

    basemap = spec.get("basemap", "none")
    terrain_on = bool(spec.get("terrain", False))
    terrain_style = spec.get("terrainStyle", "hillshade")
    terrain_opacity = float(spec.get("terrainOpacity", 0.75))
    landcover_on = bool(spec.get("landcover", False))
    landcover_opacity = float(spec.get("landcoverOpacity", 0.85))
    ndvi_on = bool(spec.get("ndvi", False))
    ndvi_opacity = float(spec.get("ndviOpacity", 0.85))
    custom_rasters: List[dict] = spec.get("customRasters", []) or []
    clip_area = bool(spec.get("clipToArea", False))
    country = spec.get("country")
    region = spec.get("region")
    level = int(spec.get("level", 1))

    if (
        basemap in (None, "", "none")
        and not terrain_on
        and not landcover_on
        and not ndvi_on
        and not custom_rasters
    ):
        return {"imageDataUrl": None, "bounds": bounds, "messages": []}

    clip_gdf = None
    if clip_area and country:
        try:
            clip_gdf = agis.load_boundaries(country, level, download=True)
            if region and level >= 1:
                ncol = agis.name_column(clip_gdf, level)
                m, _ = agis.match_one(region, clip_gdf[ncol].tolist())
                if m:
                    clip_gdf = clip_gdf[clip_gdf[ncol] == m]
        except Exception:
            clip_gdf = None

    dpi = 100
    fig = plt.figure(figsize=(px_w / dpi, px_h / dpi), dpi=dpi)
    ax = fig.add_axes([0, 0, 1, 1])
    fig.patch.set_alpha(0.0)
    ax.set_facecolor("none")
    ax.set_xlim(minx, maxx)
    ax.set_ylim(miny, maxy)
    ax.set_aspect("auto")
    ax.axis("off")

    messages: List[str] = []

    # 1. Basemap tiles
    if basemap and basemap != "none":
        try:
            import contextily as cx

            src = _get_basemap_source(basemap)
            if isinstance(src, str) and "gebco.net" in src:
                # Fetch WMS/Esri ocean fallback cleanly via contextily or direct WMS
                try:
                    import xyzservices.providers as P
                    cx.add_basemap(ax, crs="EPSG:4326", source=P.Esri.OceanBasemap, attribution=False)
                except Exception:
                    pass
            elif src is not None:
                cx.add_basemap(ax, crs="EPSG:4326", source=src, attribution=False)
        except Exception as exc:
            messages.append(f"Basemap warning: {exc}")

    # 2. Copernicus GLO-30 DEM Terrain Relief
    if terrain_on:
        try:
            target = clip_gdf if clip_gdf is not None else (minx, miny, maxx, maxy)
            dem = agis.load_dem(target, max_size=700, clip=(clip_gdf is not None), download=True)
            cmap = "Greys_r" if terrain_style == "hillshade" else "terrain"
            agis.relief(
                dem,
                ax=ax,
                cmap=cmap,
                hillshade=True,
                legend=False,
                graticule=False,
                north_arrow=False,
                scale_bar=False,
            )
            if ax.images:
                ax.images[-1].set_alpha(terrain_opacity)
        except Exception as exc:
            messages.append(f"Terrain warning: {exc}")

    # 3. ESA WorldCover 10m Land Cover
    if landcover_on:
        try:
            target = clip_gdf if clip_gdf is not None else (minx, miny, maxx, maxy)
            agis.add_landcover(
                ax,
                target,
                legend=False,
                opacity=landcover_opacity,
                clip=(clip_gdf is not None),
                download=True,
            )
        except Exception as exc:
            messages.append(f"Land cover warning: {exc}")

    # 4. Sentinel-2 NDVI
    if ndvi_on:
        try:
            target = clip_gdf if clip_gdf is not None else (minx, miny, maxx, maxy)
            agis.add_ndvi(
                ax,
                target,
                colorbar=False,
                clip=(clip_gdf is not None),
                download=True,
            )
            if ax.images:
                ax.images[-1].set_alpha(ndvi_opacity)
        except Exception as exc:
            messages.append(f"NDVI warning: {exc}")

    # 5. Custom GeoTIFF Rasters
    for cr in custom_rasters:
        path = cr.get("path")
        if not path or not Path(path).exists():
            continue
        try:
            agis.add_raster(
                ax,
                path,
                area=clip_gdf if clip_gdf is not None else None,
                cmap=cr.get("cmap", "viridis"),
                opacity=float(cr.get("opacity", 0.85)),
                colorbar=False,
            )
        except Exception as exc:
            messages.append(f"Custom raster {Path(path).name}: {exc}")

    ax.set_xlim(minx, maxx)
    ax.set_ylim(miny, maxy)
    ax.set_aspect("auto")

    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=dpi, transparent=True, pad_inches=0)
    plt.close(fig)
    encoded = base64.b64encode(buf.getvalue()).decode("ascii")
    return {
        "imageDataUrl": f"data:image/png;base64,{encoded}",
        "bounds": [minx, miny, maxx, maxy],
        "messages": messages,
    }


def fetch_vector_overlays(spec: Dict[str, Any]) -> Dict[str, Any]:
    """Return clipped GeoJSON overlays for water bodies, waterways, roads, cities."""
    bounds = spec.get("bounds")
    if not bounds or len(bounds) != 4:
        raise ValueError("Frame bounds [minx, miny, maxx, maxy] required.")
    minx, miny, maxx, maxy = map(float, bounds)
    bbox_poly = box(minx, miny, maxx, maxy)
    result: Dict[str, Any] = {"messages": []}

    # Water bodies (Natural Earth lakes)
    if spec.get("waterBodies"):
        try:
            lakes = agis.load_lakes(scale="50m", download=False)
            lakes = gpd.clip(lakes, bbox_poly)
            if len(lakes):
                lakes["geometry"] = lakes.geometry.simplify(0.005, preserve_topology=True)
            result["waterBodies"] = json.loads(lakes.to_json())
        except Exception as exc:
            result["messages"].append(f"Water bodies: {exc}")

    # Main waterways (Natural Earth 50m/10m or OSM)
    if spec.get("waterways"):
        try:
            source = spec.get("waterwaysSource", "ne")
            if source == "osm":
                rivers = agis.fetch_osm_rivers(
                    (minx, miny, maxx, maxy), kinds=("river", "canal"), download=True
                )
            else:
                rivers = agis.load_rivers(scale="10m" if spec.get("highResWaterways") else "50m", download=True)
                rivers = gpd.clip(rivers, bbox_poly)
            if len(rivers):
                rivers["geometry"] = rivers.geometry.simplify(0.004, preserve_topology=True)
            result["waterways"] = json.loads(rivers.to_json())
        except Exception as exc:
            result["messages"].append(f"Waterways: {exc}")

    # Major roads (OSM Overpass)
    if spec.get("roads"):
        try:
            classes = (
                ("motorway", "trunk", "primary", "secondary")
                if spec.get("includeMediumRoads")
                else ("motorway", "trunk", "primary")
            )
            roads = agis.fetch_osm_roads((minx, miny, maxx, maxy), classes=classes, download=True)
            if len(roads):
                roads["geometry"] = roads.geometry.simplify(0.001, preserve_topology=True)
            result["roads"] = json.loads(roads.to_json())
        except Exception as exc:
            result["messages"].append(f"Roads: {exc}")

    # Cities & towns (Natural Earth 10m populated places)
    if spec.get("cities"):
        try:
            top_n = int(spec.get("maxCities", 10))
            places = agis.load_places(download=True)
            places = gpd.clip(places, bbox_poly)
            if "pop" in places.columns:
                places = places.sort_values("pop", ascending=False)
            places = places.head(top_n)
            result["cities"] = json.loads(places.to_json())
        except Exception as exc:
            result["messages"].append(f"Cities: {exc}")

    return result


def parse_uploaded_csv(file_bytes: bytes, filename: str) -> Dict[str, Any]:
    """Parse an uploaded CSV file and auto-detect lon/lat/label/value columns."""
    df = pd.read_csv(io.BytesIO(file_bytes))
    cols = list(df.columns)
    lower_map = {c.lower().strip(): c for c in cols}

    lon_col = next(
        (lower_map[k] for k in ("lon", "lng", "longitude", "long", "x") if k in lower_map),
        None,
    )
    lat_col = next(
        (lower_map[k] for k in ("lat", "latitude", "y") if k in lower_map),
        None,
    )
    if lon_col is None or lat_col is None:
        raise ValueError(
            f"Could not detect longitude/latitude columns in {filename!r}. "
            f"Found columns: {cols}. Expected e.g. 'lon'/'lat' or 'longitude'/'latitude'."
        )

    label_col = next(
        (lower_map[k] for k in ("name", "label", "site", "city", "station", "id") if k in lower_map),
        None,
    )
    num_cols = [c for c in df.select_dtypes("number").columns if c not in (lon_col, lat_col)]
    val_col = num_cols[0] if num_cols else None

    points = []
    for idx, row in df.iterrows():
        try:
            x = float(row[lon_col])
            y = float(row[lat_col])
        except Exception:
            continue
        if not (np.isfinite(x) and np.isfinite(y)):
            continue
        pt = {
            "lon": x,
            "lat": y,
            "label": str(row[label_col]) if label_col and pd.notna(row[label_col]) else f"Pt {idx + 1}",
        }
        if val_col and pd.notna(row[val_col]):
            pt["value"] = float(row[val_col])
        points.append(pt)

    return {
        "filename": filename,
        "count": len(points),
        "columns": cols,
        "lonColumn": lon_col,
        "latColumn": lat_col,
        "labelColumn": label_col,
        "valueColumn": val_col,
        "points": points,
    }


def load_local_vector_file(path: str) -> Dict[str, Any]:
    """Load any local GeoJSON/Shapefile/GeoPackage/ZIP into WGS84 GeoJSON."""
    p = Path(path)
    target = f"zip://{p}" if p.suffix.lower() == ".zip" else str(p)
    gdf = gpd.read_file(target)
    if gdf.crs is None:
        gdf = gdf.set_crs("EPSG:4326")
    elif gdf.crs.to_epsg() != 4326:
        gdf = gdf.to_crs("EPSG:4326")
    if len(gdf) > 5000:
        gdf = gdf.head(5000)
    bounds = [float(x) for x in gdf.total_bounds] if len(gdf) else [-180, -90, 180, 90]
    return {
        "name": p.name,
        "path": str(p),
        "count": len(gdf),
        "bounds": bounds,
        "geomTypes": sorted(set(gdf.geom_type.dropna().tolist())),
        "geojson": json.loads(gdf.to_json()),
    }


def export_svg_document(
    svg_text: str,
    fmt: str = "png",
    quality: str = "high",
    out_path: Optional[str] = None,
) -> bytes:
    """Convert a full-composition SVG string into PNG, JPEG, PDF, or cleaned SVG bytes."""
    fmt = (fmt or "png").lower()
    quality = (quality or "high").lower()
    svg_bytes = svg_text.encode("utf-8")

    if fmt == "svg":
        if out_path:
            Path(out_path).write_bytes(svg_bytes)
        return svg_bytes

    import pymupdf

    doc = pymupdf.open(stream=svg_bytes, filetype="svg")
    try:
        if fmt == "pdf":
            if quality == "high":
                pdf_bytes = doc.convert_to_pdf()
            else:
                # Medium/Small: rasterize at 2x / 1x for smaller file size if requested
                scale = 2.0 if quality == "medium" else 1.0
                page = doc[0]
                pix = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), alpha=False)
                out_doc = pymupdf.open()
                pdf_page = out_doc.new_page(width=page.rect.width, height=page.rect.height)
                img_bytes = pix.tobytes("jpeg" if quality == "small" else "png")
                pdf_page.insert_image(pdf_page.rect, stream=img_bytes)
                pdf_bytes = out_doc.tobytes(deflate=True)
                out_doc.close()
            if out_path:
                Path(out_path).write_bytes(pdf_bytes)
            return pdf_bytes

        # PNG / JPEG export
        scale_map = {"high": 4.0, "medium": 2.0, "small": 1.0}
        scale = scale_map.get(quality, 4.0)
        page = doc[0]
        pix = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), alpha=False)
        if fmt in ("jpg", "jpeg") or (quality == "small" and out_path and out_path.lower().endswith((".jpg", ".jpeg"))):
            data = pix.tobytes("jpeg", jpg_quality=88)
        else:
            data = pix.tobytes("png")
        if out_path:
            Path(out_path).write_bytes(data)
        return data
    finally:
        doc.close()
