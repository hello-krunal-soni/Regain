/* ═══════════════════════════════════════════════════════════════
   Regain — Lightweight Offline Expansive 3D Natural Jungle
   - Zero external dependencies, 100% offline, 0% CPU at rest
   - Wide lush rolling hillside island with Pine, Oak, Birch & ferns
   - Healthy trees only — height scales directly with session duration
   ═══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mixHex(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const r = clamp(Math.round(lerp((pa >> 16) & 255, (pb >> 16) & 255, t)), 0, 255);
    const g = clamp(Math.round(lerp((pa >> 8) & 255,  (pb >> 8) & 255,  t)), 0, 255);
    const bl = clamp(Math.round(lerp(pa & 255,        pb & 255,         t)), 0, 255);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${bl.toString(16).padStart(2, '0')}`;
  }

  // Expansive rolling jungle terrain
  function hillY(x, z, R) {
    const d = Math.min(1.0, Math.hypot(x, z) / Math.max(1, R));
    const dome = Math.cos(d * Math.PI * 0.5) * 2.15;
    const ripple = (Math.sin(x * 0.20 + 0.5) * Math.cos(z * 0.19 - 0.3) * 0.48
                  + Math.sin(x * 0.11 - z * 0.14) * 0.34) * (1 - d * d);
    return dome + ripple;
  }

  class Forest3D {
    constructor(canvas, countEl) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.countEl = countEl;
      this.trees = [];
      this.placed = [];
      this.details = [];
      this.islandR = 13.5;

      this.yaw = 0.52;
      this.pitch = 0.36;
      this.dist = 23.0;
      this.dragging = false;
      this.lastX = 0;
      this.lastY = 0;
      this.velYaw = 0;
      this.rafId = null;
      this.active = false;

      this._bindEvents();
    }

    setTrees(trees) {
      this.trees = Array.isArray(trees) ? trees : [];
      this._layoutWorld();
      this._updateCount();
      if (this.active) this.render();
    }

    _updateCount() {
      if (this.countEl) this.countEl.textContent = String(this.trees.length);
    }

    _layoutWorld() {
      const n = this.trees.length;
      // Much bigger expansive jungle island!
      this.islandR = Math.max(13.5, Math.min(42, 12.2 + Math.sqrt(Math.max(1, n)) * 2.0));
      this.placed = [];

      const golden = 2.399963229728653;
      const maxSpread = this.islandR * 0.80;

      this.trees.forEach((tr, i) => {
        const rng = mulberry32((tr.seed || (i * 9973 + 17)) ^ (i * 2654435761));
        const dur = Math.max(5, Number(tr.durationMin || 40));
        // Clear height scaling: 30m = 1.0 (normal) | 40m = 1.30 (visibly taller!) | 60m = 1.82
        const hScale = clamp(0.42 + Math.pow(dur / 30, 1.08) * 0.58, 0.52, 2.55);

        let x = 0, z = 0;
        if (n === 1) {
          x = 0; z = 0;
        } else {
          const frac = (i + 0.65) / (n + 0.15);
          const rad = Math.sqrt(frac) * maxSpread;
          const ang = i * golden + (rng() - 0.5) * 0.30;
          x = Math.cos(ang) * rad + (rng() - 0.5) * 0.7;
          z = Math.sin(ang) * rad + (rng() - 0.5) * 0.7;
        }
        const y = hillY(x, z, this.islandR);
        const sp = rng();
        const species = sp < 0.44 ? 'pine' : (sp < 0.82 ? 'oak' : 'birch');
        const tint = rng();
        const lean = (rng() - 0.5) * 0.06;
        const twist = rng() * Math.PI * 2;
        const puffSeeds = Array.from({ length: 12 }, () => [rng(), rng(), rng()]);
        this.placed.push({ ...tr, x, y, z, hScale, species, tint, lean, twist, puffSeeds });
      });

      // Rich subtle meadow texture: soft grass tufts, mossy bushes, pebbles & wildflowers
      const drng = mulberry32(789123);
      this.details = [];
      const dCount = Math.min(180, Math.round(90 + this.islandR * 2.5));
      for (let i = 0; i < dCount; i++) {
        const ang = drng() * Math.PI * 2;
        const rad = Math.sqrt(drng()) * this.islandR * 0.90;
        const x = Math.cos(ang) * rad;
        const z = Math.sin(ang) * rad;
        const y = hillY(x, z, this.islandR);
        const rKind = drng();
        this.details.push({
          x, y, z,
          kind: rKind < 0.64 ? 'grass' : (rKind < 0.80 ? 'bush' : (rKind < 0.92 ? 'flower' : 'stone')),
          size: 0.75 + drng() * 0.75,
          tint: drng(),
        });
      }

      // Wide cinematic framing so the entire expansive jungle island breathes cleanly
      this.dist = clamp(15.5 + this.islandR * 1.15, 31, 68);
    }

    open() {
      this.active = true;
      this.resize();
    }

    close() {
      this.active = false;
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    nudgeOrbit(dyaw = 0, ddist = 0) {
      this.yaw += dyaw;
      this.dist = clamp(this.dist + ddist, 10, 74);
      this.render();
    }

    resize() {
      if (!this.active) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.vw = window.innerWidth;
      this.vh = window.innerHeight;
      this.canvas.width = Math.max(1, Math.round(this.vw * dpr));
      this.canvas.height = Math.max(1, Math.round(this.vh * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.render();
    }

    _bindEvents() {
      this.canvas.addEventListener('pointerdown', (e) => {
        if (!this.active) return;
        this.dragging = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.velYaw = 0;
        this.canvas.setPointerCapture?.(e.pointerId);
      });
      this.canvas.addEventListener('pointermove', (e) => {
        if (!this.dragging || !this.active) return;
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.yaw += dx * 0.0065;
        this.pitch = clamp(this.pitch + dy * 0.0050, 0.14, 0.94);
        this.velYaw = dx * 0.0026;
        this.render();
      });
      const endDrag = () => {
        if (!this.dragging) return;
        this.dragging = false;
        if (Math.abs(this.velYaw) > 0.0012) this._startInertia();
      };
      this.canvas.addEventListener('pointerup', endDrag);
      this.canvas.addEventListener('pointercancel', endDrag);
      this.canvas.addEventListener('wheel', (e) => {
        if (!this.active) return;
        e.preventDefault();
        this.dist = clamp(this.dist + e.deltaY * 0.025, 10, 74);
        this.render();
      }, { passive: false });
    }

    _startInertia() {
      if (this.rafId !== null) return;
      const step = () => {
        if (!this.active || this.dragging || Math.abs(this.velYaw) < 0.0005) {
          this.rafId = null;
          return;
        }
        this.yaw += this.velYaw;
        this.velYaw *= 0.90;
        this.render();
        this.rafId = requestAnimationFrame(step);
      };
      this.rafId = requestAnimationFrame(step);
    }

    _project(wx, wy, wz) {
      const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
      const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
      const rx = wx * cy - wz * sy;
      const rz = wx * sy + wz * cy;
      const ry = (wy - 1.55) * cp - rz * sp;
      const cz = (wy - 1.55) * sp + rz * cp + this.dist;
      if (cz <= 0.6) return null;
      const focal = Math.min(this.vw, this.vh) * 1.15;
      return {
        x: this.vw * 0.5 + (rx * focal) / cz,
        y: this.vh * 0.64 - (ry * focal) / cz,
        z: cz,
        s: focal / cz,
      };
    }

    _drawSky(ctx, w, h) {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0.00, '#c2ded8');
      sky.addColorStop(0.38, '#dfede5');
      sky.addColorStop(0.68, '#f1f1e5');
      sky.addColorStop(1.00, '#d2e0d1');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      const sun = ctx.createRadialGradient(w * 0.74, h * 0.20, 10, w * 0.74, h * 0.20, Math.max(w, h) * 0.46);
      sun.addColorStop(0.00, 'rgba(255, 251, 236, 0.90)');
      sun.addColorStop(0.35, 'rgba(255, 245, 222, 0.30)');
      sun.addColorStop(1.00, 'rgba(255, 245, 222, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);

      // Layered misty jungle mountain ranges stretching horizon-to-horizon
      const ridge = (baseY, amp, freq, ph, col) => {
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 22) {
          const nx = x / w;
          const y = baseY - (Math.sin(nx * freq + ph) * 0.52 + Math.cos(nx * freq * 1.9 + ph * 1.3) * 0.32 + 0.35) * amp;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = col;
        ctx.fill();
      };
      ridge(h * 0.58, h * 0.12, 4.6, this.yaw * 0.30 + 0.6, 'rgba(148, 179, 169, 0.38)');
      ridge(h * 0.66, h * 0.095, 6.2, this.yaw * 0.52 + 1.9, 'rgba(116, 152, 134, 0.38)');
      ridge(h * 0.74, h * 0.075, 8.4, this.yaw * 0.78 + 3.2, 'rgba(90, 128, 108, 0.30)');
    }

    _drawIsland(ctx) {
      const R = this.islandR;
      const segs = 48;
      const rings = 12;

      const shP = this._project(0, -1.5, 0);
      if (shP) {
        const sr = R * shP.s * 1.08;
        const ry = sr * clamp(Math.sin(this.pitch) * 0.85, 0.18, 0.65);
        const sg = ctx.createRadialGradient(shP.x, shP.y, sr * 0.08, shP.x, shP.y, sr);
        sg.addColorStop(0, 'rgba(42, 68, 52, 0.28)');
        sg.addColorStop(1, 'rgba(42, 68, 52, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.ellipse(shP.x, shP.y, sr, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const rimPts = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const x = Math.cos(a) * R;
        const z = Math.sin(a) * R;
        rimPts.push({ pTop: this._project(x, hillY(x, z, R), z), pBot: this._project(x * 0.985, -0.95, z * 0.985), a });
      }
      const earthFaces = [];
      for (let i = 0; i < segs; i++) {
        const c0 = rimPts[i];
        const c1 = rimPts[(i + 1) % segs];
        if (!c0.pTop || !c1.pTop || !c0.pBot || !c1.pBot) continue;
        const ma = c0.a + (Math.PI / segs) + this.yaw;
        const sunDot = clamp(Math.cos(ma - 0.5) * 0.5 + 0.5, 0, 1);
        earthFaces.push({
          pts: [c0.pTop, c1.pTop, c1.pBot, c0.pBot],
          z: (c0.pTop.z + c1.pTop.z) * 0.5,
          col: mixHex('#564538', '#8d745c', sunDot * 0.85),
        });
      }
      earthFaces.sort((a, b) => b.z - a.z);
      for (const f of earthFaces) {
        ctx.beginPath();
        ctx.moveTo(f.pts[0].x, f.pts[0].y);
        ctx.lineTo(f.pts[1].x, f.pts[1].y);
        ctx.lineTo(f.pts[2].x, f.pts[2].y);
        ctx.lineTo(f.pts[3].x, f.pts[3].y);
        ctx.closePath();
        ctx.fillStyle = f.col;
        ctx.fill();
        ctx.strokeStyle = f.col;
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }

      const grassFaces = [];
      for (let ri = 0; ri < rings; ri++) {
        const r0 = (ri / rings) * R;
        const r1 = ((ri + 1) / rings) * R;
        for (let si = 0; si < segs; si++) {
          const a0 = (si / segs) * Math.PI * 2;
          const a1 = ((si + 1) / segs) * Math.PI * 2;
          const wPts = [
            [Math.cos(a0) * r0, Math.sin(a0) * r0],
            [Math.cos(a1) * r0, Math.sin(a1) * r0],
            [Math.cos(a1) * r1, Math.sin(a1) * r1],
            [Math.cos(a0) * r1, Math.sin(a0) * r1],
          ].map(([x, z]) => [x, hillY(x, z, R), z]);
          const pr = wPts.map(([x, y, z]) => this._project(x, y, z));
          if (pr.some((p) => !p)) continue;

          const cx = (wPts[0][0] + wPts[2][0]) * 0.5;
          const cz = (wPts[0][2] + wPts[2][2]) * 0.5;
          const eps = 0.35;
          const hx = (hillY(cx + eps, cz, R) - hillY(cx - eps, cz, R)) / (2 * eps);
          const hz = (hillY(cx, cz + eps, R) - hillY(cx, cz - eps, R)) / (2 * eps);
          const nx = -hx, ny = 1, nz = -hz;
          const nl = Math.hypot(nx, ny, nz) || 1;
          const sunDot = clamp((nx * 0.55 + ny * 0.75 + nz * -0.35) / nl, 0, 1);

          const col = mixHex('#447548', '#9ec67b', clamp(sunDot * 0.94 - (ri / rings) * 0.22 + 0.08, 0, 1));
          grassFaces.push({
            pr,
            z: (pr[0].z + pr[1].z + pr[2].z + pr[3].z) * 0.25,
            col,
          });
        }
      }
      grassFaces.sort((a, b) => b.z - a.z);
      for (const f of grassFaces) {
        ctx.beginPath();
        ctx.moveTo(f.pr[0].x, f.pr[0].y);
        ctx.lineTo(f.pr[1].x, f.pr[1].y);
        ctx.lineTo(f.pr[2].x, f.pr[2].y);
        ctx.lineTo(f.pr[3].x, f.pr[3].y);
        ctx.closePath();
        ctx.fillStyle = f.col;
        ctx.fill();
        ctx.strokeStyle = f.col;
        ctx.lineWidth = 0.65;
        ctx.stroke();
      }
    }

    _drawDetail(ctx, d, p) {
      const s = p.s * d.size;
      if (d.kind === 'grass') {
        ctx.strokeStyle = mixHex('#4e8050', '#79aa62', d.tint);
        ctx.lineWidth = Math.max(0.8, s * 0.025);
        ctx.lineCap = 'round';
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - s * 0.06, p.y - s * 0.13);
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + s * 0.01, p.y - s * 0.15);
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + s * 0.065, p.y - s * 0.11);
        ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (d.kind === 'bush') {
        const br = Math.max(2.6, s * 0.23);
        // Matte 3-tuft natural shrub (no glossy olive dot!)
        const dark = mixHex('#2b5c38', '#386e42', d.tint);
        const lit = mixHex('#4f8a52', '#6ea35f', d.tint);
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.arc(p.x - br * 0.55, p.y - br * 0.20, br * 0.62, 0, Math.PI * 2);
        ctx.arc(p.x + br * 0.52, p.y - br * 0.16, br * 0.56, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = lit;
        ctx.beginPath();
        ctx.arc(p.x + br * 0.05, p.y - br * 0.44, br * 0.68, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.kind === 'flower') {
        ctx.fillStyle = d.tint < 0.5 ? 'rgba(255, 251, 234, 0.80)' : 'rgba(250, 224, 234, 0.76)';
        ctx.beginPath();
        ctx.arc(p.x, p.y - s * 0.06, Math.max(1.1, s * 0.048), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(154, 161, 152, 0.72)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, Math.max(1.6, s * 0.12), Math.max(1.0, s * 0.065), 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawPine(ctx, t, baseP) {
      const s = baseP.s;
      const h = 3.8 * t.hScale;
      const topP = this._project(t.x + t.lean * h, t.y + h, t.z);
      if (!topP) return;

      ctx.fillStyle = 'rgba(24, 52, 32, 0.22)';
      ctx.beginPath();
      ctx.ellipse(baseP.x - s * 0.42 * t.hScale, baseP.y + s * 0.04, s * 0.94 * t.hScale, s * 0.34 * t.hScale * clamp(Math.sin(this.pitch) * 1.45, 0.42, 1), -0.18, 0, Math.PI * 2);
      ctx.fill();

      const trunkTop = this._project(t.x + t.lean * h * 0.36, t.y + h * 0.34, t.z);
      if (trunkTop) {
        const tw = Math.max(2.2, s * 0.145 * Math.pow(t.hScale, 0.65));
        ctx.beginPath();
        ctx.moveTo(baseP.x - tw, baseP.y);
        ctx.lineTo(baseP.x + tw, baseP.y);
        ctx.lineTo(trunkTop.x + tw * 0.56, trunkTop.y);
        ctx.lineTo(trunkTop.x - tw * 0.56, trunkTop.y);
        ctx.closePath();
        ctx.fillStyle = '#5e4433';
        ctx.fill();
      }

      const darkBase = mixHex('#1f4f34', '#275c40', t.tint);
      const midBase  = mixHex('#35784f', '#448c5d', t.tint);
      const litBase  = mixHex('#6eb072', '#82bf78', t.tint);

      for (let li = 0; li < 5; li++) {
        const f = li / 4;
        const ly0 = t.y + h * (0.19 + f * 0.55);
        const ly1 = t.y + h * (0.49 + f * 0.53);
        const rad = (1.12 - f * 0.60) * Math.pow(t.hScale, 0.72) * (0.94 + t.puffSeeds[li][0] * 0.14);
        const pBot = this._project(t.x + t.lean * (ly0 - t.y), ly0, t.z);
        const pTop = this._project(t.x + t.lean * (ly1 - t.y), ly1, t.z);
        if (!pBot || !pTop) continue;
        const wPx = rad * pBot.s;
        const droop = wPx * 0.22;

        ctx.beginPath();
        ctx.moveTo(pTop.x, pTop.y);
        ctx.quadraticCurveTo(pBot.x - wPx * 0.66, lerp(pTop.y, pBot.y, 0.62), pBot.x - wPx, pBot.y + droop * 0.35);
        ctx.quadraticCurveTo(pBot.x - wPx * 0.26, pBot.y + droop, pBot.x + wPx * 0.08, pBot.y + droop * 0.85);
        ctx.closePath();
        ctx.fillStyle = mixHex(darkBase, midBase, f * 0.45);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(pTop.x, pTop.y);
        ctx.quadraticCurveTo(pBot.x + wPx * 0.66, lerp(pTop.y, pBot.y, 0.60), pBot.x + wPx, pBot.y + droop * 0.32);
        ctx.quadraticCurveTo(pBot.x + wPx * 0.46, pBot.y + droop * 0.90, pBot.x + wPx * 0.04, pBot.y + droop * 0.86);
        ctx.closePath();
        ctx.fillStyle = mixHex(midBase, litBase, 0.42 + f * 0.48);
        ctx.fill();
      }
    }

    _drawOak(ctx, t, baseP) {
      const s = baseP.s;
      const h = 3.45 * t.hScale;
      const crownY = t.y + h * 0.68;
      const cP = this._project(t.x + t.lean * h * 0.68, crownY, t.z);
      if (!cP) return;

      ctx.fillStyle = 'rgba(24, 52, 32, 0.22)';
      ctx.beginPath();
      ctx.ellipse(baseP.x - s * 0.48 * t.hScale, baseP.y + s * 0.04, s * 1.15 * t.hScale, s * 0.42 * t.hScale * clamp(Math.sin(this.pitch) * 1.4, 0.42, 1), -0.15, 0, Math.PI * 2);
      ctx.fill();

      const tw = Math.max(2.6, s * 0.17 * Math.pow(t.hScale, 0.65));
      ctx.beginPath();
      ctx.moveTo(baseP.x - tw * 1.15, baseP.y);
      ctx.lineTo(baseP.x + tw * 1.15, baseP.y);
      ctx.lineTo(cP.x + tw * 0.56, cP.y + s * 0.24 * t.hScale);
      ctx.lineTo(cP.x - tw * 0.56, cP.y + s * 0.24 * t.hScale);
      ctx.closePath();
      ctx.fillStyle = '#684c38';
      ctx.fill();

      const lobes = [
        [0, 0.24, 0, 0.90, 0.72],
        [-0.60, -0.02, 0.22, 0.68, 0.38],
        [0.60, 0.06, -0.18, 0.70, 0.92],
        [0.12, -0.16, 0.56, 0.62, 0.56],
        [-0.18, -0.12, -0.56, 0.62, 0.46],
        [0.34, 0.40, 0.28, 0.56, 0.98],
        [-0.34, 0.34, -0.24, 0.54, 0.64],
      ];
      const darkCol = mixHex('#285c37', '#336b3c', t.tint);
      const litCol  = mixHex('#82bd6e', '#a1d179', t.tint);
      const scaleF = Math.pow(t.hScale, 0.78);
      const ct = Math.cos(t.twist), st = Math.sin(t.twist);

      const projLobes = lobes.map(([ox, oy, oz, rad, light], idx) => {
        const rx = (ox * ct - oz * st) * scaleF;
        const rz = (ox * st + oz * ct) * scaleF;
        const p = this._project(t.x + t.lean * h * 0.68 + rx, crownY + oy * scaleF, t.z + rz);
        return p ? { p, r: rad * scaleF * p.s * (0.9 + t.puffSeeds[idx][1] * 0.20), light } : null;
      }).filter(Boolean).sort((a, b) => b.p.z - a.p.z);

      for (const lb of projLobes) {
        const g = ctx.createRadialGradient(lb.p.x + lb.r * 0.30, lb.p.y - lb.r * 0.30, lb.r * 0.08, lb.p.x, lb.p.y, lb.r);
        g.addColorStop(0, mixHex(darkCol, litCol, clamp(lb.light + 0.16, 0, 1)));
        g.addColorStop(0.68, mixHex(darkCol, litCol, lb.light * 0.56));
        g.addColorStop(1, darkCol);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lb.p.x, lb.p.y, lb.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawBirch(ctx, t, baseP) {
      const s = baseP.s;
      const h = 3.95 * t.hScale;
      const topP = this._project(t.x + t.lean * h, t.y + h, t.z);
      const midP = this._project(t.x + t.lean * h * 0.5, t.y + h * 0.55, t.z);
      if (!topP || !midP) return;

      ctx.fillStyle = 'rgba(24, 52, 32, 0.20)';
      ctx.beginPath();
      ctx.ellipse(baseP.x - s * 0.34 * t.hScale, baseP.y + s * 0.04, s * 0.68 * t.hScale, s * 0.28 * t.hScale * clamp(Math.sin(this.pitch) * 1.4, 0.42, 1), -0.18, 0, Math.PI * 2);
      ctx.fill();

      const tw = Math.max(2.0, s * 0.115 * Math.pow(t.hScale, 0.6));
      ctx.beginPath();
      ctx.moveTo(baseP.x - tw, baseP.y);
      ctx.lineTo(baseP.x + tw, baseP.y);
      ctx.lineTo(midP.x + tw * 0.5, midP.y);
      ctx.lineTo(midP.x - tw * 0.5, midP.y);
      ctx.closePath();
      ctx.fillStyle = '#ebe4d8';
      ctx.fill();

      const darkCol = mixHex('#437a52', '#5b8a4b', t.tint);
      const litCol  = mixHex('#9bd182', '#c8d67e', t.tint);
      const cw = s * 0.64 * Math.pow(t.hScale, 0.72);
      const ch = Math.max(16, midP.y - topP.y) * 1.25;
      const cy = midP.y - ch * 0.34;
      const g = ctx.createRadialGradient(midP.x + cw * 0.32, cy - ch * 0.16, cw * 0.08, midP.x, cy, Math.max(cw, ch * 0.56));
      g.addColorStop(0, litCol);
      g.addColorStop(0.65, mixHex(darkCol, litCol, 0.48));
      g.addColorStop(1, darkCol);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(midP.x, cy, cw, ch * 0.54, t.lean * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    render() {
      if (!this.active || !this.vw || !this.vh) return;
      const ctx = this.ctx;
      this._drawSky(ctx, this.vw, this.vh);
      this._drawIsland(ctx);

      // Draw gentle meadow details first (grass, flowers, pebbles) and sort low bushes/trees by depth
      const items = [];
      for (let i = 0; i < this.details.length; i++) {
        const d = this.details[i];
        const p = this._project(d.x, d.y, d.z);
        if (!p) continue;
        if (d.kind === 'bush') items.push({ kind: 'bush', d, p });
        else this._drawDetail(ctx, d, p);
      }
      for (let i = 0; i < this.placed.length; i++) {
        const t = this.placed[i];
        const p = this._project(t.x, t.y, t.z);
        if (p) items.push({ kind: 'tree', t, p });
      }
      items.sort((a, b) => b.p.z - a.p.z);

      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (it.kind === 'bush') {
          this._drawDetail(ctx, it.d, it.p);
        } else {
          const { t, p } = it;
          if (t.species === 'pine') this._drawPine(ctx, t, p);
          else if (t.species === 'birch') this._drawBirch(ctx, t, p);
          else this._drawOak(ctx, t, p);
        }
      }
    }
  }

  window.RegainForest3D = Forest3D;
})();
