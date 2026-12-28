"""Wählt je Zutat und Laden passende Produkte aus Open Food Facts (gefiltert auf Deutschland)."""
import json,re,sys,collections,math
src=sys.argv[1:-1]; out=sys.argv[-1]
S={ # Laden: (Regex auf 'stores', Regex auf Eigenmarken)
'rewe':(r'\brewe\b',r'^(ja!?|rewe.*|wilhelm brandenburg)$'),
'edeka':(r'\bedeka\b|marktkauf|e center',r'^(gut ?(&|und) ?günstig.*|edeka.*)$'),
'lidl':(r'\blidl\b',r'^(lidl.*|milbona|freshona|italiamo|kania|vemondo|belbake|baresa|combino|dulano|metzgerfrisch|vitasia|chef select.*|solevita|maribel|alesto|golden sun|grafschafter|primadonna)$'),
'aldi':(r'\baldi\b',r'^(aldi.*|milsani|gut ?bio|goldähren|le gusto|cucina|cucina nobile|asia green garden|king.s crown|rio d.oro|my vay|sweet valley|meine metzgerei|almare|bon-ri)$'),
'kaufland':(r'kaufland',r'^(k-.*|k classic|kaufland.*)$'),
'penny':(r'\bpenny\b',r'^(penny.*|natur ?gut|food for future|mühlenhof|best moments)$'),
'netto':(r'netto(?! ?(dk|dänemark|denmark))',r'^(netto.*|gutes land|bio ?bio|mondo italiano|hofmaier)$'),
'dm':(r'^\s*dm\b|, ?dm\b|dm-drogerie',r'^(dm|dm ?bio)$'),
'alnatura':(r'alnatura',r'^alnatura.*$')}
S={k:(re.compile(a,re.I),re.compile(b,re.I)) for k,(a,b) in S.items()}
GANG={'obst':('fruits','vegetables','potato','herbs','fresh','plant-based'),'fleisch':('meat','fish','seafood','plant-based','sausage','ham','poultry','meals')}
Z=[]
for l in open('zutaten.txt'):
    l=l.rstrip('\n')
    if not l or l[0]=='#':continue
    a=l.split('|'); id_,name,gang=a[:3]; v=a[-1]=='v'; rest=a[3:-1] if a[-1] in('v','') else a[3:]
    # Regex darf selbst | enthalten: Klammern balancieren
    inc='';i=0
    for i,p in enumerate(rest):
        inc+=('|' if i else '')+p
        if inc.count('(')==inc.count(')'):break
    if i+1<len(rest) and rest[i+1].startswith(('^','(')) : 
        i+=1; inc+='|'+rest[i]
        while inc.count('(')!=inc.count(')'): i+=1; inc+='|'+rest[i]
    exc=[x for x in rest[i+1:] if x.strip()]
    Z.append(dict(id=id_,name=name,gang=gang,v=v,inc=re.compile(inc,re.I),exc=re.compile('|'.join(exc),re.I) if exc else None))
GL=re.compile(r'fertiggericht|\bset\b|baby|hund|katze|\bab \d|monat|protein(?!quelle)|aroma|geschmack|kapsel|tabletten|migros|coop',re.I)
NEB=['mit','&','und','+','hummus','aufstrich','croutons','croûtons','cornichon','obazda','gnocchi','taschen','törtchen','sterne','bagel','minis','herzen','knixx','snack','chips','spread','purée','püree','geriffelt','cracker','creme','crema','mayo','smoothie','riegel','aufschnitt','mett','mischung','sticks','pops','kekse','konfitüre','brotaufstrich','bowl','salat','suppe','pommersche','unsortiert','glutenfrei','light','laktosefrei','pfanne','drink','gegrillt','eingelegt','fein geflickt','sauce','soße']
def fremd(z,b):
    b=b.lower()
    if z['id']=='linsen_dose': return 0
    return sum(1 for w in NEB if re.search(r'(?<!\w)'+re.escape(w)+r'(?!\w)' if len(w)<5 else re.escape(w),b) and w not in z['inc'].pattern.lower() and w not in z['name'].lower())
pre=re.compile('|'.join('(?:%s)'%z['inc'].pattern for z in Z),re.I)
C=collections.defaultdict(list); seen=set(); n=0
for f in src:
    for l in open(f):
        try:r=json.loads(l)
        except:continue
        code,name,gen,qty,brands,cats,stores,scans,compl,img,mod,lab=r
        if code in seen or not name or len(name)>60 or '.400.jpg' not in img or '/front_' not in img:continue
        if '/invalid/' in img: continue
        seen.add(code); nm=name.strip()
        bl=[b.strip() for b in brands.split(',') if b.strip()]
        st={k:('laden' if a.search(stores) else 'marke' if any(b.match(x) for x in bl) else None) for k,(a,b) in S.items()}
        if not any(st.values()):continue
        n+=1
        bare=nm
        for b in sorted(bl,key=len,reverse=True): bare=re.sub(re.escape(b),'',bare,flags=re.I)
        bare=re.sub(r'^[\W_]+|[\W_]+$','',re.sub(r'\s+',' ',bare))
        bare=re.sub(r'^(ja!|REWE( Bio| Beste Wahl)?|EDEKA( Bio)?|K-(Classic|Bio)|Gut ?& ?Günstig|dmBio|Alnatura)[\s,:-]*','',bare,flags=re.I)
        if not bare or not pre.search(bare) or GL.search(bare):continue
        for z in Z:
            m=z['inc'].search(bare)
            if not m or (z['exc'] and z['exc'].search(bare)):continue
            if z['gang'] in GANG and cats and not any(g in cats for g in GANG[z['gang']]):continue
            cov=(m.end()-m.start())/len(bare)
            f=fremd(z,bare)
            if f and cov<.75 and z['id'] not in('getrocknetetomaten',): continue
            sc=cov*2.2+math.log1p(float(scans or 0))*.9+float(compl or 0)*2-len(bare)/14-(m.start()>0)*.8+(1 if int(mod or 0)>1640995200 else -1)+('front_de' in img)*1
            for k,e in st.items():
                if e: C[k,z['id']].append((round(sc+(e=='marke')*.6,3),code,bare[0].upper()+bare[1:],', '.join(bl[:1]),qty[:18],e,img))
json.dump({'z':[dict(id=z['id'],name=z['name'],gang=z['gang'],v=z['v']) for z in Z],'c':{f'{k}/{i}':sorted(v,reverse=True)[:6] for (k,i),v in C.items()}},open(out,'w'),ensure_ascii=False)
print(n,'Produkte mit Laden;',len(Z),'Zutaten')
for k in S: print(k,sum(1 for a,b in C if a==k),end=' | ')
print('\nleer:',[z['id'] for z in Z if not any((k,z['id']) in C for k in S)])
