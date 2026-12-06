# Build standalone Windows executable and Inno Setup installer for AcadGIS-Desktop
$ErrorActionPreference = "Stop"

Write-Host "1. Installing AcadGIS-Desktop package in editable/local mode..." -ForegroundColor Cyan
python -m pip install -e . --no-deps

Write-Host "2. Building standalone executable via PyInstaller..." -ForegroundColor Cyan
pyinstaller --noconfirm --clean AcadGIS-Desktop.spec

$iscc = @(
    "C:\Users\DuDu-PC\AppData\Local\Programs\Inno Setup 6\ISCC.exe",
    "C:\Program Files (x86)\Inno Setup 6\ISCC.exe",
    "C:\Program Files\Inno Setup 6\ISCC.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $iscc) {
    throw "Inno Setup 6 (ISCC.exe) not found. Install via: winget install JRSoftware.InnoSetup"
}

Write-Host "3. Building Windows Installer (.exe) via Inno Setup 6..." -ForegroundColor Cyan
& $iscc installer.iss

Write-Host "Done! Installer created under dist_installer\" -ForegroundColor Green
Get-ChildItem dist_installer
