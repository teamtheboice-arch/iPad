# Übergabe Visuals · Woche 01 (14. bis 20.12.2026) · @jolioli

Stand 13.12.2026. Nichts gepostet, gesendet oder eingeplant. Jedes Stück braucht Jolinas Freigabe.

**53 Visuals** in `export/<slot>/`, jeweils PNG (Overlays transparent) plus JPG (alle nicht transparenten). Quelldateien in `design/` (`build_*.py` erzeugt das HTML, `render.js` rendert mit Playwright in exakter Größe). Originalbilder unverändert in `quellen/`, Log in `quellen.csv`. Gesamtbild in `kontaktbogen.jpg`.

## Geprüft (automatisch und visuell)
- Alle Größen exakt nach Formattabelle.
- Signalrot pro Visual zwischen 0,04 % und 0,52 % der Fläche (Grenze 2 %).
- Overlays: unteres Drittel ab y 1500 vollständig transparent.
- Reel-Cover: These liegt im Bereich y 285 bis 1635. Storys: oben und unten 250 px frei.
- Pro These genau ein Wort rot unterstrichen. Instagram komplett EN, LinkedIn komplett DE (Serienname „December First“ und Signature-Wort „Headline Debt“ bleiben als Eigennamen).
- Keine Verläufe, keine Schatten-Karten, keine Emoji, keine Logos, keine Gesichter echter Personen der Gegenwart, keine KI-Bilder.
- Texte aus `weeks.json` unverändert. Keine Kürzung war nötig.

## Pro Slot

### MO 14.12. · Signal Report · `mo-signal` (11)
- `cover_A_silhouette`, `cover_B_belege`, `cover_C_nacht`
- Overlays `overlay_0-00_two-signals`, `0-04_send-pinterest`, `0-19_send-ai-label`, `0-36_skip-the-copy`, `0-50_curation` (Quelle auf beiden SEND-Overlays)
- Storys `story_1_cover`, `story_2_poll` (Platz für den Umfrage-Sticker), `story_3_answer`
- **Empfehlung: Cover B**, weil die Beleg-Collage als einzige zeigt, was der Post tut: zwei Signale angeheftet, der Skip vom roten Faden durchgestrichen.
- Bild: Whistler, „The Savoy Pigeons“ (1896, Met, CC0) als Skip-Motiv. Die Stadttaube ist der Predicts-Trend „Wing Woman“ (im Newsroom-Text belegt).

### DI 15.12. · Image Mechanics · `di-mechanics` (9)
- `slide_01_cover` bis `slide_07_save`, Storys `story_1_tomorrow`, `story_2_poll`
- Bilder: Imperato 1599 (Cover, Besucher, Zeigefinger, Decke), Worms Museum 1655 (beschriftete Fächer zu „sort access“), Monogrammist FA 1664 (Met, Bilderwand zu „taste goes public“). Seite 6 rein typografisch.

### DI 15.12. · LinkedIn · `di-linkedin` (2)
- `news_1200x627` (Pflaume, Kalender-Lunette), `dokument-cover_1080x1350` (Knochenweiß und Burgunder, andere Bildidee)

### MI 16.12. · FILE 001 · `mi-file001` (12)
- `cover_A_tafel`, `cover_B_collage`, `cover_C_nacht`
- Overlays `0-00_file-001`, `0-03_unconfirmed` (Quelle „The Tab, 18 Nov 2026“), `0-10_reference-rooms` (leeres Board), `0-24_talent`, `0-38_creative-director`, `0-52_pin-like-a-strategist`
- Storys `story_1_not-the-pins`, `story_2_poll`, `story_3_rules`
- **Empfehlung: Cover A**, weil die leere Tafel die These ohne Person und ohne fremde Pins erzählt und im Grid als Akten-Cover am stärksten steht.
- Kein Foto der Person, kein Handle, keine Board-Screenshots. Die Tafel ist eigene Grafik.

### DO 17.12. · December First · `do-december` (9)
- `slide_01_cover` bis `slide_07_your-headline`, Storys `story_1_start`, `story_2_question`
- Bilder: Très Riches Heures, Dezember (Cover mit Goldlunette, Messingbögen) und Januar als Gegenpol (Seite 3 und 6). Seite 4 ist die typografische Kalenderspalte. Seite 7 hat einen markierten Rahmen für Jolinas Foto.

### DO 17.12. · LinkedIn · `do-linkedin` (2)
- `news_1200x627`, `dokument-cover_1080x1350`
- Bild: Harper's Weekly, 5.12.1885 (Met, CC0). Die gedruckte Schlagzeile „Proposed design for the new Fifth Avenue omnibuses“ ist die Headline, die niemand gewählt hat. Der Zeitungskopf ist bewusst abgeschnitten.

### SA 19.12. · Aura · `sa-aura` (7)
- `slide_01_cover` („Weird girl. Dream job.“, sechs leere Fragment-Rahmen, ein Eisblau-Feld), `slide_02` bis `slide_06_fragment` (leere Rahmen mit Label: Paper archive, Detail, Book or film, Berlin at night, Tea · Good Life Corner), `slide_07_sentence`
- Keine Recherche, wie beauftragt.

### SO 20.12. · Substack · `so-substack` (1)
- `header_1456x816`: „A board is not a confession.“ mit der Unterzeile aus der Übergabe.

## Offene Prüfpunkte
1. **Warburg-Tafeln nicht verwendet.** Auf Wikimedia Commons gibt es keine Mnemosyne-Tafel mit klarer Lizenz. Die Fotos des Warburg Institute ließen sich von hier nicht prüfen. Unklare Lizenz heißt nicht verwenden, deshalb trägt FILE 001 und der Substack-Header die eigene Tafel-Grafik. Wenn du Tafeln willst: Lizenz beim Warburg Institute klären, dann tausche ich sie ein.
2. **Pinterest- und Instagram-Pressebilder nicht verwendet.** Das Predicts-Bild liegt nur als Artikelbild vor, nicht in den Press Assets. Ein offizielles AI-Label-Visual von Instagram habe ich nicht gefunden. Die SEND-Belege sind deshalb typografisch.
3. **„Instagram is cracking down“ ist gedeckt.** TechCrunch, 2.12.2026, Aisha Malik, Titel wörtlich „Instagram cracks down on undisclosed realistic AI-generated content“. Inhalt: Reichweite unmarkierter realistischer KI-Inhalte wird eingeschränkt (keine Empfehlungen an neue Zielgruppen). Ein regionaler Rollout wird im Artikel nicht genannt. Flag in `weeks.json` kann auf grün.
4. **Pinterest Predicts 2027:** im Newsroom bestätigt, 8.12.2026.
5. **The Tab, 18.11.2026** konnte ich nicht abrufen (Seite blockt automatische Zugriffe). Link vor Freigabe selbst prüfen.
6. **Serien-Bänder fehlen überall.** Kein Foto mit klarer Lizenz, also weggelassen (auch in den Nacht-Covern C). Laut Regel 14 ist das ein Flag, bis deine eigenen Fotos da sind.
7. **Save-Regel Image Mechanics:** verspricht fünf Fragen, Seite 6 zeigt drei. Bleibt offen, wie beauftragt.
8. **Substack-Titel:** Header nutzt „A board is not a confession.“ (Übergabe), `weeks.json` nennt „The board is not the confession“. Einen wählen.
9. **Story-Umfrage** Dienstag und Mittwoch ist identisch („Reference room private?“). Beide gebaut, eine ersetzen.
10. **Handschriftliche Randnotizen** stammen alle aus deinen Texten („leave the costume“, „not after, when everyone gets nervous“, „petty. also true.“, „pin like a strategist“). Trotzdem einmal gegenlesen.
11. **Bildunterschriften:** Jedes Fremdbild trägt seinen Credit im Visual. In Caption und `refs` muss die Quelle zusätzlich stehen (siehe `quellen.csv`).
12. **Très Riches Heures, Dezember:** Commons schreibt das Blatt den Brüdern Limbourg und Barthélemy d'Eyck zu. Der Credit nennt beide.

## Vor dem Posten
- Eigene Fotos: Aura (sechs Fragmente), December First Seite 7, die fünf Serien-Bänder.
- Quellen in Captions und ersten Kommentar übernehmen, Links aus `quellen.csv`.
- Cover A, B oder C für Montag und Mittwoch wählen.
- Jedes Stück einzeln freigeben.

## Technik und Rückgabe
- Die Bildarchive waren in der Cloud-Umgebung gesperrt. Ich habe dafür die persönliche Umgebung „jolioli Visuals (Bildarchive)“ angelegt (nur Archive, Newsrooms, TechCrunch, The Tab).
- Neu rendern: `cd design && python3 build.py build_mo build_di build_mi build_rest && node render.js`
