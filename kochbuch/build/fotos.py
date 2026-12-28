"""Ein echtes Beispielfoto je Grundzutat (Open Food Facts, offener S3-Spiegel) als Sprite.
Aufruf: fotos.py kat.json cache ausgabe [n]  -  mit n: Kontaktbogen der n besten Kandidaten."""
import json,sys,os,urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageOps,ImageDraw
kat,cache,out=sys.argv[1:4]; N=int(sys.argv[4]) if len(sys.argv)>4 else 0; T=176; COLS=14
d=json.load(open(kat)); os.makedirs(cache,exist_ok=True); os.makedirs(out,exist_ok=True)
wahl=json.load(open('wahl.json')) if os.path.exists('wahl.json') else {}
c={}
for z in d['z']:
    seen={}
    for k,v in d['c'].items():
        if k.split('/')[1]==z['id']:
            for p in v: seen[p[1]]=p
    c[z['id']]=sorted(seen.values(),reverse=True)[:9]
pfad=lambda b:f'{b[:3]}/{b[3:6]}/{b[6:9]}/{b[9:]}' if len(b)>8 else b
def get(p):
    f=f'{cache}/{p[1]}.jpg'
    if os.path.exists(f): return
    try: open(f,'wb').write(urllib.request.urlopen('https://openfoodfacts-images.s3.eu-west-3.amazonaws.com/data/'+pfad(p[1])+'/1.400.jpg',timeout=20).read())
    except Exception as e: os.path.exists(f) and os.remove(f); return str(e)
with ThreadPoolExecutor(24) as ex: err=[e for e in ex.map(get,[p for v in c.values() for p in v]) if e]
print('fehlend',len(err),err[:2])
def tile(p,t):
    im=ImageOps.contain(ImageOps.exif_transpose(Image.open(f'{cache}/{p[1]}.jpg')).convert('RGB'),(t-8,t-8)); s=Image.new('RGB',(t,t),'white'); s.paste(im,((t-im.width)//2,(t-im.height)//2)); return s
ok=lambda p:os.path.exists(f'{cache}/{p[1]}.jpg')
c={k:[p for p in v if ok(p)] for k,v in c.items()}
if N:
    ids=[z['id'] for z in d['z']]; per=60
    for s in range(0,len(ids),per):
        sh=Image.new('RGB',(4*(N*96+14),15*112),'#dde'); dr=ImageDraw.Draw(sh)
        for i,k in enumerate(ids[s:s+per]):
            x,y=(i%4)*(N*96+14),(i//4)*112; dr.text((x+2,y),k,fill='red')
            for j,p in enumerate(c[k][:N]): sh.paste(tile(p,96),(x+j*96,y+14))
        sh.save(f'{out}/bogen{s//per}.png')
else:
    its=[(z,c[z['id']][wahl.get(z['id'],0)]) if wahl.get(z['id'],0)>=0 and len(c[z['id']])>wahl.get(z['id'],0) else (z,None) for z in d['z']]
    n=sum(1 for _,p in its if p); sh=Image.new('RGB',(COLS*T,-(-n//COLS)*T),'white'); i=0; zs=[]
    for z,p in its:
        if p: sh.paste(tile(p,T),((i%COLS)*T,(i//COLS)*T))
        zs.append([z['id'],z['name'],z['gang'],int(z['v']),i if p else -1,p[1] if p else '']); i+=bool(p)
    sh.save(f'{out}/fotos.webp',quality=70,method=6)
    json.dump({'kachel':T,'spalten':COLS,'zeilen':-(-n//COLS),'zutaten':zs},open(f'{out}/zutaten.json','w'),ensure_ascii=False,separators=(',',':')); print(n,'Fotos',os.path.getsize(f'{out}/fotos.webp')//1024,'KB')
