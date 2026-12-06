"""AcadGIS-Desktop — Windows Desktop Studio for Publication-Ready Academic Maps.

Built on the open-source AcadGIS Python library (Apache-2.0):
  Malo, R. C., Roy, S., & Qiu, T. (2026). AcadGIS: A Single-Import Python Package
  for Reproducible, Publication-Ready Academic Maps. arXiv:2607.10017.

Redesign Idea – K.S.Chandra, 2026, kavikondalaschandra@gmail.com
"""
from __future__ import annotations

__version__ = "3.0.0"
APP_NAME = "AcadGIS-Desktop"
LICENSE_NAME = "Apache-2.0"

SOURCE_SITE_URL = "https://acadgis.com"
SOURCE_WEBAPP_URL = "https://app.acadgis.com"
SOURCE_DOCS_URL = "https://doc.acadgis.com"
SOURCE_GITHUB_URL = "https://github.com/riponcm/AcadGIS"
SOURCE_PAPER_URL = "https://arxiv.org/abs/2607.10017"
SOURCE_DOI = "10.48550/arXiv.2607.10017"

REDESIGN_GITHUB_URL = "https://github.com/kavikondalachandra/AcadGIS-Desktop"
REDESIGN_CREDIT = "Redesign Idea – K.S.Chandra, 2026, kavikondalaschandra@gmail.com"
REDESIGN_AUTHOR = "K.S.Chandra"
REDESIGN_EMAIL = "kavikondalaschandra@gmail.com"
REDESIGN_YEAR = 2026

COLLABORATORS = [
    {
        "name": "Ripon Chandra Malo",
        "role": "Collaborator & Original AcadGIS Author",
        "email": "riponce.buet@gmail.com",
        "github": "https://github.com/riponcm/AcadGIS",
    },
    {
        "name": "K.S.Chandra",
        "role": "Desktop Redesign Lead (2026)",
        "email": "kavikondalaschandra@gmail.com",
        "github": "https://github.com/kavikondalachandra/AcadGIS-Desktop",
    },
]

SYSTEM_REQUIREMENTS = {
    "os": "Windows 10 (64-bit, v1909+) or Windows 11 (64-bit)",
    "architecture": "x64 (x86_64)",
    "cpu": "Dual-core 2.0 GHz minimum (Quad-core i5 / Ryzen 5+ recommended)",
    "ram": "4 GB minimum (8 GB+ recommended for rasters, DEM & NDVI)",
    "storage": "1.5 GB free minimum (~297 MB installer, ~1.07 GB installed + cache)",
    "display": "1280x768 minimum (1440x900+ recommended)",
    "network": "Offline for bundled countries; internet required for live GADM, basemaps, DEM, WorldCover, NDVI & OSM",
}

CITATION_APA = (
    "Malo, R. C., Roy, S., & Qiu, T. (2026). AcadGIS: A Single-Import Python "
    "Package for Reproducible, Publication-Ready Academic Maps. arXiv preprint "
    "arXiv:2607.10017. https://doi.org/10.48550/arXiv.2607.10017"
)

CITATION_BIBTEX = """@misc{malo2026acadgis,
  title         = {{AcadGIS}: A Single-Import {Python} Package for Reproducible, Publication-Ready Academic Maps},
  author        = {Malo, Ripon Chandra and Roy, Shatabdi and Qiu, Tong},
  year          = {2026},
  eprint        = {2607.10017},
  archivePrefix = {arXiv},
  primaryClass  = {cs.MS},
  doi           = {10.48550/arXiv.2607.10017},
  url           = {https://arxiv.org/abs/2607.10017}
}"""

DATA_CITATIONS = [
    {
        "name": "GADM 4.1",
        "description": "Global Administrative Areas boundary datasets (bundled samples + live download).",
        "url": "https://gadm.org",
    },
    {
        "name": "DataMeet / Survey of India",
        "description": "Official India country, state/UT, and district boundaries (MIT License).",
        "url": "https://github.com/datameet/maps",
    },
    {
        "name": "Copernicus GLO-30 DEM",
        "description": "30 m global digital elevation model via AWS Open Data.",
        "url": "https://spacedata.copernicus.eu/",
    },
    {
        "name": "ESA WorldCover 10 m",
        "description": "Global 10 m land cover classification (2020 v100 / 2021 v200).",
        "url": "https://esa-worldcover.org/",
    },
    {
        "name": "Sentinel-2 L2A (Earth Search STAC)",
        "description": "Multispectral optical imagery used for on-demand NDVI generation.",
        "url": "https://earth-search.aws.element84.com/v1",
    },
    {
        "name": "Natural Earth & OpenStreetMap",
        "description": "Global rivers, lakes, populated places, coastline & Overpass roads/waterways (ODbL).",
        "url": "https://www.naturalearthdata.com/",
    },
]


def get_metadata() -> dict:
    """Return full citation, attribution, license, and link metadata."""
    return {
        "appName": APP_NAME,
        "version": __version__,
        "license": LICENSE_NAME,
        "sourceSiteUrl": SOURCE_SITE_URL,
        "sourceWebAppUrl": SOURCE_WEBAPP_URL,
        "sourceDocsUrl": SOURCE_DOCS_URL,
        "sourceGithubUrl": SOURCE_GITHUB_URL,
        "sourcePaperUrl": SOURCE_PAPER_URL,
        "sourceDoi": SOURCE_DOI,
        "redesignGithubUrl": REDESIGN_GITHUB_URL,
        "redesignCredit": REDESIGN_CREDIT,
        "redesignAuthor": REDESIGN_AUTHOR,
        "redesignEmail": REDESIGN_EMAIL,
        "redesignYear": REDESIGN_YEAR,
        "citationApa": CITATION_APA,
        "citationBibtex": CITATION_BIBTEX,
        "dataCitations": DATA_CITATIONS,
        "collaborators": COLLABORATORS,
        "systemRequirements": SYSTEM_REQUIREMENTS,
    }
