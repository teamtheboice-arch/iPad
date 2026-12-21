---
name: kampagnen-kit
description: Wendet ein fertiges Prompt-Kit (Produkt-Launch 6 Tage/14 Prompts, Behind the Scenes/15 Prompts, Mockups, Schmuck, Beauty, Braut, Brand-Collab, Mode) auf ein konkretes Produkt an und füllt alle Platzhalter aus der Art-Direction-Bibel. Nutzen, wenn schnell eine komplette Kampagne aus einem Produktfoto entstehen soll.
---

# Kampagnen-Kit anwenden

1. Kit wählen lassen (Liste aus `creative-studio/kits/`, je ein Satz wofür).
2. Gibt es schon eine `bibel.md` für die Kampagne? Sonst die Konstanten in 5 Fragen klären (Produkt + Referenzfoto, Ort, Licht, Film/Palette, Model ja/nein) – Kurzform von `/creative-direction`.
3. **Alle Platzhalter ersetzen** – kein `[...]` darf übrig bleiben. Produktbeschreibung exakt aus dem Referenzfoto (Form, Material, Farbe, Verschluss, Label).
4. Ausgabe: `creative-studio/kampagnen/<name>/prompts/kit-<kit>.md` – nummeriert, jeder Prompt kopierfertig, Format angegeben, Ausschlüsse angehängt.
5. Zusätzlich `prompts/serie.csv` mit Spalten `nr,shot,format,prompt,referenz` für `/serien-generator`.
6. Bei Launch-Kit: anbieten, die 6 Tage direkt als Wochenplan + Captions anzulegen (`/wochenplan`, `/caption-studio`).
