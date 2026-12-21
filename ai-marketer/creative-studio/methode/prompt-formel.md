# Die Prompt-Formel (Meister-Prompt)

Ein Kampagnen-Prompt beschreibt ein **Foto, das ein echtes Team gemacht hat**, nicht ein „schönes KI-Bild“.
Schreib ihn wie ein Shooting-Briefing, in dieser Reihenfolge:

| # | Baustein | Frage | Beispiel |
|---|---|---|---|
| 1 | **Shot-Typ & Zweck** | Was ist das für ein Bild in der Kampagne? | „Editorial product hero shot for a luxury olive oil launch“ |
| 2 | **Subjekt / Produkt** | Form, Proportion, Material, Label – exakt | „tall architectural glass bottle, narrow neck, brushed stainless steel cap, white embroidered linen label“ |
| 3 | **Styling & Requisiten** | Was liegt daneben, warum? | „a folded linen napkin, one bruised olive branch, a ceramic dish with a hairline crack“ |
| 4 | **Ort / Set** | Wo genau, welche Oberfläche? | „on a honed travertine counter in a sunlit Mallorcan kitchen“ |
| 5 | **Licht** | Quelle, Richtung, Härte, Tageszeit | „hard late-morning window light from camera left, crisp shadow, no fill“ |
| 6 | **Kamera & Optik** | Kamera, Brennweite, Blende, Perspektive | „shot on medium format, 80mm, f/5.6, eye level, slightly off-centre“ |
| 7 | **Film / Look** | Farbe, Korn, Kontrast, Referenz-Ära | „Kodak Portra 400, soft grain, muted greens, natural contrast“ |
| 8 | **Realismus & Imperfektion** | Was macht es echt? | „visible dust on glass, fingerprint on the cap, slightly uneven label stitching“ |
| 9 | **Menschen (falls)** | Alter, Haut, Haare, Pose, Ausdruck, Hände | „woman in her 50s, visible pores and fine lines, mid-laugh, hands slightly out of focus“ |
| 10 | **Komposition & Format** | Platz für Text? Seitenverhältnis | „negative space top third for headline, 4:5“ |
| 11 | **Ausschlüsse** | Was darf nicht passieren? | „no symmetry, no glow, no golden hour, no plastic skin, no extra fingers, no text artifacts“ |

## Regeln
- **Konkret schlägt Adjektiv.** „Hard window light from camera left“ statt „beautiful lighting“.
- **Ein Licht, eine Welt.** Alle Bilder einer Kampagne teilen Licht, Film-Look, Ort und Farbpalette. Diese Konstanten stehen in der *Art-Direction-Bibel* und werden in jeden Prompt kopiert.
- **Produkt-Treue:** Immer das echte Produktfoto als Referenzbild mitgeben; im Prompt nur beschreiben, was die Referenz nicht zeigt.
- **Englisch prompten** (Modelle verstehen es am besten), Notizen gern Deutsch.
- **Varianten statt Glück:** Pro Shot 3 Varianten, die sich in genau *einer* Variable unterscheiden (Licht, Winkel oder Styling) – so lernst du, was wirkt.

## Prompt-Gerüst zum Kopieren
```
[SHOT TYPE] for [BRAND/CAMPAIGN]. [SUBJECT with exact materials and proportions].
Styled with [PROPS]. Set in [LOCATION + SURFACE]. [LIGHT: source, direction, quality, time].
Shot on [CAMERA], [LENS]mm, f/[APERTURE], [ANGLE]. [FILM/COLOR GRADE].
Real-world detail: [IMPERFECTIONS]. [PEOPLE: age, skin texture, pose, expression].
Composition: [FRAMING], [NEGATIVE SPACE], aspect ratio [X:Y].
Avoid: perfect symmetry, glossy CGI look, oversaturated glow, golden hour cliché, plastic skin, warped text.
```
