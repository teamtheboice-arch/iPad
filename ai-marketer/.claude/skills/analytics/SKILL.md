---
name: analytics
description: Erfasst die Zahlen der Posts (aus Screenshots, Export oder Diktat), wertet sie mit analytics/auswertung.py aus und schreibt einen Wochenbericht mit konkreten Learnings für den nächsten Wochenplan. Nutzen einmal pro Woche vor /wochenplan.
---

# Analytics & Wochenrückblick

## 1. Zahlen erfassen → `analytics/metriken.csv`
Spalten: `datum,plattform,format,saeule,titel,hook_typ,aufrufe,reichweite,likes,kommentare,geteilt,gespeichert,follows,link_klicks,dms,verkaeufe,watchtime_s`
Quellen: Screenshots aus Instagram-/TikTok-Insights (lesen und eintragen), CSV-Export oder diktierte Zahlen. Unbekannt = leer lassen, nie schätzen.

## 2. Auswerten
```
python3 analytics/auswertung.py            # letzte 7 Tage
python3 analytics/auswertung.py --tage 30  # letzte 30 Tage
```
Das Skript berechnet Engagement-, Speicher- und Teilen-Rate, vergleicht Formate, Säulen und Hook-Typen und schreibt `analytics/berichte/JJJJ-MM-TT.md`.

## 3. Interpretieren (dein Teil)
Ergänze unter „Learnings“ im Bericht:
- **3 Dinge, die wir mehr machen** (mit Zahl als Beleg)
- **1 Ding, das wir stoppen oder ändern**
- **Experiment nächste Woche** (Hypothese + Messgröße)
- Fortschritt zu den 90-Tage-Zielen aus `strategie/strategie.md`
Vorsicht bei kleinen Zahlen: bei < 5 Posts pro Gruppe nur als Tendenz formulieren.

Danach `/wochenplan` anbieten – der Bericht fließt direkt ein.
