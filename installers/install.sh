#!/usr/bin/env bash
# Regain v1.0.0 — Safe Offline Installer for Linux & macOS
# Replace BASE_URL below with your public HTTPS release URL (e.g. GitHub Releases).
set -euo pipefail

VERSION="1.0.0"
BASE_URL="${REGAIN_BASE_URL:-https://github.com/adityasonar0x-ship-it/regain/releases/download/v${VERSION}}"

OS="$(uname -s)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

case "$OS" in
  Linux)  PKG="Regain-${VERSION}-Linux.tar.gz" ;;
  Darwin) PKG="Regain-${VERSION}-macOS.tar.gz" ;;
  *) echo "Unsupported OS: $OS" >&2; exit 1 ;;
esac

echo "Downloading ${PKG} and SHA256SUMS.txt..."
curl --fail --silent --show-error --location --proto '=https' --tlsv1.2 "${BASE_URL}/${PKG}" -o "${TMP}/${PKG}"
curl --fail --silent --show-error --location --proto '=https' --tlsv1.2 "${BASE_URL}/SHA256SUMS.txt" -o "${TMP}/SHA256SUMS.txt"

echo "Verifying SHA-256 checksum..."
EXPECTED="$(grep " ${PKG}$" "${TMP}/SHA256SUMS.txt" | awk '{print $1}')"
if [[ -z "$EXPECTED" ]]; then
  echo "ERROR: Checksum entry missing for ${PKG}" >&2
  exit 1
fi
if command -v sha256sum >/dev/null 2>&1; then
  ACTUAL="$(sha256sum "${TMP}/${PKG}" | awk '{print $1}')"
else
  ACTUAL="$(shasum -a 256 "${TMP}/${PKG}" | awk '{print $1}')"
fi
if [[ "$EXPECTED" != "$ACTUAL" ]]; then
  echo "ERROR: Checksum mismatch! Aborting install." >&2
  exit 1
fi
echo "Checksum OK."

tar -xzf "${TMP}/${PKG}" -C "$TMP"
if [[ "$OS" == "Linux" ]]; then
  bash "${TMP}/Regain-Linux/install.sh"
else
  bash "${TMP}/Regain-macOS/install-macos.sh"
fi
