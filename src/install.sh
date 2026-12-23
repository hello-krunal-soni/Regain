#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$HOME/.local/share/applications"
BIN_DIR="$HOME/.local/bin"

mkdir -p "$APP_DIR" "$BIN_DIR" "$ROOT/assets"
chmod +x "$ROOT/run_regain.sh" "$ROOT/regain_app.py" "$ROOT/generate_icon.py"
[ -f "$ROOT/assets/NotoSerifDisplay-Regular.ttf" ] || cp /usr/share/fonts/truetype/noto/NotoSerifDisplay-Regular.ttf "$ROOT/assets/"
python3 "$ROOT/generate_icon.py"

for sz in 48 64 128 256 512; do
  dest="$HOME/.local/share/icons/hicolor/${sz}x${sz}/apps"
  mkdir -p "$dest"
  cp "$ROOT/assets/icons/regain-${sz}.png" "$dest/regain.png"
done

ln -sf "$ROOT/run_regain.sh" "$BIN_DIR/regain"

cat > "$APP_DIR/regain.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=Regain
GenericName=Pomodoro Timer
Comment=Minimal 40/5 aura Pomodoro clock
Exec=$BIN_DIR/regain
Icon=regain
Terminal=false
Categories=Utility;Clock;
StartupWMClass=regain
Keywords=pomodoro;timer;focus;clock;regain;
EOF

command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database "$APP_DIR" 2>/dev/null || true
command -v gtk-update-icon-cache >/dev/null 2>&1 && gtk-update-icon-cache -f -t "$HOME/.local/share/icons/hicolor" 2>/dev/null || true
echo "Installed Regain cleanly!"
