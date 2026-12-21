#!/usr/bin/env python3
"""Rendert den fertigen Reel aus schnitt.json: Schnitt, 9:16-Format,
Wort-für-Wort-Untertitel, Text- und Bild-Einblendungen auf gesprochene Wörter.

Nutzung:
    python3 reel-studio/scripts/render.py reel-studio/projekte/<name> [--stil clean|bold|minimal] [--ohne-untertitel] [--vorschau]

Optional: <projekt>/einblendungen.json, z. B.
    [
      {"bei_wort": "Strategie", "text": "3 Schritte zur Strategie", "dauer": 2.0},
      {"bei_wort": "Kalender",  "bild": "assets/kalender.png", "dauer": 1.5, "position": "oben"}
    ]
"bei_wort" ist das gesprochene Wort, bei dem die Einblendung startet
(mit "vorkommen": 2 für das zweite Vorkommen).

Schreibt:  <projekt>/export/<name>.mp4  und  <projekt>/export/untertitel.ass
"""
import argparse
import json
import re
import subprocess
from pathlib import Path

W, H = 1080, 1920
STILE = {
    # Primär, Hervorhebung, Umriss, Größe, Schrift, Wörter pro Einblendung
    "clean":   ("&H00FFFFFF", "&H0000D7FF", "&H00000000", 78, "Montserrat ExtraBold", 3),
    "bold":    ("&H00FFFFFF", "&H0066FF66", "&H00000000", 96, "Anton", 2),
    "minimal": ("&H00FFFFFF", "&H00FFFFFF", "&H64000000", 64, "Inter SemiBold", 4),
}


def ts(t: float) -> str:
    h, rem = divmod(max(t, 0), 3600)
    m, s = divmod(rem, 60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}"


def norm(s: str) -> str:
    return re.sub(r"[^\wäöüß]", "", s.lower())


def timeline(segments):
    """Ordnet jedem Wort seine Zeit im fertigen Video zu."""
    out, offset = [], 0.0
    for seg in segments:
        for w in seg["words"]:
            out.append({"w": w["w"], "start": offset + w["start"] - seg["start"],
                        "end": offset + w["end"] - seg["start"]})
        offset += seg["end"] - seg["start"]
    return out, offset


def build_ass(words, einblendungen, stil, mit_untertiteln):
    prim, hi, outline, size, font, per = STILE[stil]
    lines = [
        "[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, "
        "Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        f"Style: Cap,{font},{size},{prim},{hi},{outline},&H80000000,-1,0,0,0,100,100,0,0,1,6,2,2,80,80,560,1",
        f"Style: Head,{font},{int(size*0.9)},&H00FFFFFF,&H00FFFFFF,&H00000000,&HA0000000,-1,0,0,0,100,100,0,0,3,18,0,8,90,90,260,1",
        "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ]
    if mit_untertiteln:
        for i in range(0, len(words), per):
            chunk = words[i:i + per]
            end = words[i + per]["start"] if i + per < len(words) else chunk[-1]["end"] + 0.3
            for k, w in enumerate(chunk):  # aktives Wort hervorheben
                w_end = chunk[k + 1]["start"] if k + 1 < len(chunk) else end
                show = [x["w"].upper() if stil == "bold" else x["w"] for x in chunk]
                txt = " ".join(
                    (f"{{\\c{hi}\\fscx110\\fscy110}}{t}{{\\r}}" if j == k else t) for j, t in enumerate(show))
                lines.append(f"Dialogue: 0,{ts(w['start'])},{ts(w_end)},Cap,,0,0,0,,{txt}")
    for e in einblendungen:
        if "text" in e:
            lines.append(f"Dialogue: 1,{ts(e['_t'])},{ts(e['_t'] + e.get('dauer', 2.0))},Head,,0,0,0,,"
                         f"{{\\fad(120,120)}}{e['text']}")
    return "\n".join(lines) + "\n"


def resolve_overlays(project, words):
    path = project / "einblendungen.json"
    if not path.exists():
        return []
    items = json.loads(path.read_text())
    for e in items:
        target, need, seen = norm(e["bei_wort"]), e.get("vorkommen", 1), 0
        for w in words:
            if norm(w["w"]) == target:
                seen += 1
                if seen == need:
                    e["_t"] = w["start"]
                    break
        if "_t" not in e:
            print(f"⚠️  Wort „{e['bei_wort']}“ nicht im Schnitt gefunden – Einblendung übersprungen.")
    return [e for e in items if "_t" in e]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--stil", choices=STILE, default="clean")
    ap.add_argument("--ohne-untertitel", action="store_true")
    ap.add_argument("--vorschau", action="store_true", help="schnell & klein rendern (540p)")
    a = ap.parse_args()

    project = Path(a.project).resolve()
    segments = json.loads((project / "schnitt.json").read_text())["segments"]
    if not segments:
        raise SystemExit("schnitt.json enthält keine Segmente.")
    words, dur = timeline(segments)
    overlays = resolve_overlays(project, words)
    export = project / "export"
    export.mkdir(exist_ok=True)
    ass = export / "untertitel.ass"
    ass.write_text(build_ass(words, overlays, a.stil, not a.ohne_untertitel))

    cmd, parts = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error"], []
    for i, s in enumerate(segments):
        cmd += ["-ss", f"{s['start']:.3f}", "-to", f"{s['end']:.3f}", "-i", str(project / s["file"])]
        parts.append(f"[{i}:v]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,fps=30,"
                     f"format=yuv420p[v{i}];[{i}:a]aresample=48000,afade=t=in:d=0.015[a{i}]")
    n = len(segments)
    graph = ";".join(parts) + ";" + "".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[cv][ca]"
    graph += f";[cv]ass='{ass}'[v0x]"
    last = "v0x"
    for k, e in enumerate(o for o in overlays if "bild" in o):
        idx = n + k
        cmd += ["-i", str(project / e["bild"])]
        y = "180" if e.get("position", "oben") == "oben" else "(H-h)/2"
        t0, t1 = e["_t"], e["_t"] + e.get("dauer", 1.5)
        graph += (f";[{idx}:v]scale=820:-1[img{k}];[{last}][img{k}]overlay=(W-w)/2:{y}:"
                  f"enable='between(t,{t0:.3f},{t1:.3f})'[ov{k}]")
        last = f"ov{k}"
    graph += f";[ca]loudnorm=I=-14:TP=-1.5:LRA=11[aout]"
    if a.vorschau:
        graph += f";[{last}]scale=540:960[vout]"
        last = "vout"
    out = export / (f"{project.name}-vorschau.mp4" if a.vorschau else f"{project.name}.mp4")
    cmd += ["-filter_complex", graph, "-map", f"[{last}]", "-map", "[aout]",
            "-c:v", "libx264", "-preset", "veryfast" if a.vorschau else "medium", "-crf", "28" if a.vorschau else "18",
            "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(out)]
    subprocess.run(cmd, check=True)
    print(f"✓ Fertig: {out}  ({dur:.1f} s)")


if __name__ == "__main__":
    main()
