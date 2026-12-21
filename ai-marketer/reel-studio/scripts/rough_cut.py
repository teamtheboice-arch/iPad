#!/usr/bin/env python3
"""Erster Schnitt: ordnet jede Skriptzeile dem besten Take zu, entfernt
Pausen und Versprecher und prüft das Ergebnis Wort für Wort gegen das Skript.

Nutzung:
    python3 reel-studio/scripts/rough_cut.py reel-studio/projekte/<name> [--pause 0.35] [--pad 0.06]

Erwartet:  <projekt>/skript.txt          (ein Satz / Gedanke pro Zeile)
           <projekt>/transkripte/*.json  (von transcribe.py)
Schreibt:  <projekt>/schnitt.json        (Schnittliste, von render.py gelesen)
           <projekt>/pruefbericht.md     (was fehlt, was abweicht, wie sicher jede Zeile ist)
"""
import argparse
import difflib
import json
import re
import unicodedata
from pathlib import Path


def norm(token: str) -> str:
    token = unicodedata.normalize("NFKC", token).lower()
    return re.sub(r"[^\wäöüß]", "", token)


def tokens(text: str) -> list[str]:
    return [t for t in (norm(x) for x in text.split()) if t]


def load_takes(project: Path) -> list[dict]:
    takes = []
    for f in sorted((project / "transkripte").glob("*.json")):
        data = json.loads(f.read_text())
        words = [w for w in data["words"] if norm(w["w"])]
        for w in words:
            w["n"] = norm(w["w"])
        takes.append({"file": data["file"], "words": words})
    if not takes:
        raise SystemExit("Keine Transkripte gefunden – zuerst transcribe.py ausführen.")
    return takes


def best_match(line_toks: list[str], takes: list[dict]) -> dict | None:
    """Sucht über alle Takes das Wortfenster, das der Zeile am ähnlichsten ist.
    Bei Gleichstand gewinnt der spätere Take (meist der gelungenere Versuch)."""
    n = len(line_toks)
    best = None
    for ti, take in enumerate(takes):
        seq = [w["n"] for w in take["words"]]
        for size in range(max(1, int(n * 0.7)), int(n * 1.3) + 2):
            for i in range(0, max(1, len(seq) - size + 1)):
                window = seq[i:i + size]
                if not window or window[0] != line_toks[0] and window[-1] != line_toks[-1]:
                    continue  # Anfang oder Ende müssen passen – spart Zeit, verhindert Halbsätze
                score = difflib.SequenceMatcher(None, line_toks, window, autojunk=False).ratio()
                key = (round(score, 3), ti, i)
                if best is None or key >= best["key"]:
                    best = {"key": key, "score": score, "take": ti, "i": i, "j": i + size}
    return best


def trim_to_line(line_toks, words):
    """Schneidet führende/nachfolgende Wörter ab, die nicht im Skript stehen."""
    while len(words) > 1 and words[0]["n"] not in line_toks:
        words = words[1:]
    while len(words) > 1 and words[-1]["n"] not in line_toks:
        words = words[:-1]
    return words


def remove_repeats(words):
    """Entfernt Wiederholungen ("das ist, das ist wichtig") – behält die letzte Fassung."""
    out = []
    for w in words:
        out.append(w)
        for k in (3, 2, 1):
            if len(out) >= 2 * k and [x["n"] for x in out[-2 * k:-k]] == [x["n"] for x in out[-k:]]:
                del out[-2 * k:-k]
                break
    return out


def split_on_pauses(words, pause, pad):
    segs, cur = [], [words[0]]
    for prev, w in zip(words, words[1:]):
        if w["start"] - prev["end"] > pause:
            segs.append(cur)
            cur = [w]
        else:
            cur.append(w)
    segs.append(cur)
    return [{"start": max(0.0, s[0]["start"] - pad), "end": s[-1]["end"] + pad,
             "words": [{"w": x["w"], "start": x["start"], "end": x["end"]} for x in s]} for s in segs]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--pause", type=float, default=0.35, help="Pausen länger als X Sekunden werden rausgeschnitten")
    ap.add_argument("--pad", type=float, default=0.06, help="Luft vor/nach jedem Schnitt in Sekunden")
    ap.add_argument("--min-score", type=float, default=0.6)
    args = ap.parse_args()

    project = Path(args.project)
    lines = [l.strip() for l in (project / "skript.txt").read_text().splitlines() if l.strip()]
    takes = load_takes(project)

    cuts, report = [], ["# Prüfbericht", "", "| # | Sicherheit | Take | Skript | Gesprochen |", "|---|---|---|---|---|"]
    problems = []
    for idx, line in enumerate(lines, 1):
        lt = tokens(line)
        m = best_match(lt, takes) if lt else None
        if not m or m["score"] < args.min_score:
            problems.append(f"- Zeile {idx} **nicht gefunden**: „{line}“ – bitte neu aufnehmen oder Skript anpassen.")
            report.append(f"| {idx} | ❌ | – | {line} | – |")
            continue
        take = takes[m["take"]]
        words = remove_repeats(trim_to_line(lt, take["words"][m["i"]:m["j"]]))
        spoken = " ".join(w["w"] for w in words)
        diff = [d for d in difflib.ndiff(lt, [w["n"] for w in words]) if d[0] in "+-"]
        if diff:
            missing = [d[2:] for d in diff if d[0] == "-"]
            extra = [d[2:] for d in diff if d[0] == "+"]
            problems.append(f"- Zeile {idx}: fehlt {missing or '–'}, zusätzlich {extra or '–'}")
        icon = "✅" if m["score"] >= 0.9 and not diff else "⚠️"
        report.append(f"| {idx} | {icon} {m['score']:.0%} | {Path(take['file']).name} | {line} | {spoken} |")
        for seg in split_on_pauses(words, args.pause, args.pad):
            cuts.append({"line": idx, "file": take["file"], **seg})

    total = sum(c["end"] - c["start"] for c in cuts)
    report += ["", f"**Länge des Schnitts:** {total:.1f} s · **Segmente:** {len(cuts)}", ""]
    report += ["## Zu prüfen", *problems] if problems else ["Alle Zeilen stimmen mit dem Skript überein. ✅"]
    (project / "schnitt.json").write_text(json.dumps({"segments": cuts}, ensure_ascii=False, indent=1))
    (project / "pruefbericht.md").write_text("\n".join(report) + "\n")
    print("\n".join(report))


if __name__ == "__main__":
    main()
