---
name: video-regie
description: Macht aus Kampagnen-Standbildern Bewegung – schreibt Video-Prompts (Kamerafahrt, Produkt-Drehung, Übergänge, Schnittfolge) für Bild-zu-Video-Modelle wie Seedance, Kling oder Veo und plant einen 10–30-Sekunden-Spot mit Schnitten. Nutzen für Reels, Produktfilme und Launch-Teaser.
---

# Video-Regie – Stills in Bewegung

## Video-Prompt-Baukasten (ein Clip = eine Bewegung)
`[START FRAME = Bild]` · **Subjekt-Bewegung** (was bewegt sich, wie schnell, Gewicht) · **Kamera** (dolly in / slow push / orbit 30° / handheld drift / static locked-off / crane up) · **Licht-Veränderung** (Wolke zieht vorbei, Flackern) · **Dauer** (3–6 s) · **Stil** (gleicher Film-Look wie Kampagne) · **Ausschlüsse** (no morphing, no warping logo, no extra limbs, product shape stays constant).

Beispiele:
- Produkt-Drehung: `slow 45° orbit around the bottle, camera at label height, product stays perfectly rigid, light glints move across glass, 5s`
- Detail-Reveal: `macro slow push-in on clasp, shallow focus pull from background to clasp, 4s`
- Mensch: `model turns head toward camera and breaks into a natural laugh, hair moves with breeze, handheld micro-shake, 4s`

## Spot planen (10–30 s)
| # | Start-Bild | Bewegung | Dauer | Schnitt/Übergang | Ton |
Struktur: Hook-Bewegung (0–2 s) → Welt → Produkt-Detail → Mensch → Hero + Text. Schnitte auf Bewegung oder Match-Cut (Form/Farbe).

## Erzeugen & Schneiden
- Higgsfield verbunden: Video-Kosten schätzen, Freigabe holen, dann Clips generieren (Start-Frame = finales Bild).
- Zusammenschnitt lokal: Clips in `final/video/` → mit ffmpeg aneinanderreihen (Claude kann den Befehl bauen), oder in CapCut/Reel-Studio. Für Sprecher-Reels: `/reel-studio`.
