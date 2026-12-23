#!/usr/bin/env python3
"""Generate a high-contrast green glassy iOS-style squircle icon with bold Times New Roman 'Regain'."""

from pathlib import Path
import math
import cairo
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent
ICONS = ROOT / "assets" / "icons"
FONT_BOLD = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"


def superellipse_path(ctx, cx, cy, rx, ry, n=5.0, steps=480):
    ctx.new_path()
    for i in range(steps + 1):
        t = (2.0 * math.pi * i) / steps
        ct, st = math.cos(t), math.sin(t)
        x = cx + rx * (abs(ct) ** (2.0 / n)) * (1.0 if ct >= 0 else -1.0)
        y = cy + ry * (abs(st) ** (2.0 / n)) * (1.0 if st >= 0 else -1.0)
        ctx.move_to(x, y) if i == 0 else ctx.line_to(x, y)
    ctx.close_path()


def new_cairo(size):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, size, size)
    c = cairo.Context(s)
    c.set_antialias(cairo.ANTIALIAS_BEST)
    return s, c


def to_pil(s):
    return Image.frombuffer("RGBA", (s.get_width(), s.get_height()), s.get_data(), "raw", "BGRA", 0, 1).copy()


def build_icon(size=2048):
    cx = cy = size / 2.0

    # 1. Deeper, richer emerald-jade liquid glass gradient for dramatic high-contrast legibility
    bg_s, ctx = new_cairo(size)
    g = cairo.LinearGradient(size * 0.14, 0, size * 0.86, size)
    g.add_color_stop_rgba(0.00, 0.08, 0.50, 0.32, 1.0)  # vivid glassy emerald (#148052)
    g.add_color_stop_rgba(0.48, 0.03, 0.33, 0.21, 1.0)  # deep jade glass (#085436)
    g.add_color_stop_rgba(1.00, 0.01, 0.15, 0.10, 1.0)  # rich dark pine (#03261A)
    ctx.set_source(g)
    ctx.paint()

    # Subtle glowing emerald center core refraction
    glow = cairo.RadialGradient(cx, cy + size * 0.12, size * 0.04, cx, cy, size * 0.56)
    glow.add_color_stop_rgba(0.0, 0.16, 0.72, 0.48, 0.40)
    glow.add_color_stop_rgba(0.6, 0.05, 0.44, 0.28, 0.14)
    glow.add_color_stop_rgba(1.0, 0.0, 0.0, 0.0, 0.0)
    ctx.set_source(glow)
    ctx.paint()

    # Glossy top curved liquid-glass reflection (subtle enough to keep white text super crisp!)
    sheen_s, sc = new_cairo(size)
    sc.arc(cx, -size * 0.26, size * 0.82, 0, math.tau)
    sh_grad = cairo.LinearGradient(0, size * 0.04, 0, size * 0.44)
    sh_grad.add_color_stop_rgba(0.0, 1.0, 1.0, 1.0, 0.30)
    sh_grad.add_color_stop_rgba(0.6, 1.0, 1.0, 1.0, 0.07)
    sh_grad.add_color_stop_rgba(1.0, 1.0, 1.0, 1.0, 0.0)
    sc.set_source(sh_grad)
    sc.fill()

    # Soft bottom rim bounce glow
    bounce_s, bc2 = new_cairo(size)
    b_grad = cairo.RadialGradient(cx, size * 0.94, size * 0.02, cx, size * 0.90, size * 0.44)
    b_grad.add_color_stop_rgba(0.0, 0.36, 0.92, 0.66, 0.36)
    b_grad.add_color_stop_rgba(1.0, 0.36, 0.92, 0.66, 0.0)
    bc2.set_source(b_grad)
    bc2.paint()

    base = to_pil(bg_s)
    base.alpha_composite(to_pil(sheen_s))
    base.alpha_composite(to_pil(bounce_s))

    # 2. High-contrast BOLD Times New Roman metric twin ('Liberation Serif Bold')
    font = ImageFont.truetype(FONT_BOLD, int(size * 0.252))
    text = "Regain"
    tmp_draw = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    bbox = tmp_draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    tx = (size - tw) / 2.0 - bbox[0]
    ty = (size - th) / 2.0 - bbox[1] - size * 0.008

    # Deep crisp drop shadow behind letters for razor-sharp separation at dock size
    sh_txt = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(sh_txt).text((tx, ty + size * 0.020), text, font=font, fill=(0, 12, 7, 235))
    base.alpha_composite(sh_txt.filter(ImageFilter.GaussianBlur(radius=size * 0.018)))

    # Tight dark ambient stroke halo so even tiny 48px dock icons pop instantly
    st_txt = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(st_txt).text((tx, ty), text, font=font, fill=(0, 18, 10, 175), stroke_width=int(size * 0.006), stroke_fill=(0, 18, 10, 175))
    base.alpha_composite(st_txt.filter(ImageFilter.GaussianBlur(radius=size * 0.006)))

    # Pure high-contrast crisp white letterforms
    fg_txt = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(fg_txt).text((tx, ty), text, font=font, fill=(255, 255, 255, 255))
    base.alpha_composite(fg_txt)

    # 3. iOS squircle mask + soft shadow + crisp emerald specular bezel
    pad = size * 0.052
    r = (size - 2.0 * pad) / 2.0
    ms, mc = new_cairo(size)
    superellipse_path(mc, cx, cy, r, r, n=5.0)
    mc.set_source_rgba(1, 1, 1, 1)
    mc.fill()
    mask = to_pil(ms).split()[3]

    sh_s, sh_c = new_cairo(size)
    superellipse_path(sh_c, cx, cy + size * 0.012, r * 0.986, r * 0.986, n=5.0)
    sh_c.set_source_rgba(0.0, 0.06, 0.03, 0.46)
    sh_c.fill()
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.alpha_composite(to_pil(sh_s).filter(ImageFilter.GaussianBlur(radius=size * 0.018)))

    clipped = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    clipped.paste(base, (0, 0), mask)
    out.alpha_composite(clipped)

    bs, bc = new_cairo(size)
    superellipse_path(bc, cx, cy, r - size * 0.0035, r - size * 0.0035, n=5.0)
    border = cairo.LinearGradient(0, pad, 0, size - pad)
    border.add_color_stop_rgba(0.00, 1.0, 1.0, 1.0, 0.56)
    border.add_color_stop_rgba(0.35, 0.55, 1.0, 0.78, 0.18)
    border.add_color_stop_rgba(0.72, 0.18, 0.78, 0.52, 0.14)
    border.add_color_stop_rgba(1.00, 0.48, 0.98, 0.72, 0.42)
    bc.set_source(border)
    bc.set_line_width(size * 0.009)
    bc.stroke()
    out.alpha_composite(to_pil(bs))

    return out.resize((512, 512), Image.LANCZOS)


def main():
    ICONS.mkdir(parents=True, exist_ok=True)
    master = build_icon(2048)
    master.save(ICONS / "regain-512.png", optimize=True)
    for sz in (256, 128, 64, 48):
        master.resize((sz, sz), Image.LANCZOS).save(ICONS / f"regain-{sz}.png", optimize=True)
    print("Generated high-contrast bold 'Regain' glassy icons!")


if __name__ == "__main__":
    main()
