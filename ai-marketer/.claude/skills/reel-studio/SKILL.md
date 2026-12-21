---
name: reel-studio
description: Schneidet Talking-Head-Takes automatisch zum fertigen Reel – Takes ans Skript anpassen, Pausen und Versprecher entfernen, Wort-für-Wort prüfen, Untertitel und Einblendungen setzen, 9:16 exportieren. Läuft lokal mit ffmpeg + faster-whisper, auch auf Deutsch.
---

# Reel-Studio

Projektordner: `reel-studio/projekte/<name>/` mit `skript.txt`, `takes/`, optional `einblendungen.json`.
Fehlt das Projekt, lege es an (oder zuerst `/reel-skript-studio`).

## Voraussetzungen (einmalig prüfen)
`ffmpeg -version` und `python3 -c "import faster_whisper"`. Fehlt etwas: `reel-studio/INSTALL.md` zeigen und bei der Installation helfen.

## Ablauf
1. **Transkribieren**: `python3 reel-studio/scripts/transcribe.py reel-studio/projekte/<name>` (Modell optional als 2. Argument: `small` Standard, `medium` genauer).
2. **Erster Schnitt**: `python3 reel-studio/scripts/rough_cut.py reel-studio/projekte/<name>`
   → `schnitt.json` + `pruefbericht.md`. Zeige den Prüfbericht. Bei ⚠️/❌: erklären, was fehlt, und Optionen geben (Zeile neu drehen, Skript an das Gesprochene anpassen, `--pause` ändern).
3. **Vorschau**: `python3 reel-studio/scripts/render.py reel-studio/projekte/<name> --vorschau`
4. **Feinschliff auf Zuruf**: z. B. „Zeile 3 aus Take 1 nehmen“, „schneller“ (`--pause 0.25`), „Einblendung bei ‚Kalender‘“ → `schnitt.json` / `einblendungen.json` anpassen.
   Stile: `--stil clean` (Standard), `bold` (große Großbuchstaben, 2 Wörter), `minimal`.
5. **Export**: ohne `--vorschau` → `export/<name>.mp4` (1080×1920, 30 fps, Lautheit -14 LUFS für Social).
6. Caption über `/caption-studio`, Termin über `/kalender`.

Alles bleibt auf dem Rechner der Person – Takes, Transkripte und Schnitte werden nirgends hochgeladen.
