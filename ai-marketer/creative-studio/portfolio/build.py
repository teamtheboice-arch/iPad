#!/usr/bin/env python3
"""Baut aus allen Fallstudien eine statische Portfolio-Website.

Nutzung:  python3 creative-studio/portfolio/build.py [--name "Dein Name"] [--claim "KI Creative Direction"]

Liest:    creative-studio/kampagnen/*/fallstudie.md  (Frontmatter + Markdown)
Schreibt: creative-studio/portfolio/site/index.html, <kampagne>.html und kopiert die Bilder
Nur Python-Standardbibliothek.
"""
import argparse
import html
import re
import shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent
KAMPAGNEN = HERE.parent / "kampagnen"
SITE = HERE / "site"

CSS = """
:root{--bg:#f5f2ec;--ink:#1b1a17;--mut:#787166;--line:#dcd5c8}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 ui-sans-serif,system-ui,sans-serif}
a{color:inherit}header{padding:48px 6vw 24px;display:flex;justify-content:space-between;align-items:end;flex-wrap:wrap;gap:12px}
h1{font:400 clamp(34px,5vw,64px)/1.05 Georgia,serif;margin:0;letter-spacing:-.02em}
.claim{font:12px/1.4 ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--mut)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:28px;padding:24px 6vw 64px}
.card{text-decoration:none}.card img{width:100%;aspect-ratio:4/5;object-fit:cover;display:block;background:#e6e0d4}
.card h2{font:400 22px/1.2 Georgia,serif;margin:12px 0 2px}.meta{font:11px ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:var(--mut)}
article{max-width:860px;margin:0 auto;padding:24px 6vw 80px}article h1{margin-bottom:8px}
article h2{font:400 26px Georgia,serif;margin:40px 0 8px}article img{width:100%;margin:12px 0;display:block}
.gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;margin-top:24px}
.gallery img{aspect-ratio:4/5;object-fit:cover;margin:0}footer{padding:24px 6vw;color:var(--mut);font-size:13px;border-top:1px solid var(--line)}
.tag{display:inline-block;border:1px solid var(--line);border-radius:99px;padding:2px 10px;font-size:12px;margin-top:6px}
"""


def parse(md: str):
    meta, body = {}, md
    m = re.match(r"^---\n(.*?)\n---\n(.*)$", md, re.S)
    if m:
        body = m.group(2)
        for line in m.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                v = v.strip().strip('"')
                meta[k.strip()] = [x.strip() for x in v.strip("[]").split(",") if x.strip()] if v.startswith("[") else v
    return meta, body


def md_to_html(md: str, slug: str, used: list) -> str:
    out, para = [], []

    def flush():
        if para:
            out.append("<p>" + inline(" ".join(para)) + "</p>")
            para.clear()

    def inline(t):
        t = html.escape(t)
        def img(m):
            used.append(m.group(2))
            return f'<img src="{slug}/{Path(m.group(2)).name}" alt="{m.group(1)}" loading="lazy">'
        t = re.sub(r"!\[(.*?)\]\((.*?)\)", img, t)
        t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
        t = re.sub(r"\*(.+?)\*", r"<em>\1</em>", t)
        return re.sub(r"\[(.+?)\]\((.+?)\)", r'<a href="\2">\1</a>', t)

    for line in md.splitlines():
        s = line.strip()
        if not s:
            flush()
        elif s.startswith("## "):
            flush(); out.append(f"<h2>{inline(s[3:])}</h2>")
        elif s.startswith("# "):
            flush()
        elif s.startswith("- "):
            flush(); out.append(f"<p>– {inline(s[2:])}</p>")
        else:
            para.append(s)
    flush()
    return "\n".join(out)


def page(title, body, name):
    return (f'<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f"<title>{html.escape(title)}</title><style>{CSS}</style></head><body>{body}"
            f"<footer>© {html.escape(name)} · Bilder KI-generiert unter eigener Art Direction</footer></body></html>")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--name", default="Mein Studio")
    ap.add_argument("--claim", default="KI Creative Direction · Kampagnen · Editorial")
    a = ap.parse_args()

    if SITE.exists():
        shutil.rmtree(SITE)
    SITE.mkdir(parents=True)
    cards = []
    for fs in sorted(KAMPAGNEN.glob("*/fallstudie.md"), reverse=True):
        folder, slug = fs.parent, fs.parent.name
        meta, body = parse(fs.read_text(encoding="utf-8"))
        title = meta.get("titel", slug)
        dest = SITE / slug
        dest.mkdir()
        bilder = meta.get("bilder", []) or []
        if isinstance(bilder, str):
            bilder = [bilder]
        cover = meta.get("cover") or (bilder[0] if bilder else "")
        used = []
        body_html = md_to_html(body, slug, used)
        for rel in set(bilder + used + ([cover] if cover else [])):
            src = folder / rel
            if src.exists():
                (dest / Path(rel).name).write_bytes(src.read_bytes())
            else:
                print(f"⚠️  {slug}: Bild fehlt: {rel}")
        gallery = "".join(f'<img src="{slug}/{Path(b).name}" alt="{html.escape(title)}" loading="lazy">' for b in bilder)
        label = "Konzept" if str(meta.get("kunde_oder_konzept", "")).lower().startswith("konzept") else meta.get("kunde_oder_konzept", "")
        art = (f'<header><div><a href="index.html" class="claim">← {html.escape(a.name)}</a></div></header><article>'
               f'<div class="meta">{html.escape(meta.get("kategorie", ""))} · {html.escape(meta.get("jahr", ""))}</div>'
               f'<h1>{html.escape(title)}</h1>' + (f'<span class="tag">{html.escape(label)}</span>' if label else "") +
               f'{body_html}<div class="gallery">{gallery}</div></article>')
        (SITE / f"{slug}.html").write_text(page(title, art, a.name), encoding="utf-8")
        cover_tag = f'<img src="{slug}/{Path(cover).name}" alt="{html.escape(title)}" loading="lazy">' if cover else "<img alt=''>"
        cards.append(f'<a class="card" href="{slug}.html">{cover_tag}<h2>{html.escape(title)}</h2>'
                     f'<div class="meta">{html.escape(meta.get("kategorie", ""))} · {html.escape(label or "")}</div></a>')

    index = (f'<header><h1>{html.escape(a.name)}</h1><div class="claim">{html.escape(a.claim)}</div></header>'
             f'<main class="grid">{"".join(cards) or "<p>Noch keine Fallstudien – lege creative-studio/kampagnen/&lt;name&gt;/fallstudie.md an.</p>"}</main>')
    (SITE / "index.html").write_text(page(a.name, index, a.name), encoding="utf-8")
    print(f"✓ Portfolio gebaut: {SITE/'index.html'} ({len(cards)} Fallstudien)")


if __name__ == "__main__":
    main()
