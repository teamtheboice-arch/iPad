const P = require('pptxgenjs');
const p = new P(); p.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5
const C = { ow:'F5F5F0', bk:'111111', red:'9C0D0D', rose:'E8B5B5', gr:'6B6B66', card:'1E1E1E', lc:'E9E9E2' };
const F='Geist', M='Geist Mono';
let n=0;
function slide(dark, title, notes){
  n++; const s=p.addSlide(); s.background={color:dark?C.bk:C.ow};
  const fc=dark?C.gr:C.gr;
  s.addText('BIANCO BERLIN  /  CONTENT WRAPPED 2026',{x:0.5,y:0.25,w:6,h:0.3,fontFace:M,fontSize:9,color:fc});
  s.addText(`${title.toUpperCase()}  /  ${String(n).padStart(2,'0')}`,{x:6.83,y:0.25,w:6,h:0.3,fontFace:M,fontSize:9,color:fc,align:'right'});
  if(notes) s.addNotes(notes);
  return s;
}
const T=(s,t,o)=>s.addText(t,Object.assign({fontFace:F,margin:0,valign:'top'},o));
const L=(s,t,o)=>s.addText(t,Object.assign({fontFace:M,fontSize:10,margin:0,charSpacing:1,valign:'top'},o));
const DIM={};require('child_process').execSync('identify -format "%f %w %h\\n" pdfimg/*.jpg').toString().trim().split('\n').forEach(l=>{const [f,w,h]=l.split(' ');DIM[f]=[+w,+h];});
function img(s,x,y,w,h,label,dark,f){ // ganzes Bild mit Zuschnitt (cover)
  if(f){const [iw,ih]=DIM[f+'.jpg'];const sc=Math.max(w/iw,h/ih);
    s.addImage({path:'pdfimg/'+f+'.jpg',x,y,w:iw*sc,h:ih*sc,sizing:{type:'cover',w,h}});}
  else{s.addShape(p.shapes.RECTANGLE,{x,y,w,h,fill:{color:dark?'2A2A2A':'D9D9D2'},line:{type:'none'}});}
  if(!label) return;
  s.addShape(p.shapes.RECTANGLE,{x,y,w,h:0.34,fill:{color:C.bk},line:{type:'none'}});
  L(s,label,{x:x+0.12,y:y+0.09,w:w-0.24,h:0.2,color:C.ow,fontSize:8.5});
}
function tile(s,x,y,w,h,big,lab,o={}){
  if(o.th){const tw=o.tw||Math.min(h*0.62,w*0.45); img(s,x,y,tw,h,'',false,o.th); x+=tw; w-=tw;}
  s.addShape(p.shapes.RECTANGLE,{x,y,w,h,fill:{color:o.fill||C.lc},line:{type:'none'}});
  L(s,lab,{x:x+0.2,y:y+0.18,w:w-0.4,h:0.3,color:o.lc||C.gr,fontSize:o.tw?7.5:9});
  T(s,big,{x:x+0.2,y:y+0.5,w:w-0.4,h:h*0.45,fontSize:o.fs||30,bold:true,color:o.bc||C.bk,valign:'top'});
  if(o.sub) T(s,o.sub,{x:x+0.2,y:y+h-0.75,w:w-0.4,h:0.6,fontSize:o.th&&o.tw?9:11,color:o.sc||C.gr,valign:'bottom'});
}

// 01 Cover
let s=slide(true,'Millane','Quelle: Zeitraum 01.01. bis 14.12.2026, Instagram und TikTok.');
T(s,'MILLANE',{x:0.6,y:1.7,w:6.5,h:1.3,fontSize:80,bold:true,color:C.ow});
T(s,'2026',{x:0.6,y:2.95,w:6.5,h:1.2,fontSize:72,bold:true,color:C.rose});
T(s,'Dein Jahr in Zahlen, Momenten und Applaus.',{x:0.6,y:4.4,w:6,h:0.5,fontSize:18,color:C.ow});
L(s,'TALENT EDITION  /  1. JAN BIS 14. DEZ 2026',{x:0.6,y:6.7,w:6,h:0.3,color:C.gr});
img(s,7.3,0.9,3.2,5.9,'',true,'i-001-000'); img(s,10.7,0.9,2.1,2.85,'',true,'i-001-001'); img(s,10.7,3.95,2.1,2.85,'',true,'i-001-002');

// 02 Community
s=slide(true,'Community','Quelle [B]: infludata Watchlist, Follower-Stand 14.12.2026 (IG 1.353.062, TT 7.071.608). 81 % weibliche Zuschauer:innen TikTok laut TikTok-Insights Aug bis Nov. Follower-Entwicklung laut monday überwiegend leicht negativ: bewusst NICHT gezeigt, nur Stand.');
T(s,'8,42 Mio.',{x:0.6,y:1.6,w:12,h:2.2,fontSize:150,bold:true,color:C.rose});
T(s,'Menschen folgen dir. Auf Instagram und TikTok.',{x:0.6,y:4.1,w:12,h:0.6,fontSize:26,color:C.ow});
L(s,'INSTAGRAM 1,35 MIO.   /   TIKTOK 7,07 MIO.   /   81 % FRAUEN UNTER DEINEN TIKTOK-ZUSCHAUER:INNEN',{x:0.6,y:6.5,w:12,h:0.3,color:C.gr,fontSize:11});

// 03 Reichweite
s=slide(false,'Reichweite','Quelle [B]: Meta- und TikTok-Insights (Export 14.12.), infludata Watchlist. Stories-Reichweite ist von infludata GESCHÄTZT. 734 Mio. = 587 + 87,7 + 59,0 (gerundet).');
T(s,'734 Mio.',{x:0.6,y:0.9,w:12,h:1.9,fontSize:130,bold:true,color:C.bk});
T(s,'Views und Reichweite für deinen Content 2026.',{x:0.6,y:2.85,w:12,h:0.5,fontSize:22,color:C.red});
const tw=2.9;
[['587 Mio.','TIKTOK-VIEWS'],['87,7 Mio.','IG-FEED'],['59,0 Mio.','IG-STORIES (GESCHÄTZT)'],['1.067','NEUE INHALTE']].forEach((t,i)=>tile(s,0.6+i*(tw+0.18),4.1,tw,2.6,t[0],t[1],{fs:36}));

// 04 Momente
s=slide(false,'Momente','Quellen [B]: Wimbledon 3,08 Mio. Reichweite, 176K Likes. „Life of the only daughter“ 29,8 Mio. Views TikTok (Instagram-Version „life as the only daughter“ 10,09 Mio.). [B] „this one I can carry“ 96.580 Shares, 8,06 Mio. Reichweite. Label-Drop (497K) hier nicht gezeigt, weil kein Thumbnail vorliegt; steht auf Folie 11. Regel: jede Video-Zahl mit eigenem Thumbnail.');
T(s,'Drei Momente haben dein Jahr geprägt',{x:0.6,y:0.75,w:12,h:0.7,fontSize:34,bold:true,color:C.bk});
T(s,'Wimbledon, deine Familie und ein Reel, das alle teilen.',{x:0.6,y:1.45,w:12,h:0.4,fontSize:16,color:C.red});
[['JULI / INSTAGRAM','3,08 Mio.','Reichweite für deinen Wimbledon-Moment. Dazu 176K Likes.'],
 ['AUGUST / TIKTOK','29,8 Mio.','Views für „Life of the only daughter“. Dein größtes Video.'],
 ['DEZEMBER / INSTAGRAM','96.580 Shares','„this one I can carry“ erreicht 8,06 Mio. Menschen.']].forEach((m,i)=>{
  const x=0.6+i*4.1; img(s,x,2.1,3.9,2.9,m[0],false,['i-004-003','i-005-006','i-004-005'][i]);
  T(s,m[1],{x,y:5.15,w:3.9,h:0.7,fontSize:34,bold:true,color:C.bk});
  T(s,m[2],{x,y:5.85,w:3.9,h:0.7,fontSize:13,color:C.gr});
});

// 05 Instagram
s=slide(false,'Instagram','Quellen: ER-Werte Jan bis Nov aus monday [A]: 3,9/3,6/2,6/3,1/3,0/3,7/3,9/3,6/3,6/3,5/4,1. Ø 3,5 %, Median 3,6 %. Post-Kennzahlen [B]: Top-Reichweite „life as the only daughter“ 10,09 Mio.; meiste Kommentare und Shares „this one I can carry“ 457 Kommentare, 96.580 Shares, 8,06 Mio. Reichweite; höchste Save-Rate „starting off fall fashion“ 0,91 % (5.950 Saves). IG-Saves erst ab ca. Aug 2026 erfasst. Weibliche Follower 83,6 % laut Meta.');
T(s,'Familie bringt Reichweite, Mode bringt Saves',{x:0.6,y:0.75,w:12,h:0.7,fontSize:32,bold:true,color:C.bk});
T(s,'Dein Instagram zeigt zwei Stärken, die sich ergänzen.',{x:0.6,y:1.42,w:12,h:0.4,fontSize:16,color:C.red});
img(s,0.6,2.05,4.0,4.8,'TOP REICHWEITE / AUG',false,'i-005-006');
tile(s,4.8,2.05,4.0,2.3,'10,09 Mio.','TOP REICHWEITE',{sub:'„life as the only daughter“'});
tile(s,8.95,2.05,3.8,2.3,'96.580','MEISTE SHARES',{th:'i-004-005',fs:24,sub:'„this one I can carry“. Dazu 457 Kommentare.'});
tile(s,4.8,4.55,4.0,2.3,'0,91 %','HÖCHSTE SAVE-RATE',{th:'i-005-008',fs:24,sub:'„starting off fall fashion“. 5.950 Saves.'});
tile(s,8.95,4.55,3.8,2.3,'4,1 %','ENGAGEMENT RATE NOVEMBER',{fill:C.bk,lc:C.gr,bc:C.rose,sub:'Dein bester Monat. Ø im Jahr 3,5 %.',sc:C.ow});

// 06 TikTok
s=slide(false,'TikTok','Quellen [B]: „Life of the only daughter“ 29,8 Mio. Views, 3,50 Mio. Likes, 66.525 Saves, 23.872 Shares. „come back please“ 167.924 Saves (Rekord), 20,3 Mio. Views. „follow the rules“ Save-Rate 1,46 % (67.017 Saves). Meiste Kommentare „boys nights are for US babe“ 3.000. ER [A] monday Jan bis Nov: 10,5/13,95/12,1/12,3/12,3/12,6/12,5/12,4/13,3/10,7/13,9; Ø 12,4 %, Median 12,4 %. Feb im Diagramm auf 14,0 gerundet.');
T(s,'Deine Familie wird dein größtes Video',{x:0.6,y:0.75,w:12,h:0.7,fontSize:32,bold:true,color:C.bk});
T(s,'29,8 Mio. Views für „Life of the only daughter“.',{x:0.6,y:1.42,w:12,h:0.4,fontSize:16,color:C.red});
img(s,0.6,2.05,2.9,4.8,'AUG / TOP-VIDEO',false,'i-006-009');
[['29,8 Mio.','VIEWS'],['3,50 Mio.','LIKES'],['66.525','SAVES'],['23.872','SHARES']].forEach((k,i)=>{
  T(s,k[0],{x:3.75,y:2.05+i*0.82,w:2.4,h:0.45,fontSize:24,bold:true,color:C.bk}); L(s,k[1],{x:3.75,y:2.5+i*0.82,w:2.4,h:0.25,color:C.gr,fontSize:8.5});});
// ER chart
s.addShape(p.shapes.RECTANGLE,{x:6.35,y:2.05,w:6.4,h:2.75,fill:{color:C.lc},line:{type:'none'}});
L(s,'ENGAGEMENT RATE TIKTOK 2026  /  Ø 12,4 %',{x:6.55,y:2.2,w:6,h:0.25,color:C.gr,fontSize:9});
const er=[10.5,14.0,12.1,12.3,12.3,12.6,12.5,12.4,13.3,10.7,13.9],mo=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov'];
er.forEach((v,i)=>{const bh=(v-6)/9*1.45,x=6.6+i*0.55,yb=4.35;
  s.addShape(p.shapes.RECTANGLE,{x,y:yb-bh,w:0.38,h:bh,fill:{color:i==10?C.red:'B5B5AE'},line:{type:'none'}});
  L(s,(i==1?'13,95':String(v).replace('.',',')),{x:x-0.1,y:yb-bh-0.22,w:0.58,h:0.2,fontSize:7.5,align:'center',color:i==10?C.red:C.gr,charSpacing:0});
  L(s,mo[i],{x:x-0.1,y:yb+0.05,w:0.58,h:0.2,fontSize:7.5,align:'center',color:C.gr,charSpacing:0});});
tile(s,6.35,5.0,2.05,1.85,'167.924','SAVE-REKORD',{th:'i-004-004',tw:0.62,fs:16,sub:'„come back please“'});
tile(s,8.53,5.0,2.05,1.85,'1,46 %','SAVE-RATE',{th:'i-006-011',tw:0.62,fs:16,sub:'„follow the rules“'});
tile(s,10.7,5.0,2.05,1.85,'3.000','KOMMENT.',{th:'i-006-010',tw:0.62,fs:16,sub:'„boys nights are for US babe“'});

// 07 Topics
s=slide(false,'Topics','Quelle [B]: Topic-Clustering der Captions, Multiplikator jeweils gegen den eigenen Plattform-Durchschnitt (laut Briefing eigentlich Median: im Quelldeck als Durchschnitt angegeben, vor Präsentation ggf. prüfen).');
T(s,'Deine Community reagiert auf drei Dinge',{x:0.6,y:0.75,w:12,h:0.7,fontSize:32,bold:true,color:C.bk});
T(s,'Gemessen an deinem eigenen Durchschnitt.',{x:0.6,y:1.42,w:12,h:0.4,fontSize:16,color:C.red});
[['12,7x','mehr Shares','TANZ & PARTY  /  TIKTOK'],['3,6x','mehr Views','FAMILIE  /  TIKTOK'],['1,4x','mehr Kommentare','MODE & OUTFITS  /  INSTAGRAM']].forEach((t,i)=>{
  const x=0.6+i*4.1; img(s,x,2.1,3.9,2.0,t[2],false,['i-007-014','i-007-013','i-007-012'][i]);
  s.addShape(p.shapes.RECTANGLE,{x,y:4.1,w:3.9,h:2.7,fill:{color:i==0?C.bk:C.lc},line:{type:'none'}});
  T(s,t[0],{x:x+0.3,y:4.3,w:3.4,h:1.1,fontSize:60,bold:true,color:i==0?C.rose:C.bk});
  T(s,t[1],{x:x+0.3,y:5.5,w:3.4,h:0.5,fontSize:18,color:i==0?C.ow:C.bk});
  });

// 08 Drangeblieben (Resilienz)
s=slide(true,'Dein Jahr','BEWUSSTE ENTSCHEIDUNG: Das Jahr hatte schwere Phasen (laut monday Shitstorms im Januar und Oktober). Wir nennen sie nicht, erkennen aber an, dass es kein leichtes Jahr war, und zeigen mit Daten, dass sie jedes Mal stärker zurückkam. Quellen [A] monday: TikTok-ER Feb 13,95 % (nach Jan 10,5 %); Nov IG-ER 3,5 auf 4,1 %, TikTok 10,7 auf 13,9 %. 1.067 Inhalte [B]. Formulierung „nach schwierigen Wochen“ bewusst allgemein. Bei Bedarf mit dem Team abstimmen, ob die Folie im Gespräch mit Millane passt.');
L(s,'EIN WORT VON UNS',{x:0.6,y:1.2,w:6,h:0.3,color:C.rose});
T(s,'Nicht jeder Monat war leicht.\nDu bist drangeblieben.',{x:0.6,y:1.6,w:12,h:2.2,fontSize:52,bold:true,color:C.ow});
T(s,'Nach schwierigen Wochen kam deine Community jedes Mal stärker zurück. Das zeigen deine Zahlen.',{x:0.6,y:3.95,w:10,h:0.8,fontSize:19,color:C.gr});
[['13,95 %','TIKTOK-ER IM FEBRUAR. DEIN HÖCHSTWERT'],['+3,2','PROZENTPUNKTE TIKTOK-ER IM NOVEMBER'],['1.067','INHALTE. DU HAST NIE AUFGEHÖRT']].forEach((t,i)=>{
  T(s,t[0],{x:0.6+i*4.1,y:5.3,w:3.9,h:0.8,fontSize:40,bold:true,color:C.rose}); L(s,t[1],{x:0.6+i*4.1,y:6.2,w:3.9,h:0.5,color:C.ow,fontSize:9.5});});

// 09 Serien
s=slide(false,'Serien 2027','Empfehlungen, keine Messwerte. Only Daughter Diaries, Rewear Edit, Dance Floor Edit: Ideen aus [B], je an Top-Post/Topic gekoppelt. Founder Diaries: eigene Ableitung aus [A], Weekly 2.11. „Talking-Serie zur Drop Week als Founderin“, Label-Drop 497K Reach.');
T(s,'Vier Serien mit Potenzial für 2027',{x:0.6,y:0.75,w:12,h:0.7,fontSize:32,bold:true,color:C.bk});
T(s,'Jede Serie baut auf einem Top-Post von 2026 auf.',{x:0.6,y:1.42,w:12,h:0.4,fontSize:16,color:C.red});
[['REICHWEITE','Only Daughter Diaries','29,8 Mio. Views. Deine Familie trägt.'],['SPEICHERN','Rewear Edit','0,91 % Save-Rate auf Fall Fashion.'],['TEILEN','Dance Floor Edit','12,7x mehr Shares bei Tanz & Party.'],['FOUNDERIN','Founder Diaries','497K Reach für deinen Label-Drop.']].forEach((c,i)=>{
  const x=0.6+i*3.07; img(s,x,2.1,2.9,2.5,c[0],false,['i-009-016','i-009-017','i-009-018','i-011-021'][i]);
  s.addShape(p.shapes.RECTANGLE,{x,y:4.6,w:2.9,h:2.2,fill:{color:i==3?C.bk:C.lc},line:{type:'none'}});
  T(s,c[1],{x:x+0.25,y:4.8,w:2.4,h:0.8,fontSize:20,bold:true,color:i==3?C.ow:C.bk});
  T(s,c[2],{x:x+0.25,y:5.75,w:2.4,h:0.85,fontSize:12,color:C.gr,valign:'bottom'});});

// 10 Applause Bvlgari
s=slide(true,'Round of Applause','Quellen: [A] monday Mai: BIANCO-Idee übernommen und umgesetzt, Ansprechpartnerin mit Ergebnis und Fotos sehr zufrieden. [B] 9 Inhalte mit @bvlgari. KEIN EMV für Bvlgari: keine Kampagnen-Auswertung (PDF) vorhanden, daher laut Datenregel keine Kampagnenzahl. Falls PDF existiert, EMV ergänzen.');
T(s,'Round of Applause: Bvlgari',{x:0.6,y:0.9,w:6.6,h:0.9,fontSize:32,bold:true,color:C.ow});
T(s,'Eine BIANCO-Idee, von dir umgesetzt. Bvlgari war sehr zufrieden.',{x:0.6,y:1.85,w:6.4,h:0.8,fontSize:19,color:C.rose});
tile(s,0.6,3.2,3.1,2.0,'9','INHALTE MIT @BVLGARI',{fill:C.card,lc:C.gr,bc:C.ow,fs:44});
tile(s,3.85,3.2,3.1,2.0,'Mai','KAMPAGNEN-MONAT',{fill:C.card,lc:C.gr,bc:C.ow,fs:44});
T(s,'„Sehr zufrieden mit Ergebnis und Fotos.“ Feedback der Marke.',{x:0.6,y:5.6,w:6.3,h:0.8,fontSize:15,color:C.gr,italic:true});
img(s,7.4,0.9,5.35,5.9,'MAI / BVLGARI',true,'i-010-020');

// 11 Marken
s=slide(false,'Marken','Quellen [B]: infludata Brand-Value: 100 Marken, 38 Inhalte mit @millanethelabel, rund 3 Mio. € EMV über alle Kooperationen (infludata, kein Kampagnen-PDF). APM Monaco 15, Off-White 7, Michael Kors 6, Bvlgari 9 Inhalte. Weitere: Ninja, Guerlain, ABOUT YOU, ghd, Dr. Emi, Dior. [A] Label-Drop 497K Reach.');
T(s,'100 Marken 2026. Eine gehört dir',{x:0.6,y:0.75,w:12,h:0.7,fontSize:32,bold:true,color:C.bk});
T(s,'Ganz vorne: MILLANE the label mit 38 Inhalten.',{x:0.6,y:1.42,w:12,h:0.4,fontSize:16,color:C.red});
tile(s,0.6,2.1,4.0,4.75,'MILLANE\nthe label','DEIN LABEL',{fill:C.bk,lc:C.rose,bc:C.ow,fs:34,sub:'38 Inhalte. 497K Reach für „new drop is out“.'});
const br=[['APM Monaco','15 Inhalte'],['Bvlgari','9 Inhalte'],['Off-White','7 Inhalte'],['Michael Kors','6 Inhalte'],['Dior','Partner 2026'],['Guerlain','Partner 2026']];
br.forEach((b,i)=>{const x=4.8+(i%3)*2.67,y=2.1+Math.floor(i/3)*1.85; s.addShape(p.shapes.RECTANGLE,{x,y,w:2.5,h:1.7,fill:{color:C.lc},line:{type:'none'}});
  T(s,b[0],{x:x+0.2,y:y+0.25,w:2.1,h:0.6,fontSize:19,bold:true,color:C.bk}); L(s,b[1].toUpperCase(),{x:x+0.2,y:y+1.2,w:2.1,h:0.3,color:C.gr,fontSize:9});});
L(s,'DAZU NINJA, ABOUT YOU, GHD, DR. EMI   /   RUND 3 MIO. € EARNED MEDIA VALUE ÜBER ALLE KOOPERATIONEN',{x:4.8,y:5.95,w:8,h:0.6,color:C.gr,fontSize:9});

// 12 Persona
s=slide(true,'Persona','Persona bewusst ohne Feel-Good- oder Relatable-Framing gewählt, da das Jahr durch die Shitstorms nicht leicht war. Erst „Main Character“, verworfen wegen Assoziation „Main Character Syndrome“ (Shitstorm-Risiko beim Teilen). The Storyteller = neutral, warm, belegbar: sie erzählt ihr Leben selbst (Familie, Mode, eigenes Label) und steht im Mittelpunkt ihrer größten Momente. Synthese: Top-Themen Familie (3,6x Views), Tanz & Party (12,7x Shares), Mode (Saves, Kommentare) plus eigenes Label. Belege siehe Folien 05 bis 11. Abweichung vom Briefing: Social-Listening-Rankings (#1 Plattform, #1 Thema, Community-Hauptstadt) fehlen, weil das infludata-Listening für MILLANE nur 3 Beiträge liefert und keine LIKER-Auswertung vorlag.');
L(s,'DEINE WRAPPED-PERSONA 2026',{x:0.6,y:1.4,w:8,h:0.3,color:C.gr});
T(s,'The Storyteller',{x:0.6,y:1.9,w:12,h:1.6,fontSize:72,bold:true,color:C.rose});
T(s,'Du erzählst Geschichten, in denen sich Millionen wiederfinden. Über deine Familie, deinen Stil und dein eigenes Label.',{x:0.6,y:3.7,w:10.5,h:1.0,fontSize:22,color:C.ow});
L(s,'LIFE OF THE ONLY DAUGHTER   /   WIMBLEDON   /   MILLANE THE LABEL',{x:0.6,y:6.5,w:12,h:0.3,color:C.gr,fontSize:11});

// 13 Danke
s=slide(true,'Danke','Nächster Schritt bewusst offen gelassen: „Strategy Meeting 11. Januar“ war nicht bestätigt. Share-Card als separates PNG (1080x1920).');
T(s,'Danke für 2026.',{x:0.6,y:2.0,w:8,h:1.3,fontSize:72,bold:true,color:C.ow});
T(s,'Auf 2027.',{x:0.6,y:3.3,w:8,h:1.2,fontSize:72,bold:true,color:C.rose});
T(s,'Deine Share-Card liegt als Story-Format bei. Teil sie, wenn du magst.',{x:0.6,y:4.8,w:7,h:0.6,fontSize:16,color:C.gr});
s.addImage({path:'sharecard.png',x:9.2,y:0.6,w:3.6,h:6.4});

p.writeFile({fileName:'Millane_Content_Wrapped_2026.pptx'}).then(()=>console.log('ok'));
