// Zutaten, Mengen und Zusammenrechnen. Keine Oberfläche, kein Netz.
const GAENGE = {
  obst: ['Obst & Gemüse', 'carrot', '#2E8B3D'],
  brot: ['Brot & Teig', 'bread', '#C77A16'],
  fleisch: ['Fleisch & Fisch', 'cow', '#D03A22'],
  kuehl: ['Kühlregal', 'drop', '#1F6FD1'],
  trocken: ['Nudeln, Reis & Co.', 'grains', '#A8791A'],
  dosen: ['Dosen & Gläser', 'jar', '#B0305C'],
  gewuerz: ['Gewürze, Öl & Soßen', 'pepper', '#7A4BB5'],
  backen: ['Backen & Nüsse', 'cookie', '#8A5A3C'],
  getraenke: ['Getränke', 'wine', '#0F8A8A'],
  sonst: ['Sonstiges', 'basket', '#5B6785'],
  tk: ['Tiefkühl (zuletzt holen)', 'snowflake', '#2A8FC0'],
};
const REIHENFOLGE = Object.keys(GAENGE);
const LAEDEN = ['REWE', 'EDEKA', 'Lidl', 'ALDI Süd', 'ALDI Nord', 'Kaufland', 'PENNY', 'Netto', 'dm', 'Alnatura', 'Rossmann'];
const ENERGIE = { 1: ['Akku leer', 'battery-low'], 2: ['Akku halb', 'battery-medium'], 3: ['Akku voll', 'battery-high'] };

const KAT = { map: {}, kachel: 176, spalten: 14, zeilen: 12, nachName: {} };

const ALIAS = {
  ei: 'eier hühnerei hühnereier eigelb eiweiß', zwiebel: 'gemüsezwiebel speisezwiebel küchenzwiebel', fruehlingszwiebel: 'lauchzwiebel lauchzwiebeln',
  karotte: 'möhre möhren mohrrübe mohrrüben', knoblauch: 'knoblauchzehe knoblauchzehen', tomate: 'cherrytomate cherrytomaten kirschtomate kirschtomaten rispentomaten strauchtomaten',
  paprika: 'paprikaschote paprikaschoten', kartoffel: 'speisekartoffeln', lauch: 'porree', champignon: 'pilze pilz', brokkoli: 'broccoli',
  gehacktetomaten: 'dosentomaten tomatenstücke', passata: 'tomatenpassata', tomatenmark: '', kichererbsen: '', olivenoel: 'öl', rapsoel: 'sonnenblumenöl pflanzenöl bratöl',
  sahne: 'schlagsahne kochsahne', parmesan: 'grana', reibekaese: 'streukäse pizzakäse gratinkäse', mehl: 'weizenmehl', bruehe: 'gemüsebrühe',
  penne: 'nudeln pasta fusilli rigatoni', reis: 'basmatireis langkornreis jasminreis', hackfleisch: 'rinderhack rinderhackfleisch hack', haehnchen: 'hähnchenbrust hähnchenbrustfilet hühnerbrust',
  zitrone: 'zitronensaft', limette: 'limettensaft', kreuzkuemmel: 'cumin', paprikapulver: '', milch: 'vollmilch h-milch', wrap: 'wraps tortilla tortillas', lachs: 'lachsfilet',
  schokolade: 'zartbitterschokolade', feta: 'schafskäse hirtenkäse', haferdrink: 'hafermilch', speck: 'bacon', asianudeln: 'mie-nudeln ramen', sojasauce: 'sojasoße',
};

const norm = s => String(s || '').toLowerCase().replace(/\(.*?\)|,.*$/g, ' ')
  .replace(/(^|\s)(frische[rsn]?|gehackte[rsn]?|gewürfelte[rsn]?|gerieben(e[rsn]?)?|große[rsn]?|kleine[rsn]?|mittelgroße[rsn]?|bio|reife[rsn]?|gemahlen(e[rsn]?)?)(?=\s|$)/g, ' ')
  .replace(/\s+/g, ' ').trim();
const stamm = s => norm(s).replace(/(en|n|e|s)$/, '');

async function ladeKatalog() {
  const j = await (await fetch('zutaten.json')).json();
  Object.assign(KAT, { kachel: j.kachel, spalten: j.spalten, zeilen: j.zeilen });
  for (const [id, name, gang, vorrat, bild, code] of j.zutaten) {
    KAT.map[id] = { id, name, gang, vorrat: !!vorrat, bild, code };
    KAT.nachName[stamm(name)] = id;
  }
  for (const [id, w] of Object.entries(ALIAS)) if (KAT.map[id]) for (const a of w.split(' ').filter(Boolean)) KAT.nachName[stamm(a)] ??= id;
}
const findeKey = name => KAT.nachName[stamm(name)] || null;

// ---------- Einheiten ----------
const EINHEIT = { gramm: 'g', kilogramm: 'kg', milliliter: 'ml', liter: 'l', esslöffel: 'EL', el: 'EL', teelöffel: 'TL', tl: 'TL', stk: '', 'stk.': '', stück: '', stücke: '', zehen: 'Zehe', zehe: 'Zehe', bund: 'Bund', dosen: 'Dose', dose: 'Dose', prisen: 'Prise', prise: 'Prise', packung: 'Pck.', päckchen: 'Pck.', pck: 'Pck.', 'pck.': 'Pck.', pkg: 'Pck.', becher: 'Becher', glas: 'Glas', gläser: 'Glas', scheiben: 'Scheibe', scheibe: 'Scheibe' };
const einheit = e => { const s = String(e || '').trim(), k = s.toLowerCase(); return k in EINHEIT ? EINHEIT[k] : s; };
function zahl(v) {
  if (typeof v === 'number') return isFinite(v) && v > 0 ? v : null;
  let s = String(v ?? '').trim().replace(',', '.');
  for (const [z, w] of [['½', .5], ['¼', .25], ['¾', .75], ['⅓', 1 / 3], ['⅔', 2 / 3]]) if (s.includes(z)) return (parseFloat(s) || 0) + w;
  const b = s.match(/^(\d+)\s*\/\s*(\d+)$/); if (b && +b[2]) return b[1] / b[2];
  const n = parseFloat(s); return n > 0 ? n : null;
}
// Auf Grundeinheit bringen, damit 0,5 kg + 300 g zusammen 800 g ergibt.
function grund(m, e) {
  e = einheit(e);
  if (e === 'kg') return [m && m * 1000, 'g'];
  if (e === 'l') return [m && m * 1000, 'ml'];
  if (e === 'cl') return [m && m * 10, 'ml'];
  if (e === 'EL') return [m && m * 3, 'TL'];
  return [m, e];
}
const GANZ = new Set(['', 'Dose', 'Bund', 'Pck.', 'Becher', 'Glas', 'Zehe', 'Scheibe']);
function zeigeZahl(n) {
  const g = Math.floor(n + 1e-6), r = n - g;
  for (const [w, z] of [[.25, '¼'], [1 / 3, '⅓'], [.5, '½'], [2 / 3, '⅔'], [.75, '¾']]) if (Math.abs(r - w) < .04) return (g || '') + z;
  return n.toLocaleString('de-DE', { maximumFractionDigits: n < 10 ? 1 : 0 });
}
function zeigeMenge(m, e, einkauf) {
  if (!m) return e && e !== 'Prise' ? '' : e || '';
  if (einkauf && GANZ.has(e)) m = Math.ceil(m - .01);
  if (e === 'g' && m >= 1000) return zeigeZahl(m / 1000) + ' kg';
  if (e === 'ml' && m >= 1000) return zeigeZahl(m / 1000) + ' l';
  if ((e === 'g' || e === 'ml') && m > 20) m = Math.round(m / 5) * 5;
  if (e === 'TL' && m >= 3) return zeigeZahl(Math.round(m / 3 * 2) / 2) + ' EL';
  if (e === '') return einkauf ? zeigeZahl(m) + ' Stück' : zeigeZahl(m);
  return zeigeZahl(m) + ' ' + (m > 1 && { Dose: 'Dosen', Zehe: 'Zehen', Prise: 'Prisen', Glas: 'Gläser', Scheibe: 'Scheiben' }[e] || e);
}

// Die genaue Sorte für den Einkauf ("edelsüß", "Type 550"), ohne Hinweise zum Kochen ("weich", "zum Fetten").
const sorte = n => String(n || '').replace(/\s+(zum|zur|für|nach)\s.*$/i, '').replace(/\s*\((?![^)]*(type|mager|%|fett|süß|scharf|saft))[^)]*\)/gi, '').trim();
// ---------- Zusammenrechnen ----------
// eintraege: [{rezept, portionen}] -> sortierte Einkaufsposten
function rechneZusammen(eintraege, vorrat = new Set()) {
  const m = new Map();
  for (const { rezept, portionen } of eintraege) {
    const f = portionen / (rezept.portionen || portionen || 1);
    for (const z of rezept.zutaten || []) {
      if (!z.name || /^(leitungs)?wasser$/i.test(norm(z.name))) continue;
      const k = KAT.map[z.key] ? z.key : findeKey(z.name), kat = KAT.map[k];
      const id = k || 'x-' + stamm(z.name).replace(/[^a-z0-9äöüß]+/g, '-');
      if (!m.has(id)) m.set(id, { id, key: k, name: kat ? kat.name : z.name, gang: kat ? kat.gang : GAENGE[z.gang] ? z.gang : 'sonst', teile: {}, von: [], da: vorrat.has(id) || !!kat?.vorrat, done: false });
      const p = m.get(id), [n, e] = grund(zahl(z.menge), z.einheit);
      p.teile[e] = (p.teile[e] || 0) + (n ? n * f : 0);
      const art = kat && sorte(z.name); if (art && !kat.name.toLowerCase().includes(art.toLowerCase()) && (art.includes('(') || stamm(art) !== stamm(kat.name)) && !(p.arten ||= []).includes(art)) p.arten.push(art);
      if (!p.von.includes(rezept.titel)) p.von.push(rezept.titel);
    }
  }
  return sortiere([...m.values()]);
}
const sortiere = l => l.sort((a, b) => REIHENFOLGE.indexOf(a.gang) - REIHENFOLGE.indexOf(b.gang) || a.name.localeCompare(b.name, 'de'));
const mengeText = p => p.menge || Object.entries(p.teile || {}).filter(([, n]) => n).map(([e, n]) => zeigeMenge(n, e, true)).filter(Boolean).join(' + ') || '';

// ---------- Startrezepte (nur wenn man sie antippt) ----------
const z = (menge, einheit, name, key) => ({ menge, einheit, name, key: key || null });
const STARTER = [
  { titel: 'One-Pot-Pasta mit Tomate', portionen: 2, zeit: 20, energie: 1, tags: ['ein Topf', 'vegetarisch'],
    zutaten: [z(250, 'g', 'Spaghetti', 'spaghetti'), z(250, 'g', 'Kirschtomaten', 'tomate'), z(1, '', 'Zwiebel', 'zwiebel'), z(2, 'Zehe', 'Knoblauch', 'knoblauch'), z(2, 'EL', 'Olivenöl', 'olivenoel'), z(600, 'ml', 'Gemüsebrühe', 'bruehe'), z(40, 'g', 'Parmesan', 'parmesan'), z(1, 'Bund', 'Basilikum', 'basilikum')],
    schritte: ['Zwiebel und Knoblauch klein schneiden, Tomaten halbieren.', 'Alles außer Parmesan und Basilikum in einen großen Topf geben.', 'Aufkochen und 10 Minuten köcheln lassen. Dabei oft rühren.', 'Parmesan und Basilikum unterheben. Fertig.'] },
  { titel: 'Kichererbsen-Curry', portionen: 3, zeit: 25, energie: 2, tags: ['vegan', 'gut zum Einfrieren'],
    zutaten: [z(2, 'Dose', 'Kichererbsen', 'kichererbsen'), z(400, 'ml', 'Kokosmilch', 'kokosmilch'), z(1, 'Dose', 'Gehackte Tomaten', 'gehacktetomaten'), z(1, '', 'Zwiebel', 'zwiebel'), z(3, 'Zehe', 'Knoblauch', 'knoblauch'), z(20, 'g', 'Ingwer', 'ingwer'), z(200, 'g', 'Spinat', 'spinat'), z(2, 'TL', 'Currypulver', 'currypulver'), z(250, 'g', 'Reis', 'reis')],
    schritte: ['Reis nach Packung aufsetzen.', 'Zwiebel, Knoblauch und Ingwer klein schneiden und 5 Minuten anbraten.', 'Currypulver kurz mitrösten.', 'Tomaten, Kokosmilch und Kichererbsen dazu, 12 Minuten köcheln lassen.', 'Spinat unterrühren, bis er zusammenfällt.'] },
  { titel: 'Ofengemüse mit Feta', portionen: 2, zeit: 40, energie: 1, tags: ['Ofen macht’s', 'vegetarisch'],
    zutaten: [z(500, 'g', 'Kartoffeln', 'kartoffel'), z(1, '', 'Zucchini', 'zucchini'), z(2, '', 'Paprika', 'paprika'), z(1, '', 'Rote Zwiebel', 'rotezwiebel'), z(200, 'g', 'Feta', 'feta'), z(3, 'EL', 'Olivenöl', 'olivenoel'), z(1, 'TL', 'Oregano', 'oregano')],
    schritte: ['Ofen auf 200 °C Umluft vorheizen.', 'Gemüse in mundgerechte Stücke schneiden, mit Öl und Oregano aufs Blech.', '25 Minuten backen.', 'Feta darüberbröseln und 5 Minuten weiterbacken.'] },
];
