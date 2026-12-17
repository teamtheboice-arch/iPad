const P=require('/tmp/claude-0/s/105399662354/scratchpad/node_modules/pptxgenjs');
const cfg=require(require('path').resolve(process.argv[2]));
const p=new P(); p.layout='LAYOUT_WIDE';
const C={ow:'F5F5F0',bk:'111111',red:'9C0D0D',rose:'E8B5B5',gr:'6B6B66',card:'1E1E1E',lc:'E9E9E2'};
const F='Geist',M='Geist Mono';let n=cfg.nStart||0;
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
// 04b features
(cfg.features||[]).forEach(F=>{s=slide(F.dark!==false,F.key,F.notes||'');
 const dk=F.dark!==false;T(s,F.head,{x:0.6,y:0.75,w:12.1,h:0.7,fontSize:32,bold:true,color:dk?C.ow:C.bk});T(s,F.sub,{x:0.6,y:1.42,w:12,h:0.4,fontSize:16,color:dk?C.rose:C.red});
 if(F.gallery){F.gallery.forEach(g=>{const [f,tp,lb,x,y,w,h]=g;CI(s,__dirname+'/'+f,x,y,w,h,tp);if(lb){s.addShape(p.shapes.RECTANGLE,{x,y,w,h:0.34,fill:{color:C.bk},line:{type:'none'}});L(s,lb,{x:x+0.12,y:y+0.09,w:w-0.2,h:0.2,color:C.ow,fontSize:8.5});}});return;}
 const IMS=F.noImg?[]:(F.imgs||[[F.img,F.imgTop,F.imgLabel,4.3]]);let ix=F.noImg?0.5:0.6;IMS.forEach(m=>{CI(s,__dirname+'/'+m[0],ix,2.05,m[3],4.8,m[1]);if(m[2]){s.addShape(p.shapes.RECTANGLE,{x:ix,y:2.05,w:m[3],h:0.34,fill:{color:C.bk},line:{type:'none'}});L(s,m[2],{x:ix+0.12,y:2.14,w:m[3]-0.2,h:0.2,color:C.ow,fontSize:8.5});}ix+=m[3]+0.1;});
 (F.tiles||[]).forEach((t,i)=>{const x=ix+0.1,y=2.05+i*1.65,w=12.73-x,h=1.5;s.addShape(p.shapes.RECTANGLE,{x,y,w,h,fill:{color:dk?'1E1E1E':C.lc},line:{type:'none'}});
  let tx=w-0.4;if(t[3]){CI(s,__dirname+'/'+t[3],x+w-1.15,y+0.12,1.0,h-0.24);tx=w-1.5;}
  L(s,t[1],{x:x+0.2,y:y+0.15,w:tx,h:0.25,color:dk?C.rose:C.red,fontSize:8.5});const bw=F.imgs?2.0:2.6;T(s,t[0],{x:x+0.2,y:y+0.45,w:bw,h:0.8,fontSize:t[0].length>8?22:(F.imgs?28:34),bold:true,color:dk?C.ow:C.bk,valign:'middle'});
  T(s,t[2],{x:x+bw+0.3,y:y+0.4,w:tx-bw-0.1,h:0.95,fontSize:F.imgs?11.5:13,color:dk?'B0B0AA':C.gr,valign:'middle'});});});
p.writeFile({fileName:`out/${cfg.file}_Zusatzfolien.pptx`}).then(()=>console.log('ok extra'));
