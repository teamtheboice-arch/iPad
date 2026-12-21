#!/usr/bin/env python3
"""Transkribiert alle Takes eines Projekts mit Wort-Zeitstempeln.

Nutzung:
    python3 reel-studio/scripts/transcribe.py reel-studio/projekte/<name>

Erwartet:  <projekt>/takes/*.mp4|mov|m4v|mkv|webm
Schreibt:  <projekt>/transkripte/<take>.json   ->  {"file":..., "language":..., "words":[{"w","start","end"}]}

Läuft komplett lokal (faster-whisper). Sprache wird automatisch erkannt –
Deutsch, Englisch und ~90 weitere Sprachen.
"""
import json
import sys
from pathlib import Path

VIDEO_EXT = {".mp4", ".mov", ".m4v", ".mkv", ".webm"}


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    project = Path(sys.argv[1])
    model_size = sys.argv[2] if len(sys.argv) > 2 else "small"
    takes = sorted(p for p in (project / "takes").iterdir() if p.suffix.lower() in VIDEO_EXT)
    if not takes:
        sys.exit(f"Keine Takes in {project/'takes'} gefunden.")

    try:
        from faster_whisper import WhisperModel
    except ImportError:
        sys.exit("faster-whisper fehlt. Installiere es mit:  pip install faster-whisper")

    out_dir = project / "transkripte"
    out_dir.mkdir(exist_ok=True)
    model = WhisperModel(model_size, device="auto", compute_type="auto")

    for take in takes:
        target = out_dir / f"{take.stem}.json"
        if target.exists() and target.stat().st_mtime > take.stat().st_mtime:
            print(f"✓ {take.name} (bereits transkribiert)")
            continue
        print(f"… transkribiere {take.name}")
        segments, info = model.transcribe(str(take), word_timestamps=True, vad_filter=False)
        words = [
            {"w": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)}
            for seg in segments
            for w in (seg.words or [])
            if w.word.strip()
        ]
        target.write_text(json.dumps(
            {"file": f"takes/{take.name}", "language": info.language, "words": words},
            ensure_ascii=False, indent=1))
        print(f"✓ {take.name}: {len(words)} Wörter, Sprache {info.language}")


if __name__ == "__main__":
    main()
