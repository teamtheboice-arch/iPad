"""Schneidet die erzeugten Bögen (s0..s10.jpg, je 5x5, s6 4x3) in ein Sprite für Kochbuch, Rezept und Kochmodus.
Aufruf: zutatenbilder.py <bogenordner> <site>"""
import json,sys,os
from PIL import Image,ImageChops,ImageStat
q,site=sys.argv[1:3]; T=176; COLS=14
def mitte(b,y,x):
    if b==0: return ([200,470,750,1027,1300][x],[205,475,750,1027,1300][y],270)
    if b==6: return ([191,567,934,1309][x],[205,537,890][y],330)
    return ([152,450,745,1045,1345][x],[150,448,742,1026,1312][y],292) if b in(2,3) else ([155,455,750,1042,1340][x],[150,432,725,1010,1308][y],300)if b in(4,5) else (150+300*x,150+300*y,300)
def weiss(t):
    # Bogen 8 hat je Zelle einen leicht grauen Grund: Ebene aus den vier Ecken schätzen und herausrechnen.
    n=t.width; e=[ImageStat.Stat(t.crop((x,y,x+14,y+14))).mean for x,y in((3,3),(n-17,3),(3,n-17),(n-17,n-17))]
    g=Image.new('RGB',(2,2)); g.putdata([tuple(round(v) for v in c) for c in e]); g=g.resize((n,n),Image.BILINEAR)
    return Image.merge('RGB',[ImageChops.add(a,ImageChops.invert(b)).point(lambda v:255 if v>=250 else v) for a,b in zip(t.split(),g.split())])
j=json.load(open(f'{site}/zutaten.json')); n=len(j['zutaten']); z=-(-n//COLS); sh=Image.new('RGB',(COLS*T,z*T),'white'); bo={}
for i,r in enumerate(j['zutaten']):
    b=min(6,i//25) if i<162 else 7+(i-162)//25; k=i-b*25 if i<162 else (i-162)%25; c=4 if b==6 else 5; im=bo.setdefault(b,Image.open(f'{q}/s{b}.jpg').convert('RGB'))
    x,y,s=mitte(b,k//c,k%c); t=Image.new('RGB',(s,s),'white'); a=(round(x-s/2),round(y-s/2)); box=(max(0,a[0]),max(0,a[1]),min(im.width,a[0]+s),min(im.height,a[1]+s))
    t.paste(im.crop(box),(box[0]-a[0],box[1]-a[1]))
    if b==8: t=weiss(t)
    sh.paste(t.resize((T,T),Image.LANCZOS),(i%COLS*T,i//COLS*T)); r[4]=i; del r[5:]
j.update(kachel=T,spalten=COLS,zeilen=z); json.dump(j,open(f'{site}/zutaten.json','w'),ensure_ascii=False,separators=(',',':'))
sh.save(f'{site}/zutaten.webp',quality=80,method=6); print(n,z,os.path.getsize(f'{site}/zutaten.webp')//1024,'KB')
