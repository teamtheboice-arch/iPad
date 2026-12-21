---
name: kalender
description: Plant freigegebene Inhalte ein (kalender/kalender.csv), zeigt die Woche, verschiebt Termine und überträgt sie auf Wunsch in Google Kalender, Notion oder Trello. Nutzen nach dem Freigeben von Entwürfen.
---

# Kalender & Planung

Datei: `kalender/kalender.csv` – Spalten:
`datum,uhrzeit,plattform,format,saeule,titel,datei,status,link,notiz`
Status: `entwurf` → `freigegeben` → `geplant` → `live`.

## Aufgaben
- **Einplanen**: Entwürfe mit `status: freigegeben` aus `content/entwuerfe/` nehmen, Datum/Uhrzeit nach Strategie-Rhythmus vorschlagen, Zeile anlegen, Frontmatter auf `geplant` + `geplant_für` setzen, Datei nach `content/freigegeben/` verschieben.
- **Wochenansicht**: Tabelle der nächsten 7 Tage, Lücken und Säulen-Ungleichgewicht markieren.
- **Live markieren**: Nach Veröffentlichung Status `live` + Link eintragen (dann zählt der Post in `/analytics`).
- Das Dashboard (`dashboard/index.html`) zeigt die CSV visuell.

## Externe Tools (nur nach ausdrücklichem OK)
- Google Kalender: pro Post ein Ereignis (Titel = Format + Thema, Beschreibung = Dateipfad + Hook + CTA, Erinnerung 1 h vorher).
- Notion / Trello: Karte bzw. Datenbankeintrag pro Post.
- Tatsächliches Posten erledigt die Person selbst oder ihr Planungstool (Meta Business Suite, Later, Buffer …) – dieses System veröffentlicht nichts automatisch.
