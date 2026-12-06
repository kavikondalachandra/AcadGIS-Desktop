<div align="center">

<img src="brand/header.svg" alt="AcadGIS-Desktop — Windows Desktop GIS Studio for Academic Maps" width="100%">

<br><br>

[![License](https://img.shields.io/badge/license-Apache--2.0-1b9aaa.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Windows%20Desktop-0078d4.svg)](#windows-installation)
[![Source](https://img.shields.io/badge/source-acadgis.com-10b981.svg)](https://acadgis.com)
[![arXiv](https://img.shields.io/badge/arXiv-2607.10017-b31b1b.svg)](https://arxiv.org/abs/2607.10017)

### AcadGIS-Desktop (v3.0) — Publication-Ready Academic GIS Windows Application

[**Source Website**](https://acadgis.com) &nbsp;·&nbsp; [**Companion Web App**](https://app.acadgis.com) &nbsp;·&nbsp; [**Original GitHub**](https://github.com/riponcm/AcadGIS) &nbsp;·&nbsp; [**Documentation**](https://doc.acadgis.com) &nbsp;·&nbsp; [**Paper (arXiv)**](https://arxiv.org/abs/2607.10017)

</div>

---

**AcadGIS-Desktop** is a complete, installable Windows desktop GIS application modeled after [**app.acadgis.com**](https://app.acadgis.com) and powered by the open-source [**AcadGIS**](https://github.com/riponcm/AcadGIS) Python cartographic engine.

> **Redesign Idea – K.S.Chandra, 2026**, [kavikondalaschandra@gmail.com](mailto:kavikondalaschandra@gmail.com)
> Repository: [https://github.com/kavikondalachandra/AcadGIS-Desktop](https://github.com/kavikondalachandra/AcadGIS-Desktop)

---

## Features

- **Web-App Parity Desktop Interface**: Dark 3-column studio (`#171717` sidebars, emerald `#10b981` controls, interactive SVG map sheet) with:
  - **5 Multi-Panel Templates**: Single Map, 2-Map, 3-Map Cascade, 3-Map Series, 4-Map Grid.
  - **Cascading Location Selector**: 263 GADM countries (Bangladesh, India, Iraq, and USA bundled offline; all others auto-downloaded & cached on demand) with dynamic admin-level drilling (`Country → State/Division → District → Sub-district`).
  - **Interactive Canvas & Annotation Toolbar**: Drag/resize map frames with 8 handles, draggable North Arrows (4 styles), draggable Scale Bars (3 styles), draggable Legends, Select/Move, Line, Arrow, Rectangle, Polygon, Circle, 10 Vector Icons, Text labels, Rulers (`px/in/cm/mm`), Alignment Grid, and Undo/Redo (`Ctrl+Z`/`Ctrl+Shift+Z`).
  - **11 Per-Frame Styling Accordions**: Scale & Fit, Water Layers (NE & OSM), Region Fills (8 palettes), Data Layers (DEM Terrain Relief, ESA WorldCover 10m, Sentinel-2 NDVI, OSM Roads, Natural Earth Cities), 9 Basemaps, Main Boundary, Frame Border (`Solid` / `Checkered GIS` / `None`), Coordinate Grid, Legend, Centroid Points, and Overlays.
- **Built-in Internet GIS Downloader**:
  - Download **GADM 4.1 Boundaries** (`GeoJSON` / `GeoPackage`)
  - Download **Copernicus GLO-30 30m DEM** (`GeoTIFF`)
  - Download **ESA WorldCover 10m Land Cover** (`GeoTIFF`)
  - Search & download **Sentinel-2 L2A NDVI** (`GeoTIFF` via Earth Search STAC)
  - Download **OpenStreetMap Rivers & Roads** (`GeoJSON` via Overpass API)
  - Download **Natural Earth 10m Global Vectors** (Rivers, Lakes, Cities)
  - Download **Custom Direct GIS URLs** and inspect/save/load cached GIS files locally.
- **Publication Export**: High-resolution **PNG** (4× / 2× / 1×), full-vector **SVG**, and **PDF** via native Windows Save As dialogs.
- **Core Bugfixes Included**:
  - Automatic PROJ/GDAL isolation in `acadgis/__init__.py` to prevent system `PROJ_LIB`/`GDAL_DATA` conflicts (e.g., TauDEM/QGIS).
  - CamelCase splitting (`"West Bengal"` ↔ `"WestBengal"`), space-collapsed matching, and `difflib` stdlib fallback in `acadgis/matching.py`.
  - Atomic downloads for Natural Earth 10m archives and all-NaN safe hillshade handling.

---

## Windows PC System Requirements

| Component | Minimum | Recommended |
|---|---|---|
| **Operating System** | Windows 10 (64-bit, v1909+) | Windows 11 (64-bit) |
| **Architecture** | x64 (`x86_64`) | x64 (`x86_64`) |
| **Processor (CPU)** | Dual-core 2.0 GHz | Quad-core Intel Core i5 / AMD Ryzen 5 or higher |
| **Memory (RAM)** | 4 GB | 8 GB or more (for multi-panel maps, GeoTIFFs, DEM, & NDVI) |
| **Disk Space** | 1.5 GB free (~297 MB installer; ~1.07 GB installed) | 3 GB+ free (for cached GADM, DEM, WorldCover, & OSM files) |
| **Display & GPU** | 1280 × 768 resolution | 1440 × 900 or 1920 × 1080 (Direct3D/OpenGL for Qt WebEngine) |
| **Network** | Offline supported for bundled countries (Bangladesh, India, Iraq, USA) | Broadband internet for live GADM (259 countries), XYZ basemaps, Copernicus DEM, ESA WorldCover, Sentinel-2 NDVI, & OSM |
| **Source Build (Optional)** | Python 3.9–3.15 (64-bit), Git | + Inno Setup 6 (to rebuild `AcadGIS-Desktop-Setup.exe`) |

---

## Windows Installation

### Option 1: Windows Installer (`AcadGIS-Desktop-Setup.exe`)
Run the generated Inno Setup installer from `dist_installer/AcadGIS-Desktop-Setup.exe` (creates Start Menu & Desktop shortcuts and registers the Windows uninstaller).

### Option 2: Install from Source (`pip`)
```bash
git clone https://github.com/kavikondalachandra/AcadGIS-Desktop.git
cd AcadGIS-Desktop
pip install .
acadgis-desktop
```

Or run directly with Python:
```bash
python -m acadgis_desktop
```

---

## Source Citation & Credits

If you use **AcadGIS** or **AcadGIS-Desktop** in your research, please cite the original AcadGIS paper:

```bibtex
@misc{malo2026acadgis,
  title         = {{AcadGIS}: A Single-Import {Python} Package for Reproducible, Publication-Ready Academic Maps},
  author        = {Malo, Ripon Chandra and Roy, Shatabdi and Qiu, Tong},
  year          = {2026},
  eprint        = {2607.10017},
  archivePrefix = {arXiv},
  primaryClass  = {cs.MS},
  doi           = {10.48550/arXiv.2607.10017},
  url           = {https://arxiv.org/abs/2607.10017}
}
```

- **Source Website**: [https://acadgis.com](https://acadgis.com) · [https://app.acadgis.com](https://app.acadgis.com)
- **Original Package Repository**: [https://github.com/riponcm/AcadGIS](https://github.com/riponcm/AcadGIS)
- **Desktop Repository**: [https://github.com/kavikondalachandra/AcadGIS-Desktop](https://github.com/kavikondalachandra/AcadGIS-Desktop)

## Contributors

| Contributor | Role | GitHub | Contact |
|---|---|---|---|
| **K. S. Chandra** | Desktop Redesign Lead (2026) | [@kavikondalachandra](https://github.com/kavikondalachandra) | [kavikondalaschandra@gmail.com](mailto:kavikondalaschandra@gmail.com) |
| **Ripon Chandra Malo** | Collaborator & Original AcadGIS Author | [@riponcm](https://github.com/riponcm) | [riponce.buet@gmail.com](mailto:riponce.buet@gmail.com) |
| **Google Antigravity** | AI Development Co-Author (`Co-authored-by`) | — | `noreply@google.com` |

## License

Licensed under the [Apache License 2.0](LICENSE).
