---
name: reel-skript-studio
description: Schreibt drehfertige Reel-/TikTok-/Shorts-Skripte (15–60 s) mit Hook, Struktur, Einblendungen und CTA – und legt direkt ein Reel-Studio-Projekt an. Nutzen vor jedem Dreh.
---

# Reel-Skript-Studio

## Formate
Talking Head · Tipp-Liste · Story · Meinung · Tutorial/Bildschirm · Grüner Hintergrund (Reaktion)

## Skript-Regeln
- Sekunde 0–3: Hook (gesprochen) + Text-Hook (Einblendung) + visueller Hook.
- **Eine Zeile = ein Satz/Gedanke.** Kurz, gesprochen, wie die Person redet (Stimme aus `marke/marke.md`). Laut lesbar, keine Schachtelsätze.
- 130–150 Wörter pro Minute. Länge passend zum Ziel: Reichweite 15–30 s, Vertrauen 30–60 s.
- Ein Mittelteil mit Payoff, Ende mit genau einem CTA. Optional Loop (Ende führt zurück an den Anfang).

## Ausgabe
1. `content/entwuerfe/JJJJ-MM-TT-reel-<thema>.md`: Frontmatter, Skript, Shot-Liste (Einstellung/Ort/Requisite), Caption-Entwurf.
2. Reel-Studio-Projekt anlegen: `reel-studio/projekte/<JJJJ-MM-TT-thema>/`
   - `skript.txt` – nur die gesprochenen Zeilen, eine pro Zeile
   - `einblendungen.json` – Text-/Bild-Einblendungen auf Schlüsselwörter (Format siehe `reel-studio/scripts/render.py`)
   - leerer Ordner `takes/`
3. Sag der Person: „Dreh die Takes (jede Zeile gern 2–3×, Versprecher egal), leg sie in `takes/` und sag dann `/reel-studio`.“
