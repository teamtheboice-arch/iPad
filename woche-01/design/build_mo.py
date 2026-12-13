from lib import *

S = "mo-signal"
PIG = "met_372725_Whistler_The_Savoy_Pigeons.jpg"
PIG_BOX = (1450, 1750, 500, 400)          # zwei Tauben auf der Brüstung
PIG_TIGHT = (1600, 1840, 240, 200)        # die rechte Taube allein
PIG_WIDE = (300, 1150, 1950, 1650)        # Brücke, Themse, Tauben
CREDIT = "Image: James McNeill Whistler, The Savoy Pigeons, 1896 · The Met, CC0"



W, H = 1080, 1920

# ---------- Cover A · Silhouette groß, Archivbild ----------
b = []
b.append(f'<div class="blk" style="left:0;top:0;width:1080px;height:1000px;background:{C["olive"]}"></div>')
b.append(label("Signal Report · 14 Dec 2026", 92, 300, 24, C["bone"]))
b.append(f'<div class="blk" style="left:92px;top:340px;width:220px;height:2px;background:{C["brass"]}"></div>')
b.append(T(f"Two signals.<br>One {u('skip')}.", 84, 372, 920, 156, color=C["bone"]))
b.append(paper(118, 760, 880, 720, crop(PIG, PIG_BOX, 0, 0, 880, 720, cls="mult mono"), seed=11, color=C["paper"], rot=-1.5, amp=9))
b.append(tape(470, 738, 170, 46, rot=4))
b.append(thread(W, H, "M1080 640 C 1010 700, 1040 860, 960 980 S 840 1260, 1018 1520 S 1060 1800, 1000 1920", (958, 984)))
b.append(ink("arrow", 640, 1490, 110, rot=200))
b.append(T("leave the costume", 760, 1530, 300, 54, "hand", C["ink"]))
b.append(label("The Skip List", 92, 1560, 22, C["ink"]))
b.append(label(CREDIT, 92, 1700, 17, C["mauve"], "letter-spacing:.16em"))
b.append(ctx("Pinterest published Predicts 2027 on 8 December. Instagram is cracking down on undisclosed realistic AI content.", 92, 1745, 880, C["ink"], 26))
emit(S, "cover_A_silhouette", W, H, page(W, H, C["bone"], "".join(b)))

# ---------- Cover B · Belege-Collage auf dem Redaktionstisch ----------
b = []
b.append(f'<div class="blk" style="left:0;top:640px;width:1080px;height:1280px;background:{C["olive"]}"></div>')
b.append(label("Signal Report", 80, 296, 24))
b.append(label("14.12.", 880, 296, 24))
b.append(T(f"Two signals. One {u('skip')}.", 76, 352, 940, 112))
# Beleg 1
r1 = (label("Send 01", 40, 38, 22, C["olive"]) +
      T("Pinterest", 36, 82, 420, 92) +
      T("Pinterest tells you what people will want.", 40, 196, 380, 30, "newsi") +
      label("Pinterest Newsroom · 8 Dec 2026", 40, 302, 15, C["mauve"], "letter-spacing:.16em"))
b.append(paper(70, 690, 470, 360, r1, seed=21, rot=-3.5))
b.append(ink("pin", 255, 668, 60, sw=3))
# Beleg 2
r2 = (label("Send 02", 40, 38, 22, C["olive"]) +
      T("AI label", 36, 82, 420, 92) +
      T("Instagram tells you what it will trust.", 40, 196, 380, 30, "newsi") +
      label("TechCrunch · 2 Dec 2026", 40, 302, 15, C["mauve"], "letter-spacing:.16em"))
b.append(paper(560, 760, 460, 360, r2, seed=22, rot=2.8))
b.append(ink("pin", 760, 738, 60, sw=3))
# Beleg 3 · Skip
r3 = (crop(PIG, PIG_BOX, 0, 0, 560, 448, cls="mult mono") +
      label("Skip", 28, 470, 24, C["ink"]) + T("the copy", 120, 452, 300, 56))
b.append(paper(260, 1150, 560, 540, r3, seed=23, rot=-1.2, color=C["bone"]))
b.append(tape(240, 1130, 150, 44, rot=-14))
b.append(tape(700, 1640, 150, 44, rot=-10))
b.append(thread(W, H, "M0 1080 C 180 1180, 420 1290, 600 1380 S 900 1530, 1080 1600", (600, 1380)))
b.append(ink("star_small", 940, 520, 80, color=C["ink"]))
b.append(label(CREDIT, 80, 1760, 17, C["bone"], "letter-spacing:.16em"))
b.append(ctx("Pinterest published Predicts 2027 on 8 December. Instagram is cracking down on undisclosed realistic AI content.", 80, 1805, 920, C["bone"], 24))
emit(S, "cover_B_belege", W, H, page(W, H, C["bone"], "".join(b)))

# ---------- Cover C · Nacht, Blitz ----------
b = []
night = "filter:grayscale(1) invert(1) contrast(1.5) brightness(1.05);mix-blend-mode:screen;"
b.append(crop(PIG, (1380, 1700, 640, 520), 0, 560, 1080, 880, fx=night))
b.append(f'<div class="blk" style="left:0;top:0;width:1080px;height:560px;background:{C["ink"]}"></div>')
b.append(label("Signal Report · After dark", 90, 310, 22, C["silver"]))
b.append(T(f"Two signals.", 84, 360, 920, 140, color=C["bone"]))
b.append(T(f"One {u('skip')}.", 84, 1450, 920, 140, color=C["bone"]))
b.append(f'<div class="blk" style="left:90px;top:1640px;width:900px;height:2px;background:{C["silver"]}"></div>')
b.append(ink("star", 820, 640, 150, color=C["paper"], sw=2.6))
b.append(ink("star_small", 930, 800, 70, color=C["paper"]))
b.append(thread(W, H, "M0 1210 C 160 1180, 300 1240, 420 1300 S 640 1330, 700 1250", (700, 1250)))
b.append(label(CREDIT, 90, 1680, 17, C["silver"], "letter-spacing:.16em"))
bd,_=band("pinterest-screenshot_IMG_0614_band_signal-report.png",640,1090,300,rot=-8,mark=False)
b.append(bd)
b.append(label("Ribbon · Pinterest ref, source open",640,1730,13,C["silver"],"letter-spacing:.12em"))
b.append(ctx("Pinterest published Predicts 2027 on 8 December. Instagram is cracking down on undisclosed realistic AI content.", 90, 1735, 520, C["silver"], 24))
emit(S, "cover_C_nacht", W, H, page(W, H, C["ink"], "".join(b), grain=False))

# ---------- Overlays (transparent, unteres Drittel ab y 1500 frei) ----------
o = []
o.append(paper(60, 210, 760, 300,
               label("Signal Report", 44, 40, 22, C["olive"]) + T(f"Two signals.<br>One {u('skip')}.", 40, 84, 700, 92),
               seed=31, rot=-1.5))
o.append(thread(W, H, "M820 360 C 900 330, 980 380, 1080 340", (900, 344)))
emit(S, "overlay_0-00_two-signals", W, H, page(W, H, "", "".join(o), transparent=True), True)

o = []
o.append(paper(300, 640, 700, 420,
               label("Send 01 · Pinterest", 44, 44, 24, C["olive"]) +
               T("Pinterest tells you what people will want.", 40, 96, 620, 62) +
               label("Source: Pinterest Newsroom,<br>Predicts 2027, 8 Dec 2026", 44, 322, 20, C["mauve"], "letter-spacing:.14em"),
               seed=32, rot=2))
o.append(ink("pin", 620, 610, 64, sw=3))
emit(S, "overlay_0-04_send-pinterest", W, H, page(W, H, "", "".join(o), transparent=True), True)

o = []
o.append(paper(70, 300, 720, 420,
               label("Send 02 · AI label", 44, 44, 24, C["olive"]) +
               T("Instagram tells you what it will trust.", 40, 96, 640, 62) +
               label("Source: TechCrunch, 2 Dec 2026", 44, 348, 20, C["mauve"], "letter-spacing:.14em"),
               seed=33, rot=-2.2, color=C["bone"]))
o.append(tape(640, 282, 150, 44, rot=12))
emit(S, "overlay_0-19_send-ai-label", W, H, page(W, H, "", "".join(o), transparent=True), True)

o = []
o.append(paper(140, 380, 800, 640, crop(PIG, PIG_BOX, 0, 0, 800, 640, cls="mult mono"), seed=34, rot=1.2))
o.append(thread(W, H, "M120 1000 C 320 900, 640 640, 980 420", (560, 742)))
o.append(paper(200, 1080, 700, 250,
               label("Skip the copy", 40, 34, 24, C["ink"]) +
               T("Keep the mechanism. Leave the costume.", 38, 82, 640, 50, "disp"),
               seed=35, rot=-1, color=C["paper"]))
emit(S, "overlay_0-36_skip-the-copy", W, H, page(W, H, "", "".join(o), transparent=True), True)

o = []
o.append(paper(120, 560, 840, 420,
               T(f"Curation is the new {u('originality')}.", 52, 60, 740, 96),
               seed=36, rot=-.8, color=C["paper"]))
o.append(ink("star", 860, 470, 130))
o.append(ink("star_small", 80, 960, 70))
emit(S, "overlay_0-50_curation", W, H, page(W, H, "", "".join(o), transparent=True), True)

# ---------- Stories (oben und unten je 250 px frei) ----------
b = []
b.append(crop(PIG, PIG_WIDE, 0, 250, 1080, 920, cls="mult mono"))
b.append(f'<div class="blk" style="left:0;top:1170px;width:1080px;height:500px;background:{C["olive"]}"></div>')
b.append(T(f"Two signals. One {u('skip')}.", 80, 1240, 920, 110, color=C["bone"]))
b.append(label("Signal Report · Mon 18:30", 84, 1580, 22, C["bone"]))
b.append(thread(W, H, "M1080 300 C 980 420, 1000 640, 900 760", (900, 760)))
emit(S, "story_1_cover", W, H, page(W, H, C["bone"], "".join(b)))

b = []
b.append(f'<div class="blk" style="left:0;top:0;width:1080px;height:1920px;background:{C["olive"]}"></div>')
b.append(paper(90, 300, 900, 760, crop(PIG, PIG_TIGHT, 0, 0, 900, 760, cls="mult mono"), seed=41, rot=1.5, color=C["bone"]))
b.append(T(f"Do you {u('copy')} trends?", 90, 1120, 900, 108, color=C["bone"]))
b.append(ink("arrow", 820, 1300, 120, rot=100, color=C["bone"]))
emit(S, "story_2_poll", W, H, page(W, H, C["olive"], "".join(b)))

b = []
b.append(T(f"Curation is the new {u('originality')}.", 90, 420, 900, 128))
b.append(paper(470, 1000, 520, 640, crop(PIG, PIG_BOX, 0, 0, 520, 640, cls="mult mono"), seed=42, rot=-2))
b.append(f'<div class="blk" style="left:90px;top:960px;width:300px;height:2px;background:{C["brass"]}"></div>')
b.append(ink("spiral", 140, 1120, 150))
b.append(thread(W, H, "M0 1500 C 140 1460, 300 1560, 440 1520", (440, 1520)))
emit(S, "story_3_answer", W, H, page(W, H, C["bone"], "".join(b)))
