# Regain v1.0.0 — Safe Offline Installer for Windows PowerShell
# Replace $BaseUrl below with your public HTTPS release URL (e.g. GitHub Releases).
$ErrorActionPreference = 'Stop'
$Version = '1.0.0'
$BaseUrl = if ($env:REGAIN_BASE_URL) { $env:REGAIN_BASE_URL } else { "https://github.com/adityasonar0x-ship-it/regain/releases/download/v$Version" }
$Pkg = "Regain-$Version-Windows.zip"
$Tmp = Join-Path ([IO.Path]::GetTempPath()) ("regain_" + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $Tmp | Out-Null

try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Write-Host "Downloading $Pkg and SHA256SUMS.txt..."
    Invoke-WebRequest -Uri "$BaseUrl/$Pkg" -OutFile (Join-Path $Tmp $Pkg) -UseBasicParsing
    Invoke-WebRequest -Uri "$BaseUrl/SHA256SUMS.txt" -OutFile (Join-Path $Tmp 'SHA256SUMS.txt') -UseBasicParsing

    Write-Host "Verifying SHA-256 checksum..."
    $Line = (Get-Content (Join-Path $Tmp 'SHA256SUMS.txt') | Where-Object { $_ -match (" " + [Regex]::Escape($Pkg) + "$") } | Select-Object -First 1)
    if (-not $Line) { throw "Checksum entry missing for $Pkg" }
    $Expected = ($Line -split '\s+')[0].ToLowerInvariant()
    $Actual = (Get-FileHash -Path (Join-Path $Tmp $Pkg) -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($Expected -ne $Actual) { throw "Checksum mismatch! Aborting install." }
    Write-Host "Checksum OK." -ForegroundColor Green

    $Dest = Join-Path $env:LOCALAPPDATA 'Programs\Regain'
    if (Test-Path $Dest) { Remove-Item -Recurse -Force $Dest }
    New-Item -ItemType Directory -Path $Dest -Force | Out-Null
    Expand-Archive -Path (Join-Path $Tmp $Pkg) -DestinationPath $Tmp -Force
    Copy-Item -Recurse -Force (Join-Path $Tmp 'Regain-Windows\*') $Dest
    & (Join-Path $Dest 'Install-Desktop-Shortcut.ps1')
    Write-Host "Regain installed to $Dest" -ForegroundColor Green
} finally {
    if (Test-Path $Tmp) { Remove-Item -Recurse -Force $Tmp }
}
