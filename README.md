# Regain — User Manual (v1.0.0)

**Regain** is an ultra-lightweight, **100% offline**, zero-distraction Pomodoro aura clock paired with a hidden **3D Jungle** that grows one healthy tree for every completed focus session. Created by **Krunal Soni**.

No buttons. No clutter. No accounts. No internet required.

![Regain Demo](assets/demo.gif)

---

## Downloads (Offline Packages)

| Platform | File | Size | Notes |
| --- | --- | --- | --- |
| **Windows 10/11** | `downloads/Regain-1.0.0-Windows.zip` | ~304 KB | App-window launcher (`Regain.bat`, Edge/Chrome/Brave), `regain.ico`, optional Desktop/Start Menu shortcut script |
| **macOS 11+** | `downloads/Regain-1.0.0-macOS.zip` / `.tar.gz` | ~412 KB | `Regain.app` bundle with `regain.icns` + `install-macos.sh` |
| **Linux (Debian/Ubuntu/Mint/Pop!_OS)** | `downloads/Regain-1.0.0-all.deb` | ~221 KB | Native `.deb` installer; uses lightweight GTK3 + WebKit2GTK |
| **Linux (Universal)** | `downloads/Regain-1.0.0-Linux.tar.gz` | ~224 KB | No-sudo `install.sh` with automatic browser app-window fallback |
| **Any OS / Browser** | `downloads/Regain-1.0.0-Universal.zip` | ~220 KB | Open `index.html` offline in Chrome, Edge, Safari, Firefox, Brave, ChromeOS, or tablets |

---

## One-Line Global Terminal Install

Anyone on any Wi-Fi anywhere in the world can install **Regain** with one terminal command:

**Linux & macOS (Terminal):**
```bash
curl -fsSL https://github.com/hello-krunal-soni/Regain/releases/download/v1.0.0/install.sh | bash
```

**Windows (PowerShell):**
```powershell
irm https://github.com/hello-krunal-soni/Regain/releases/download/v1.0.0/install.ps1 | iex
```

Both installers enforce **HTTPS (TLS 1.2+)** and verify the download's **SHA-256 checksum** against `SHA256SUMS.txt` before extracting or installing anything.

---

## Keyboard Controls

### Clock Screen
| Key | Action |
| --- | --- |
| **`Space`** | First press starts the timer; subsequent presses **Pause / Resume** (clock smoothly shrinks while paused and regains full size on resume) |
| **`ArrowUp` / `ArrowDown`** | Adjust focus duration **±5 min** (`5:00`–`180:00`) — **only** at the starting screen, right after a break finishes, or after pressing `R` |
| **`R`** | Reset the timer cleanly to your chosen duration (or `5:00` if in break) |
| **`1`** | **Pure OLED Black** (`#000000` background, white clock) |
| **`2` – `9`** | 8 calm, soft aura themes with darker center filling the screen as the timer reaches `0:00` |
| **`0`** | **Pure White** (soft cool-mist center aura, black clock) |
| **`Enter`** | Open / close the hidden **3D Jungle** |
| **`F` / `F11` / Double-click** | Toggle borderless fullscreen (`Esc` exits fullscreen) |

### Hidden 3D Jungle (`Enter`)
| Input | Action |
| --- | --- |
| **Mouse Drag** / **`←` `→`** | Orbit smoothly 360° around your 3D hillside jungle |
| **Scroll Wheel** / **`↑` `↓`** | Zoom gently in or out |
| **`Enter`** / **`Escape`** | Return to the Pomodoro clock |

---

## How the 10 Themes Work
- `1` **Pure OLED Black** (white clock — zero GPU shading, maximum OLED battery savings)
- `2` **Soft Sage Mint** · `3` **Soft Morning Sky** · `4` **Soft Peach Clay** · `5` **Soft Butter Moss**
- `6` **Soft Rosewater** · `7` **Soft Periwinkle** · `8` **Soft Seafoam** · `9` **Soft Orchid** · `0` **Pure White** (black clock)

On themes `2`–`9` and `0`, the inner aura smoothly expands across the entire screen as the focus countdown reaches `0:00`, then gently recedes during the `5:00` break.

---

## How the 3D Jungle Works
- **Strictly earned:** There are no add or delete buttons. Completing **1 focus session** plants **1 healthy tree** (breaks do **not** plant trees).
- **No burnt trees:** Pressing **`R`** or closing the app mid-session never punishes you with burnt trees.
- **Height matches duration:** A `40 min` session grows a noticeably taller tree than a `30 min` session; a `5 min` session plants a small sapling.
- **Natural species:** Pines, Oaks, and Birches placed organically across an expanding 3D hillside with grass tufts, matte shrubs, blossoms, and pebbles.
- **Saved forever offline:**
  - Native Linux GTK app: `~/.local/share/regain/forest.json` (plus rolling backup `forest.backup.json`)
  - Browser / Windows / macOS mode: persistent browser `localStorage` (`regain_forest_fallback_v1`)

---

## Resource Efficiency & Privacy
- **100% offline:** Protected by a strict Content-Security-Policy (`connect-src 'none'`). Zero network requests, zero telemetry, zero ads.
- **Minimal CPU & battery:** Clock updates at **1 wakeup/sec** while running and **0 wakeups/sec** when paused. The 3D Jungle is render-on-demand (**0% CPU at rest**).

---

## Security & Verification
See [SECURITY.md](SECURITY.md) for SHA-256 verification commands and transparent notes on Windows SmartScreen / macOS Gatekeeper / code signing.

---

## License (Split License: MIT + Proprietary)
- **Source code** (`*.html`, `*.js`, `*.py`, `*.sh`, `*.bat`, `*.ps1`): **[MIT License](LICENSE)** — Copyright (c) 2026 Krunal Soni `<hello.krunal.soni@gmail.com>`.
- **Brand & official assets** (`Regain` name, app icons, PDF manual): **[Proprietary — All Rights Reserved](LICENSE-BRAND.txt)**.
- **Bundled / icon fonts:** SIL Open Font License 1.1 (`OFL-1.1`) — see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

**Contact:** hello.krunal.soni@gmail.com
