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
  karotte: 'möhre möhren mohrrübe mohrrüben', knoblauch: 'knoblauchzehe knoblauchzehen', tomate: 'rispentomaten strauchtomaten', kirschtomate: 'cherrytomaten cocktailtomaten datteltomaten',
  paprika: 'paprikaschote paprikaschoten', kartoffel: 'speisekartoffeln', lauch: 'porree', champignon: 'pilze pilz', brokkoli: 'broccoli',
  gehacktetomaten: 'dosentomaten tomatenstücke', passata: 'tomatenpassata', tomatenmark: '', kichererbsen: '', olivenoel: 'öl', rapsoel: 'sonnenblumenöl pflanzenöl bratöl',
  sahne: 'schlagsahne kochsahne', parmesan: 'grana', reibekaese: 'streukäse pizzakäse gratinkäse', mehl: 'weizenmehl', bruehe: 'gemüsebrühe gemüsebrühwürfel brühwürfel gemüsebrühpulver', knollensellerie: 'sellerieknolle', mangold: '', sternanis: '', kabeljau: 'kabeljaufilet dorsch seelachsfilet', rindersteak: 'rumpsteak steak', fusilli: '', kritharaki: 'orzo', polenta: 'maisgrieß', rotelinsen: '', schwarzebohnen: '', kuemmel: '', koriandersamen: 'koriandersaat', nelken: 'gewürznelken', kirsche: 'süßkirschen sauerkirschen', gruenkohl: '',
  penne: 'nudeln pasta', reis: 'basmatireis langkornreis jasminreis', hackfleisch: 'rinderhack rinderhackfleisch hack', haehnchen: 'hähnchenbrust hähnchenbrustfilet hühnerbrust',
  zitrone: 'zitronensaft', limette: 'limettensaft', kreuzkuemmel: 'cumin', paprikapulver: '', milch: 'vollmilch h-milch', wrap: 'wraps tortilla tortillas', lachs: 'lachsfilet',
  orange: 'apfelsine', dattel: 'medjool-datteln', himbeere: '', heidelbeere: 'blaubeeren', passionsfrucht: 'passionsfrucht maracuja', granatapfel: 'granatapfelkerne granatäpfel', rotebete: 'rote_beete rote_bete-knollen',
  butternut: 'butternutkürbis butternuss-kürbis butternut', brokkolini: 'stangenbrokkoli bimi broccolini', cavolonero: 'cavolo_nero schwarzkohl palmkohl', rucola: 'rauke', kresse: 'gartenkresse', minze: 'minzblätter minzeblätter pfefferminze',
  estragon: 'estragonblätter', basilikum: 'basilikumblätter', koriander: 'korianderblätter koriandergrün', ziegenfrischkaese: 'ziegenkäse ziegenrolle ziegenkäserolle', skyr: 'sojaskyr', erbsendrink: 'erbsenmilch', vanilleeis: 'vanille_eis',
  granola: 'mandelgranola knuspermüsli', himbeermus: 'himbeerkompott himbeerpüree', flockensalz: 'salzflocken meersalzflocken', tahini: 'sesammus tahin', nussmus: 'mandelmus cashewmus haselnussmus', chiasamen: 'chia-samen chia', hanfsamen: 'hanfsaat',
  mandelblaettchen: 'mandelblätter mandelhobel', vanille: 'vanilleextrakt vanille-extrakt vanilleschote vanilleschoten vanillemark', zaatar: 'zaatar za’atar zatar', poppadoms: 'papadams pappadams', limepickle: 'limetten-pickle', aquafaba: 'aquafaba kichererbsenwasser',
  trauben: 'trauben', pfirsich: 'nektarine nektarinen', spargel: 'spargel', gruenebohnen: 'buschbohnen prinzessbohnen', weisskohl: 'spitzkohl', miso: 'miso misopaste', harissa: 'harissa-paste', blauschimmel: 'gorgonzola roquefort', cranberries: 'cranberries', schmand: 'saure_sahne',
  leinsamen: 'leinsaat', ahornsirup: '', reisnudeln: 'reisbandnudeln', salz: 'meersalz', schokolade: 'schokoladenstückchen schokotropfen zartbitterschokolade', feta: 'schafskäse hirtenkäse', haferdrink: 'hafermilch', speck: 'bacon', asianudeln: 'mie-nudeln ramen', sojasauce: 'sojasoße',
};

// Kurznamen, wie man sie tippt ("Sahne", "Ei", "Salat")
const KURZNAME = { ei: 'ei', sahne: 'sahne', joghurt: 'joghurt griechischer_joghurt', gouda: 'käse schnittkäse', salat: 'salat kopfsalat eisbergsalat feldsalat', gurke: 'gurke', pfeffer: 'pfeffer', bruehe: 'brühe', spinat: 'spinat babyspinat', haehnchen: 'hähnchen huhn hähnchenfleisch', kuerbis: 'kürbis hokkaido', schinken: 'schinken', mehl: 'mehl', lachs: 'lachs', weissebohnen: 'bohnen', schokolade: 'schokolade', cremefraiche: 'creme_fraiche', sellerie: 'staudensellerie stangensellerie', bratwurst: 'wurst würstchen', weisskohl: 'kohl' };

const norm = s => String(s || '').toLowerCase().replace(/\(.*?\)|,.*$/g, ' ').replace(/\bbio-/g, '')
  .replace(/(^|\s)(frische[rsn]?|gehackte[rsn]?|gewürfelte[rsn]?|gerieben(e[rsn]?)?|große[rsn]?|kleine[rsn]?|mittelgroße[rsn]?|bio|reife[rsn]?|gemahlen(e[rsn]?)?)(?=\s|$)/g, ' ')
  .replace(/\s+/g, ' ').trim();
const stamm = s => norm(s).replace(/(en|n|e|s)$/, '');

async function ladeKatalog() {
  const j = await (await fetch('zutaten.json')).json();
  Object.assign(KAT, { kachel: j.kachel, spalten: j.spalten, zeilen: j.zeilen });
  for (const [id, name, gang, vorrat, bild] of j.zutaten) {
    KAT.map[id] = { id, name, gang, vorrat: !!vorrat, bild };
    KAT.nachName[stamm(name)] = id;
  }
  for (const [id, w] of [...Object.entries(ALIAS), ...Object.entries(KURZNAME)]) if (KAT.map[id]) for (const a of w.split(' ').filter(Boolean).map(x => x.replace(/_/g, ' '))) KAT.nachName[stamm(a)] ??= id;
}
// "Grablers Kürbiskernöl" oder "Butter oder Öl": erst der ganze Name, dann ohne Alternative, dann die letzten Wörter.
function findeKey(name) {
  const ganz = KAT.nachName[stamm(name)]; if (ganz) return ganz;
  const w = norm(name).split(/ oder | und |\/| – /)[0].trim().split(' ');
  for (let i = 0; i < w.length; i++) { const k = KAT.nachName[stamm(w.slice(i).join(' '))]; if (k) return k; }
  return null;
}
// Ältere Rezepte kennen die neueren Zutaten noch nicht ("Himbeeren" lag unter "Beeren"): dann gilt der Name.
const NEU_AB = 162;
function keyVon(z) {
  const k = KAT.map[z?.key] ? z.key : null, n = z?.name ? findeKey(z.name) : null;
  return !k || (n && KAT.map[n].bild >= NEU_AB) ? n || k : k;
}

// ---------- Produktfotos je Laden (nur für die Einkaufsliste) ----------
const REGALE = [['rewe', /\brewe\b/i, 'ja!, REWE Bio, REWE Beste Wahl'], ['edeka', /\bedeka\b|\be-?center\b/i, 'GUT&GÜNSTIG, EDEKA Bio'], ['lidl', /\blidl\b/i, 'Milbona, Combino, Vemondo'], ['aldi', /\baldi\b/i, 'GUT BIO, Milsani'], ['kaufland', /\bkaufland\b/i, 'K-Classic, K-Bio'], ['penny', /\bpenny\b/i, 'PENNY, Naturgut'], ['netto', /\bnetto\b/i, 'BioBio, Gut Ponholz'], ['dm', /\bdm\b/i, 'dmBio'], ['alnatura', /\balnatura\b/i, 'Alnatura'], ['', /\brossmann\b/i, 'enerBiO']];
const regalFuer = laden => REGALE.find(r => r[1].test(laden || '')) || null;
const REGAL = {};
// Lädt das Regal beim ersten Bedarf nach und meldet sich, wenn es da ist.
function produkt(key, laden, fertig) {
  const id = regalFuer(laden)?.[0]; if (!id || !key) return null;
  if (!(id in REGAL)) { REGAL[id] = null; fetch(`laeden/${id}.json`).then(r => r.json()).then(j => { REGAL[id] = j; fertig?.(); }).catch(() => {}); }
  const r = REGAL[id], p = r?.p?.[key]; if (!p) return null;
  const marke = p[1].replace(/^gut ?& ?günstig$/i, 'GUT&GÜNSTIG').replace(/^(rewe|edeka)\b/i, m => m.toUpperCase()).replace(/^dm ?bio$/i, 'dmBio').replace(/^gut bio$/i, 'GUT BIO');
  const menge = p[3].replace(/\.0\b/, '').replace(/^(\d+) ?pcs$/i, (_, n) => +n > 1 ? n + ' Stück' : '').replace(/gramm/i, 'g').replace(/(\d)(g|kg|ml|cl|l)\b/gi, '$1 $2').replace(/^\d+$|pkg/i, '');
  return { i: p[0], datei: `laeden/${id}.webp`, spalten: r.spalten, zeilen: r.zeilen, name: p[2].toLowerCase().startsWith(marke.toLowerCase()) ? p[2] : `${marke} ${p[2]}`.trim(), menge, code: p[4] };
}

// ---------- Zeiten ----------
const RUHE = /\bruh|\brast|abkühl|auskühl|erkalt|kalt stell|kühl|zieh(en|t)? lassen|durchzieh|gehen lassen|aufgeh|einweich|quell|marinier|fest werden|gefrier|stehen lassen|über nacht/i;
const NEBENHER = /^\s*(während|inzwischen|in der zwischenzeit|nebenbei|parallel)|\bnach (etwa |ca\.? |rund )?[\d½¼¾]|nach der hälfte|\balle [\d½]|\bdie letzten /i;
function minuten(s) { // bei "8 bis 10 Minuten" der längere Wert
  const m = s.match(/(\d+(?:[.,]\d+)?\s*[½¼¾]?|[½¼¾])(?:\s*(?:-|–|bis)\s*(\d+(?:[.,]\d+)?\s*[½¼¾]?))?\s*(Min|Std|Stunde)(?:\S*\s+(?:und\s+)?(\d+)\s*Min)?/i);
  return m ? Math.min(1440, Math.round(zahl(m[2] || m[1]) * (/min/i.test(m[3]) ? 1 : 60) + (/min/i.test(m[3]) ? 0 : +m[4] || 0))) : 0;
}
// Summe und längste Einzelzeit für Hitze und Warten, gelesen aus den Schritten.
function schrittZeiten(schritte) {
  const a = { garen: 0, ruhen: 0, maxGaren: 0, maxRuhen: 0 };
  for (const s of schritte) for (const t of s.split(/(?<!\b(?:Min|Std|Stk|ca|etwa))[.;!]\s+|,?\s+(?:und )?(?:dann|danach|anschließend)\s+/i)) {
    if (!t || NEBENHER.test(t)) continue;
    const m = minuten(t) || (/über nacht/i.test(t) ? 480 : 0), k = RUHE.test(t) ? 'uhen' : 'aren';
    if (k === 'uhen') { a.ruhen += m; a.maxRuhen = Math.max(a.maxRuhen, m); } else { a.garen += m; a.maxGaren = Math.max(a.maxGaren, m); }
  }
  return a;
}
// Rausstellen, abwiegen, schneiden: grob geschätzt nach Zahl der Zutaten.
const schaetzeVor = r => Math.max(r.schritte.some(s => /vorheiz/i.test(s)) ? 15 : 10, Math.min(40, Math.ceil((5 + r.zutaten.length * 1.2) / 5) * 5));
function zeiten(r) {
  const z = r.zeiten; if (z && z.vor + z.garen + z.ruhen > 0) return z;
  if (!r.schritte.length) return r.zeit ? { vor: 0, garen: r.zeit, ruhen: 0 } : null;
  const a = schrittZeiten(r.schritte), rest = (r.zeit || 0) - a.garen - a.ruhen, v = schaetzeVor(r);
  if (!a.garen && !a.ruhen) return r.zeit ? { vor: Math.min(v, r.zeit), garen: Math.max(0, r.zeit - v), ruhen: 0 } : null;
  return { vor: rest >= 5 ? rest : v, garen: a.garen, ruhen: a.ruhen };
}
const gesamt = r => { const z = zeiten(r); return z ? z.vor + z.garen + z.ruhen : r.zeit || 0; };
function dauer(m) {
  m = Math.round(m); if (m < 60) return m + ' Min';
  const t = Math.floor(m / 1440), s = Math.floor(m % 1440 / 60), r = m % 60;
  return [t && (t > 1 ? t + ' Tage' : '1 Tag'), s && s + ' Std', r && r + ' Min'].filter(Boolean).join(' ');
}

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
const mzKnolle = n => n + (n > 1 ? ' Knollen' : ' Knolle');
function zeigeMenge(m, e, einkauf) {
  if (!m) return e && e !== 'Prise' ? '' : e || '';
  if (einkauf && GANZ.has(e)) m = Math.ceil(m - .01);
  if (e === 'g' && m >= 1000) return zeigeZahl(m / 1000) + ' kg';
  if (e === 'ml' && m >= 1000) return zeigeZahl(m / 1000) + ' l';
  if ((e === 'g' || e === 'ml') && m > 20) m = Math.round(m / 5) * 5;
  if (e === 'TL' && m >= 3) return zeigeZahl(Math.round(m / 3 * 2) / 2) + ' EL';
  if (e === 'Zehe' && einkauf && m > 3) return `${mzKnolle(Math.ceil(m / 10))} (${m} Zehen)`;
  if (e === '') return einkauf ? zeigeZahl(m) + ' Stück' : zeigeZahl(m);
  return zeigeZahl(m) + ' ' + (m > 1 && { Dose: 'Dosen', Zehe: 'Zehen', Prise: 'Prisen', Glas: 'Gläser', Scheibe: 'Scheiben' }[e] || e);
}

// Die genaue Sorte für den Einkauf ("edelsüß", "Type 550"), ohne Hinweise zum Kochen ("weich", "zum Fetten").
const sorte = n => String(n || '').replace(/\s*\([^)]{25,}\)/g, '').replace(/\s*\((?![^)]*(type|mager|%|fett|süß|scharf|saft))[^)]*\)/gi, '').replace(/\s+(zum|zur|für|nach)\s.*$/i, '').replace(/,\s*(fein|grob|frisch|in |ge[a-zäöü]+t\b|gerieben|geschnitten).*$/i, '').replace(/\([^)]*$/, '').trim();
const ZITRUS = { zitrone: 45, limette: 30, orange: 80 }; // ml Saft je Frucht
// ---------- Zusammenrechnen ----------
// eintraege: [{rezept, portionen}] -> sortierte Einkaufsposten
function rechneZusammen(eintraege, vorrat = new Set()) {
  const m = new Map();
  for (const { rezept, portionen } of eintraege) {
    const f = portionen / (rezept.portionen || portionen || 1), frucht = {};
    for (const z of rezept.zutaten || []) {
      if (!z.name || /^(leitungs)?wasser$|(nudel|koch|einweich)wasser|flüssigkeit/i.test(norm(z.name))) continue;
      const k = keyVon(z), kat = KAT.map[k];
      const id = k || 'x-' + stamm(z.name).replace(/[^a-z0-9äöüß]+/g, '-');
      if (!m.has(id)) m.set(id, { id, key: k, name: kat ? kat.name : sorte(z.name) || z.name, gang: kat ? kat.gang : GAENGE[z.gang] ? z.gang : 'sonst', teile: {}, von: [], da: vorrat.has(id) || !!kat?.vorrat, done: false });
      const p = m.get(id); let [n, e] = grund(zahl(z.menge), z.einheit);
      if (n && ZITRUS[k] && /saft|schale|abrieb/i.test(z.name)) { // 2 EL Saft = knapp eine Frucht. Saft und Schale kommen von derselben.
        if (e === 'TL' || e === 'ml') { n = /saft/i.test(z.name) ? n * (e === 'TL' ? 5 : 1) / ZITRUS[k] : .5; e = ''; }
        if (e === '') { const t = frucht[k] ||= { saft: 0, schale: 0 }, vor = Math.max(t.saft, t.schale); t[/saft/i.test(z.name) ? 'saft' : 'schale'] += n; n = Math.max(t.saft, t.schale) - vor; }
      }
      p.teile[e] = (p.teile[e] || 0) + (n ? n * f : 0);
      const art = kat && sorte(z.name); if (art && !kat.name.toLowerCase().includes(art.toLowerCase()) && (art.includes('(') || stamm(art) !== stamm(kat.name)) && !(p.arten ||= []).includes(art)) p.arten.push(art);
      if (!p.von.includes(rezept.titel)) p.von.push(rezept.titel);
    }
  }
  for (const { teile: t } of m.values()) if (t.ml && t.TL) { t.ml += t.TL * 5; delete t.TL; } // 100 ml + 9 EL = 235 ml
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
