from lib import *

S = "di-mechanics"
W, H = 1080, 1350
IMP = "commons_RitrattoMuseoFerranteImperato.jpg"
WORM = "commons_1655_Frontispiece_Museum_Wormiani.jpg"
FA = "met_437139_Monogrammist_FA_Cabinet_of_Curiosities.jpg"
CR_IMP = "Image: Ferrante Imperato, Dell'Historia Naturale, Naples 1599 · Public domain via Wikimedia Commons"
CR_WORM = "Image: Museum Wormianum, frontispiece, 1655 · Public domain via Wikimedia Commons"
CR_FA = "Image: Monogrammist FA, Cabinet of Curiosities, 1664 · The Met, CC0"
ENG = "mult mono"


def num(n, x, y, color=None):
    return label(f"{n:02d} / 07", x, y, 20, color or C["ink"])


def credit(text, x, y, color=None, w=None):
    return label(text, x, y, 16, color or C["mauve"], "letter-spacing:.14em")


# 01 · Cover: Imperatos Kabinett groß, These auf gerissenem Papier
b = []
b.append(crop(IMP, (0, 0, 2000, 1537), 0, 0, 1080, 830, cls=ENG))
b.append(block(0, 830, 1080, 520, C["rosel"]))
b.append(paper(70, 640, 860, 470,
               label("Image Mechanics · The Petty Audit", 48, 46, 22, C["burg"]) +
               T(f"Your reference room is already {u('posting')}.", 44, 96, 780, 96),
               seed=51, rot=-1.6, amp=10))
b.append(tape(820, 620, 150, 46, rot=18, color="rgba(183,121,95,.70)"))
b.append(thread(W, H, "M1080 1010 C 1010 1080, 1000 1180, 930 1240 S 760 1300, 690 1350", (930, 1240)))
b.append(num(1, 70, 1200, C["burg"]))
b.append(credit(CR_IMP, 70, 1270))
b.append(ctx("I mean every reference room people can see, share or screenshot, not only a public profile.", 70, 1122, 940, C["burg"], 24))
b.append(paper(880,40,160,300,"",seed=55,rot=5,color=C["paper"]))
bd,_=band("pinterest-screenshot_IMG_0614_band_image-mechanics.png",892,52,136,rot=5,mark=False)
b.append(bd)
b.append(label("Ribbon · Pinterest ref",893,270,11,C["mauve"],"letter-spacing:.1em"))
b.append(label("source open",893,285,11,C["mauve"],"letter-spacing:.1em"))
emit(S, "slide_01_cover", W, H, page(W, H, C["rosel"], "".join(b)))

# 02 · Taste goes public: Bilderwand als Band, Text oben
b = []
b.append(label("Taste goes public", 80, 96, 22, C["burg"]))
b.append(T(f"Your taste is {u('public')} long before your strategy is.", 76, 150, 900, 104))
b.append(paper(200, 640, 880, 610, crop(FA, (600, 480, 1700, 1180), 0, 0, 880, 610, cls="mult"), seed=52, edges="tlb", rot=0, color=C["paper"]))
b.append(block(80, 600, 2, 650, C["clay"]))
b.append(ink("spiral", 70, 1120, 110))
b.append(thread(W, H, "M0 560 C 120 540, 260 600, 380 560 S 560 500, 640 540", (640, 540)))
b.append(num(2, 860, 96, C["burg"]))
b.append(credit(CR_FA, 80, 1285))
emit(S, "slide_02_taste-public", W, H, page(W, H, C["rosel"], "".join(b)))

# 03 · Boards, collaborators, screenshots: Besucher als Hochformat rechts
b = []
b.append(crop(IMP, (1310, 760, 640, 700), 560, 0, 520, 1350, cls=ENG))
b.append(block(540, 0, 4, 1350, C["burg"]))
b.append(T("Boards.", 70, 170, 480, 104))
b.append(T("Collaborators.", 70, 290, 480, 76))
b.append(T(f"{u('Screenshots')}.", 70, 384, 480, 80))
b.append(T("Order matters too.", 72, 560, 440, 44, "newsi"))
b.append(paper(56, 880, 450, 330,
               label("Context", 30, 30, 18, C["burg"]) +
               T("I mean every reference room people can see, share or screenshot, not only a public profile.", 30, 68, 390, 30, "news"),
               seed=53, rot=-1, color=C["paper"]))
b.append(num(3, 72, 96, C["burg"]))
b.append(thread(W, H, "M460 640 C 520 700, 600 720, 700 690 S 900 620, 1080 700", (700, 690)))
b.append(label("Image: Imperato, Naples 1599 · Public domain", 72, 1280, 16, C["mauve"], "letter-spacing:.14em"))
emit(S, "slide_03_boards", W, H, page(W, H, C["rosel"], "".join(b)))

# 04 · For the talent: der Zeigefinger, ganz nah
b = []
b.append(crop(IMP, (1230, 770, 330, 260), 0, 0, 1080, 850, cls=ENG))
b.append(block(0, 850, 1080, 500, C["clay"]))
b.append(label("For the talent", 80, 900, 22, C["paper"]))
b.append(T(f"Treat every board like a future {u('screenshot')}.", 76, 950, 920, 84, color=C["paper"]))
b.append(ink("arrow", 820, 690, 140, rot=-30, color=C["ink"]))
b.append(thread(W, H, "M0 120 C 120 160, 200 120, 300 160", (300, 160)))
b.append(num(4, 860, 1260, C["paper"]))
b.append(label("Image: Imperato, Naples 1599 · Public domain", 80, 1265, 16, C["paper"], "letter-spacing:.14em"))
emit(S, "slide_04_talent", W, H, page(W, H, C["rosel"], "".join(b)))

# 05 · For the creative director: Worms beschriftete Fächer
b = []
b.append(block(0, 0, 1080, 1350, C["rosel"]))
b.append(paper(60, 80, 960, 700, crop(WORM, (840, 800, 760, 430), 0, 0, 960, 700, cls=ENG), seed=55, rot=.8, color=C["paper"]))
b.append(tape(80, 66, 140, 44, rot=-20, color="rgba(101,30,46,.55)"))
b.append(label("For the creative director", 80, 850, 22, C["burg"]))
b.append(T(f"Sort {u('access')} before the campaign starts.", 76, 900, 900, 92))
b.append(T("not after, when everyone gets nervous", 600, 1120, 440, 46, "hand"))
b.append(thread(W, H, "M1080 820 C 960 860, 900 800, 820 830", (820, 830)))
b.append(num(5, 860, 850, C["burg"]))
b.append(credit(CR_WORM, 80, 1270))
emit(S, "slide_05_creative-director", W, H, page(W, H, C["rosel"], "".join(b)))

# 06 · The check: rein typografisch, ohne Bild
b = []
b.append(label("The check", 90, 110, 22, C["burg"]))
b.append(block(90, 150, 140, 2, C["burg"]))
qs = ["Who sees it?", "Who shares it?", f"What stays {u('private')}?"]
for i, q in enumerate(qs):
    y = 260 + i * 300
    b.append(label(f"0{i+1}", 96, y + 30, 26, C["clay"]))
    b.append(T(q, 190, y, 820, 118 if i < 2 else 112, "dispr" if i == 1 else "disp"))
b.append(ink("star_small", 900, 1120, 90))
b.append(thread(W, H, "M90 1210 C 260 1250, 420 1180, 560 1230", (560, 1230)))
b.append(num(6, 860, 110, C["burg"]))
emit(S, "slide_06_the-check", W, H, page(W, H, C["paper"], "".join(b)))

# 07 · Save this: Burgunder-Akzent, Krokodil als kleines Detail
b = []
b.append(block(0, 0, 1080, 1350, C["rosel"]))
b.append(block(0, 0, 1080, 620, C["burg"]))
b.append(label("Save this", 80, 110, 22, C["rosel"]))
b.append(T(f"Save this before your mood board becomes your {u('headline')}.", 76, 170, 930, 80, color=C["paper"]))
b.append(paper(300, 690, 700, 420, crop(IMP, (560, 70, 1100, 300), 0, 0, 700, 420, cls=ENG), seed=57, rot=-2, color=C["paper"]))
b.append(tape(620, 670, 140, 42, rot=6, color="rgba(183,121,95,.75)"))
b.append(T("petty. also true.", 70, 1160, 400, 52, "hand"))
b.append(thread(W, H, "M0 760 C 90 800, 160 760, 240 820", (240, 820)))
b.append(num(7, 860, 110, C["rosel"]))
b.append(credit(CR_IMP, 80, 1270))
emit(S, "slide_07_save", W, H, page(W, H, C["rosel"], "".join(b)))

# Storys
SW, SH = 1080, 1920
b = []
b.append(block(0, 0, SW, SH, C["plum"]))
b.append(label("The Image File · File 001", 90, 330, 24, C["rosel"]))
b.append(T(f"Tomorrow: {u('FILE 001')}.", 84, 390, 900, 120, color=C["paper"]))
b.append(frame(300, 760, 480, 640, C["rosel"], 3))
b.append(ink("pin", 510, 730, 60, color=C["rosel"], sw=3))
b.append(thread(SW, SH, "M0 1500 C 200 1450, 380 1560, 540 1400", (540, 1400)))
emit(S, "story_1_tomorrow", SW, SH, page(SW, SH, C["plum"], "".join(b), grain=False))

b = []
b.append(crop(FA, (600, 480, 1700, 1180), 0, 250, SW, 760, cls="mult"))
b.append(T(f"Reference room {u('private')}?", 84, 1080, 920, 116))
b.append(label("Image: Monogrammist FA, 1664 · The Met, CC0", 90, 1620, 18, C["mauve"], "letter-spacing:.14em"))
b.append(thread(SW, SH, "M1080 1060 C 980 1020, 900 1080, 820 1040", (820, 1040)))
emit(S, "story_2_poll", SW, SH, page(SW, SH, C["rosel"], "".join(b)))
