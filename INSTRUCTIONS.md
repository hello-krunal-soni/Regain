# Regain v1.0.0 — Installation & Usage Instructions

This folder (`Regain-Release/`) holds everything needed to run, share, verify, and publish **Regain** across Windows, macOS, Linux, and any web browser.

---

## Folder Contents

- `downloads/`
  - `Regain-1.0.0-Windows.zip` — Windows package (`Regain.bat`, `Install-Desktop-Shortcut.ps1`, `regain.ico`, `app/`)
  - `Regain-1.0.0-macOS.zip` & `.tar.gz` — macOS `Regain.app` bundle (`regain.icns`) + `install-macos.sh`
  - `Regain-1.0.0-Linux.tar.gz` — Universal Linux package (GTK3/WebKit2GTK + browser fallback)
  - `Regain-1.0.0-all.deb` — Native Debian/Ubuntu/Mint/Pop!_OS package
  - `Regain-1.0.0-Universal.zip` — Zero-install offline web package (any OS / browser)
- `installers/`
  - `install.sh` — Safe HTTPS + SHA-256 one-line installer for Linux & macOS
  - `install.ps1` — Safe HTTPS + SHA-256 one-line installer for Windows PowerShell
- `Regain_User_Manual.pdf` — Illustrated multi-page PDF User Manual
- `README.md` — Complete User Manual README
- `PUBLISHING.md` — How to host on GitHub Releases so anyone worldwide can download via one line
- `SECURITY.md` — Security guarantees, checksum checks, and code-signing notes
- `SHA256SUMS.txt` — Cryptographic checksums for every file inside `downloads/`

---

## Quick Start by Platform

### Windows 10 / 11
1. Extract `Regain-1.0.0-Windows.zip` to a permanent folder (for example `Documents\Regain`).
2. Double-click **`Regain.bat`** — opens in a clean Edge/Chrome app window (offline, no server).
3. *(Optional)* Right-click **`Install-Desktop-Shortcut.ps1`** → **Run with PowerShell** to add a **Regain** icon to your Desktop and Start Menu. No Administrator rights needed.
4. **Verify checksum (optional):**
   ```powershell
   Get-FileHash .\Regain-1.0.0-Windows.zip -Algorithm SHA256
   ```

### macOS 11+
1. Extract `Regain-1.0.0-macOS.zip` (or `tar -xzf Regain-1.0.0-macOS.tar.gz`).
2. Run `./install-macos.sh` (copies to `~/Applications/Regain.app` without `sudo`), or drag `Regain.app` to Applications.
3. Open **Regain.app**. If macOS prompts about an unidentified developer (because this community build is not signed with a paid Apple Developer ID), right-click `Regain.app` → **Open** → **Open**.
4. **Verify checksum (optional):**
   ```bash
   shasum -a 256 Regain-1.0.0-macOS.zip
   ```

### Linux (Debian / Ubuntu / Mint / Pop!_OS)
Option A — Native `.deb` package:
```bash
sudo apt install ./Regain-1.0.0-all.deb
```
Option B — No-sudo user install (works on any Linux distro):
```bash
tar -xzf Regain-1.0.0-Linux.tar.gz
cd Regain-Linux
bash install.sh
```
Launch **Regain** from your app menu or run `regain` in terminal.
> Note: On Arch, Fedora, or minimal distros without `python3-gi` / `gir1.2-webkit2-4.1`, Regain automatically opens in Chromium/Chrome/Brave app mode.

### Universal (ChromeOS, BSD, Tablets, Any Browser)
Extract `Regain-1.0.0-Universal.zip` and open `index.html` in any modern browser. Bookmark it for instant offline use.

---

## Troubleshooting

- **No sound when timer ends:** Some browsers mute audio until the page receives a user gesture. Pressing **`Space`** to start the timer unlocks Web Audio automatically.
- **ArrowUp / ArrowDown doesn't change minutes:** By design, duration adjustment only works on the starting screen, right after a `5:00` break finishes, or after pressing **`R`** to reset.
- **3D Jungle shows `0` trees after switching platforms:** Linux native GTK stores trees in `~/.local/share/regain/forest.json`; browser mode stores trees in that browser's localStorage. Avoid clearing site data if using browser mode.
- **Resetting your forest manually (Linux native):** Close Regain and remove `~/.local/share/regain/forest.json` and `forest.backup.json`.
