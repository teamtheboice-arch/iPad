// Gemeinsam für die Tests: kleiner Server und nachgebautes window.claude.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire('/')('playwright');
export const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../site'), 
  out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': typ[path.extname(f)] || 'text/plain' }); r.end(b || ''); }); }).listen(0);
export const url = `http://localhost:${srv.address().port}/`;
export const stub = () => {
  const D = window.D = new Map(), abos = [];
  const snap = c => ({ metadata: { fromCache: false }, docs: [...D].filter(([k]) => k.startsWith(c + '/')).map(([k, v]) => ({ id: k.slice(c.length + 1), data: () => v })) });
  const melde = p => abos.forEach(([c, f]) => p.startsWith(c + '/') && setTimeout(() => f(snap(c))));
  const T = window.T = { e: [], a: [], n: 0, rufe: 0 }; const L = id => id.endsWith('a044') ? T.e : T.a;
  const ns = {
    user: { id: async () => window.wer || 'u_1', isOwner: async () => true },
    dictation: (() => { let f, z; return { onFinal: x => f = x, onState: x => z = x, start: async () => { z({ state: 'listening' }); setTimeout(() => f({ text: 'weniger Salz' }), 50); }, stop: async () => z({ state: 'idle' }) }; })(),
    db: { collection: c => ({ onSnapshot: f => { abos.push([c, f]); setTimeout(() => f(snap(c)), 20); } }), doc: p => ({ set: async v => { await new Promise(r => setTimeout(r, 10)); D.set(p, v); melde(p); }, delete: async () => { D.delete(p); melde(p); } }) },
    assets: { upload: async b => { window.hoch = b.size; return { id: 'bild1' }; } },
    downloads: { save: async x => { window.dl = x; } },
    sample: Object.assign(async () => {}, { limits: async () => ({ images: { max: 6 }, webSearch: true }), json: async (p, o) => {
      (window.fragen ??= []).push([p, o]); await new Promise(r => setTimeout(r, 150));
      if (window.antwort) { const a = window.antwort(p, o); if (a) return a; }
      if (p.startsWith('Suche im Web')) { const z = JSON.parse(p.match(/Zutaten: (.*)/)[1]); return { treffer: z.map(x => x.nr % 3 === 2 ? { nr: x.nr, gefunden: false } : { nr: x.nr, gefunden: true, produkt: 'REWE Bio ' + x.zutat + ' <img src=x onerror=window.xss=1>', groesse: '500 g', preis: '1,99 €', url: x.nr === 1 ? 'javascript:alert(1)' : 'https://www.rewe.de/x' }) }; }
      // Stufe 1: Abschrift. Stufe 2 vergisst Mangold, einen Schritt und eine Temperatur. Stufe 3 bessert nur den Mangold nach.
      if (p.startsWith('Du schreibst')) return window.seite ? { art: 'rezept', titel: 'Ofenkuchen', portionen: 4, zeit: 60, zutaten: ['200 g Mehl', '3 Eier'], schritte: ['Mehl und Eier verrühren.', '60 Minuten bei 180 °C backen.', '2 Stunden abkühlen lassen.'], vollstaendig: true, gerichtfoto: { bild: 1, x0: .1, y0: .05, x1: .6, y1: .4 } } : o.images ? { art: 'gericht', titel: 'Linsen <b>Bolognese</b>', zutaten: ['Spaghetti', 'Tomaten'], schritte: [], vollstaendig: true } : { art: 'rezept', titel: 'Linsen <b>Bolognese</b>', portionen: 4, zeit: null, zutaten: ['500 g Spaghetti', '1 kg Tomaten', '1 EL Garam Masala', '2 Zwiebeln', '1 Bund Mangold <i>'], schritte: ['Zwiebeln würfeln und 5 Minuten anbraten.', 'Im Ofen bei 180 °C 1 Stunde schmoren.', 'Mangold 2-3 Minuten unterheben.', 'Spaghetti 8–10 Min. kochen.'], tipps: ['Hält 3 Tage im Kühlschrank.'], unlesbar: [], vollstaendig: false, weitere: ['Tomatensalat'] };
      if (p.startsWith('Schreibe auf Englisch')) return { prompt: 'cake' };
      if (window.seite) return { titel: 'Ofenkuchen', portionen: 4, zeiten: { vorbereiten: 20, garen: 45, ruhen: 0 }, geraete: ['Springform Ø 26 cm'], energie: 1, tags: [], zutaten: [{ menge: 200, einheit: 'g', name: 'Mehl', key: 'mehl', aus: [1] }, { menge: 3, einheit: '', name: 'Eier', key: 'ei', aus: [2] }], schritte: [{ text: 'Mehl und Eier verrühren.', aus: [1], zutaten: [1, 2] }, { text: '60 Minuten bei 180 °C backen.', aus: [2], zutaten: [] }, { text: '2 Stunden abkühlen lassen.', aus: [3], zutaten: [] }] };
      const drei = p.startsWith('Ein Rezept wurde'), bild = !!o.images || p.includes('nur ein Foto');
      const zu = [{ menge: 500, einheit: 'g', name: 'Spaghetti', key: 'spaghetti', gang: 'trocken', aus: [1] }, { menge: 1, einheit: 'kg', name: 'Tomaten', key: 'tomate', aus: [2] }, { menge: 1, einheit: 'EL', name: 'Garam Masala', key: 'garammasala', aus: [3], teil: 'Soße' }, { menge: 2, einheit: 'Stück', name: 'Zwiebeln', key: 'erfunden', aus: [4], teil: 'Soße' }];
      if (drei) zu.push({ menge: 1, einheit: 'Bund', name: 'Mangold', key: null, gang: 'obst', aus: [5] });
      return { nachtrag: { zutaten: [], schritte: [] }, titel: 'Linsen <b>Bolognese</b>', portionen: 4, zeit: 80, energie: 2, tags: ['Pasta'], zutaten: zu, tipps: [], schritte: [{ text: 'Zwiebeln würfeln.', aus: [1], zutaten: [4] }, { text: 'Zwiebeln 5 Minuten anbraten.', aus: [1], zutaten: [3, 4] }, { text: 'Tomaten dazu und im Ofen 60 Minuten schmoren.', aus: [2], zutaten: [2] }, { text: 'Spaghetti 8–10 Minuten kochen.', aus: [4], zutaten: [1] }] };
    } }),
    mcp: { callTool: async (s, t, i) => {
      if (s === 'Higgsfield') { (window.higgs ??= []).push(t); const id = 'b26182ea-6f00-4a41-80b0-0c71fd8a09b0', tx = j => ({ content: [{ type: 'text', text: JSON.stringify(j) }], payload: j });
        if (t === 'generate_image_batch') return tx({ jobs: [{ index: 0, job_id: id, status: 'pending' }] });
        if (t === 'jobs_wait') return tx({ jobs: [{ index: 0, job_id: id, status: 'completed', result_url: 'https://x.cloudfront.net/a/b.png' }] });
        const c = document.createElement('canvas'); c.width = c.height = 60; c.getContext('2d').fillRect(0, 0, 60, 60); return { payload: { ok: 1 }, content: [{ type: 'text', text: '{}' }, { type: 'image', mimeType: 'image/jpeg', data: c.toDataURL('image/jpeg').split(',')[1] }] }; }
      T.rufe++; let r; const l = i.checklistId && L(i.checklistId);
      if (i.action === 'get') r = { id: i.checklistId, checkItems: structuredClone(l) };
      if (i.action === 'add_item') { r = { id: 'i' + ++T.n, name: i.text, state: 'INCOMPLETE', position: i.pos }; l.push(r); }
      if (i.action === 'update_item') { r = l.find(x => x.id === i.itemId); if (!r) throw { code: 'tool_error' }; if (i.text) r.name = i.text; if ('checked' in i) r.state = i.checked ? 'COMPLETE' : 'INCOMPLETE'; if (i.pos) r.position = i.pos; if (i.toChecklistId) { l.splice(l.indexOf(r), 1); L(i.toChecklistId).push(r); } }
      return { payload: structuredClone(r) }; } },
  };
  window.claude = { use: async n => ns[n] ?? null };
};

export { fs };
export const br = await chromium.launch(); let fehl = 0; export const ok = (b, t) => { console.log(b ? 'ok  ' : 'FEHLT', t); if (!b) fehl++; };
export async function ende(laeufe) { await Promise.all(laeufe).catch(e => { console.log('ABBRUCH', e.message.slice(0, 600)); fehl++; }); await br.close(); srv.close(); process.exit(fehl ? 1 : 0); }
