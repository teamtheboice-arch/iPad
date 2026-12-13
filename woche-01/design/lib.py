"""Gemeinsame Bausteine für die Visuals Woche 01 (@jolioli).
Jedes Visual baut sein eigenes Layout. Hier liegen nur Marke und Material:
Farben, Schriften, Papierkorn, gerissene Kanten, Tape, roter Faden, Tusche-Linien.
"""
import os, random, math, json
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
Q = os.path.join(ROOT, "..", "quellen")

C = dict(
    bone="#F4EADF", paper="#FFFAF2", ink="#21151B", plum="#3B1D2E", burg="#651E2E",
    rose="#C98A96", rosel="#E7C3C7", clay="#B7795F", olive="#6F7350", brass="#B08A4A",
    silver="#A8ADB0", mauve="#695C68", ice="#B9CBD2", mint="#B7C9B8", red="#C8102E",
)

_size_cache = {}
def src_size(name):
    if name not in _size_cache:
        _size_cache[name] = Image.open(os.path.join(Q, name)).size
    return _size_cache[name]


def crop(name, box, x, y, w, h, extra="", cls="", fx=""):
    """Bildausschnitt. box = (sx, sy, sw, sh) in Quellpixeln, wird auf w x h skaliert (cover)."""
    SW, SH = src_size(name)
    sx, sy, sw, sh = box
    s = max(w / sw, h / sh)
    bw, bh = SW * s, SH * s
    ox = -sx * s - (sw * s - w) / 2
    oy = -sy * s - (sh * s - h) / 2
    return (f'<div class="img {cls}" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;'
            f'background-image:url(../../quellen/{name});background-size:{bw:.1f}px {bh:.1f}px;'
            f'background-position:{ox:.1f}px {oy:.1f}px;{fx}{extra}"></div>')


def torn_poly(w, h, seed, edges="tblr", amp=7, step=14):
    """clip-path polygon mit gerissenen Kanten (in px)."""
    r = random.Random(seed)
    pts = []
    def j(a):
        return r.uniform(0, a)
    # top
    x = 0
    while x < w:
        pts.append((x, j(amp) if "t" in edges else 0)); x += r.uniform(step * .5, step * 1.4)
    pts.append((w, j(amp) if "t" in edges else 0))
    y = 0
    while y < h:
        pts.append((w - (j(amp) if "r" in edges else 0), y)); y += r.uniform(step * .5, step * 1.4)
    pts.append((w - (j(amp) if "r" in edges else 0), h))
    x = w
    while x > 0:
        pts.append((x, h - (j(amp) if "b" in edges else 0))); x -= r.uniform(step * .5, step * 1.4)
    pts.append((0, h - (j(amp) if "b" in edges else 0)))
    y = h
    while y > 0:
        pts.append(((j(amp) if "l" in edges else 0), y)); y -= r.uniform(step * .5, step * 1.4)
    return "polygon(" + ",".join(f"{a:.1f}px {b:.1f}px" for a, b in pts) + ")"


def paper(x, y, w, h, inner="", seed=1, color=None, edges="tblr", rot=0, pad="0", extra="", amp=7, under=True):
    """Gerissenes Papier. Unterlage leicht dunkler statt Schatten."""
    color = color or C["paper"]
    cp = torn_poly(w, h, seed, edges, amp)
    u = ""
    if under:
        cp2 = torn_poly(w + 6, h + 6, seed + 99, edges, amp)
        u = (f'<div style="position:absolute;left:{x-2}px;top:{y+2}px;width:{w+6}px;height:{h+6}px;'
             f'background:rgba(33,21,27,.13);clip-path:{cp2};transform:rotate({rot}deg)"></div>')
    return u + (f'<div class="paper" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;background-color:{color};'
                f'clip-path:{cp};transform:rotate({rot}deg);padding:{pad};{extra}">'
                f'<div class="grain"></div>{inner}</div>')


def tape(x, y, w=150, h=44, rot=-6, color="rgba(231,195,199,.80)", seed=3):
    cp = torn_poly(w, h, seed, "lr", 5, 6)
    return (f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:{color};'
            f'clip-path:{cp};transform:rotate({rot}deg)"></div>')


def u(word, sw=5):
    """Genau ein Wort pro These: rote, handgezogene Unterstreichung."""
    return (f'<span class="u">{word}<svg viewBox="0 0 200 14" preserveAspectRatio="none">'
            f'<path d="M2 9 C 40 4, 80 12, 120 7 S 180 5, 198 8" stroke="{C["red"]}" stroke-width="{sw}" '
            f'fill="none" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg></span>')


def thread(W, H, d, knot, width=3):
    """Roter Faden: dünne Linie mit Knoten. d = SVG-Pfad, knot = (x, y)."""
    kx, ky = knot
    k = (f'<path d="M{kx-9} {ky-2} c 6 -12, 18 -4, 10 5 c -7 8, -18 1, -10 -7 z" fill="none" stroke="{C["red"]}" stroke-width="{width}"/>'
         f'<circle cx="{kx}" cy="{ky}" r="{width*1.6}" fill="{C["red"]}"/>')
    return (f'<svg class="layer" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'<path d="{d}" fill="none" stroke="{C["red"]}" stroke-width="{width}" stroke-linecap="round"/>{k}</svg>')


INK = {
    "spiral": "M50 50 m0 0 c 4 -4 10 -1 9 5 c -1 8 -12 10 -17 3 c -7 -9 1 -22 13 -21 c 15 1 21 19 12 30 c -11 13 -33 9 -38 -7 c -6 -19 10 -36 29 -34",
    "star": "M50 8 C 53 38, 62 47, 92 50 C 62 53, 53 62, 50 92 C 47 62, 38 53, 8 50 C 38 47, 47 38, 50 8 Z",
    "star_small": "M50 25 C 52 44, 56 48, 75 50 C 56 52, 52 56, 50 75 C 48 56, 44 52, 25 50 C 44 48, 48 44, 50 25 Z",
    "arrow": "M10 70 C 30 60, 55 45, 85 22 M85 22 L 66 24 M85 22 L 80 40",
    "vine": "M5 90 C 25 70, 20 50, 40 40 S 70 30, 75 10 M40 40 c -8 -6 -16 -4 -18 4 c 8 3 14 1 18 -4 M60 28 c 4 -9 13 -10 17 -4 c -6 5 -12 6 -17 4 M24 62 c -9 0 -13 7 -10 12 c 6 -2 9 -6 10 -12",
    "loop": "M10 60 C 30 20, 70 20, 60 50 C 52 72, 30 60, 45 40 C 60 22, 85 40, 92 30",
    "pin": "M50 20 a 9 9 0 1 0 0.1 0 M50 38 L 50 80",
}


def ink(kind, x, y, size=90, rot=0, sw=2.4, color=None, fill="none"):
    color = color or C["ink"]
    return (f'<svg class="layer ink" style="left:{x}px;top:{y}px;width:{size}px;height:{size}px;transform:rotate({rot}deg)" '
            f'viewBox="0 0 100 100"><g filter="url(#wobble)"><path d="{INK[kind]}" fill="{fill}" stroke="{color}" '
            f'stroke-width="{sw*100/size:.2f}" stroke-linecap="round" stroke-linejoin="round"/></g></svg>')


def label(text, x, y, size=22, color=None, extra=""):
    color = color or C["ink"]
    return f'<div class="lbl" style="left:{x}px;top:{y}px;font-size:{size}px;color:{color};{extra}">{text}</div>'


DEFS = ('<svg width="0" height="0" style="position:absolute"><defs>'
        '<filter id="wobble"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4"/>'
        '<feDisplacementMap in="SourceGraphic" scale="3.2"/></filter></defs></svg>')


CSS = """
@import url('../fonts/fonts.css');
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:%(W)dpx;height:%(H)dpx;overflow:hidden;background:%(bg)s}
body{position:relative;-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
.layer,.img,.paper,.lbl,.t,.blk{position:absolute}
.layer{left:0;top:0;pointer-events:none;overflow:visible}
.img{background-repeat:no-repeat}
.paper{overflow:hidden}
.grain{position:absolute;inset:0;background-image:url(../grain.png);mix-blend-mode:multiply;opacity:.22;pointer-events:none}
.bggrain{position:absolute;inset:0;background-image:url(../grain.png);mix-blend-mode:multiply;opacity:.28;pointer-events:none}
.disp{font-family:'Fraunces';font-style:italic;font-variation-settings:'SOFT' 100,'WONK' 1,'opsz' 144;font-weight:380;line-height:.94;letter-spacing:-.018em}
.dispr{font-family:'Fraunces';font-style:normal;font-variation-settings:'SOFT' 100,'WONK' 1,'opsz' 144;font-weight:330;line-height:.94;letter-spacing:-.02em}
.news{font-family:'Newsreader';font-variation-settings:'opsz' 24;font-weight:400;line-height:1.28}
.newsi{font-family:'Newsreader';font-style:italic;font-variation-settings:'opsz' 24;font-weight:400;line-height:1.28}
.lbl{font-family:'Barlow Condensed';font-weight:600;text-transform:uppercase;letter-spacing:.24em;line-height:1.15;white-space:nowrap}
.hand{font-family:'Reenie Beanie';line-height:1}
.u{position:relative;white-space:nowrap;display:inline-block}
.u svg{position:absolute;left:-3%%;width:106%%;bottom:-.04em;height:.16em;overflow:visible}
.mono{filter:grayscale(1) contrast(1.35) brightness(1.13)}
.mult{mix-blend-mode:multiply}
"""


def page(W, H, bg, body, transparent=False, grain=True, title=""):
    css = CSS % dict(W=W, H=H, bg="transparent" if transparent else bg)
    g = '<div class="bggrain"></div>' if (grain and not transparent) else ""
    return (f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{title}</title>'
            f'<style>{css}</style></head><body>{DEFS}{g}{body}</body></html>')


REGISTRY = []  # (slot, name, W, H, transparent)


def emit(slot, name, W, H, html, transparent=False):
    d = os.path.join(ROOT, slot)
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, name + ".html"), "w", encoding="utf-8") as f:
        f.write(html)
    REGISTRY.append(dict(slot=slot, name=name, W=W, H=H, transparent=transparent))


def save_registry():
    with open(os.path.join(ROOT, "registry.json"), "w") as f:
        json.dump(REGISTRY, f, indent=1)


def T(text, x, y, w, size, cls="disp", color=None, extra=""):
    color = color or C["ink"]
    return f'<div class="t {cls}" style="left:{x}px;top:{y}px;width:{w}px;font-size:{size}px;color:{color};{extra}">{text}</div>'


def block(x, y, w, h, color, extra=""):
    return f'<div class="blk" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:{color};{extra}"></div>'


def frame(x, y, w, h, color, sw=3, extra="", inner=""):
    """Markierter Rahmen (für eigene Fotos oder leere Pins), ohne Schatten."""
    return (f'<div class="blk" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;border:{sw}px solid {color};{extra}">'
            f'{inner}</div>')


def band(name, x, y, w, rot=0, seed=5, mark=True):
    """Serien-Band als markierter Lückenfüller (Pinterest-Screenshot, Quelle offen)."""
    from PIL import Image as _I
    bw, bh = _I.open(os.path.join(Q, name)).size
    h = round(w * bh / bw)
    out = (f'<div class="img" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;background-image:url(../../quellen/{name});'
           f'background-size:100% 100%;transform:rotate({rot}deg)"></div>')
    if mark:
        out += label("Ribbon · Pinterest ref, source open", x, y + h + 10, 13, C["mauve"], "letter-spacing:.12em")
    return out, h


def ctx(text, x, y, w, color=None, size=28):
    """Kontext-Zeile: sagt Neuen auf Explore in einem Satz, worum es geht."""
    return T(text, x, y, w, size, "newsi", color or C["ink"])
