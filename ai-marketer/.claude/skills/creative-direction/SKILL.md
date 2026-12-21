---
name: creative-direction
description: Führt wie eine Creative Directorin vom Briefing über Moodboard-Analyse und Art-Direction-Bibel zur Shotliste mit fertigen Bild-Prompts für eine KI-Kampagne (eigene Marke, Kundin oder Konzept). Nutzen, sobald Kampagnenbilder, Produktfotos, Editorials oder Key Visuals mit KI entstehen sollen.
---

# Creative Direction – vom Briefing zum Prompt

Grundsatz: Wir *führen Regie*, wir bitten die KI nicht um „etwas Schönes“. Jede Entscheidung hat einen Grund.
Lies zuerst `creative-studio/methode/prompt-formel.md` und `creative-studio/methode/ki-look-merkmale.md`.

## 1. Briefing (kurz, eine Frage-Runde)
Produkt/Marke, Ziel, Zielgruppe & Gefühl, Formate/Kanäle, Muss/Darf-nicht, Deadline. Für die eigene Marke: aus `marke/marke.md` übernehmen statt fragen.
Lege `creative-studio/kampagnen/<JJJJ-MM-TT-name>/` an mit `referenzen/`, `auswahl/`, `aussortiert/`, `final/`.

## 2. Moodboard lesen
Die Person liefert Bilder (Upload, Pinterest-Screenshots, Ordner `referenzen/`). Analysiere **jedes** Bild in einer Zeile: Licht · Farbe · Material · Komposition · was wir übernehmen · was nicht.
Gibt es keine Referenzen: schlage 3 Richtungen vor (je Name, Licht, Ort, Film, Palette, ein Satz Gefühl) und lass wählen.

## 3. Art-Direction-Bibel
Fülle `creative-studio/methode/art-direction-bibel-vorlage.md` als `bibel.md` im Kampagnenordner. Die **Konstanten** (Welt, Licht, Kamera, Film, Palette, Material, Model, Ausschlüsse) sind verbindlich.

## 4. Shotliste + Prompts
Mindestens 5 Shots (Hero, Detail, Mensch+Produkt, Welt, Bewegung). Pro Shot `prompts/NN-shot.md`:
- Zweck des Shots, Format
- Prompt nach der Formel (Englisch), Konstanten wörtlich eingesetzt
- 3 Varianten, die sich in **einer** Variable unterscheiden
- Referenzbild(er), die mitgegeben werden
Passende Kits nutzen: `creative-studio/kits/` (Launch, BTS, Mockups, Editorial-Genres).

## 5. Erzeugen
- Higgsfield-Konnektor verbunden → `/serien-generator` (immer Kosten schätzen und Freigabe holen).
- Sonst: Prompts zum Kopieren in Midjourney/Higgsfield/andere ausgeben.

## 6. Auswahl & Kritik
Bilder in `auswahl/` → `/ki-look-check` pro Favorit, dann die 5 nebeneinander: Wirkt es wie *ein* Shooting? Korrektur-Prompts schreiben, iterieren.

## 7. Weiterverwerten
Finale Bilder → Formate ableiten, `/video-regie` für Bewegung, `/karussell-studio` / `/repurpose` für Social, `/portfolio-pitch` für die Fallstudie. Fortschritt in `/creator-pfad` eintragen.
