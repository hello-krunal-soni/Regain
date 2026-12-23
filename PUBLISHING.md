# Publishing Regain Releases

This repository hosts **Regain v1.0.0** at `https://github.com/adityasonar0x-ship-it/regain`.

## Live Worldwide One-Line Install Commands

**Linux & macOS (Terminal):**
```bash
curl -fsSL https://github.com/adityasonar0x-ship-it/regain/releases/download/v1.0.0/install.sh | bash
```

**Windows (PowerShell):**
```powershell
irm https://github.com/adityasonar0x-ship-it/regain/releases/download/v1.0.0/install.ps1 | iex
```

Both scripts enforce TLS 1.2+ HTTPS and verify `SHA256SUMS.txt` before extracting or installing.

## Publishing a Future Version
1. Rebuild packages with `build_release.py` and regenerate `Regain_User_Manual.pdf`.
2. Bump the version tag (e.g. `v1.0.1`) in `installers/install.sh`, `installers/install.ps1`, `README.md`, and `SHA256SUMS.txt`.
3. Create the new release via GitHub Releases (or `gh release create v1.0.1 downloads/* SHA256SUMS.txt installers/* Regain_User_Manual.pdf`).

## Local Same-Wi-Fi Sharing Only
```bash
python3 -m http.server 8080
```
Other devices on the same Wi-Fi can open `http://<your-lan-ip>:8080/downloads/` (stop with `Ctrl+C`).
