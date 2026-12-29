"""Je Laden ein Sprite mit echten Produkten, Eigenmarke zuerst (ja!, GUT&GÜNSTIG, K-Classic ...). Nur für die Einkaufsliste.
Aufruf: laeden.py kat.json cache ausgabe [bogen]  -  mit bogen: Kontaktbögen mit den 4 besten Kandidaten."""
import json,sys,os,re,urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageOps,ImageDraw
kat,cache,out=sys.argv[1:4]; BOGEN=len(sys.argv)>4; T=168; COLS=14
d=json.load(open(kat)); os.makedirs(cache,exist_ok=True); os.makedirs(out,exist_ok=True)
wahl=json.load(open('laden_wahl.json')) if os.path.exists('laden_wahl.json') else {}
MARKE={ # (günstige Eigenmarke, andere Eigenmarken)
'rewe':(r'^ja\b!?',r'^rewe|wilhelm brandenburg'),'edeka':(r'^gut ?(&|und) ?g(ü|u)nstig',r'^edeka'),
'lidl':(r'^(milbona|freshona|italiamo|kania|vemondo|belbake|baresa|combino|dulano|metzgerfrisch|vitasia|solevita|maribel|alesto|golden sun|grafschafter|primadonna)',r'^lidl|^chef select'),
'aldi':(r'^(milsani|goldähren|le gusto|cucina|asia green garden|king.s crown|rio d.oro|sweet valley|meine metzgerei|almare|bon-ri)',r'^aldi|gut ?bio|my vay'),
'kaufland':(r'^k-?classic|^k classic',r'^k-|kaufland'),'penny':(r'^penny',r'natur ?gut|food for future|mühlenhof|best moments'),
'netto':(r'^(gutes land|mondo italiano|hofmaier)',r'^netto|bio ?bio'),'dm':(r'^dm ?bio|^dm$',r'^dm'),'alnatura':(r'^alnatura',r'^alnatura')}
def rang(s,p):
    a,b=MARKE[s]; m=p[3].strip(); return (3 if re.search(a,m,re.I) else 1.6 if re.search(b,m,re.I) else 0)+p[0]*.45
L={s:{z['id']:sorted(d['c'].get(f"{s}/{z['id']}",[]),key=lambda p:-rang(s,p))[:4] for z in d['z']} for s in MARKE}
pfad=lambda b:f'{b[:3]}/{b[3:6]}/{b[6:9]}/{b[9:]}' if len(b)>8 else b
def get(code):
    f=f'{cache}/{code}.jpg'
    if os.path.exists(f) or os.path.exists(f+'.weg'): return
    b=code.zfill(13)
    for c in dict.fromkeys([pfad(code),pfad(b)]):
        try: open(f,'wb').write(urllib.request.urlopen('https://openfoodfacts-images.s3.eu-west-3.amazonaws.com/data/'+c+'/1.400.jpg',timeout=8).read()); return
        except Exception: os.path.exists(f) and os.remove(f)
    open(f+'.weg','w').close()
with ThreadPoolExecutor(48) as ex: list(ex.map(get,sorted({p[1] for v in L.values() for q in v.values() for p in q})))
da=lambda p:os.path.exists(f'{cache}/{p[1]}.jpg')
def tile(p,t):
    im=ImageOps.exif_transpose(Image.open(f'{cache}/{p[1]}.jpg')).convert('RGB'); im=ImageOps.contain(im,(t-6,t-6)); s=Image.new('RGB',(t,t),'white'); s.paste(im,((t-im.width)//2,(t-im.height)//2)); return s
for s,v in L.items():
    its=[(z,[p for p in v[z['id']] if da(p)]) for z in d['z']]
    if BOGEN:
        its=[x for x in its if x[1]]; C=10; W=154; sh=Image.new('RGB',(C*W,-(-len(its)//C)*92),'#dde'); dr=ImageDraw.Draw(sh)
        for i,(z,ps) in enumerate(its):
            x,y=i%C*W,i//C*92; dr.text((x+2,y),z['id'][:14]+'|'+ps[0][3][:11],fill='red')
            for j,p in enumerate(ps[:2]): sh.paste(tile(p,76),(x+j*76,y+13))
        sh.save(f'{out}/{s}.jpg',quality=88); continue
    w=wahl.get(s,{}); e={}; bilder=[]
    for z,ps in its:
        i=w.get(z['id'],0)
        if i<0 or i>=len(ps): continue
        p=ps[i]; e[z['id']]=[len(bilder),p[3].strip(),p[2].strip(),p[4].strip(),p[1]]; bilder.append(p)
    n=-(-len(bilder)//COLS); sh=Image.new('RGB',(COLS*T,n*T),'white')
    for i,p in enumerate(bilder): sh.paste(tile(p,T),(i%COLS*T,i//COLS*T))
    sh.save(f'{out}/{s}.webp',quality=66,method=6); json.dump({'kachel':T,'spalten':COLS,'zeilen':n,'p':e},open(f'{out}/{s}.json','w'),ensure_ascii=False,separators=(',',':'))
    print(s,len(e),os.path.getsize(f'{out}/{s}.webp')//1024,'KB')
