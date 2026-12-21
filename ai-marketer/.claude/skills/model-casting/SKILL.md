---
name: model-casting
description: Entwickelt ein gleichbleibendes KI-Model (Charakter-Blatt mit Gesicht, Körper, Haut, Haare, Stil, Posen- und Ausdrucks-Bibliothek, Referenzbildern) für Kampagnen, das menschlich statt generisch wirkt. Nutzen, wenn dieselbe Person in mehreren Bildern oder Kampagnen auftauchen soll.
---

# Model-Casting – ein konsistentes, menschliches Model

## Casting-Brief (statt „schöne Frau“)
Alter (ehrlich), Herkunft/Typ, Gesichtsform, markante Eigenheiten (Zahnlücke, Sommersprossen, Muttermal, Brauen), Hautbeschaffenheit, Haare (Farbe, Struktur, Länge, Ansatz), Körperbau, Haltung, Charakter in 3 Wörtern, Stil-Codes. Nie eine reale, erkennbare Person nachbilden.

## Charakter-Blatt
Datei `creative-studio/modelle/<name>.md`:
- Identitäts-Block (Englisch, ~60 Wörter) – wird in **jeden** Prompt mit diesem Model kopiert
- Referenzbilder: frontal neutral, 3/4 links, Profil, Ganzkörper, Lachen (in `modelle/<name>/`)
- Posen-Bibliothek: 10 natürliche Posen mit Beschreibung (Gewicht auf einem Bein, Hand im Haar, Blick über Schulter …)
- Ausdrucks-Bibliothek: neutral, halbes Lächeln, Lachen mit Augenfalten, nachdenklich, überrascht
- Verbote: Symmetrie-Gesicht, Porzellanhaut, Dauer-Duckface

## Erzeugen
- Higgsfield verbunden: Charakter-Sheet/Referenz-Workflow bzw. „Soul“-Training nutzen – vorher Kosten nennen und Freigabe holen.
- Sonst: Identitäts-Block + gleiche Referenzbilder bei jeder Generierung mitgeben; Seed notieren.
- Konsistenz prüfen: 5 Bilder nebeneinander – erkennt man dieselbe Person? Abweichungen im Blatt nachschärfen.
