# Mein AI Marketer + Creative Studio 🤍

Dein komplettes Marketing- und Kampagnen-System in einem Ordner. Es läuft in **Claude Code** auf deinem eigenen Rechner:
Strategie, Wochenplanung, Content-Studios, Reel-Schnitt, E-Mails, Kalender, Analytics, Dashboard und ein Creative Studio für KI-Kampagnen.
Ohne Abo und ohne Upload. Alle Dateien gehören dir.

## Schnellstart
1. Claude Desktop → **Code** → diesen Ordner `ai-marketer` öffnen
2. `/einrichten` (10–15 Min.) → `/strategie` → `/wochenplan`
3. Details: [`akademie/01-start.md`](akademie/01-start.md)

## Was drin ist

| Baustein | Befehl |
|---|---|
| 5-Teile-Interview → Marke, Zielgruppe, Angebote, Stimme, Beweise | `/einrichten` |
| Strategie: Positionierung, Content-Säulen, Funnel, 90-Tage-Ziele | `/strategie` |
| Wochenplan aus Strategie **und deinen Zahlen** | `/wochenplan` |
| Hook-Labor: 20 Hooks, 8 Muster, Bewertung | `/hook-labor` |
| Karussell-Studio (mit Canva-Übergabe) | `/karussell-studio` |
| Story-Studio mit Sticker-Plan | `/story-studio` |
| Reel-Skript-Studio → legt direkt das Schnittprojekt an | `/reel-skript-studio` |
| Caption-Studio (Instagram, TikTok, LinkedIn, Alt-Text) | `/caption-studio` |
| E-Mail-Studio: Willkommen, Launch, Newsletter, Reaktivierung | `/email-studio` |
| Repurpose: 1 Idee → 7 Formate | `/repurpose` |
| Kalender (CSV, optional Google Kalender / Notion / Trello) | `/kalender` |
| Analytics mit Auswertungs-Skript und Wochenbericht | `/analytics` |
| **Reel-Studio**: Takes → fertiger Reel mit Untertiteln | `/reel-studio` |
| Qualitäts-Check vor jeder Freigabe | `/qualitaets-check` |
| Dashboard (Browser, offline) | `dashboard/index.html` |
| Akademie: 5 Lektionen | `akademie/` |

## Creative Studio: KI-Kampagnen wie eine Creative Directorin

| Baustein | Befehl |
|---|---|
| Regie-Methode: Briefing → Moodboard → Art-Direction-Bibel → Shotliste → Prompts | `/creative-direction` |
| Prompt-Kits: Launch (6 Tage, 14 Prompts), Behind the Scenes (15), Mockups, Schmuck, Beauty, Braut, Collab, Mode | `/kampagnen-kit` |
| Konsistentes KI-Model mit Charakter-Blatt, Posen und Ausdrücken | `/model-casting` |
| Ein Produktfoto → ganze Serie (Higgsfield, mit Kostenfreigabe) | `/serien-generator` |
| Stills → Clips und Spot (Seedance, Kling, Veo) | `/video-regie` |
| Ehrlicher KI-Look-Check /50 mit Korrektur-Prompts | `/ki-look-check` |
| Lernpfad in 3 Stufen mit Abzeichen und Freischaltungen | `/creator-pfad` |
| Fallstudien, Portfolio-Website, Preise, Pitches, Akquise | `/portfolio-pitch` |
| Prompt-Formel, KI-Look-Merkmale, Art-Direction-Bibel, Produktions-Checkliste | `creative-studio/methode/` |

Start: `/creator-pfad`. Er zeigt dir immer die nächste Aufgabe.

## Was es zusätzlich kann
Die Liste ist mit dem öffentlich beschriebenen Angebot verglichen, auf das sich dieser Bau bezieht.

- **Reel-Studio auf Deutsch** (und ~90 weiteren Sprachen), nicht nur Englisch
- **Prüfbericht** pro Reel: Er prüft jede Skriptzeile mit Sicherheitswert und zeigt, was fehlt
- **Versprecher- und Wiederholungs-Erkennung** und automatische Wahl des besten Takes
- **Untertitel-Stile** mit Wort-für-Wort-Hervorhebung, Lautheit auf Social-Standard (-14 LUFS)
- **Feedback-Schleife**: Analytics-Bericht → Learnings → nächster Wochenplan, mit 1 Experiment pro Woche
- **Hook-Labor, Repurpose-Engine, Qualitäts-Check** (inkl. Werbe-/Versprechen-Check)
- **Dashboard** mit KPIs, Wochenkalender, Pipeline, Säulen-Mix und Format-/Hook-Vergleich
- **Creative Studio und Marketing greifen ineinander**: Kampagnenbilder werden direkt zu Posts, Reels und Launch-Wochen, und die Analytics zeigen, welche Bildwelten wirken
- **Serien direkt aus Claude** über Higgsfield statt über einen separaten Node-Editor, mit Kostenschätzung vor jeder Generierung
- **Eigene Portfolio-Website** auf Knopfdruck aus deinen Fallstudien
- **Stufe 3 ist ausgearbeitet**: Positionierung, Preise, Spec-Kampagnen, Akquise-Liste, Pitch-Rhythmus
- Optionale Konnektoren: Canva, Google Kalender, Notion, Trello, Gmail (nur Entwürfe)

## Ordner
```
marke/        deine Marke (vom Interview)
strategie/    Strategie
plan/         Wochenpläne (KW-JJJJ-WW.md)
content/      ideen/ · entwuerfe/ · freigegeben/
email/        Sequenzen
kalender/     kalender.csv
analytics/    metriken.csv · auswertung.py · berichte/
reel-studio/  scripts/ · projekte/ · INSTALL.md
dashboard/    index.html
akademie/     5 Lektionen
creative-studio/
  methode/    Prompt-Formel · KI-Look-Merkmale · Art-Direction-Bibel · Produktions-Checkliste
  kits/       Launch · Behind the Scenes · Mockups · Editorial-Genres
  modelle/    Charakter-Blätter
  kampagnen/  je Kampagne: bibel.md, prompts/, generiert/, auswahl/, final/, fallstudie.md
  portfolio/  build.py → site/
  fortschritt.md
```

## Was es nicht ersetzt
Keine Community, kein Feedback von Menschen aus der Branche, keine Live-Calls und kein Marktplatz mit Aufträgen.
Der Lernpfad empfiehlt deshalb, Arbeiten echten Menschen zu zeigen, und Stufe 3 hilft dir, Aufträge selbst zu akquirieren.

## Voraussetzungen
- Bezahlter Claude-Plan (Pro oder höher) mit Claude Code
- Für Reel-Studio: ffmpeg und faster-whisper → [`reel-studio/INSTALL.md`](reel-studio/INSTALL.md)
- Für Bilder/Videos: ein Bild-/Video-Tool, z. B. Higgsfield (als Konnektor in Claude verbunden) oder Midjourney; Generierung kostet dort Credits
- Analytics, Dashboard und Portfolio-Generator brauchen keine Installation
