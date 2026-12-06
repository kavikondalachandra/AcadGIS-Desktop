# -*- mode: python ; coding: utf-8 -*-
"""PyInstaller specification for AcadGIS-Desktop Windows application."""
import pathlib
from PyInstaller.utils.hooks import collect_all, collect_data_files

block_cipher = None

datas = [
    ("acadgis/data/samples", "acadgis/data/samples"),
    ("acadgis_desktop/ui", "acadgis_desktop/ui"),
    ("brand", "brand"),
    ("LICENSE", "."),
    ("NOTICE", "."),
    ("CITATION.cff", "."),
]
binaries = []
hiddenimports = [
    "acadgis",
    "acadgis_desktop",
    "PyQt6.QtWebEngineWidgets",
    "PyQt6.QtWebEngineCore",
    "flask",
    "bcrypt",
    "pymupdf",
    "pygadm",
    "certifi",
    "requests",
    "requests_cache",
    "urllib3",
    "charset_normalizer",
    "mercantile",
    "aiohttp",
    "mapclassify",
    "rapidfuzz",
    "rioxarray",
    "contextily",
    "xyzservices",
    "pyogrio",
    "shapely",
    "geopandas",
]

for pkg in (
    "certifi",
    "requests",
    "requests_cache",
    "urllib3",
    "rasterio",
    "pyogrio",
    "pygadm",
    "contextily",
    "mercantile",
    "xyzservices",
    "mapclassify",
    "geopandas",
    "pyproj",
):
    try:
        d, b, h = collect_all(pkg)
        datas.extend(d)
        binaries.extend(b)
        hiddenimports.extend(h)
    except Exception:
        try:
            datas.extend(collect_data_files(pkg))
        except Exception:
            pass

a = Analysis(
    ["desktop_entry.py"],
    pathex=["."],
    binaries=binaries,
    datas=datas,
    hiddenimports=hiddenimports,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=["tkinter", "IPython", "jupyter"],
    win_no_prefer_redirects=False,
    win_private_assemblies=False,
    cipher=block_cipher,
    noarchive=False,
)
pyz = PYZ(a.pure, a.zipped_data, cipher=block_cipher)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name="AcadGIS-Desktop",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=False,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon="brand/png/app.ico",
)

coll = COLLECT(
    exe,
    a.binaries,
    a.zipfiles,
    a.datas,
    strip=False,
    upx=False,
    upx_exclude=[],
    name="AcadGIS-Desktop",
)
