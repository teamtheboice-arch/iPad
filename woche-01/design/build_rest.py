from lib import *
from build_mi import board

DEC = "commons_TRH_Decembre.jpg"
DECH = "commons_TRH_December_hires.jpg"
JAN = "commons_TRH_Janvier.jpg"
HW = "met_826811_Harpers_Weekly_1885-12-05.jpg"
CR_DEC = "Image: Limbourg brothers / Barthélemy d'Eyck, Très Riches Heures, December · Public domain via Wikimedia Commons"
CR_JAN = "Image: Limbourg brothers, Très Riches Heures, January · Public domain via Wikimedia Commons"
CR_DEC_DE = "Bild: Brüder Limbourg / Barthélemy d'Eyck, Très Riches Heures, Dezember · gemeinfrei, Wikimedia Commons"
LUN_DEC = (0, 20, 1110, 590)
LUN_JAN = (60, 20, 1213, 600)


def arcs(cx, cy, rs, color, W, H, sw=2):
    p = "".join(f'<path d="M{cx-r} {cy} A {r} {r} 0 0 1 {cx+r} {cy}" fill="none" stroke="{color}" stroke-width="{sw}"/>' for r in rs)
    return f'<svg class="layer" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{p}</svg>'


# ================= DO 17.12. · December First · Carousel =================
S = "do-december"; W, H = 1080, 1350
def n(i, c): return label(f"{i:02d} / 07", 860, 80, 20, c)

b = [block(0, 0, W, H, C["burg"])]
b.append(crop(DEC, (0, 20, 1110, 1230), 150, 120, 780, 864))
b.append(arcs(540, 480, [430, 450], C["brass"], W, H))
b.append(label("December First", 80, 80, 22, C["rosel"]))
b.append(paper(90, 900, 900, 330,
               label("Unrealistic, on schedule", 44, 44, 20, C["burg"]) +
               T(f"Start with {u('December')}.", 40, 90, 840, 128),
               seed=81, rot=-1.2, color=C["rosel"]))
b.append(thread(W, H, "M1080 600 C 1000 640, 980 760, 940 860", (940, 860)))
b.append(n(1, C["rosel"]))
b.append(label(CR_DEC, 80, 1290, 13, C["rosel"], "letter-spacing:.1em"))
b.append(ctx("December First is my method. We set the year-end image first, then build the content strategy backwards.", 70, 1240, 940, C["rosel"], 19))
bd,_=band("pinterest-screenshot_IMG_0614_band_december-first.png",938,420,125,rot=4,mark=False)
b.append(bd)
b.append(label("Ribbon · Pinterest ref",938,665,11,C["rosel"],"letter-spacing:.1em"))
b.append(label("source open",938,680,11,C["rosel"],"letter-spacing:.1em"))
emit(S, "slide_01_cover", W, H, page(W, H, C["burg"], "".join(b), grain=False))

b = [block(0, 0, W, H, C["rosel"])]
b.append(crop(DEC, LUN_DEC, 540, 0, 540, 290))
b.append(label("December headline", 80, 80, 22, C["burg"]))
b.append(T(f"What {u('headline')} should stand above you in December?", 76, 380, 920, 96))
b.append(block(80, 900, 200, 2, C["brass"]))
b.append(T("One sentence. Not five wishes in a coat.", 80, 940, 860, 48, "newsi"))
b.append(ink("vine", 860, 1080, 140))
b.append(label(f"02 / 07", 80, 1270, 20, C["burg"]))
b.append(label("Image: Très Riches Heures, December · Public domain", 400, 1272, 15, C["mauve"], "letter-spacing:.12em"))
emit(S, "slide_02_headline", W, H, page(W, H, C["rosel"], "".join(b)))

b = [block(0, 0, W, H, C["paper"])]
b.append(label("Calendar, backwards", 80, 80, 22, C["burg"]))
b.append(paper(80, 170, 380, 560, crop(DEC, (0, 0, 1110, 1700), 0, 0, 380, 560), seed=83, rot=-2))
b.append(paper(620, 230, 380, 560, crop(JAN, (0, 0, 1333, 1960), 0, 0, 380, 560), seed=84, rot=2.4))
b.append(label("December", 90, 760, 20, C["ink"]))
b.append(label("January", 640, 820, 20, C["ink"]))
b.append(ink("arrow", 450, 330, 170, rot=0, sw=3))
b.append(T(f"Then we go {u('backwards')}. Proof first, posts later.", 76, 880, 930, 62))
b.append(T("Context: December First is my method. We set the year-end image first, then build the content strategy backwards.", 80, 1070, 880, 30, "news", C["ink"]))
b.append(thread(W, H, "M460 300 C 520 260, 580 260, 640 320", (550, 270)))
b.append(n(3, C["burg"]))
b.append(label("Images: Très Riches Heures, December and January · Public domain", 80, 1290, 14, C["mauve"], "letter-spacing:.12em"))
emit(S, "slide_03_backwards", W, H, page(W, H, C["paper"], "".join(b)))

b = [block(0, 0, W, H, C["burg"])]
b.append(label("The order", 80, 80, 22, C["rosel"]))
rows = ["December Image.", "Year Arc.", "Content System.", "Weekly Signals.", "Formats and campaigns."]
for i, r in enumerate(rows):
    y = 200 + i * 210
    b.append(block(80, y, 920, 1.5, C["brass"]))
    b.append(label(f"{i+1:02d}", 84, y + 30, 24, C["brass"]))
    txt = f"{u('December')} Image." if i == 0 else r
    b.append(T(txt, 220, y + 46, 800, 86 if i < 4 else 72, color=C["rosel"] if i else C["paper"]))
b.append(block(80, 1250, 920, 1.5, C["brass"]))
b.append(thread(W, H, "M0 1300 C 120 1280, 200 1330, 300 1300", (300, 1300)))
b.append(n(4, C["rosel"]))
emit(S, "slide_04_order", W, H, page(W, H, C["burg"], "".join(b), grain=False))

b = [block(0, 0, W, H, C["rosel"])]
b.append(crop(DEC, (380, 600, 400, 330), 0, 0, 1080, 760))
b.append(label("For the talent", 80, 820, 22, C["burg"]))
b.append(T(f"If a post does not pay into December, it is {u('decoration')}.", 76, 870, 930, 82))
b.append(thread(W, H, "M1080 700 C 980 760, 940 700, 860 760", (860, 760)))
b.append(n(5, C["paper"]))
b.append(label("Image: Très Riches Heures, December (detail) · Public domain", 80, 1290, 14, C["mauve"], "letter-spacing:.12em"))
emit(S, "slide_05_talent", W, H, page(W, H, C["rosel"], "".join(b)))

b = [block(0, 0, W, H, C["paper"])]
b.append(label("For the creative director", 80, 80, 22, C["burg"]))
b.append(T(f"{u('Slots')} come last.", 76, 200, 920, 130))
b.append(T("Image comes first.", 76, 360, 920, 130, "dispr", C["burg"]))
b.append(paper(480, 640, 520, 600, crop(JAN, LUN_JAN, 0, 0, 520, 600), seed=86, rot=1.5))
b.append(tape(620, 620, 150, 44, rot=-8, color="rgba(176,138,74,.55)"))
b.append(ink("loop", 90, 820, 220))
b.append(n(6, C["burg"]))
b.append(label("Image: Très Riches Heures, January · Public domain", 80, 1290, 14, C["mauve"], "letter-spacing:.12em"))
emit(S, "slide_06_creative-director", W, H, page(W, H, C["paper"], "".join(b)))

b = [block(0, 0, W, H, C["rosel"])]
b.append(label("Unrealistic, on schedule", 80, 80, 22, C["burg"]))
b.append(T(f"What is your December {u('headline')}?", 76, 140, 920, 96))
b.append(frame(130, 450, 820, 760, C["burg"], 3, "border-style:dashed"))
b.append(label("Placeholder · Jolina's own photo · Good Life Corner", 170, 800, 20, C["burg"]))
b.append(thread(W, H, "M950 450 C 1000 420, 1040 470, 1080 440", (1000, 430)))
b.append(n(7, C["burg"]))
emit(S, "slide_07_your-headline", W, H, page(W, H, C["rosel"], "".join(b)))

SW, SH = 1080, 1920
b = [block(0, 0, SW, SH, C["burg"])]
b.append(crop(DEC, LUN_DEC, 0, 300, SW, 580))
b.append(T(f"Start with {u('December')}.", 84, 1000, 920, 140, color=C["rosel"]))
b.append(arcs(540, 1560, [300, 320], C["brass"], SW, SH))
emit(S, "story_1_start", SW, SH, page(SW, SH, C["burg"], "".join(b), grain=False))

b = [block(0, 0, SW, SH, C["rosel"])]
b.append(T(f"Your December {u('headline')}?", 84, 360, 920, 140))
b.append(paper(160, 760, 760, 760, crop(DECH, (560, 40, 760, 660), 0, 0, 760, 760), seed=88, rot=-1.5))
emit(S, "story_2_question", SW, SH, page(SW, SH, C["rosel"], "".join(b)))

# ================= LinkedIn DI 15.12. (DE) =================
S = "di-linkedin"
W, H = 1200, 627
b = [block(0, 0, W, H, C["plum"])]
b.append(paper(700, 50, 450, 530, crop(DEC, LUN_DEC, 0, 0, 450, 530), seed=91, rot=2, color=C["paper"]))
b.append(label("December First", 70, 70, 22, C["silver"]))
b.append(T(f"Ich fange hier nicht mit einem {u('Tipp')} an.", 64, 130, 600, 84, color=C["paper"]))
b.append(block(70, 520, 300, 2, C["silver"]))
b.append(label("Bild: Très Riches Heures, Dezember · gemeinfrei", 70, 548, 15, C["silver"], "letter-spacing:.12em"))
b.append(thread(W, H, "M600 627 C 640 560, 700 600, 720 540", (720, 540)))
b.append(ctx("Hi, ich bin Jolina. Ich arbeite in Berlin als Content Strategy Manager an der Schnittstelle von Popkultur, Creatorn, Artists und Brands.", 64, 345, 600, C["rosel"], 24))
emit(S, "news_1200x627", W, H, page(W, H, C["plum"], "".join(b), grain=False))

W, H = 1080, 1350
b = [block(0, 0, W, H, C["bone"])]
b.append(block(0, 0, W, 560, C["burg"]))
b.append(crop(DEC, (150, 40, 810, 520), 180, 80, 720, 460))
b.append(label("December First", 80, 640, 22, C["burg"]))
b.append(T(f"Ich fange hier nicht mit einem {u('Tipp')} an.", 76, 700, 920, 108))
b.append(block(80, 1100, 920, 2, C["silver"]))
b.append(T("Erst die Headline im Dezember, dann der Weg dahin.", 80, 1130, 900, 36, "newsi", C["ink"]))
b.append(thread(W, H, "M1080 520 C 1000 580, 1020 640, 960 700", (960, 700)))
b.append(label(CR_DEC_DE, 80, 1290, 13, C["mauve"], "letter-spacing:.1em"))
b.append(ctx("Hi, ich bin Jolina. Ich arbeite in Berlin als Content Strategy Manager an der Schnittstelle von Popkultur, Creatorn, Artists und Brands.", 80, 930, 920, C["mauve"], 26))
emit(S, "dokument-cover_1080x1350", W, H, page(W, H, C["bone"], "".join(b)))

# ================= LinkedIn DO 17.12. (DE) =================
S = "do-linkedin"
HW_BOX = (180, 330, 2200, 1350)   # Kutsche und Bildunterschrift, ohne Zeitungskopf
W, H = 1200, 627
b = [block(0, 0, W, H, C["bone"])]
b.append(crop(HW, HW_BOX, 0, 0, 760, 572, cls="mult"))
b.append(paper(440, 150, 720, 300,
               label("Headline Debt", 40, 34, 20, C["burg"]) +
               T(f"Der Kalender ist voll. Das Image ist {u('Zufall')}.", 36, 76, 650, 62),
               seed=95, rot=-1.5, color=C["paper"]))
b.append(block(800, 488, 340, 3, C["silver"]))
b.append(label("Bild: Harper's Weekly, 5.12.1885 · The Met, CC0", 24, 594, 15, C["mauve"], "letter-spacing:.12em"))
b.append(thread(W, H, "M1200 80 C 1140 120, 1160 160, 1100 180", (1100, 180)))
b.append(ctx("Slots entstehen schneller als Entscheidungen. Das nenne ich Headline Debt.", 800, 506, 360, C["mauve"], 22))
emit(S, "news_1200x627", W, H, page(W, H, C["bone"], "".join(b)))

W, H = 1080, 1350
b = [block(0, 0, W, H, C["plum"])]
b.append(paper(60, 60, 960, 820, crop(HW, (120, 300, 2300, 1950), 0, 0, 960, 820, cls="mult"), seed=96, rot=.6, color=C["bone"]))
b.append(paper(120, 640, 860, 380,
               label("Headline Debt", 44, 40, 22, C["burg"]) +
               T(f"Der Kalender ist voll. Das Image ist {u('Zufall')}.", 40, 90, 780, 92),
               seed=97, rot=-2, color=C["paper"]))
b.append(block(120, 1090, 860, 3, C["silver"]))
b.append(T("Reichweite heute, falsche Headline morgen.", 120, 1120, 860, 40, "newsi", C["rosel"]))
b.append(label("Bild: Harper's Weekly, 5. Dezember 1885 · The Met, CC0", 120, 1280, 15, C["silver"], "letter-spacing:.12em"))
b.append(thread(W, H, "M0 1200 C 120 1160, 200 1230, 300 1190", (300, 1190)))
b.append(ctx("Slots entstehen schneller als Entscheidungen. Das nenne ich Headline Debt.", 120, 1190, 860, C["rosel"], 28))
emit(S, "dokument-cover_1080x1350", W, H, page(W, H, C["plum"], "".join(b), grain=False))

# ================= SO 20.12. · Substack-Header =================
S = "so-substack"
W, H = 1456, 816
b = [block(0, 0, W, H, C["ink"])]
g, _, _ = board(980, 150, 400, 300, bg="#2b1c24", line=C["rose"], sw=2, gap=20, pad=26)
b.append(g)
b.append(label("The Image File · File 001", 110, 170, 20, C["brass"]))
b.append(T(f"A board is not a {u('confession')}.", 104, 220, 820, 92, color=C["paper"]))
b.append(T("On reference rooms, visibility and the speed of a screenshot.", 110, 470, 760, 34, "newsi", C["rosel"]))
b.append(block(110, 600, 1236, 1.5, C["brass"]))
b.append(thread(W, H, "M1380 450 C 1360 520, 1300 540, 1280 600", (1280, 600)))
emit(S, "header_1456x816", W, H, page(W, H, C["ink"], "".join(b), grain=False))

# ================= SA 19.12. · Aura · Carousel =================
S = "sa-aura"
W, H = 1080, 1350
def ph(x, y, w, h, txt, color=None):
    color = color or C["rose"]
    return (frame(x, y, w, h, color, 3, "border-style:dashed") +
            label(txt, x + 28, y + h - 56, 20, C["rosel"] if color == C["rosel"] else C["mauve"]))

b = [block(0, 0, W, H, C["bone"])]
spots = [(80, 420, 300, 380), (400, 380, 280, 300), (700, 440, 300, 360), (90, 830, 260, 300), (380, 710, 320, 420), (730, 830, 260, 300)]
for i, (x, y, w, h) in enumerate(spots):
    b.append(frame(x, y, w, h, C["rose"], 3, "border-style:dashed"))
b.append(block(380, 710, 320, 420, C["ice"], "opacity:.55"))
b.append(T(f"Weird girl. {u('Dream')} job.", 76, 110, 940, 124))
b.append(block(0, 1190, W, 160, C["rose"]))
b.append(label("Aura · six fragments · own photos", 80, 1310, 20, C["ink"]))
b.append(thread(W, H, "M1080 320 C 1000 360, 960 300, 900 340", (900, 340)))
b.append(ctx("things that inspired me recently as a weird girl working her dream job in the creative industry", 80, 1205, 920, C["ink"], 25))
bd,_=band("pinterest-screenshot_IMG_0582_band_aura.png",880,240,120,rot=4,mark=False)
b.append(bd)
b.append(label("Ribbon · Pinterest ref, source open",560,330,12,C["mauve"],"letter-spacing:.1em"))
emit(S, "slide_01_cover", W, H, page(W, H, C["bone"], "".join(b)))

frags = [
    ("Paper archive", lambda: ph(140, 140, 800, 1000, "Placeholder · Paper archive · own photo")),
    ("A detail only you would choose", lambda: ph(300, 300, 480, 600, "Placeholder · Detail · own photo") + ink("star_small", 820, 220, 90)),
    ("Book or film", lambda: ph(80, 80, 920, 620, "Placeholder · Book or film · own photo") + block(80, 760, 920, 2, C["brass"])),
    ("Berlin at night", lambda: block(0, 0, W, H, C["plum"]) + ph(80, 280, 920, 940, "Placeholder · Berlin at night · flash", C["rosel"])),
    ("Tea, quiet, Good Life Corner", lambda: ph(200, 120, 680, 900, "Placeholder · Tea · Good Life Corner") + ink("vine", 860, 1040, 160)),
]
for i, (name, fn) in enumerate(frags):
    bg = C["plum"] if i == 3 else (C["paper"] if i % 2 else C["bone"])
    body = fn()
    body += thread(W, H, ["M0 1300 C 100 1260 180 1320 260 1290", "M1080 120 C 1000 160 960 100 900 140",
                           "M0 760 C 100 720 200 800 300 760", "M1080 1240 C 980 1200 920 1260 840 1230",
                           "M0 200 C 80 160 160 220 220 180"][i],
                   [(260, 1290), (900, 140), (300, 760), (840, 1230), (220, 180)][i])
    emit(S, f"slide_{i+2:02d}_fragment", W, H, page(W, H, bg, body))

b = [block(0, 0, W, H, C["rosel"])]
b.append(paper(120, 320, 840, 640,
               T(f"I have a creative job, so I need to be good at {u('life')}.", 60, 90, 720, 92),
               seed=99, rot=-1.8, color=C["paper"]))
b.append(tape(460, 300, 160, 46, rot=4, color="rgba(185,203,210,.85)"))
b.append(ink("spiral", 820, 1060, 130))
b.append(thread(W, H, "M0 1150 C 140 1110, 240 1180, 360 1140", (360, 1140)))
emit(S, "slide_07_sentence", W, H, page(W, H, C["rosel"], "".join(b)))
