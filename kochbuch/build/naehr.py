"""naehr.txt + tempo-food-db (USDA SR Legacy, CC BY 4.0) -> site/naehr.json. Aufruf: python3 -I naehr.py <tempolife-foods.json> <naehr.txt> <site>"""
import json,sys
usda=[x for x in json.load(open(sys.argv[1])) if x['source']=='usda_sr_legacy']; aus={}; mies=[]
F=['protein_g','carbs_g','fat_g','fiber_g','sugar_g','saturated_fat_g','salt_g']
for l in open(sys.argv[2]):
    if l[0]=='#' or not l.strip(): continue
    i,q,k,st,el,u,*mi=l.rstrip('\n').split('|'); k=float(k); assert len(mi)==5,l
    if q[0]=='=': w=[float(x) for x in q[1:].split(',')]; kc=k; name='von Hand'
    else:
        t=[x.strip() for x in q.lower().split(', ')]; c=[x for x in usda if all(y in x['name'].lower() for y in t)]
        if not c: mies.append((i,'KEIN TREFFER',q)); continue
        b=min(c,key=lambda x:(abs(x['kcal_per_100g']-k)+(0 if x['name'].lower().startswith(t[0]) else 15),len(x['name'])))
        w=[round(b[f] or 0,2) for f in F]; kc=b['kcal_per_100g']; name=b['name']
        if abs(kc-k)>max(8,k*.12): mies.append((i,k,kc,name))
    s=w[0]*4+(w[1]-w[3])*4+w[3]*2+w[2]*9
    if i not in('weisswein','rotwein','essig','vanille') and abs(s-kc)>max(25,kc*.2): mies.append((i,'Brennwert',round(s),kc,name))
    e={}
    for x in u.split(','):
        if x: n=''.join(c for c in x if not(c.isdigit())).rstrip('.') ; z=x[len(n):].lstrip('.') if n=='Pck' else x[len(n):]; 
        if x and n in('Prise',) or x and n.startswith('Prise'): n='Prise'; z=x[5:]
        if x: e['Pck.' if n=='Pck' else n]=float(z)
    aus[i]=[kc,*w,*[float(x) for x in mi],float(st),float(el),e]
    if '-v' in sys.argv: print(i,'|',name[:70],kc,w)
ids={r[0] for r in json.load(open(sys.argv[3]+'/zutaten.json'))['zutaten']}
print('fehlt',ids-set(aus),'zu viel',set(aus)-ids); [print(*m) for m in mies]
json.dump(aus,open(sys.argv[3]+'/naehr.json','w'),ensure_ascii=False,separators=(',',':')); print(len(aus))
