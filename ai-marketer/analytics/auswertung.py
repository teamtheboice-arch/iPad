#!/usr/bin/env python3
"""Wertet analytics/metriken.csv aus und schreibt einen Wochenbericht.

Nutzung:  python3 analytics/auswertung.py [--tage 7] [--datei analytics/metriken.csv]
Nur Python-Standardbibliothek – keine Installation nötig.
"""
import argparse
import csv
from collections import defaultdict
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def num(v):
    try:
        if v in (None, ""):
            return None
        v = str(v).strip()
        if "," in v:  # deutsches Format 1.234,5
            v = v.replace(".", "").replace(",", ".")
        return float(v)
    except ValueError:
        return None


def rate(a, b):
    return a / b * 100 if a is not None and b else None


def fmt(v, pct=False):
    if v is None:
        return "–"
    return f"{v:.1f} %".replace(".", ",") if pct else f"{v:,.0f}".replace(",", ".")


def enrich(r):
    reach = num(r.get("reichweite")) or num(r.get("aufrufe"))
    inter = sum(num(r.get(k)) or 0 for k in ("likes", "kommentare", "geteilt", "gespeichert"))
    r["_reach"] = reach
    r["_eng"] = rate(inter, reach)
    r["_save"] = rate(num(r.get("gespeichert")), reach)
    r["_share"] = rate(num(r.get("geteilt")), reach)
    r["_follow"] = rate(num(r.get("follows")), reach)
    return r


def group(rows, key):
    g = defaultdict(list)
    for r in rows:
        g[r.get(key) or "–"].append(r)
    out = []
    for k, rs in g.items():
        def avg(f):
            vals = [r[f] for r in rs if r[f] is not None]
            return sum(vals) / len(vals) if vals else None
        out.append((k, len(rs), avg("_reach"), avg("_eng"), avg("_save"), avg("_share"), avg("_follow")))
    return sorted(out, key=lambda x: (x[3] or 0), reverse=True)


def table(title, rows):
    lines = [f"### {title}", "", "| | Posts | Ø Reichweite | Ø Engagement | Ø Speichern | Ø Teilen | Ø Follows |",
             "|---|---|---|---|---|---|---|"]
    for k, n, reach, eng, save, share, fol in rows:
        flag = " *(Tendenz)*" if n < 5 else ""
        lines.append(f"| {k}{flag} | {n} | {fmt(reach)} | {fmt(eng, 1)} | {fmt(save, 1)} | {fmt(share, 1)} | {fmt(fol, 1)} |")
    return lines + [""]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--tage", type=int, default=7)
    ap.add_argument("--datei", default=str(ROOT / "metriken.csv"))
    ap.add_argument("--bis", default=date.today().isoformat())
    a = ap.parse_args()

    end = date.fromisoformat(a.bis)
    start = end - timedelta(days=a.tage - 1)
    prev_start = start - timedelta(days=a.tage)
    with open(a.datei, newline="", encoding="utf-8") as f:
        rows = [enrich(r) for r in csv.DictReader(f) if r.get("datum")]
    cur = [r for r in rows if start.isoformat() <= r["datum"] <= end.isoformat()]
    prev = [r for r in rows if prev_start.isoformat() <= r["datum"] < start.isoformat()]

    out = [f"# Analytics-Bericht {start:%d.%m.} – {end:%d.%m.%Y}", ""]
    if not cur:
        out.append("Keine Posts in diesem Zeitraum erfasst. Trage Zahlen in `analytics/metriken.csv` ein.")
    else:
        def total(rs, k):
            return sum(num(r.get(k)) or 0 for r in rs)
        out += ["## Überblick", "", "| Kennzahl | Zeitraum | Vorher | Veränderung |", "|---|---|---|---|"]
        for k, label in [("reichweite", "Reichweite"), ("aufrufe", "Aufrufe"), ("follows", "Neue Follower"),
                         ("gespeichert", "Gespeichert"), ("geteilt", "Geteilt"), ("link_klicks", "Link-Klicks"),
                         ("dms", "DMs"), ("verkaeufe", "Verkäufe")]:
            c, p = total(cur, k), total(prev, k)
            ch = f"{(c - p) / p * 100:+.0f} %" if p else "–"
            out.append(f"| {label} | {fmt(c)} | {fmt(p) if prev else '–'} | {ch} |")
        out += ["", f"Posts: {len(cur)} (vorher {len(prev)})", ""]
        out += ["## Top 3 Posts (Engagement-Rate)", ""]
        for r in sorted(cur, key=lambda r: r["_eng"] or 0, reverse=True)[:3]:
            out.append(f"- **{r.get('titel')}** ({r.get('format')}, {r.get('saeule')}) – "
                       f"Engagement {fmt(r['_eng'], 1)}, Speichern {fmt(r['_save'], 1)}, Reichweite {fmt(r['_reach'])}")
        flop = min(cur, key=lambda r: r["_eng"] if r["_eng"] is not None else 1e9)
        out += ["", f"Schwächster Post: **{flop.get('titel')}** – Engagement {fmt(flop['_eng'], 1)}", "", "## Vergleich", ""]
        out += table("Nach Format", group(cur, "format"))
        out += table("Nach Content-Säule", group(cur, "saeule"))
        out += table("Nach Hook-Typ", group(cur, "hook_typ"))
    out += ["## Learnings (von Claude ergänzt)", "", "- Mehr davon:", "- Stoppen/ändern:", "- Experiment nächste Woche:",
            "- Stand 90-Tage-Ziele:", ""]
    target = ROOT / "berichte" / f"{end.isoformat()}.md"
    target.parent.mkdir(exist_ok=True)
    target.write_text("\n".join(out), encoding="utf-8")
    print("\n".join(out))
    print(f"\n→ gespeichert: {target}")


if __name__ == "__main__":
    main()
