<p align="center">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/brand/logo.svg" alt="AcadGIS" width="120">
</p>

<h1 align="center">AcadGIS</h1>

<p align="center"><b>Publication-ready study area maps for research — in a few lines of Python.</b></p>

<p align="center">
  <a href="https://pypi.org/project/acadgis/"><img src="https://img.shields.io/pypi/v/acadgis?color=2b6cb0" alt="Version"></a>
  <a href="https://pepy.tech/project/acadgis"><img src="https://static.pepy.tech/badge/acadgis" alt="Downloads"></a>
  <a href="https://pypi.org/project/acadgis/"><img src="https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/riponcm/AcadGIS/main/.github/badges/downloads.json" alt="Downloads/month"></a>
  <a href="https://pypi.org/project/acadgis/"><img src="https://img.shields.io/pypi/pyversions/acadgis?color=2d6a4f" alt="Python"></a>
  <a href="https://www.apache.org/licenses/LICENSE-2.0"><img src="https://img.shields.io/badge/license-Apache--2.0-1b9aaa.svg" alt="License"></a>
  <a href="https://doc.acadgis.com"><img src="https://img.shields.io/badge/docs-acadgis.com-ffb567.svg" alt="Docs"></a>
  <a href="https://arxiv.org/abs/2607.10017"><img src="https://img.shields.io/badge/arXiv-2607.10017-b31b1b.svg" alt="arXiv"></a>
</p>

<p align="center">
  <b><a href="https://acadgis.com">Website</a></b> \&nbsp;\&middot;\&nbsp;
  <b><a href="https://doc.acadgis.com">Documentation</a></b> \&nbsp;\&middot;\&nbsp;
  <b><a href="https://github.com/riponcm/AcadGIS">Source</a></b>
</p>

\---

AcadGIS is a Python package (and a no-code web app) for making publication-ready study area
maps, choropleth and the full thematic-map catalogue, locator insets, terrain relief, raster \&
vector layers, satellite basemaps and river maps — for research papers, theses and reports.
Name a place, add your data, and export a journal-ready figure in a few lines: no QGIS, ArcGIS
or shapefiles required. Everything works through a single `import acadgis as agis`.

```python
import acadgis as agis

sa = agis.StudyArea("Iraq").zoom\_into("Babil")
sa.figure(suptitle="Study Area: Babil Governorate, Iraq")
sa.save("study\_area.png", dpi=300)
```

<p align="center">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/examples/outputs/study\_area\_iraq.png" width="80%" alt="locator figure">
</p>

## Gallery

<p align="center">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/01\_ndvi\_dhaka.png" width="32%" alt="Sentinel-2 NDVI">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/02\_topography\_dem.png" width="32%" alt="DEM topography">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/03\_basemap\_styles.png" width="32%" alt="XYZ tile basemaps">
  <br>
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/04\_landcover\_switzerland.png" width="32%" alt="ESA WorldCover land cover">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/05\_landcover\_dhaka.png" width="32%" alt="ESA WorldCover (Dhaka)">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/06\_roads\_osm.png" width="32%" alt="OpenStreetMap roads">
  <br>
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/07\_rivers\_sites.png" width="32%" alt="rivers + field sites">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/08\_study\_area\_terrain.png" width="32%" alt="study area with terrain">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/09\_study\_area\_grid.png" width="32%" alt="grid drill-down">
  <br>
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/10\_study\_area\_cascade.png" width="32%" alt="cascade drill-down">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/11\_study\_area\_series.png" width="32%" alt="series layout">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/12\_study\_area\_usa.png" width="32%" alt="USA locator">
  <br>
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/13\_study\_area\_china.png" width="32%" alt="China cascade">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/14\_sea\_india.png" width="32%" alt="sea / ocean layer">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/15\_india\_context.png" width="32%" alt="India context map">
  <br>
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/16\_uk\_london.png" width="32%" alt="UK / London">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/17\_themes.png" width="32%" alt="palettes \& themes">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/18\_usa\_poster.png" width="32%" alt="USA states poster">
  <br>
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/19\_choropleth.png" width="32%" alt="choropleth">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/20\_isopleth.png" width="32%" alt="interpolated isopleth">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/21\_isolines.png" width="32%" alt="labelled isolines">
  <br>
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/22\_dot\_density.png" width="32%" alt="dot-density">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/23\_world\_vegetation.png" width="32%" alt="world vegetation">
  <img src="https://raw.githubusercontent.com/riponcm/AcadGIS/main/assets/gallery/24\_world\_choropleth.png" width="32%" alt="classed world choropleth">
</p>

<sub>Curated raster \& satellite (NDVI · land cover · DEM · basemaps · roads) · study-area layouts · sea/ocean · choropleth · isopleth / isolines · dot-density · world thematic maps — every figure made with <code>import acadgis as agis</code>.</sub>

## Install

```bash
pip install acadgis                 # core (offline demo data + plotting)
pip install "acadgis\[full]"         # + live download, fuzzy matching, terrain, drainage
```

Optional extras: `acadgis\[download]` (any-country boundaries via `pygadm`), `acadgis\[match]`
(fuzzy names), `acadgis\[terrain]` (DEM relief), `acadgis\[drainage]` (streams from a DEM).
Bangladesh, Iraq, India and the USA ship bundled — everything works offline.

## What it does

* Boundaries on demand — country, state, district and sub-district, by name, from GADM.
* One-line styled maps — 12 palettes, 6 themes, north arrows, scale bars, checker borders,
graticules and legends.
* Choropleths and graduated symbols with automatic name matching (Chittagong matches
Chattogram, dropped admin-suffixes, diacritics) and `mapclassify` schemes.
* Locator insets — the country to region to detail figure with connecting arrows.
* Layout presets — `study\_area()` builds the whole multi-panel figure in one call
(`single`, `two`, `cascade`, `series`, `grid`) with uniform or custom panel sizes,
customizable connectors and region highlighting.
* Terrain — shaded relief and hypsometric tint from Copernicus GLO-30 (no API key), with
realistic land-to-ocean colouring.
* Hydrology — Natural Earth or dense OpenStreetMap river networks and water bodies.
* Sea / ocean — `sea=True` (or `agis.add\_sea`) draws a clean ocean around coastal countries
(`source="ne10m"` for crisp coasts); sliver-free, landlocked is a no-op.
* Drainage — stream networks extracted from a DEM.
* Layers — `add\_raster` (any GeoTIFF: continuous / categorical / RGB), `add\_layer`
(any vector, auto-styled, label control), `add\_basemap`/`add\_satellite` (6 tile
styles), `add\_topography`, `add\_cities`, `add\_roads`, and curated real data:
`add\_landcover` (ESA WorldCover 10 m) + `add\_ndvi` (Sentinel-2).
* Thematic maps — the full catalogue: heat maps (`add\_heatmap`), interpolated
isopleth surfaces and labelled isolines (`interpolate\_field` →
`add\_isopleth`/`add\_contours`), dot-density (`dot\_density`), bivariate
choropleths with a 2-D legend (`bivariate`), Dorling / non-contiguous
cartograms (`cartogram`).
* Export — PNG, PDF or SVG at any DPI.

## Quick start

```python
import acadgis as agis

gdf = agis.load\_boundaries("Bangladesh", level="district")     # auto-download + cache
agis.plot(gdf, palette="spectral", title="Bangladesh — Districts")

agis.choropleth(gdf, df, value="incidence", palette="magma")   # messy names welcome

ax = agis.plot(gdf, highlight="Comilla")
agis.points(ax, survey\_df, value="value", size\_by="value", cmap="magma", legend=True)

dem = agis.load\_dem("Bagrote Valley")
agis.relief(dem, hillshade=True, ocean\_color="#cce5f0")

agis.study\_area("Bangladesh",                                  # whole layout, one call
    steps=\[("division", "Dhaka"), ("district", "Madaripur")],
    template="cascade", terrain=True)
```

## Links and attribution

* Web app: https://acadgis.com
* Documentation: https://doc.acadgis.com
* Source: https://github.com/riponcm/AcadGIS
* Paper: https://arxiv.org/abs/2607.10017
* Data: GADM (boundaries), Copernicus GLO-30 (terrain), Natural Earth and OpenStreetMap
(hydrography). Free for academic and non-commercial use — please cite the sources.
* Built with [projectmem](https://github.com/riponcm/projectmem) — the persistent
memory + workflow layer used to develop AcadGIS.

## Citation

If AcadGIS helps your research, please cite the paper (arXiv:2607.10017):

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

## License

Apache License 2.0.

