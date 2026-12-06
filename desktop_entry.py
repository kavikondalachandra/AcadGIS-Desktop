"""PyInstaller standalone Windows executable entry point for AcadGIS-Desktop."""
import multiprocessing
from acadgis_desktop.app import main

if __name__ == "__main__":
    multiprocessing.freeze_support()
    raise SystemExit(main())
