// Durchlauf mit nachgebautem window.claude. Aufruf: node build/test.mjs <bilderordner>
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire('/')('playwright');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../site'), out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': typ[path.extname(f)] || 'text/plain' }); r.end(b || ''); }); }).listen(0);
const url = `http://localhost:${srv.address().port}/`;
const stub = () => {
  const D = window.D = new Map(), abos = [];
  const snap = c => ({ metadata: { fromCache: false }, docs: [...D].filter(([k]) => k.startsWith(c + '/')).map(([k, v]) => ({ id: k.slice(c.length + 1), data: () => v })) });
  const melde = p => abos.forEach(([c, f]) => p.startsWith(c + '/') && setTimeout(() => f(snap(c))));
  const T = window.T = { e: [], a: [], n: 0, rufe: 0 }; const L = id => id.endsWith('a044') ? T.e : T.a;
  const ns = {
    db: { collection: c => ({ onSnapshot: f => { abos.push([c, f]); setTimeout(() => f(snap(c)), 20); } }), doc: p => ({ set: async v => { await new Promise(r => setTimeout(r, 10)); D.set(p, v); melde(p); }, delete: async () => { D.delete(p); melde(p); } }) },
    assets: { upload: async b => { window.hoch = b.size; return { id: 'bild1' }; } },
    downloads: { save: async x => { window.dl = x; } },
    sample: Object.assign(async () => {}, { limits: async () => ({ images: { max: 6 }, webSearch: true }), json: async (p, o) => {
      (window.fragen ??= []).push([p, o]); await new Promise(r => setTimeout(r, 150));
      if (p.startsWith('Suche im Web')) { const z = JSON.parse(p.match(/Zutaten: (.*)/)[1]); return { treffer: z.map(x => x.nr % 3 === 2 ? { nr: x.nr, gefunden: false } : { nr: x.nr, gefunden: true, produkt: 'REWE Bio ' + x.zutat + ' <img src=x onerror=window.xss=1>', groesse: '500 g', preis: '1,99 €', url: x.nr === 1 ? 'javascript:alert(1)' : 'https://www.rewe.de/x' }) }; }
      // Stufe 1: Abschrift. Stufe 2 vergisst Mangold, einen Schritt und eine Temperatur. Stufe 3 bessert nur den Mangold nach.
      if (p.startsWith('Du schreibst')) return o.images ? { art: 'gericht', titel: 'Linsen <b>Bolognese</b>', zutaten: ['Spaghetti', 'Tomaten'], schritte: [], vollstaendig: true } : { art: 'rezept', titel: 'Linsen <b>Bolognese</b>', portionen: 4, zeit: null, zutaten: ['500 g Spaghetti', '1 kg Tomaten', '1 EL Garam Masala', '2 Zwiebeln', '1 Bund Mangold <i>'], schritte: ['Zwiebeln würfeln und 5 Minuten anbraten.', 'Im Ofen bei 180 °C 1 Stunde schmoren.', 'Mangold 2-3 Minuten unterheben.', 'Spaghetti 8–10 Min. kochen.'], tipps: ['Hält 3 Tage im Kühlschrank.'], unlesbar: [], vollstaendig: false, weitere: ['Tomatensalat'] };
      const drei = p.startsWith('Ein Rezept wurde'), bild = !!o.images || p.includes('nur ein Foto');
      const zu = [{ menge: 500, einheit: 'g', name: 'Spaghetti', key: 'spaghetti', gang: 'trocken', aus: [1] }, { menge: 1, einheit: 'kg', name: 'Tomaten', key: 'tomate', aus: [2] }, { menge: 1, einheit: 'EL', name: 'Garam Masala', key: 'garammasala', aus: [3], teil: 'Soße' }, { menge: 2, einheit: 'Stück', name: 'Zwiebeln', key: 'erfunden', aus: [4], teil: 'Soße' }];
      if (drei) zu.push({ menge: 1, einheit: 'Bund', name: 'Mangold', key: null, gang: 'obst', aus: [5] });
      return { nachtrag: { zutaten: [], schritte: [] }, titel: 'Linsen <b>Bolognese</b>', portionen: 4, zeit: 80, energie: 2, tags: ['Pasta'], zutaten: zu, tipps: [], schritte: [{ text: 'Zwiebeln würfeln.', aus: [1], zutaten: [4] }, { text: 'Zwiebeln 5 Minuten anbraten.', aus: [1], zutaten: [3, 4] }, { text: 'Tomaten dazu und im Ofen 60 Minuten schmoren.', aus: [2], zutaten: [2] }, { text: 'Spaghetti 8–10 Minuten kochen.', aus: [4], zutaten: [1] }] };
    } }),
    mcp: { callTool: async (s, t, i) => { T.rufe++; let r; const l = i.checklistId && L(i.checklistId);
      if (i.action === 'get') r = { id: i.checklistId, checkItems: structuredClone(l) };
      if (i.action === 'add_item') { r = { id: 'i' + ++T.n, name: i.text, state: 'INCOMPLETE', position: i.pos }; l.push(r); }
      if (i.action === 'update_item') { r = l.find(x => x.id === i.itemId); if (!r) throw { code: 'tool_error' }; if (i.text) r.name = i.text; if ('checked' in i) r.state = i.checked ? 'COMPLETE' : 'INCOMPLETE'; if (i.pos) r.position = i.pos; if (i.toChecklistId) { l.splice(l.indexOf(r), 1); L(i.toChecklistId).push(r); } }
      return { payload: structuredClone(r) }; } },
  };
  window.claude = { use: async n => ns[n] ?? null };
};
const br = await chromium.launch(); let fehl = 0; const ok = (b, t) => { console.log(b ? 'ok  ' : 'FEHLT', t); if (!b) fehl++; };
async function lauf(name, w, h, dark) {
  const ctx = await br.newContext({ viewport: { width: w, height: h }, colorScheme: dark ? 'dark' : 'light', hasTouch: w < 900 }), p = await ctx.newPage(), err = []; p.setDefaultTimeout(7000);
  p.on('pageerror', e => { err.push(e.message); console.log('SEITE', name, e.message); }); p.on('dialog', d => err.push('dialog')); await p.addInitScript(stub); await p.goto(url);
  const bild = n => p.screenshot({ path: `${out}/${name}-${n}.png` }), k = a => p.click(`[data-a="${a}"]:visible`), breit = async n => ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && ![...document.querySelectorAll('dialog[open]')].some(d => d.scrollWidth > d.clientWidth + 1)), `${name} ${n} ohne Querscrollen`);
  const text = s => p.locator(s).innerText(), schlaf = ms => p.waitForTimeout(ms);
  await p.waitForSelector('.wege'); await p.evaluate(() => document.fonts.ready); await bild('1leer'); await breit('leer');
  await k('starter'); await p.waitForSelector('.gitter .karte'); await schlaf(200); await bild('2kochbuch'); await breit('kochbuch');
  await k('neu'); await p.click('dialog [data-a="neu:text"]'); await p.fill('#rohtext', 'Linsen Bolognese für 4 ...'); await p.click('dialog .haupt'); await schlaf(60); await bild('3warte');
  await p.waitForSelector('#d-titel').catch(async e => { console.log(name, await text('#blatt')); throw e; }); await bild('4pruefen'); await breit('pruefen'); ok(await p.inputValue('#d-titel') === 'Linsen <b>Bolognese</b>', name + ' Titel als Text');
  const e = await p.evaluate(() => ({ n: fragen.length, st: V.blatt.d.schritte, z: V.blatt.d.zutaten.map(z => z.name), o: V.blatt.d.original, t: $('.pruef').innerText }));
  if (e.n !== 3 || !e.st[3]?.startsWith('Mangold')) console.log(JSON.stringify(e));
  ok(e.n === 3 && e.z.includes('Mangold') && e.st[3] === 'Mangold 2-3 Minuten unterheben.', name + ' Lücken erkannt, nachgebessert, Schritt an richtiger Stelle ergänzt');
  ok(e.o.zutaten.length === 5 && e.o.schritte.length === 4 && /180 °C/.test(e.t) && /5 von 5/.test(e.t) && /abgeschnitten/.test(e.t) && /Tomatensalat/.test(e.t) && !/60 Minuten“/.test(e.t), name + ' Prüfkarte');
  ok(await p.evaluate(() => [...werte('1 Stunde bei 180 °C, dann 2-3 Min.')].join() === '60 Minuten,180 °C,2 Minuten,3 Minuten' && mengePasst('1½ kg Mehl', { menge: 1500 }) && mengePasst('1/2 TL Salz', { menge: .5 }) && mengePasst('2 x 400 g Tomaten', { menge: 800 }) && minuten('2 ½ Stunden schmoren') === 150 && minuten('8 bis 10 Minuten') === 10 && minuten('1 Stunde 30 Minuten') === 90 && rechneZusammen([{ portionen: 1, rezept: { portionen: 1, zutaten: [{ name: 'Paprikapulver edelsüß', key: 'paprikapulver' }, { name: 'Paprikapulver rosenscharf', key: 'paprikapulver' }, { name: 'Butter (weich)', key: 'butter' }, { name: 'Mehl für die Fläche', key: 'mehl' }, { name: 'Mehl (Type 550)', key: 'mehl' }] } }]).map(x => (x.arten || []).join()).sort().join('|') === '|Mehl (Type 550)|Paprikapulver edelsüß,Paprikapulver rosenscharf' && !mengePasst('250 g Butter', { menge: 25 }) && mengePasst('1 cup flour', { menge: 125 })), name + ' Nachrechnen');
  await p.fill('#z3n', 'Rote Zwiebeln'); ok(await p.evaluate(() => zutatenFuer(V.blatt.d, 'Zwiebeln würfeln.')[0].name === 'Rote Zwiebeln'), name + ' Umbenennen behält Zuordnung'); await p.fill('#z3n', 'Zwiebeln');
  await p.fill('#z1m', '1,5'); await p.click('[data-a=speichern]'); await p.waitForSelector('.gitter .karte:nth-child(4)');
  await p.fill('#suche', 'mangold'); ok(await p.locator('.gitter .karte').count() === 1, name + ' Suche nach Zutat'); await p.fill('#suche', '');
  await k('geh:topf'); await schlaf(700); await bild('5topfleer');
  // Ziehen
  const c = await p.locator('.regal .karte .bild').first().boundingBox(), t = await p.locator('#topf').boundingBox();
  if (w >= 900) { await p.mouse.move(c.x + 40, c.y + 40); await p.mouse.down(); await p.mouse.move(c.x + 60, c.y - 40, { steps: 4 }); await p.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 6 }); await bild('6ziehen'); await p.mouse.up(); await schlaf(100); ok(await p.locator('.posten').count() === 1 && !(await p.locator('dialog[open]').count()), name + ' Ziehen in den Topf'); }
  else await p.locator('.regal .topfplus').first().click();
  await p.locator('.regal .topfplus:not(.drin)').first().click(); await schlaf(600); await p.evaluate(() => scrollTo(0, 0)); await bild('7topf'); await breit('topf');
  await k('listemachen'); await p.waitForSelector('.item'); await schlaf(100); await bild('8suche');
  await p.waitForFunction(() => !V.live && Object.keys(S.stand.live || {}).length); await schlaf(100);
  const m = await p.evaluate(() => Object.fromEntries(liste().map(p => [p.id, mengeText(p)])));
  ok(m.spaghetti === '750 g' && m.tomate === '1¾ kg' && m.zwiebel === '3 Stück', name + ' Mengen summiert ' + JSON.stringify(m));
  ok(await p.evaluate(() => !window.xss && ![...document.querySelectorAll('.live a')].some(a => !a.href.startsWith('https:'))), name + ' Web-Text ungefährlich, nur https'); 
  await p.evaluate(() => scrollTo(0, 0)); await bild('9liste'); await breit('liste');
  await k('widget'); await p.waitForFunction(() => S.stand.einst?.widget && !V.trelloLaeuft);
  ok(await p.evaluate(() => T.e.length === kaufen().length && T.e.every((x, i) => x.name === Bruecke.text(kaufen()[i]))), name + ' Trello gleich');
  await k('haken:spaghetti'); await schlaf(1900); ok(await p.evaluate(() => T.e.find(x => x.name.startsWith('Spaghetti')).state === 'COMPLETE'), name + ' Haken App→Widget');
  await p.evaluate(() => { T.e.find(x => x.name.startsWith('Tomaten')).state = 'COMPLETE'; return widget(); }); ok(await p.evaluate(() => liste().find(p => p.id === 'tomate').done), name + ' Haken Widget→App');
  await p.fill('#plus', '2 l Milch'); await p.press('#plus', 'Enter'); await schlaf(50); ok(await p.evaluate(() => mengeText(liste().find(p => p.id === 'milch')) === '2 l'), name + ' von Hand');
  const vor = await p.evaluate(() => T.n); await k('listemehr'); await k('aufraeumen'); await schlaf(1900);
  ok(await p.evaluate(() => T.e.length === kaufen().length && T.a.length > 0), name + ' Ablage statt Löschen');
  await k('fokus'); await schlaf(80); await bild('a-fokus'); await breit('fokus'); await p.locator('.fokus .haupt').click(); await k('fokusaus');
  await p.fill('#plus', 'Butter'); await p.press('#plus', 'Enter'); await schlaf(1900); ok(await p.evaluate(v => T.n <= v + 1, vor), name + ' Ablage wiederverwendet');
  await k('laden'); await bild('b-laden'); await k('zu'); await k('geh:woche'); await p.locator('.platz.neu').first().click(); await p.locator('dialog .karte').first().click(); await p.locator('.platz.neu').nth(2).click(); await p.locator('dialog .karte').nth(1).click(); await schlaf(100); await bild('c-woche'); await breit('woche');
  await k('geh:kochbuch'); await p.locator('.karte .auf').first().click(); await schlaf(100); await p.evaluate(() => document.querySelector('ol.schritte').scrollIntoView()); await bild('d2-schritte'); await breit('schritte'); await k('zu'); await p.locator('.karte .auf').nth(1).click(); await schlaf(100); await bild('d-rezept'); await breit('rezept'); await p.locator('dialog .haupt').first().click(); await schlaf(60);
  for (let i = 0; i < 5 && !(await p.locator('dialog [data-a^=uhr]').count()); i++) await p.click('dialog [data-a="schritt:1"]');
  await p.locator('dialog [data-a^="uhr:"]').click(); await schlaf(80); await bild('e-kochen'); await breit('kochen'); ok(/\d+:\d\d/.test(await text('#uhren')), name + ' Timer läuft'); await k('zu');
  await p.setInputFiles('#datei', { name: 'a.png', mimeType: 'image/png', buffer: await p.screenshot() }); await p.click('[data-a=lesen]'); await p.waitForSelector('#d-titel'); await bild('f-foto'); await p.click('[data-a=speichern]'); await schlaf(300);
  ok(await p.evaluate(() => window.hoch > 0 && alle()[0].bild === 'bild1' && alle()[0].geschaetzt), name + ' Gericht-Foto wird Titelbild');
  await p.locator('.karte .auf').first().click(); await k('loeschen:' + await p.evaluate(() => alle()[0].id)); await schlaf(80); await p.click('#toast button'); await schlaf(80); ok(await p.locator('.gitter .karte').count() === 5, name + ' Löschen rückgängig');
  await k('zufall'); await schlaf(80); await bild('g-zufall'); await k('zu'); await k('mehr'); await k('sichern'); await schlaf(50); ok(await p.evaluate(() => JSON.parse(dl.data).rezepte.length === 5), name + ' Sicherung');
  ok(!err.length, name + ' keine Fehler ' + err.join('; ')); await ctx.close();
}
await Promise.all([lauf('handy', 375, 780), lauf('ipad', 1180, 820), lauf('dunkel', 720, 1000, true)]).catch(e => { console.log('ABBRUCH', e.message.slice(0, 600)); fehl++; });
await br.close(); srv.close(); process.exit(fehl ? 1 : 0);
