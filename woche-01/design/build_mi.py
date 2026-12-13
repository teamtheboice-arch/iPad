from lib import *

S = "mi-file001"
W, H = 1080, 1920
FILE = "The Image File · File 001"


def board(x, y, w, h, cols=3, rows=2, bg=None, line=None, gap=36, pad=48, pins=True, sw=3, lit=None):
    """Eigene Grafik: leere Tafel mit sechs leeren Pin-Rahmen. Keine fremden Pins."""
    bg = bg or C["ink"]
    line = line or C["rosel"]
    out = [block(x, y, w, h, bg)]
    fw = (w - 2 * pad - (cols - 1) * gap) / cols
    fh = (h - 2 * pad - (rows - 1) * gap) / rows
    k = 0
    for r in range(rows):
        for c in range(cols):
            fx = x + pad + c * (fw + gap)
            fy = y + pad + r * (fh + gap)
            if lit is not None and k == lit:
                out.append(block(fx, fy, fw, fh, C["paper"]))
            out.append(frame(fx, fy, fw, fh, line, sw))
            if pins:
                out.append(f'<div class="blk" style="left:{fx+fw/2-7:.0f}px;top:{fy-7:.0f}px;width:14px;height:14px;border-radius:50%;background:{C["brass"]}"></div>')
            k += 1
    return "".join(out), fw, fh


# Cover A · Tafel als Silhouette des Denkens
b = [block(0, 0, W, H, C["plum"])]
g, fw, fh = board(110, 860, 860, 640)
b.append(g)
b.append(label(FILE, 116, 300, 26, C["rosel"]))
b.append(block(116, 344, 260, 2, C["brass"]))
b.append(T(f"A board is not a {u('confession')}.", 108, 380, 880, 132, color=C["paper"]))
# roter Faden verbindet zwei leere Rahmen
b.append(thread(W, H, "M0 1080 C 120 1060, 200 1000, 300 1000 S 520 1240, 690 1290 S 900 1320, 1080 1250", (690, 1290)))
b.append(T("pin like a strategist", 620, 1560, 440, 50, "hand", C["rosel"]))
b.append(label("Own graphic · no borrowed pins", 116, 1700, 17, C["rose"], "letter-spacing:.14em"))
b.append(ctx("In November, a report said people found a celebrity’s secret Pinterest. Unconfirmed. This is not about gossip.", 116, 1560, 470, C["rosel"], 26))
emit(S, "cover_A_tafel", W, H, page(W, H, C["plum"], "".join(b), grain=False))

# Cover B · Collage aus zwei Tafel-Details
b = [block(0, 0, W, H, C["plum"])]
d1, _, _ = board(-260, -120, 900, 700, sw=4)
d2, _, _ = board(-500, -260, 900, 700, sw=4)
b.append(paper(80, 300, 600, 520, f'<div style="position:absolute;inset:0;overflow:hidden">{d1}</div>', seed=61, rot=-3, color=C["ink"], under=False))
b.append(paper(430, 1060, 580, 540, f'<div style="position:absolute;inset:0;overflow:hidden">{d2}</div>', seed=62, rot=2.5, color=C["ink"], under=False))
b.append(tape(560, 290, 150, 46, rot=14, color="rgba(201,138,150,.85)"))
b.append(tape(400, 1060, 150, 46, rot=-12, color="rgba(201,138,150,.85)"))
b.append(paper(130, 860, 820, 300,
               label(FILE, 40, 38, 22, C["burg"]) +
               T(f"A board is not a {u('confession')}.", 36, 84, 760, 86),
               seed=63, rot=-.6, color=C["paper"]))
b.append(thread(W, H, "M700 560 C 820 640, 900 760, 880 860", (880, 860)))
b.append(ink("star_small", 180, 1300, 90, color=C["rosel"]))
b.append(ctx("In November, a report said people found a celebrity’s secret Pinterest. Unconfirmed. This is not about gossip.", 110, 1730, 860, C["rosel"], 28))
emit(S, "cover_B_collage", W, H, page(W, H, C["plum"], "".join(b), grain=False))

# Cover C · Nacht, Blitz auf einen einzigen Rahmen
b = [block(0, 0, W, H, C["ink"])]
g, fw, fh = board(150, 700, 780, 560, bg="#2b1c24", line=C["silver"], lit=1, sw=2)
b.append(g)
b.append(label("File 001 · after dark", 156, 300, 24, C["silver"]))
b.append(T("A board is", 150, 350, 900, 140, color=C["paper"]))
b.append(T(f"not a {u('confession')}.", 150, 1330, 900, 140, color=C["paper"]))
b.append(ink("star", 760, 560, 160, color=C["paper"]))
b.append(ink("star_small", 880, 690, 70, color=C["paper"]))
b.append(thread(W, H, "M1080 1600 C 940 1560, 860 1640, 760 1600", (760, 1600)))
bd,_=band("pinterest-screenshot_IMG_0613_band_image-file.png",660,1545,200,rot=0,mark=False)
b.append(paper(640,1530,240,330,'<div style="position:absolute;inset:0;background:#fff"></div>',seed=64,rot=4,color="#fff",under=False))
b.append(f'<div style="position:absolute;left:0;top:0">{bd.replace("rotate(0deg)","rotate(4deg)")}</div>')
b.append(label("Ribbon · Pinterest ref, source open",560,1880,13,C["silver"],"letter-spacing:.12em"))
b.append(ctx("In November, a report said people found a celebrity’s secret Pinterest. Unconfirmed. This is not about gossip.", 150, 1560, 440, C["silver"], 24))
emit(S, "cover_C_nacht", W, H, page(W, H, C["ink"], "".join(b), grain=False))

# Overlays (transparent, ab y 1500 frei)
def ov(name, body):
    emit(S, name, W, H, page(W, H, "", body, transparent=True), True)

ov("overlay_0-00_file-001",
   paper(80, 220, 560, 240, label("The Image File", 44, 44, 24, C["burg"]) + T("FILE 001", 40, 92, 500, 104, "dispr"), seed=71, rot=-2, color=C["paper"])
   + thread(W, H, "M640 340 C 720 300, 800 380, 900 330", (900, 330)))

ov("overlay_0-03_unconfirmed",
   paper(240, 560, 760, 420,
         label("Fact boundary", 44, 44, 24, C["burg"]) +
         T(f"{u('Unconfirmed')}. Both of them.", 40, 96, 680, 92) +
         label("Source: The Tab, 18 Nov 2026", 44, 340, 20, C["mauve"], "letter-spacing:.14em"),
         seed=72, rot=1.5, color=C["paper"]))

g, _, _ = board(140, 300, 800, 600)
ov("overlay_0-10_reference-rooms", g +
   paper(200, 860, 700, 260, T(f"Reference rooms are {u('image')}.", 40, 50, 620, 80), seed=73, rot=-1.5, color=C["paper"]))

ov("overlay_0-24_talent",
   paper(70, 260, 640, 380,
         label("For the talent", 44, 44, 24, C["burg"]) +
         T(f"Inspiration is not a {u('confession')}.", 40, 96, 560, 88),
         seed=74, rot=-2.4, color=C["rosel"])
   + tape(560, 240, 150, 46, rot=16))

ov("overlay_0-38_creative-director",
   paper(300, 700, 700, 460,
         label("For the creative director", 44, 44, 24, C["burg"]) +
         T(f"Who sees what?<br>Who may {u('share')} it?", 40, 96, 620, 96),
         seed=75, rot=1.8, color=C["paper"])
   + ink("pin", 620, 670, 64, sw=3))

ov("overlay_0-52_pin-like-a-strategist",
   paper(90, 480, 900, 380,
         T(f"Pin like a {u('strategist')},<br>not like a diary.", 48, 60, 820, 104),
         seed=76, rot=-1, color=C["paper"])
   + ink("star", 880, 400, 120))

# Storys (oben und unten je 250 px frei)
b = [block(0, 0, W, H, C["plum"])]
b.append(T(f"FILE 001 is not about the {u('pins')}.", 90, 360, 900, 124, color=C["paper"]))
g, _, _ = board(90, 900, 900, 680, pins=True)
b.append(g)
emit(S, "story_1_not-the-pins", W, H, page(W, H, C["plum"], "".join(b), grain=False))

b = [block(0, 0, W, H, C["rose"])]
g, _, _ = board(170, 330, 740, 560, cols=2, rows=2, bg=C["plum"])
b.append(g)
b.append(T(f"Reference room {u('private')}?", 90, 1000, 900, 116, color=C["ink"]))
b.append(thread(W, H, "M0 1400 C 180 1360, 300 1440, 420 1400", (420, 1400)))
emit(S, "story_2_poll", W, H, page(W, H, C["rose"], "".join(b)))

b = [block(0, 0, W, H, C["ink"])]
b.append(T("Inspiration is not a confession.", 90, 380, 900, 112, color=C["rosel"]))
b.append(T(f"Visibility still needs {u('rules')}.", 90, 1150, 900, 112, color=C["paper"]))
b.append(block(90, 940, 900, 2, C["brass"]))
b.append(ink("spiral", 800, 760, 140, color=C["rosel"]))
emit(S, "story_3_rules", W, H, page(W, H, C["ink"], "".join(b), grain=False))
