#!/usr/bin/env python3
"""Regain — Ultra-minimal, 100% offline 40/5 Aura Pomodoro + Forever 3D Jungle.

Controls:
- Spacebar: Starts timer on first press, then toggles Pause / Resume (shrinks calmly on pause)
- ArrowUp / ArrowDown: Adjust focus duration ±5 min (only at start or after break completes)
- R: Reset timer cleanly (never creates any burnt tree)
- Keys 1–9, 0: Switch across 10 themes (1=True OLED Black, 0=Pure White, 2–9=Soft Aura)
- Enter: Toggle hidden 3D Jungle page (Escape closes Jungle)
- F / F11 / Double-click: Toggle fullscreen

Forest persistence (`~/.local/share/regain/forest.json`):
- Strictly append-only forever storage (atomic write + backup).
- Completing a focus session plants 1 healthy living tree scaled by session duration.
- Breaks do NOT plant trees.
- Quitting or pressing R never creates burnt trees.
"""

from __future__ import annotations

import json
import os
import shutil
import signal
import sys
import time
import uuid
from pathlib import Path

import gi
gi.require_version("Gtk", "3.0")
gi.require_version("Gdk", "3.0")
gi.require_version("WebKit2", "4.1")
from gi.repository import Gdk, GLib, Gtk, WebKit2  # noqa: E402

ROOT = Path(__file__).resolve().parent
INDEX_HTML = ROOT / "index.html"
ICON_PATH = ROOT / "assets" / "icons" / "regain-256.png"
DATA_DIR = Path.home() / ".local" / "share" / "regain"
FOREST_FILE = DATA_DIR / "forest.json"


class ForestStore:
    """Append-only, forever persistent offline healthy-tree storage."""

    def __init__(self, path: Path = FOREST_FILE):
        self.path = path
        self.backup = path.with_suffix(".backup.json")
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.data = self._load()

    def _load(self) -> dict:
        for candidate in (self.path, self.backup):
            if candidate.exists():
                try:
                    raw = json.loads(candidate.read_text(encoding="utf-8"))
                    if isinstance(raw, dict) and isinstance(raw.get("trees"), list):
                        # Keep only healthy trees (burnt-tree mechanic removed)
                        raw["trees"] = [t for t in raw["trees"] if isinstance(t, dict) and t.get("status", "alive") != "burnt"]
                        return {"version": 2, "trees": raw["trees"]}
                except Exception:
                    continue
        return {"version": 2, "trees": []}

    def _save(self) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        if self.path.exists():
            try:
                shutil.copy2(self.path, self.backup)
            except Exception:
                pass
        tmp = self.path.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(self.data, ensure_ascii=False, indent=2), encoding="utf-8")
        os.replace(tmp, self.path)

    def complete_session(self, duration_min: int = 40, seed: int = 12345) -> None:
        tree = {
            "id": f"t_{uuid.uuid4().hex[:10]}",
            "durationMin": max(5, min(180, int(duration_min))),
            "seed": int(seed),
            "ts": int(time.time() * 1000),
        }
        self.data["trees"].append(tree)
        self._save()

    def public_trees(self) -> list:
        return list(self.data.get("trees", []))


class RegainWindow(Gtk.ApplicationWindow):
    def __init__(self, app: Gtk.Application, store: ForestStore):
        super().__init__(application=app, title="Regain")
        self.store = store
        self.set_default_size(1200, 760)
        self.set_size_request(360, 300)
        self.set_position(Gtk.WindowPosition.CENTER)
        self._is_fullscreen = False

        if ICON_PATH.exists():
            self.set_icon_from_file(str(ICON_PATH))

        bg = Gdk.RGBA(0.0, 0.0, 0.0, 1.0)
        cache_dir = Path.home() / ".cache" / "regain"
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        cache_dir.mkdir(parents=True, exist_ok=True)

        wdata = WebKit2.WebsiteDataManager(
            base_data_directory=str(DATA_DIR / "webkit"),
            base_cache_directory=str(cache_dir),
        )
        ctx = WebKit2.WebContext.new_with_website_data_manager(wdata)

        ucm = WebKit2.UserContentManager()
        ucm.register_script_message_handler("regain")
        ucm.connect("script-message-received::regain", self._on_js_msg)

        settings = WebKit2.Settings()
        settings.set_enable_javascript(True)
        settings.set_enable_webaudio(True)
        settings.set_enable_html5_local_storage(True)
        settings.set_enable_hyperlink_auditing(False)
        settings.set_enable_dns_prefetching(False)
        settings.set_hardware_acceleration_policy(WebKit2.HardwareAccelerationPolicy.ON_DEMAND)

        self.webview = WebKit2.WebView(web_context=ctx, user_content_manager=ucm, settings=settings)
        self.webview.set_background_color(bg)

        self.add(self.webview)
        self.connect("key-press-event", self._on_key_press)
        self.connect("window-state-event", self._on_window_state)

        self.webview.load_uri(INDEX_HTML.as_uri())
        self.show_all()
        self.webview.grab_focus()

    def _send_forest(self):
        payload = json.dumps(self.store.public_trees(), ensure_ascii=False)
        js = f"window.__regainForestLoaded && window.__regainForestLoaded({payload});"
        self.webview.run_javascript(js, None, None, None)

    def _on_js_msg(self, _ucm, result):
        try:
            raw = result.get_js_value().to_string()
            if raw == "toggle_fullscreen":
                self.toggle_fullscreen()
                return
            msg = json.loads(raw)
            cmd = msg.get("cmd")
            if cmd == "get_forest":
                self._send_forest()
            elif cmd == "complete_session":
                self.store.complete_session(msg.get("durationMin", 40), msg.get("seed", 1))
                self._send_forest()
        except Exception:
            pass

    def toggle_fullscreen(self):
        if self._is_fullscreen:
            self.unfullscreen()
        else:
            self.fullscreen()

    def _on_window_state(self, _win, event):
        self._is_fullscreen = bool(event.new_window_state & Gdk.WindowState.FULLSCREEN)
        return False

    def _on_key_press(self, _win, event):
        if event.keyval == Gdk.KEY_F11:
            self.toggle_fullscreen()
            return True
        if event.keyval == Gdk.KEY_Escape and self._is_fullscreen:
            self.unfullscreen()
            return True
        return False


class RegainApp(Gtk.Application):
    def __init__(self):
        super().__init__(application_id="com.aditya.regain", flags=0)
        self.store = ForestStore()
        self.win: RegainWindow | None = None

    def do_activate(self):
        if self.win is None:
            self.win = RegainWindow(self, self.store)
        self.win.present()


def main():
    GLib.set_prgname("regain")
    GLib.set_application_name("Regain")
    signal.signal(signal.SIGINT, signal.SIG_DFL)
    app = RegainApp()
    raise SystemExit(app.run(sys.argv))


if __name__ == "__main__":
    main()
