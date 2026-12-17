const P=require('/tmp/claude-0/s/105399662354/scratchpad/node_modules/pptxgenjs');
const cfg=require(require('path').resolve(process.argv[2]));
const p=new P(); p.layout='LAYOUT_WIDE';
const C={ow:'F5F5F0',bk:'111111',red:'9C0D0D',rose:'E8B5B5',gr:'6B6B66',card:'1E1E1E',lc:'E9E9E2'};
const F='Geist',M='Geist Mono';let n=0;
const fmt=v=>String(Math.round(v*100)/100).replace('.',',');
const NX=k=>(cfg.notes&&cfg.notes[k])?'\n'+cfg.notes[k]:'';
const _isz=require('/tmp/claude-0/s/105399662354/scratchpad/node_modules/image-size');const _fs=require('fs');
function CI(s,pth,x,y,w,h,top){const d=_isz.imageSize?_isz.imageSize(_fs.readFileSync(pth)):_isz(pth);const sc=Math.max(w/d.width,h/d.height);const W=d.width*sc,H=d.height*sc;if(top!=null)s.addImage({path:pth,x,y,w:W,h:H,sizing:{type:'crop',x:(W-w)/2,y:Math.min(H-h,Math.max(0,H*top)),w,h}});else s.addImage({path:pth,x,y,w:W,h:H,sizing:{type:'cover',w,h}});}
function slide(dark,title,notes){n++;const s=p.addSlide();s.background={color:dark?C.bk:C.ow};
 s.addText('BIANCO BERLIN  /  CONTENT WRAPPED 2026',{x:0.5,y:0.25,w:6,h:0.3,fontFace:M,fontSize:9,color:C.gr});
 s.addText(`${cfg.name}  /  ${title.toUpperCase()}  /  ${String(n).padStart(2,'0')}`,{x:6.83,y:0.25,w:6,h:0.3,fontFace:M,fontSize:9,color:C.gr,align:'right'});
 {const ex=(cfg.notes&&cfg.notes[title])?"\n"+cfg.notes[title]:"";const sc=cfg.script&&cfg.script[title];const xp=cfg.explain&&cfg.explain[title];s.addNotes(sc?"SAGEN:\n"+sc+(xp?"\n\nKURZ ERKLÄRT (falls Fragen kommen):\n"+xp:"")+"\n\n—————\nHINTERGRUND (nicht vorlesen):\n"+notes.replace(/^Vorlesen:.*\n?/,"")+ex:notes+ex);}return s;}
const T=(s,t,o)=>s.addText(t,Object.assign({fontFace:F,margin:0,valign:'top'},o));
const L=(s,t,o)=>s.addText(t,Object.assign({fontFace:M,fontSize:10,margin:0,charSpacing:1,valign:'top'},o));
function ph(s,x,y,w,h,label,dark){s.addShape(p.shapes.RECTANGLE,{x,y,w,h,fill:{color:dark?'2A2A2A':'D9D9D2'},line:{type:'none'}});
 L(s,label,{x:x+0.15,y:y+h/2-0.2,w:w-0.3,h:0.4,align:'center',color:dark?'777777':'8A8A84',fontSize:8.5});}
function head(s,h,sub){T(s,h,{x:0.6,y:0.75,w:12.1,h:0.7,fontSize:32,bold:true,color:C.bk});T(s,sub,{x:0.6,y:1.42,w:12,h:0.4,fontSize:16,color:C.red});}
const ok=a=>a.filter(v=>v!=null);const mean=a=>ok(a).reduce((x,y)=>x+y,0)/ok(a).length;
const med=a=>{const b=ok(a).slice().sort((x,y)=>x-y),m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2;};
const mo=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov'];
function chart(s,x,y,w,h,vals,title){s.addShape(p.shapes.RECTANGLE,{x,y,w,h,fill:{color:C.lc},line:{type:'none'}});
 L(s,title,{x:x+0.2,y:y+0.15,w:w-0.4,h:0.25,color:C.gr,fontSize:9});const mx=Math.max(...ok(vals));const bw=(w-0.4)/11;
 vals.forEach((v,i)=>{const bx=x+0.2+i*bw+bw*0.15,yb=y+h-0.35;L(s,mo[i],{x:bx-0.1,y:yb+0.05,w:bw*0.7+0.2,h:0.2,fontSize:7.5,align:'center',color:C.gr,charSpacing:0});
  if(v==null)return;const bh=v/mx*(h-1.0);const last=i==10;
  s.addShape(p.shapes.RECTANGLE,{x:bx,y:yb-bh,w:bw*0.7,h:bh,fill:{color:last?C.red:'B5B5AE'},line:{type:'none'}});
  L(s,fmt(v),{x:bx-0.15,y:yb-bh-0.22,w:bw*0.7+0.3,h:0.2,fontSize:7.5,align:'center',color:last?C.red:C.gr,charSpacing:0});});}
function tile(s,x,y,w,h,big,lab,sub,dark,th){s.addShape(p.shapes.RECTANGLE,{x,y,w,h,fill:{color:dark?C.bk:C.lc},line:{type:'none'}});if(th){const tw=1.25,thh=h-0.3;CI(s,__dirname+'/'+th,x+w-tw-0.15,y+0.15,tw,thh);w=w-tw-0.15;}
 L(s,lab,{x:x+0.2,y:y+0.18,w:w-0.4,h:0.4,color:dark?C.rose:C.gr,fontSize:8.5});T(s,big,{x:x+0.2,y:y+0.6,w:w-0.4,h:0.7,fontSize:30,bold:true,color:dark?C.ow:C.bk});
 T(s,sub,{x:x+0.2,y:y+h-0.75,w:w-0.4,h:0.6,fontSize:11,color:dark?'B0B0AA':C.gr,valign:'bottom'});}
const SRC_M='Quelle: monday „Influencer Stategies“ (Board 18410608588), Monats-Item '+cfg.file+'.';
const SRC_I='Quelle: infludata Profil-Screenshot vom 14.12.2026 (Drive: Wrapped 2026 Rohdaten/'+cfg.file+').';
const comm=cfg.ig+cfg.tt;const commL=cfg.commBig||((comm/1e6).toFixed(2).replace('.',',')+' Mio.');
const erIGm=mean(cfg.erIG),erTTm=mean(cfg.erTT);const nMon=ok(cfg.erIG).length;

// 01 cover
let s=slide(true,'Cover',`Vorlesen: „Das ist dein Wrapped 2026. Dein Jahr in Zahlen, Momenten und Applaus.“\nZeitraum 01.01. bis 14.12.2026. Bilder: Platzhalter, echte Post-Bilder per Rechtsklick → Bild ersetzen einsetzen.`);
T(s,cfg.name,{x:0.6,y:1.7,w:6.5,h:1.3,fontSize:80,bold:true,color:C.ow});T(s,'2026',{x:0.6,y:2.95,w:6.5,h:1.2,fontSize:72,bold:true,color:C.rose});
T(s,'Dein Jahr in Zahlen, Momenten und Applaus.',{x:0.6,y:4.4,w:6,h:0.5,fontSize:18,color:C.ow});L(s,'TALENT EDITION  /  1. JAN BIS 14. DEZ 2026',{x:0.6,y:6.7,w:6,h:0.3,color:C.gr});
const IM=(f,x,y,w,h,l)=>f?CI(s,__dirname+'/'+f,x,y,w,h):ph(s,x,y,w,h,l,true);const cv=cfg.cover||[];IM(cv[0],7.3,0.9,3.2,5.9,'BILD: PORTRAIT');IM(cv[1],10.7,0.9,2.1,2.85,'BILD: POST');IM(cv[2],10.7,3.95,2.1,2.85,'BILD: POST');
// 02 community
s=slide(true,'Community',`Vorlesen: „${commL} Menschen folgen dir auf Instagram und TikTok.“\n${SRC_I} Instagram ${cfg.ig.toLocaleString('de-DE')}, TikTok ${cfg.tt.toLocaleString('de-DE')} (gerundet aus infludata-Anzeige). Follower-Entwicklung je Monat steht in monday, bewusst nicht als Headline.`);
T(s,commL,{x:0.6,y:1.6,w:12,h:2.2,fontSize:150,bold:true,color:C.rose});T(s,cfg.commSub,{x:0.6,y:4.1,w:12,h:0.6,fontSize:26,color:C.ow});
L(s,`INSTAGRAM ${cfg.igLabel}   /   TIKTOK ${cfg.ttLabel}`,{x:0.6,y:6.5,w:12,h:0.3,color:C.gr,fontSize:11});
// 03 timeline
s=slide(true,'Dein Jahr',`Vorlesen: „Lass uns kurz auf dein Jahr schauen. Das hast du 2026 geschafft.“\n${SRC_M} Monats-Notes, nur positive und belegte Punkte. Kritische Punkte stehen im Übergabe-Dokument.`);
T(s,'Was du 2026 geschafft hast',{x:0.6,y:0.75,w:12,h:0.7,fontSize:32,bold:true,color:C.ow});
cfg.timeline.forEach((t,i)=>{const w=(12.15-5*0.15)/6,x=0.6+i*(w+0.15);s.addShape(p.shapes.RECTANGLE,{x,y:1.9,w,h:4.9,fill:{color:C.card},line:{type:'none'}});
 L(s,t[0],{x:x+0.18,y:2.1,w:w-0.36,h:0.3,color:C.rose,fontSize:9});T(s,t[1],{x:x+0.18,y:2.5,w:w-0.36,h:1.0,fontSize:17,bold:true,color:C.ow});
 T(s,t[2],{x:x+0.18,y:3.7,w:w-0.36,h:2.9,fontSize:12,color:'B0B0AA'});});
// 04 moments
s=slide(false,'Momente',`Vorlesen: „Drei Momente haben dein Jahr geprägt.“\n${SRC_M} Werte aus den Monats-Notes. Bilder: Platzhalter je Post, bitte das Thumbnail genau dieses Posts einsetzen.`);
head(s,'Drei Momente haben dein Jahr geprägt',cfg.momentsSub);
cfg.moments.forEach((m,i)=>{const x=0.6+i*4.1;if(m[4])CI(s,__dirname+'/'+m[4],x,2.1,3.9,2.9,m[5]);else ph(s,x,2.1,3.9,2.9,m[3]);s.addShape(p.shapes.RECTANGLE,{x,y:2.1,w:3.9,h:0.34,fill:{color:C.bk},line:{type:'none'}});
 L(s,m[0],{x:x+0.12,y:2.19,w:3.6,h:0.2,color:C.ow,fontSize:8.5});T(s,m[1],{x,y:5.15,w:3.9,h:0.7,fontSize:32,bold:true,color:C.bk});T(s,m[2],{x,y:5.85,w:3.9,h:0.8,fontSize:13,color:C.gr});});
// 04b features
(cfg.features||[]).forEach(F=>{s=slide(F.dark!==false,F.key,F.notes||'');
 const dk=F.dark!==false;T(s,F.head,{x:0.6,y:0.75,w:12.1,h:0.7,fontSize:32,bold:true,color:dk?C.ow:C.bk});T(s,F.sub,{x:0.6,y:1.42,w:12,h:0.4,fontSize:16,color:dk?C.rose:C.red});
 if(F.gallery){F.gallery.forEach(g=>{const [f,tp,lb,x,y,w,h]=g;CI(s,__dirname+'/'+f,x,y,w,h,tp);if(lb){s.addShape(p.shapes.RECTANGLE,{x,y,w,h:0.34,fill:{color:C.bk},line:{type:'none'}});L(s,lb,{x:x+0.12,y:y+0.09,w:w-0.2,h:0.2,color:C.ow,fontSize:8.5});}});return;}
 const IMS=F.noImg?[]:(F.imgs||[[F.img,F.imgTop,F.imgLabel,4.3]]);let ix=F.noImg?0.5:0.6;IMS.forEach(m=>{CI(s,__dirname+'/'+m[0],ix,2.05,m[3],4.8,m[1]);if(m[2]){s.addShape(p.shapes.RECTANGLE,{x:ix,y:2.05,w:m[3],h:0.34,fill:{color:C.bk},line:{type:'none'}});L(s,m[2],{x:ix+0.12,y:2.14,w:m[3]-0.2,h:0.2,color:C.ow,fontSize:8.5});}ix+=m[3]+0.1;});
 (F.tiles||[]).forEach((t,i)=>{const x=ix+0.1,y=2.05+i*1.65,w=12.73-x,h=1.5;s.addShape(p.shapes.RECTANGLE,{x,y,w,h,fill:{color:dk?'1E1E1E':C.lc},line:{type:'none'}});
  let tx=w-0.4;if(t[3]){CI(s,__dirname+'/'+t[3],x+w-1.15,y+0.12,1.0,h-0.24);tx=w-1.5;}
  L(s,t[1],{x:x+0.2,y:y+0.15,w:tx,h:0.25,color:dk?C.rose:C.red,fontSize:8.5});const bw=F.imgs?2.0:2.6;T(s,t[0],{x:x+0.2,y:y+0.45,w:bw,h:0.8,fontSize:t[0].length>8?22:(F.imgs?28:34),bold:true,color:dk?C.ow:C.bk,valign:'middle'});
  T(s,t[2],{x:x+bw+0.3,y:y+0.4,w:tx-bw-0.1,h:0.95,fontSize:F.imgs?11.5:13,color:dk?'B0B0AA':C.gr,valign:'middle'});});});
// 05 IG
s=slide(false,'Instagram',`Vorlesen: „Auf Instagram lag deine Engagement Rate im Schnitt bei ${fmt(erIGm)} Prozent.“\n${SRC_M} ER IG je Monat: ${cfg.erIG.map(v=>v==null?'–':fmt(v)).join(' / ')}. Ø ${fmt(erIGm)} %, Median ${fmt(med(cfg.erIG))} % (${nMon} Monate). Follower: ${SRC_I}`);
head(s,cfg.igHead,`Instagram: ${cfg.igLabel.toLowerCase().replace('mio.','Mio.').replace('tsd.','Tsd.')} Follower, Ø ${fmt(erIGm)} % Engagement Rate.`);
chart(s,0.6,2.1,7.6,4.75,cfg.erIG,'ENGAGEMENT RATE INSTAGRAM 2026 IN %');
cfg.igFacts.forEach((f,i)=>tile(s,8.4,2.1+i*2.45,4.35,2.3,f[0],f[1],f[2],i==1,f[3]));
// 06 TT
s=slide(false,'TikTok',`Vorlesen: „Auf TikTok lag deine Engagement Rate im Schnitt bei ${fmt(erTTm)} Prozent.“\n${SRC_M} ER TT je Monat: ${cfg.erTT.map(v=>v==null?'–':fmt(v)).join(' / ')}. Ø ${fmt(erTTm)} %, Median ${fmt(med(cfg.erTT))} %. Follower: ${SRC_I}`);
head(s,cfg.ttHead,`TikTok: ${cfg.ttLabel.toLowerCase().replace('mio.','Mio.').replace('tsd.','Tsd.')} Follower, Ø ${fmt(erTTm)} % Engagement Rate.`);
chart(s,0.6,2.1,7.6,4.75,cfg.erTT,'ENGAGEMENT RATE TIKTOK 2026 IN %');
cfg.ttFacts.forEach((f,i)=>tile(s,8.4,2.1+i*2.45,4.35,2.3,f[0],f[1],f[2],i==1,f[3]));
// 07 works
s=slide(false,'Was funktioniert',`Vorlesen: „Das hier liebt deine Community besonders.“\n${SRC_M} Kein Keyword-Clustering möglich (keine Post-Daten aus infludata). Aussagen aus Monats-Notes.${cfg.worksNote?' '+cfg.worksNote:''}`);
head(s,cfg.worksHead||'Deine Community reagiert auf drei Dinge',cfg.worksSub||'Aus deinen Monatsauswertungen 2026.');
const WH=cfg.topics?2.75:4.7;cfg.works.forEach((t,i)=>{const x=0.6+i*4.1;s.addShape(p.shapes.RECTANGLE,{x,y:2.1,w:3.9,h:WH,fill:{color:i==0?C.bk:C.lc},line:{type:'none'}});
 const k=cfg.topics?0.55:1;T(s,t[0],{x:x+0.3,y:2.3,w:3.4,h:0.9,fontSize:cfg.topics?40:54,bold:true,color:i==0?C.rose:C.bk});L(s,t[1],{x:x+0.3,y:cfg.topics?3.25:4.2,w:3.4,h:0.3,color:i==0?C.rose:C.red,fontSize:9});
 T(s,t[2],{x:x+0.3,y:cfg.topics?3.6:4.8,w:3.4,h:1.1,fontSize:cfg.topics?13:16,color:i==0?C.ow:C.bk});});
if(cfg.topics){L(s,cfg.topicsLabel||'DIESE THEMEN LIEFEN BESONDERS  /  TIKTOK, GEGEN DEIN Ø-VIDEO',{x:0.6,y:5.05,w:12,h:0.25,color:C.gr,fontSize:9});cfg.topics.forEach((t,i)=>{const x=0.6+i*3.07;s.addShape(p.shapes.RECTANGLE,{x,y:5.35,w:2.92,h:1.45,fill:{color:C.lc},line:{type:'none'}});T(s,t[0],{x:x+0.2,y:5.45,w:2.6,h:0.6,fontSize:28,bold:true,color:C.red});T(s,t[1],{x:x+0.2,y:6.05,w:2.6,h:0.3,fontSize:13,bold:true,color:C.bk});L(s,t[2],{x:x+0.2,y:6.38,w:2.6,h:0.3,color:C.gr,fontSize:8});});}
// 08 BIANCO ideas
s=slide(true,'Zusammen',`Vorlesen: „${cfg.ideas} Ideen haben wir dir dieses Jahr geschickt. Danke, dass du so viele davon zu deinem Content gemacht hast.“\n${SRC_M} Spalte „Input (estimated quantity)“, Summe aller Monate 2026. Geschätzte Werte.`);
L(s,'ZUSAMMEN MIT BIANCO',{x:0.6,y:1.3,w:6,h:0.3,color:C.rose});T(s,cfg.ideasBig||String(cfg.ideas),{x:0.6,y:1.7,w:12,h:2.2,fontSize:150,bold:true,color:C.rose});
T(s,cfg.ideasSub||'Ideen, Formate und Inspirationen von uns für dich.',{x:0.6,y:4.2,w:12,h:1.2,fontSize:26,color:C.ow});L(s,cfg.ideasMono||'GESCHÄTZT  /  JANUAR BIS NOVEMBER 2026',{x:0.6,y:6.5,w:12,h:0.3,color:C.gr,fontSize:11});
// 09 series
s=slide(false,'Serien 2027',`Vorlesen: „Für 2027 sehen wir vier Serien mit Potenzial.“\nEmpfehlungen, keine Messwerte. Abgeleitet aus offenen Punkten und Wins in monday.`);
head(s,'Vier Serien mit Potenzial für 2027','Jede Serie baut auf etwas auf, das 2026 funktioniert hat.');
cfg.series.forEach((c,i)=>{const x=0.6+i*3.07;s.addShape(p.shapes.RECTANGLE,{x,y:2.1,w:2.9,h:4.7,fill:{color:i==3?C.bk:C.lc},line:{type:'none'}});
 if(cfg.seriesImgs){if(c[3]){CI(s,__dirname+'/'+c[3],x,2.1,2.9,2.3,c[4]||0.2);s.addShape(p.shapes.RECTANGLE,{x,y:2.1,w:2.9,h:0.34,fill:{color:C.bk},line:{type:'none'}});L(s,c[0],{x:x+0.12,y:2.19,w:2.6,h:0.2,color:C.ow,fontSize:8.5});}else{L(s,c[0],{x:x+0.25,y:2.35,w:2.4,h:0.3,color:i==3?C.rose:C.red});T(s,'2027',{x:x+0.25,y:2.9,w:2.4,h:1.2,fontSize:54,bold:true,color:i==3?C.rose:C.red});}
  T(s,c[1],{x:x+0.25,y:4.6,w:2.4,h:1.0,fontSize:20,bold:true,color:i==3?C.ow:C.bk});T(s,c[2],{x:x+0.25,y:5.6,w:2.4,h:1.05,fontSize:12,color:i==3?'B0B0AA':C.gr,valign:'bottom'});return;}
 L(s,c[0],{x:x+0.25,y:2.35,w:2.4,h:0.3,color:i==3?C.rose:C.red});T(s,c[1],{x:x+0.25,y:2.9,w:2.4,h:1.6,fontSize:24,bold:true,color:i==3?C.ow:C.bk});
 T(s,c[2],{x:x+0.25,y:5.2,w:2.4,h:1.4,fontSize:13,color:i==3?'B0B0AA':C.gr,valign:'bottom'});});
// 10 brands
s=slide(false,'Marken',`Vorlesen: „${cfg.brands} Marken haben dich in den letzten zwölf Monaten markiert.“\nQuelle: infludata Brand-Value „Letzte 365 Tage“ (nicht Kalenderjahr!), Screenshot 14.12.2026, Instagram. EMV ${cfg.emv} laut infludata, keine Kampagnen-PDF. Top-Partner nach Content-Pieces.`);
head(s,cfg.brandHead,cfg.brandSub||`${cfg.brandPieces} Inhalte mit Marken. Rund ${cfg.emv} Earned Media Value laut infludata.`);
tile(s,0.6,2.1,4.0,4.75,String(cfg.brands),'MARKEN IN 12 MONATEN',`${cfg.brandPieces} Inhalte auf Instagram`,true);
cfg.brandList.forEach((b,i)=>{const x=4.8+(i%2)*4.0,y=2.1+Math.floor(i/2)*2.45;s.addShape(p.shapes.RECTANGLE,{x,y,w:3.85,h:2.3,fill:{color:C.lc},line:{type:'none'}});
 T(s,b[0],{x:x+0.25,y:y+0.3,w:3.4,h:0.6,fontSize:22,bold:true,color:C.bk});L(s,b[1].toUpperCase(),{x:x+0.25,y:y+1.35,w:3.4,h:0.3,color:C.red,fontSize:9});L(s,b[2].toUpperCase(),{x:x+0.25,y:y+1.7,w:3.4,h:0.3,color:C.gr,fontSize:9});});
// 11 persona
s=slide(true,'Persona',`Vorlesen: „Wenn wir dein Jahr in drei Wörtern zusammenfassen: ${cfg.persona}.“\nPersona geprüft auf null Aggressionspotenzial beim Teilen: keine Netz-Begriffe mit Doppeldeutung. Belege: ${cfg.personaProof}.`);
if(cfg.personaImg){const pi=cfg.personaImg;CI(s,__dirname+'/'+pi[0],9.3,0.9,3.43,5.95,pi[1]);s.addShape(p.shapes.RECTANGLE,{x:9.3,y:0.9,w:3.43,h:0.34,fill:{color:C.bk},line:{type:'none'}});L(s,pi[2],{x:9.42,y:0.99,w:3.2,h:0.2,color:C.ow,fontSize:8.5});
 L(s,'DEINE WRAPPED-PERSONA 2026',{x:0.6,y:1.4,w:8,h:0.3,color:C.gr});T(s,cfg.persona,{x:0.6,y:1.9,w:8.4,h:2.1,fontSize:62,bold:true,color:C.rose});
 T(s,cfg.personaSub,{x:0.6,y:4.2,w:8.2,h:1.3,fontSize:20,color:C.ow});L(s,cfg.personaProof,{x:0.6,y:6.5,w:8.4,h:0.3,color:C.gr,fontSize:11});}else{
L(s,'DEINE WRAPPED-PERSONA 2026',{x:0.6,y:1.4,w:8,h:0.3,color:C.gr});T(s,cfg.persona,{x:0.6,y:1.9,w:12,h:1.6,fontSize:72,bold:true,color:C.rose});
T(s,cfg.personaSub,{x:0.6,y:3.7,w:10.5,h:1.0,fontSize:22,color:C.ow});L(s,cfg.personaProof,{x:0.6,y:6.5,w:12,h:0.3,color:C.gr,fontSize:11});}
// 12 danke
s=slide(true,'Danke',`Vorlesen: „Danke für 2026. Wir freuen uns auf 2027 mit dir.“\nShare-Card ohne harte Zahlen, liegt als PNG im Drive.`);
T(s,'Danke für 2026.',{x:0.6,y:2.0,w:8,h:1.3,fontSize:66,bold:true,color:C.ow});T(s,'Auf 2027.',{x:0.6,y:3.3,w:8,h:1.2,fontSize:66,bold:true,color:C.rose});
T(s,'Deine Share-Card liegt als Story-Format bei. Teil sie, wenn du magst.',{x:0.6,y:4.8,w:7,h:0.6,fontSize:16,color:C.gr});
s.addImage({path:`out/${cfg.file}_sharecard.png`,x:9.2,y:0.6,w:3.6,h:6.4});
p.writeFile({fileName:`out/${cfg.file}_Content_Wrapped_2026.pptx`}).then(()=>console.log('ok',cfg.file));
