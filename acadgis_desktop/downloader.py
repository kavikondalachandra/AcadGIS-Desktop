"""Internet GIS downloader and local cache manager for rasters, vectors & boundaries."""
from __future__ import annotations

import os
import re
import shutil
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import urlparse

import geopandas as gpd
import numpy as np
import requests

import acadgis as agis


def cache_root() -> Path:
    """Return AcadGIS root cache directory (default ~/.acadgis/cache)."""
    d = Path(os.environ.get("ACADGIS_CACHE", Path.home() / ".acadgis" / "cache"))
    d.mkdir(parents=True, exist_ok=True)
    return d


def downloads_dir() -> Path:
    """Return directory for user-downloaded GIS rasters/vectors."""
    d = cache_root() / "downloads"
    d.mkdir(parents=True, exist_ok=True)
    return d


def _safe_slug(text: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9._-]+", "_", (text or "area").strip())
    return s.strip("_") or "area"


def _resolve_area_bbox(
    area: Optional[str] = None,
    bbox: Optional[Tuple[float, float, float, float]] = None,
    within: Optional[str] = None,
    level: int = 1,
) -> Tuple[Tuple[float, float, float, float], Optional[gpd.GeoDataFrame], str]:
    """Resolve an area name or bbox to ((minx, miny, maxx, maxy), gdf|None, label)."""
    if bbox is not None and len(bbox) == 4:
        b = tuple(float(x) for x in bbox)
        return b, None, f"bbox_{b[0]:.2f}_{b[1]:.2f}_{b[2]:.2f}_{b[3]:.2f}"
    if area:
        gdf = None
        if within:
            try:
                gdf = agis.load_boundaries(area, level, within=within, download=True)
            except Exception:
                gdf = None
        if gdf is None:
            for lvl in (level, 1, 0):
                try:
                    gdf = agis.load_boundaries(area, lvl, download=True)
                    if within and lvl >= 1:
                        ncol = agis.name_column(gdf, lvl)
                        m, _ = agis.match_one(within, gdf[ncol].tolist())
                        if m:
                            gdf = gdf[gdf[ncol] == m]
                    break
                except Exception:
                    continue
        if gdf is None or len(gdf) == 0:
            raise ValueError(f"Could not resolve area {area!r}.")
        b = tuple(float(x) for x in gdf.total_bounds)
        lbl = f"{area}_{within}" if within else area
        return b, gdf, _safe_slug(lbl)
    raise ValueError("Provide either an area/country name or a bounding box (minx, miny, maxx, maxy).")


def _inspect_gis_file(path: Path) -> Dict[str, Any]:
    """Extract lightweight metadata for a cached raster or vector file."""
    stat = path.stat()
    ext = path.suffix.lower()
    kind = "other"
    detail = ""
    bounds = None
    crs = None

    if ext in (".tif", ".tiff"):
        kind = "raster"
        try:
            import rasterio

            with rasterio.open(path) as src:
                bounds = [float(x) for x in src.bounds]
                crs = str(src.crs) if src.crs else "EPSG:4326"
                detail = f"{src.width}×{src.height}px · {src.count} band(s) · {src.dtypes[0]}"
        except Exception:
            detail = "GeoTIFF raster"
    elif ext in (".geojson", ".json", ".gpkg", ".shp", ".zip"):
        kind = "vector"
        try:
            target = f"zip://{path}" if ext == ".zip" else str(path)
            gdf = gpd.read_file(target)
            if len(gdf):
                bounds = [float(x) for x in gdf.total_bounds]
            crs = str(gdf.crs) if gdf.crs else "EPSG:4326"
            gtypes = ", ".join(sorted(set(gdf.geom_type.dropna().tolist()))[:2]) or "Geometry"
            detail = f"{len(gdf)} features · {gtypes}"
        except Exception:
            detail = "Vector GIS file"
    elif ext == ".csv":
        kind = "table"
        detail = "CSV point/attribute table"

    return {
        "name": path.name,
        "path": str(path),
        "relPath": str(path.relative_to(cache_root())),
        "kind": kind,
        "extension": ext,
        "sizeBytes": stat.st_size,
        "modified": datetime.fromtimestamp(stat.st_mtime, tz=timezone.utc).isoformat(),
        "bounds": bounds,
        "crs": crs,
        "detail": detail,
    }


def list_cached_files() -> List[Dict[str, Any]]:
    """List all downloaded and cached GIS files."""
    root = cache_root()
    items: List[Dict[str, Any]] = []
    for p in sorted(root.rglob("*")):
        if p.is_file() and p.suffix.lower() in (
            ".tif", ".tiff", ".geojson", ".gpkg", ".shp", ".zip", ".csv"
        ):
            items.append(_inspect_gis_file(p))
    items.sort(key=lambda x: x["modified"], reverse=True)
    return items


def purge_cache() -> dict:
    """Delete cached and downloaded files inside ~/.acadgis/cache."""
    root = cache_root()
    removed = 0
    for p in list(root.rglob("*")):
        if p.is_file():
            try:
                p.unlink()
                removed += 1
            except Exception:
                pass
    downloads_dir()
    return {"removedFiles": removed, "cacheDir": str(root)}


def download_gadm_boundaries(
    country: str,
    level: int = 1,
    *,
    within: Optional[str] = None,
    fmt: str = "geojson",
) -> Dict[str, Any]:
    """Download GADM administrative boundaries and save to downloads_dir."""
    gdf = agis.load_boundaries(country, level, within=within, download=True)
    slug = _safe_slug(f"{country}_{within}" if within else country)
    ext = "gpkg" if fmt.lower() == "gpkg" else "geojson"
    driver = "GPKG" if ext == "gpkg" else "GeoJSON"
    out = downloads_dir() / f"gadm_{slug}_adm{level}.{ext}"
    gdf.to_file(out, driver=driver)
    return _inspect_gis_file(out)


def download_dem_geotiff(
    *,
    area: Optional[str] = None,
    bbox: Optional[Tuple[float, float, float, float]] = None,
    within: Optional[str] = None,
    max_size: int = 1400,
    clip: bool = True,
) -> Dict[str, Any]:
    """Download Copernicus GLO-30 30m DEM and write a georeferenced GeoTIFF."""
    import rasterio
    from rasterio.transform import from_bounds

    resolved_bbox, gdf, slug = _resolve_area_bbox(area=area, bbox=bbox, within=within)
    target = gdf if (clip and gdf is not None) else resolved_bbox
    dem = agis.load_dem(target, max_size=max_size, clip=clip and gdf is not None, download=True)
    h, w = dem.data.shape
    minx, miny, maxx, maxy = dem.bounds
    transform = from_bounds(minx, miny, maxx, maxy, w, h)
    out = downloads_dir() / f"dem_copernicus30m_{slug}.tif"
    arr = np.where(np.isnan(dem.data), -9999.0, dem.data).astype("float32")
    with rasterio.open(
        out,
        "w",
        driver="GTiff",
        height=h,
        width=w,
        count=1,
        dtype="float32",
        crs="EPSG:4326",
        transform=transform,
        nodata=-9999.0,
        compress="lzw",
    ) as dst:
        dst.write(arr, 1)
    return _inspect_gis_file(out)


def download_worldcover_geotiff(
    *,
    area: Optional[str] = None,
    bbox: Optional[Tuple[float, float, float, float]] = None,
    within: Optional[str] = None,
    year: int = 2021,
) -> Dict[str, Any]:
    """Download ESA WorldCover 10m land cover COG window and save as GeoTIFF."""
    import rioxarray
    from rioxarray.merge import merge_arrays
    from acadgis.layers import _WORLDCOVER_S3, _worldcover_tiles

    resolved_bbox, gdf, slug = _resolve_area_bbox(area=area, bbox=bbox, within=within)
    # Guard against enormous country-wide 10m downloads by capping bbox span if huge
    minx, miny, maxx, maxy = resolved_bbox
    if (maxx - minx) * (maxy - miny) > 9.0:
        cx, cy = (minx + maxx) / 2.0, (miny + maxy) / 2.0
        resolved_bbox = (cx - 1.5, cy - 1.5, cx + 1.5, cy + 1.5)

    ver, vtag, yr = ("v200/2021", "v200", 2021) if year >= 2021 else ("v100/2020", "v100", 2020)
    arrs = []
    for t in _worldcover_tiles(resolved_bbox):
        url = f"{_WORLDCOVER_S3}/{ver}/map/ESA_WorldCover_10m_{yr}_{vtag}_{t}_Map.tif"
        try:
            arrs.append(rioxarray.open_rasterio(url, masked=False).rio.clip_box(*resolved_bbox))
        except Exception:
            continue
    if not arrs:
        raise RuntimeError("No ESA WorldCover 10m tiles covered this bounding box or network failed.")
    da = arrs[0] if len(arrs) == 1 else merge_arrays(arrs)
    if gdf is not None:
        try:
            da = da.rio.clip(list(gdf.geometry.values), crs="EPSG:4326", drop=True, all_touched=True)
        except Exception:
            pass
    out = downloads_dir() / f"esa_worldcover_{yr}_{slug}.tif"
    da.rio.to_raster(out, compress="LZW")
    return _inspect_gis_file(out)


def download_sentinel2_ndvi(
    *,
    area: Optional[str] = None,
    bbox: Optional[Tuple[float, float, float, float]] = None,
    within: Optional[str] = None,
    start: str = "2024-01-01",
    end: str = "2026-12-31",
    max_cloud: float = 15.0,
) -> Dict[str, Any]:
    """Query Earth Search STAC for Sentinel-2 L2A and save NDVI GeoTIFF."""
    import rioxarray
    from rasterio.warp import transform_bounds
    from acadgis.layers import _STAC_SEARCH

    resolved_bbox, gdf, slug = _resolve_area_bbox(area=area, bbox=bbox, within=within)
    body = {
        "collections": ["sentinel-2-l2a"],
        "bbox": list(resolved_bbox),
        "datetime": f"{start}T00:00:00Z/{end}T23:59:59Z",
        "query": {"eo:cloud_cover": {"lt": float(max_cloud)}},
        "limit": 30,
    }
    r = requests.post(_STAC_SEARCH, json=body, timeout=60)
    r.raise_for_status()
    feats = r.json().get("features", [])
    if not feats:
        raise RuntimeError("No clear Sentinel-2 scene found; widen date range or increase max cloud %.")
    feats.sort(key=lambda f: f["properties"].get("eo:cloud_cover", 100))
    scene = feats[0]
    assets = scene["assets"]
    date_str = scene["properties"]["datetime"][:10]
    red_k = "red" if "red" in assets else "B04"
    nir_k = "nir" if "nir" in assets else "B08"

    red = rioxarray.open_rasterio(assets[red_k]["href"], masked=True)
    crs = red.rio.crs
    bx = transform_bounds("EPSG:4326", crs, *resolved_bbox)
    red_sub = red.rio.clip_box(*bx).squeeze().astype("float32")
    nir_sub = rioxarray.open_rasterio(assets[nir_k]["href"], masked=True).rio.clip_box(*bx).squeeze().astype("float32")
    denom = nir_sub + red_sub
    ndvi = (nir_sub - red_sub) / denom.where(denom != 0)
    ndvi.rio.write_crs(crs, inplace=True)
    ndvi = ndvi.rio.reproject("EPSG:4326")
    if gdf is not None:
        try:
            ndvi = ndvi.rio.clip(list(gdf.geometry.values), crs="EPSG:4326", drop=True, all_touched=True)
        except Exception:
            pass
    out = downloads_dir() / f"sentinel2_ndvi_{date_str}_{slug}.tif"
    ndvi.rio.to_raster(out, compress="LZW")
    meta = _inspect_gis_file(out)
    meta["sceneDate"] = date_str
    meta["cloudCover"] = scene["properties"].get("eo:cloud_cover")
    return meta


def download_osm_vector(
    *,
    kind: str = "rivers",
    area: Optional[str] = None,
    bbox: Optional[Tuple[float, float, float, float]] = None,
    within: Optional[str] = None,
    fmt: str = "geojson",
) -> Dict[str, Any]:
    """Download OpenStreetMap rivers or roads via Overpass API and save locally."""
    resolved_bbox, gdf, slug = _resolve_area_bbox(area=area, bbox=bbox, within=within)
    target = gdf if gdf is not None else resolved_bbox
    if kind == "roads":
        vec = agis.fetch_osm_roads(target, classes=("motorway", "trunk", "primary", "secondary"), download=True)
        prefix = "osm_roads"
    else:
        vec = agis.fetch_osm_rivers(target, kinds=("river", "canal", "stream"), download=True)
        prefix = "osm_rivers"

    ext = "gpkg" if fmt.lower() == "gpkg" else "geojson"
    driver = "GPKG" if ext == "gpkg" else "GeoJSON"
    out = downloads_dir() / f"{prefix}_{slug}.{ext}"
    if len(vec) == 0:
        raise RuntimeError(f"Overpass returned 0 {kind} features for this area.")
    vec.to_file(out, driver=driver)
    return _inspect_gis_file(out)


def download_natural_earth(dataset: str = "rivers_10m") -> Dict[str, Any]:
    """Download Natural Earth 10m vectors (rivers_10m, lakes_10m, cities_10m)."""
    if dataset == "rivers_10m":
        g = agis.load_rivers(scale="10m", download=True)
        out = downloads_dir() / "ne_10m_rivers.geojson"
    elif dataset == "lakes_10m":
        g = agis.load_lakes(scale="10m", download=True)
        out = downloads_dir() / "ne_10m_lakes.geojson"
    elif dataset == "cities_10m":
        g = agis.load_places(download=True)
        out = downloads_dir() / "ne_10m_cities.geojson"
    else:
        raise ValueError(f"Unknown Natural Earth dataset: {dataset!r}")
    g.to_file(out, driver="GeoJSON")
    return _inspect_gis_file(out)


def download_from_url(url: str, filename: Optional[str] = None) -> Dict[str, Any]:
    """Download any raster/vector/CSV file from a direct HTTP(S) URL."""
    parsed = urlparse(url.strip())
    if parsed.scheme not in ("http", "https"):
        raise ValueError("URL must start with http:// or https://")

    raw_name = filename or Path(parsed.path).name or "downloaded_gis_file.dat"
    safe_name = _safe_slug(raw_name)
    out = downloads_dir() / safe_name
    tmp = out.with_suffix(out.suffix + ".tmp")

    with requests.get(url.strip(), stream=True, timeout=120) as resp:
        resp.raise_for_status()
        with open(tmp, "wb") as fh:
            for chunk in resp.iter_content(chunk_size=65536):
                if chunk:
                    fh.write(chunk)
    os.replace(tmp, out)
    return _inspect_gis_file(out)


def copy_cached_file_to(src_path: str, dest_path: str) -> str:
    """Copy a cached GIS file to a user-chosen Windows destination path."""
    src = Path(src_path).resolve()
    root = cache_root().resolve()
    if root not in src.parents and src != root:
        raise PermissionError("Source file is outside the AcadGIS cache directory.")
    if not src.exists():
        raise FileNotFoundError(f"Cached file not found: {src}")
    dst = Path(dest_path)
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)
    return str(dst)
