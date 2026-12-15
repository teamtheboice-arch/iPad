const {chromium}=require('playwright');const cfg=require(require('path').resolve(process.argv[2]));
const fx='/tmp/claude-0/s/105399662354/scratchpad/node_modules/geist/dist/fonts';
const rows=cfg.cardRows.map(r=>`<div class="r"><span class="m">${r[0]}</span><b>${r[1]}</b></div>`).join('');
const html=`<html><head><style>@font-face{font-family:G;src:url(file://${fx}/geist-sans/Geist-Regular.ttf)}@font-face{font-family:G;font-weight:700;src:url(file://${fx}/geist-sans/Geist-Bold.ttf)}@font-face{font-family:GM;src:url(file://${fx}/geist-mono/GeistMono-Regular.ttf)}
body{margin:0;width:1080px;height:1920px;background:#111;color:#F5F5F0;font-family:G}.w{padding:90px 80px}.m{font-family:GM;font-size:26px;letter-spacing:3px;color:#6B6B66}
.ph{width:920px;height:600px;background:#2A2A2A;margin:50px 0;display:flex;align-items:center;justify-content:center}
h1{font-size:115px;margin:0;line-height:1}h2{font-size:115px;margin:0 0 40px;color:#E8B5B5;line-height:1.05}.r{border-top:1px solid #333;padding:22px 0}.r b{display:block;font-size:44px;margin-top:6px}</style></head>
<body><div class="w"><div class="m">BIANCO BERLIN / CONTENT WRAPPED 2026</div>${cfg.cardImg?`<div class="ph" style="background:url(file://${__dirname}/${cfg.cardImg}) ${cfg.cardPos||"center"}/cover"></div>`:`<div class="ph"><span class="m">BILD EINSETZEN</span></div>`}<h1>${cfg.name}</h1><h2>2026</h2>${rows}</div></body></html>`;
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});const hf=require('path').join(__dirname,'out','_'+cfg.file+'.html');require('fs').writeFileSync(hf,html);await pg.goto('file://'+hf);await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(400);
const h=await pg.evaluate(()=>document.body.scrollHeight);console.log(cfg.file,'height',h);await pg.screenshot({path:`out/${cfg.file}_sharecard.png`});await b.close();})();
