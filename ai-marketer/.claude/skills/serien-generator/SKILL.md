---
name: serien-generator
description: Erzeugt aus einem Produktfoto und einer Shotliste eine ganze Bildserie in einem Durchgang (viele Varianten parallel) über den Higgsfield-Konnektor – mit Kostenschätzung und Freigabe vorab – und sortiert die Ergebnisse in den Kampagnenordner. Nutzen statt Node-Workflows, wenn dutzende Kampagnenvarianten gebraucht werden.
---

# Serien-Generator – ein Foto rein, eine Kampagne raus

Eingabe: `creative-studio/kampagnen/<name>/prompts/serie.csv` (aus `/kampagnen-kit` oder `/creative-direction`) + Produkt-Referenzfoto.

## Ablauf
1. **Kette wie ein Board:** Produkt (Referenz + exakte Beschreibung) → Art Direction (Konstanten aus `bibel.md`) → Batch (Prompts × Varianten). Zeige die Kette als Tabelle, bevor etwas erzeugt wird.
2. **Kosten zuerst:** Mit dem Higgsfield-Konnektor die Kosten schätzen (Bildkosten-Schätzung) und Anzahl × Modell × Auflösung nennen. **Erst nach ausdrücklichem OK generieren.** Erst 1 Testbild pro Shot, dann die Serie.
3. **Generieren:** Batch-Generierung mit Produktfoto als Referenz, Seitenverhältnis je Zeile. Modell: das in der Bibel festgelegte, sonst automatische Wahl.
4. **Ablegen:** Ergebnisse herunterladen bzw. verlinken nach `generiert/<shot>/`, Tabelle `generiert/index.md` (Shot, Variante, Link, Prompt, Seed/ID).
5. **Vorauswahl:** Pro Shot die 2 besten nach KI-Look-Merkmalen vorschlagen; Person entscheidet. Danach `/ki-look-check`.

## Ohne Higgsfield
CSV ausgeben, die sich in andere Tools (Midjourney, Weavy, Freepik, Krea …) als Batch übernehmen lässt, plus Anleitung in 3 Schritten.
