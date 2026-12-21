---
name: portfolio-pitch
description: Macht aus fertigen Kampagnen Portfolio-Fallstudien, baut eine Portfolio-Website (portfolio/build.py), kalkuliert Preise und Pakete und schreibt Pitch-Mails, Angebote und Konzept-Präsentationen, um mit KI-Kampagnen echte Aufträge zu gewinnen. Nutzen in Stufe 3 oder sobald Kundinnen gewonnen werden sollen.
---

# Portfolio & Pitch – von der Übung zum Auftrag

## Fallstudie (pro Kampagne)
`creative-studio/kampagnen/<name>/fallstudie.md` mit Frontmatter (`titel`, `kunde_oder_konzept`, `kategorie`, `jahr`, `cover`, `bilder`) und Abschnitten: Aufgabe · Idee · Art Direction · Prozess (2–3 Zwischenstände!) · Ergebnis · Formate. Konzeptarbeit klar als „Konzept / Spec“ kennzeichnen.

## Portfolio-Website
`python3 creative-studio/portfolio/build.py` baut aus allen Fallstudien eine statische Seite in `creative-studio/portfolio/site/` (offline, eigene Domain/Netlify/GitHub Pages möglich). Biete an, sie als privates Artefakt zu veröffentlichen.

## Preise & Pakete
Kalkulation fragen: Stunden pro Kampagne × Stundensatz + Tool-Kosten (Credits) + Nutzungsrechte (Kanäle, Dauer, Region) + Revisionsrunden. Drei Pakete vorschlagen (z. B. *Konzept + 5 Key Visuals* · *Launch-Kampagne 15 Bilder + 3 Clips* · *Monats-Content*). Keine Einkommensversprechen; Marktpreise als Spannen und mit Vorsicht nennen.

## Aufträge finden (ohne Marktplatz)
- Wunschliste 20 Marken (passend zur eigenen Ästhetik) in `creative-studio/portfolio/akquise.csv` (`marke,kontakt,kanal,status,naechster_schritt,datum`)
- Spec-Konzept für 1 Marke → personalisierte Pitch-Mail (3 Sätze Beobachtung, 1 Bild, 1 klare Frage) – via Gmail nur als Entwurf, nie selbst senden
- Eigene Arbeiten posten (AI Marketer: `/repurpose`, Säule „Beweise“), Plattformen für Kreativ-Aufträge, Agenturen anschreiben, bestehende Kundschaft upsellen
- Follow-up-Rhythmus: Tag 0 / 5 / 14
