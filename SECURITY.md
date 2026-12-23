# Security & Trust Architecture — Regain v1.0.0

## Why Regain Is Safe by Design
- **No unsigned compiled native executables (`.exe` / Mach-O):** All packages use plain, human-readable HTML, CSS, JavaScript, Python, and short shell/batch launchers that any user or antivirus scanner can inspect directly.
- **100% offline enforced by Content-Security-Policy:** `index.html` ships with:
  ```
  default-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'none'; img-src 'self' data:; font-src 'self' data:;
  ```
  The app cannot make network requests, phone home, download scripts, or send telemetry.
- **No admin / root privileges required** (except optional `.deb` system install): User installs live cleanly inside `%LOCALAPPDATA%\Programs\Regain` (Windows), `~/Applications/Regain.app` (macOS), or `~/.local/share/regain-app` (Linux).
- **WebKit hardening on Linux:** DNS prefetching and hyperlink auditing are disabled.
- **Verified downloads:** `installers/install.sh` and `installers/install.ps1` enforce HTTPS (TLS 1.2+) and compare every downloaded archive against `SHA256SUMS.txt`, aborting immediately on mismatch.
- **No obfuscation, no packed binaries, no background daemons, no startup persistence.**

---

## Honest Note on OS Warnings (Windows SmartScreen & macOS Gatekeeper)

No free/local build can automatically bypass operating-system reputation checks — and **Regain never advises users to disable antivirus or bypass OS security tools**.

If you want **zero SmartScreen / Gatekeeper prompts** for thousands of public users worldwide, the official vendor-sanctioned steps are:
1. **Windows:** Sign releases with an **Authenticode Code Signing Certificate** (e.g., Azure Trusted Signing or an OV/EV certificate from a trusted CA). Reputation also builds automatically over time as verified downloads occur.
2. **macOS:** Join the **Apple Developer Program**, sign `Regain.app` with `codesign --options runtime`, and submit to Apple's `notarytool` for official **Notarization**.
3. **Linux:** Publish through signed APT/PPA repositories, Flathub (Flatpak), or Snapcraft, or sign `SHA256SUMS.txt` with your personal GPG key.

---

## Verify Package Integrity Manually

Check the output against `SHA256SUMS.txt`:

- **Linux:** `sha256sum -c SHA256SUMS.txt` (run from inside `downloads/` using `../SHA256SUMS.txt`)
- **macOS:** `shasum -a 256 Regain-1.0.0-macOS.zip`
- **Windows:** `Get-FileHash .\Regain-1.0.0-Windows.zip -Algorithm SHA256`

---

## Security Contact
To report a security issue or request permission for brand/asset reuse, email: **hello.krunal.soni@gmail.com**
