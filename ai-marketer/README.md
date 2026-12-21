# Mein AI Marketer 🤍

Dein komplettes Marketing-System in einem Ordner. Es läuft in **Claude Code** auf deinem eigenen Rechner:
Strategie, Wochenplanung, Content-Studios, Reel-Schnitt, E-Mails, Kalender, Analytics und Dashboard.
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
| Akademie: 4 Lektionen | `akademie/` |

## Was es zusätzlich kann
Die Liste ist mit dem öffentlich beschriebenen Angebot verglichen, auf das sich dieser Bau bezieht.

- **Reel-Studio auf Deutsch** (und ~90 weiteren Sprachen), nicht nur Englisch
- **Prüfbericht** pro Reel: Er prüft jede Skriptzeile mit Sicherheitswert und zeigt, was fehlt
- **Versprecher- und Wiederholungs-Erkennung** und automatische Wahl des besten Takes
- **Untertitel-Stile** mit Wort-für-Wort-Hervorhebung, Lautheit auf Social-Standard (-14 LUFS)
- **Feedback-Schleife**: Analytics-Bericht → Learnings → nächster Wochenplan, mit 1 Experiment pro Woche
- **Hook-Labor, Repurpose-Engine, Qualitäts-Check** (inkl. Werbe-/Versprechen-Check)
- **Dashboard** mit KPIs, Wochenkalender, Pipeline, Säulen-Mix und Format-/Hook-Vergleich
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
akademie/     4 Lektionen
```

## Voraussetzungen
- Bezahlter Claude-Plan (Pro oder höher) mit Claude Code
- Für Reel-Studio: ffmpeg und faster-whisper → [`reel-studio/INSTALL.md`](reel-studio/INSTALL.md)
- Analytics und Dashboard brauchen keine Installation
