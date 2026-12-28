const $ = id => document.getElementById(id);
const https = u => /^https:\/\/[^\s"'<>]+$/i.test(u || '') ? u : '';
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };
const de = (n, d = 1) => Number(n || 0).toLocaleString('de-DE', { maximumFractionDigits: d });
const img = p => /^img\/[a-z0-9-]+\.jpg$/.test(p || '') ? p : /^[\w-]+$/.test(p || '') ? '/_blob/' + p : '';
// Eigene Orte (Zuhause, Ortsmitten, Region) stehen in orte.js, nicht im Repo
const REG = window.ORTE || { berlin: { label: 'Berlin', city: 'Berlin', info: '', towns: {} } };
const S = { yarn: null, projects: null, stash: null, finds: null, places: null, done: {}, view: 'wolle', f: { y: '', p: '', m: '', f: '', s: '', t: '', c: '', r: Object.keys(REG)[0], l: 'anschlag' }, open: null, results: null };
let db, sample, assets, ctl;

/* ---------- Feste Listen ---------- */
const WEIGHTS = [['lace', 'Lace', '1,5–2,25', 3], ['sock', 'Sockenwolle', '2,25–3,25', 5], ['sport', 'Sport', '3,25–3,75', 7], ['dk', 'DK', '3,75–4,5', 10], ['aran', 'Aran', '4,5–5,5', 14], ['dick', 'Dick', '5,5–8', 20], ['superdick', 'Superdick', '8–12', 29]];
const wn = w => (YW.find(x => x[0] === w) || [, ''])[1];
// Glitzer- und Paillettenfaden zählt nicht als Strickgarn: eigene Gruppe, damit er nie einen Projektbedarf deckt
const YW = [...WEIGHTS, ['beilauf', 'Beilaufgarn', 'zum Mitstricken']];
const TEX = [['glatt', 'Glatt'], ['flauschig', 'Flauschig (Mohair, Alpaka)'], ['tweed', 'Tweed, meliert'], ['fein', 'Fein, dünner Faden'], ['dick', 'Dick, wenig Windungen'], ['glitzer', 'Glitzer'], ['pailletten', 'Pailletten']];
const KINDS = [['stoff', 'Stoff'], ['stricknadel', 'Stricknadeln'], ['rundnadel', 'Rundnadel'], ['haekelnadel', 'Häkelnadel'], ['perlen', 'Perlen'], ['band', 'Band, Borte'], ['knopf', 'Knöpfe'], ['naehgarn', 'Nähgarn'], ['marker', 'Maschenmarkierer'], ['filz', 'Filzwolle'], ['sonst', 'Sonstiges']];
const kn = k => (KINDS.find(x => x[0] === k) || [, 'Material'])[1];
const STAT = [['wunsch', 'Wunsch'], ['next', 'Als Nächstes'], ['arbeit', 'In Arbeit'], ['fertig', 'Fertig']];
const CRAFT = [['stricken', 'Stricken'], ['haekeln', 'Häkeln'], ['naehen', 'Nähen']];
const LEVEL = ['', 'Zum Anfangen', 'Machbar', 'Fordernd', 'Für später'];
const COLORS = [['#3d4fa8', 'Kornblume'], ['#8fb4e8', 'Himmelblau'], ['#f7a8b8', 'Rosa'], ['#c4122f', 'Kirschrot'], ['#e9dcc4', 'Creme'], ['#8a6a55', 'Braun'], ['#6f9a4c', 'Grün'], ['#8d92a3', 'Grau']];
const FCAT = [['wolle', 'Wolle'], ['stoff', 'Stoff'], ['nadeln', 'Werkzeug'], ['deko', 'Perlen, Bänder']];
const SCAT = [['wolle', 'Wolle'], ['stoff', 'Stoff'], ['deko', 'Perlen, Bänder'], ['raeumung', 'Räumung, Umzug']];
const vec = (R, t) => [(R.towns[t][2] - R.home[1]) * 111.2 * Math.cos(R.home[0] * Math.PI / 180), (R.towns[t][1] - R.home[0]) * 111.2], km = (R, t) => Math.hypot(...vec(R, t));
const reg = p => p.region || 'berlin';
const BASIC = [['rundnadel', 'Rundnadel 3,5 mm', '60 cm, für das Halstuch', '#3d4fa8'], ['rundnadel', 'Rundnadel 5 mm', '80 cm, für Pullover', '#f7a8b8'], ['marker', 'Maschenmarkierer', 'Metall zum Stricken, Plastik zum Häkeln', '#c4122f'], ['haekelnadel', 'Häkelnadel 4 mm', 'rettet gefallene Maschen', '#8fb4e8'], ['sonst', 'Wollnadel, Schere', 'zum Fäden vernähen', '#6f9a4c']];
const LES = [
  { id: 'anschlag', t: 'Maschen anschlagen', book: 'Maschenanschlag, Kreuzanschlag', q: 'long tail cast on beginner slow', s: [['c1', 'Abmessen: Fadenende etwa dreimal so lang wie das Strickstück breit wird.'], ['c2', 'Kringel legen: Der Faden kreuzt sich beim gelben Ring.'], ['c2b', 'Durchholen: Knäuelfaden als Schlaufe durch den Kringel ziehen.'], ['c2c', 'Auf die Nadel: Schlaufe auf die rechte Nadel, an beiden Fäden ziehen. Das ist Masche 1.'], ['c3', 'Hand: Fadenende um den Daumen, Knäuelfaden um den Zeigefinger der linken Hand.'], ['c4', 'Unter den Daumenfaden: Nadel von unten hindurch.'], ['c5', 'Faden holen: hinüber zum Zeigefinger, dessen Faden mit der Spitze mitnehmen.'], ['c6', 'Zurück: mit dem Faden wieder durch die Daumenschlinge.'], ['c7', 'Festziehen: Daumen heraus, sanft an beiden Fäden ziehen. Masche 2 sitzt. Ab Bild 5 wiederholen.']] },
  { id: 'rechts', t: 'Rechte Masche', book: 'Rechte Maschen', q: 'Nimble Needles continental knit stitch slow motion', s: [['k1', 'Einstechen: von vorn in die Masche, beim gelben Ring. Die Spitze kommt hinten heraus.'], ['k2', 'Umlegen: Faden von hinten über die Spitze der rechten Nadel legen.'], ['k3', 'Durchziehen: rechte Nadel mit dem Faden nach vorn aus der Masche holen.'], ['k4', 'Abgleiten: alte Masche von der linken Nadel rutschen lassen. Fertig.']] },
  { id: 'links', t: 'Linke Masche', book: 'Linke Maschen', q: 'Nimble Needles continental purl stitch', s: [['p1', 'Einstechen: Faden liegt vorn. Von rechts nach links in die Masche, beim gelben Ring.'], ['p2', 'Umlegen: Faden von vorn über die rechte Nadel legen.'], ['p3', 'Durchschieben: rechte Nadel mit dem Faden nach hinten aus der Masche schieben.'], ['p4', 'Abgleiten: alte Masche rutscht ab. Vorn liegt ein Knötchen.']] },
  { id: 'muster', t: 'Muster lesen', book: 'Kraus rechts, glatt rechts, Rippenmuster, Perlmuster', sw: [['Kraus rechts', 'jede Reihe rechts', (x, y) => y % 2, '#3d4fa8'], ['Glatt rechts', 'Hinreihe rechts, Rückreihe links', () => 1, '#c4122f'], ['Rippen 2/2', '2 rechts, 2 links im Wechsel', x => x % 4 < 2, '#5b6ccb'], ['Perlmuster', '1 rechts, 1 links, jede Reihe versetzt', (x, y) => (x + y) % 2, '#e07f95']] },
  { id: 'zunahme', t: 'Zunehmen: M1L und M1R', book: 'Zunahmen aus dem Querfaden', q: 'B.Hooked M1R M1L knitting increase', s: [['i1', 'Suchen: den Querfaden zwischen zwei Maschen.'], ['i2', 'M1L aufheben: Querfaden von vorn auf die linke Nadel. Neigt sich nach links.'], ['i2b', 'M1L stricken: ins hintere Glied stechen, dann wie eine rechte Masche.'], ['i3', 'M1R aufheben: Querfaden von hinten auf die linke Nadel, dann vorn einstechen und rechts stricken. Neigt sich nach rechts.']] },
  { id: 'abketten', t: 'Abketten', book: 'Abketten, elastisches Abketten', q: 'ModeKnits simple elastic bind off for ribbing', s: [['b1', 'Stricken: zwei Maschen rechts.'], ['b2', 'Drüberheben: mit der linken Nadel die 1. Masche über die 2. und von der Nadel.'], ['b3', 'Weiter: Eine Masche bleibt. Nächste stricken, wieder drüberheben. Bei Rippen locker bleiben, sonst dehnt der Rand nicht.']] }
];
const VIDS = [
  ['v-guide', 'The (Almost) Ultimate Guide on Knitting', 'ikoxun', 'Zuerst schauen: alle Grundlagen', 'ikoxun almost ultimate guide on knitting for beginners'],
  ['v-nimble', 'How to knit, the continental way', 'NimbleNeedles', 'Danach: langsam, mit Zeitlupe', 'NimbleNeedles how to knit for beginners continental way slow motion'],
  ['bonnet', 'How to knit a bonnet', 'Alexa Kari', 'Erstes Kleidungsstück, Schritt für Schritt', 'Alexa Kari how to knit a bonnet big city bonnet'],
  ['sweater', 'Knit your first sweater', 'handmade by florence', 'Wenn Mütze und Tuch sitzen', 'handmade by florence step by step sweater'],
  ['v-m1', 'How to M1R and M1L', 'B.Hooked Crochet', 'Zunahmen für die Raglan-Schräge', 'B.Hooked how to M1R and M1L'],
  ['v-bindoff', 'Simple Elastic Bind-Off for Ribbing', 'ModeKnits', 'Bündchen, die über den Kopf passen', 'ModeKnits simple elastic bind-off for ribbing']
];

/* ---------- Kleine Helfer ---------- */
const opt = (l, v) => l.map(([a, b]) => `<option value="${a}"${a === v ? ' selected' : ''}>${b}</option>`).join('');
const seg = (id, list, cur) => { $(id).innerHTML = list.map(([a, b]) => `<button data-v="${a}" aria-pressed="${a === cur}">${esc(b)}</button>`).join(''); };
let tt; const toast = (msg, undo) => {
  const t = $('toast'); t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>Rückgängig</button>' : ''}`; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, undo ? 8000 : 4000);
  if (undo) t.querySelector('button').onclick = () => { t.hidden = true; undo(); };
};
const save = async fn => { if (!db) { toast('Speichern geht gerade nicht. Seite in Claude angemeldet öffnen.'); return false; } try { await fn(); return true; } catch (e) { toast(e.code === 'quota_exceeded' ? 'Speicher ist voll.' : 'Nicht gespeichert. Bitte noch einmal versuchen.'); return false; } };
const upd = (col, id, d) => save(() => db.doc(`${col}/${id}`).update(d));
const del = async (col, it, name) => { const { id, ...d } = it; if (await save(() => db.doc(`${col}/${id}`).delete())) toast(`${name} entfernt`, () => save(() => db.doc(`${col}/${id}`).set(d))); };
const lvl = n => `<span class="lv" title="${LEVEL[n] || ''}">${[1, 2, 3, 4].map(i => `<svg viewBox="0 0 20 18"><path d="M3 3l7 11 7-11" fill="none" stroke="${i <= n ? 'var(--red)' : 'var(--line)'}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`).join('')}</span>`;
const nm = y => { const [, a, b] = /^([^,]+), (.+)$/.exec(y.name || '') || [, y.name]; return [a, b]; }; // „Farbe, Garn“: Farbe groß, Garn darunter
const metres = y => num(y.balls) * num(y.m);
const oid = p => p?.base || p?.id, hat = p => !!(p && Object.hasOwn(G, 'h-' + oid(p))), gid = p => p?.hk && hat(p) ? 'h-' + oid(p) : oid(p), cr = p => p?.hk && hat(p) ? 'haekeln' : p?.craft; // hk: gehäkelte Fassung gewählt
const guide = p => { const k = gid(p), g = p && Object.hasOwn(G, k) ? G[k] : null; return g?.y?.length && edited(p) ? mixGuide(p, g) : g; }, zOf = p => { const n = zs(G[gid(p)] || {}); return Math.min(n - 1, p.gs ?? (n > 1 ? 1 : 0)); };
/** Garnbedarf eines Projekts: aus der eigenen Anleitung, sonst aus den eingetragenen Metern. */
function needs(p) {
  if (edited(p) && G[gid(p)]?.y?.length) return mixNeeds(p);
  const g = guide(p); if (g) return calc(g, zOf(p)); const need = num(p?.need), bm = num(p?.ballm); if (!need) return [];
  return [{ n: p.yarn || wn(p.weight) || 'Garn', w: p.weight || '', g: 50, bm, tex: p.texture || 'glatt', c: hex(p.color, '#3d4fa8'), need, balls: bm ? ballsFor(need, bm) : 0 }];
}
const kn2 = n => `${n} Knäuel`;
const needTxt = p => { const l = needs(p), n = l.reduce((a, y) => a + y.balls, 0); return guide(p)?.sew ? 'Stoffreste' : n ? kn2(n) : l.length ? `${de(l[0].need, 0)} m` : ''; };
/* ---------- Kombis: Garne aus dem Regal, frei tauschbar ---------- */
const MODE = { zusammen: 'Alle Fäden zusammen wie einen Faden stricken.', streifen: 'Ein Faden, alle 4 Runden Farbe wechseln.', teile: 'Jedes Garn für einen anderen Teil.' };
const KIND = { halstuch: 'kraus', mohairtuch: 'kraus', pfeilraupe: 'kraus', katzegrau: 'haekeln', katzebeige: 'haekeln' };
// Muster: Name, Maschen und Reihen auf 10 cm im Verhältnis zu glatt rechts (Richtwerte), hin und her, in Runden, Eigenschaft
const MUSTER = {
  glatt: ['Glatt rechts', 1, 1, 'Hinreihe rechts, Rückreihe links.', 'Alle Runden rechts.', 'Glatte V-Maschen. Rollt sich an offenen Rändern ein.'],
  kraus: ['Kraus rechts', .97, 1.35, 'Alle Reihen rechts.', '1 Runde rechts, 1 Runde links im Wechsel.', 'Querrippen, dick und dehnbar. Rollt sich nicht.'],
  rib1: ['Rippen 1/1', 1.25, 1, 'Gerade Maschenzahl. *1 rechts, 1 links* wiederholen, jede Reihe gleich.', 'Gerade Maschenzahl. *1 rechts, 1 links*, jede Runde gleich.', 'Elastisch, zieht sich stark zusammen.'],
  rib2: ['Rippen 2/2', 1.2, 1, 'Maschenzahl durch 4 teilbar. *2 rechts, 2 links* wiederholen, jede Reihe gleich.', 'Maschenzahl durch 4 teilbar. *2 rechts, 2 links*, jede Runde gleich.', 'Elastisch, breite Längsrippen.'],
  perl: ['Perlmuster', .95, 1.2, 'Reihe 1: *1 rechts, 1 links*. Danach versetzt: auf ein V links stricken, auf ein Knötchen rechts.', 'Runde 1: *1 rechts, 1 links*. Runde 2: *1 links, 1 rechts*. Im Wechsel.', 'Kleine Knötchen, liegt flach, sieht von beiden Seiten gleich aus.'],
  links: ['Glatt links', 1, 1, 'Hinreihe links, Rückreihe rechts.', 'Alle Runden links.', 'Die Rückseite von glatt rechts. Rollt sich ebenfalls ein.']
};
const MWARN = { lamm: 'Das Lamm lässt sich nur auf glatt rechts sauber aufsticken.', nordic: 'Nach dem Filzen sieht man das Muster kaum, und die Tasche schrumpft anders.', snuggle: 'Nach dem Filzen sieht man das Muster kaum, und die Tasche schrumpft anders.', huendchen: 'Das Tier bekommt damit eine andere Form. Für den ersten Versuch bei glatt rechts bleiben.', hase: 'Das Tier bekommt damit eine andere Form. Für den ersten Versuch bei glatt rechts bleiben.', faeustlinge: 'Nur an Hand und Handrücken. Daumen und Spitze bleiben glatt, sonst passen die Abnahmen nicht.', pfeilraupe: 'Die Lochreihen kommen in jedem Muster gleich.' };
const muBase = p => G[gid(p)]?.craft === 'haekeln' ? 'haekeln' : KIND[gid(p)] || 'glatt', isH = p => muBase(p) === 'haekeln', muOf = p => p.mu && (isH(p) ? HMUS[p.mu] && p.mu !== hBase(p) && hmOk(p) : MUSTER[p.mu]) ? p.mu : muBase(p), muI = p => isH(p) ? HMUS[muOf(p) === 'haekeln' ? hBase(p) : muOf(p)] : MUSTER[muOf(p)], muF = (p, i) => muI(p)[i] / (isH(p) ? HMUS[hBase(p)] : MUSTER[muBase(p)])[i];
const more = p => Math.max(1, muF(p, 2) * (isH(p) ? muF(p, 6) : 1)); // Garnbedarf durch dichtere Reihen; Ersparnis wird nicht abgezogen
const edited = p => !!(p?.mix || (p?.mu && muOf(p) !== muBase(p)) || p?.nd), nd0 = p => num((/([\d,]+) mm/.exec(G[gid(p)].nd) || [])[1]?.replace(',', '.')) || 4;
/** Nadel, die zur Garndicke passt; ohne eigene Wahl wird mit ihr gerechnet */
const ndFit = p => Math.min(15, Math.max(2, Math.round(2 * nd0(p) / ratios(p)[0]) / 2)), ndOf = p => num(p.nd) || ndFit(p);
/** Maschen auf 10 cm im Verhältnis zur Anleitung, nur Garn und Nadel */
const dense = p => ratios(p).map(v => num(p.nd) ? Math.sqrt(v * nd0(p) / num(p.nd)) : v);
const loop = y => /boucl/i.test(y.name || ''), ori = e => e.y?.startsWith('~') ? GARN[e.y.slice(1)] : null; // „~nepal“: Garn der Anleitung, noch nicht im Regal
const yarnOf = e => { const o = ori(e); return o ? { name: `${o[0]}, Garn der Anleitung`, weight: o[1], g: o[2], m: o[3], texture: o[4], color: e.c, balls: 0 } : S.yarn?.find(y => y.id === e.y) || null; };
// Haupt-Garne stehen für Streifen oder Teile; Einträge mit „to“ laufen als Zusatzfaden mit: überall ('all') oder bei Haupt-Garn Nr. to
const mains = p => p.mix.filter(e => e.to == null), mainName = (p, k) => { const e = mains(p)[k], y = e && yarnOf(e); return e?.role || (y ? nm(y)[0] : 'einem Garn'); };
const twice = (k, y) => /ombre$/.test(k) || /zwei Fäden/.test(y[2] || '') ? 2 : 1;
/** Garne der Anleitung als Ausgangspunkt für die ursprünglichen Projekte */
const defMix = k => G[k].y.map((y, i) => { const role = (y[2] || '').replace(/,? ?zwei Fäden zusammen|als zweiter Faden dazu/, ''); return { y: '~' + y[0], c: y[1], n: twice(k, y), i, ...(role ? { role } : {}) }; });
const full = p => { if (p.base) return p; const k = gid(p), d = defMix(k), t = G[k].y.length > 1 && !G[k].y.some(y => /zweiter Faden/.test(y[2] || '')); return { ...p, mode: t ? 'teile' : 'zusammen', mix: p.mix || d, mix0: d }; };
const canMix = p => !p.base && Object.hasOwn(G, p.id) && G[gid(p)]?.y?.length > 0;
const modeTxt = p => p.mode === 'zusammen' && p.mix.reduce((a, e) => a + e.n, 0) < 2 ? 'Mit einem Faden stricken.'.replace('stricken', muBase(p) === 'haekeln' ? 'häkeln' : 'stricken') : MODE[p.mode].replace('stricken', muBase(p) === 'haekeln' ? 'häkeln' : 'stricken');
// Wie dick ein Faden im Gestrick wirkt: Gramm je Meter, Flausch trägt mehr auf als er wiegt
const thick = y => { const t = y && num(y.m) && num(y.g) ? num(y.g) / num(y.m) : .2; return t * (!y || y.texture !== 'flauschig' ? 1 : loop(y) ? 1.87 : 2.75); };
const units = (p, l) => p.mode === 'zusammen' ? [l] : l.filter(e => e.to == null).map((e, k) => [e, ...l.filter(q => q.to === k || q.to === 'all')]), dens = l => l.reduce((a, e) => a + thick(yarnOf(e)) * e.n, 0);
/** Maschen im Verhältnis zur Ur-Kombi: über 1 = dünner und schmaler, unter 1 = dicker */
const ratios = p => { const o = units(p, p.mix0 || p.mix).map(dens); return units(p, p.mix).map((u, i) => Math.min(2.2, Math.max(.5, Math.sqrt((o[i] ?? o[0]) / (dens(u) || 1))))); };
const lenOf = p => { if (num(p.len) && !p.hk) return num(p.len); const k = gid(p), g = G[k], c = calc(g, zOf(p)); return p.mode === 'zusammen' ? c[0].need / twice(k, g.y[0]) : c.reduce((a, y) => a + y.need, 0) / mains(p).length; };
/** Meter für einen Faden dieses Eintrags */
const lenE = (p, e) => { if (e.to != null) return e.to === 'all' ? mains(p).reduce((a, q) => a + lenE(p, q), 0) : mains(p)[e.to] ? lenE(p, mains(p)[e.to]) : 0; if (num(e.m) && !p.hk) return num(e.m); if (p.mode === 'teile') { const k = gid(p), g = G[k]; return calc(g, zOf(p))[e.i].need / twice(k, g.y[e.i]); } return lenOf(p); };
function mixNeeds(q) {
  if (!S.yarn) return []; const p = full(q);
  return p.mix.map(e => { const y = yarnOf(e), need = Math.ceil(+(lenE(p, e) * more(p) * e.n / 10).toFixed(3)) * 10, bm = num(y?.m); return { n: y?.name || 'Garn fehlt im Regal', w: y?.weight || '', g: num(y?.g), bm, tex: y?.texture || 'glatt', c: hex(y?.color, '#8d92a3'), c2: y?.color2, need, balls: bm ? ballsFor(need, bm) : 0, role: [e.role, e.to != null ? 'läuft mit' : '', e.n > 1 ? `${e.n} Fäden zusammen` : ''].filter(Boolean).join(', '), e, y }; });
}
/** Was andere Kombis von diesem Garn schon verplanen */
const planned = (yid, pid) => (S.projects || []).filter(q => q.mix && q.id !== pid && q.status !== 'fertig').flatMap(q => mixNeeds(q).filter(x => x.e.y === yid && x.balls).map(x => [q, x.balls]));
function mixFit(p) {
  const l = mixNeeds(p); if (!l.length) return null; const by = {}; for (const x of l) (by[x.e.y + (x.e.c || '')] ||= { ...x, need: 0 }).need += x.need;
  const miss = Object.values(by).map(x => !x.y ? 'ein Garn' : !x.bm ? `die Meterangabe für ${nm(x.y)[0]}` : x.need > metres(x.y) ? `${de(x.need - metres(x.y), 0)} m ${nm(x.y)[0]}${x.e.c && x.e.role ? ` (${x.e.role})` : ''}` : '').filter(Boolean);
  return { ok: !miss.length, miss: miss.join(' und ') };
}
function mixGuide(q, g) { // Grundanleitung mit den Farben und Hinweisen dieser Kombi
  const p = full(q), M = mains(p), col = e => hex(yarnOf(e)?.color, '#8d92a3'), c = M.map(col), st = p.mode === 'streifen' && c.length > 1;
  const own = p.mode === 'teile' && !p.base && M.some(e => !ori(e)) ? `Die Schritte nennen die Farben des Originals. Bei dir: ${M.map((e, k) => `${e.role || 'Hauptfarbe'} = ${nm(yarnOf(e) || {})[0] || 'Garn fehlt'}`).join('; ')}.` : '';
  const co = p.mix.filter(e => e.to != null).map(e => { const y = yarnOf(e), n = y ? nm(y).filter(Boolean).join(', ') : 'Zusatzgarn'; return `${n} läuft ${e.to === 'all' ? 'überall' : `bei ${mainName(p, e.to)}`} als zusätzlicher Faden mit.`; });
  const m = muOf(p), w = dense(p)[0] * muF(p, 1), h = dense(p)[0] * muF(p, 2), nd = ndOf(p);
  return { ...g, must: m !== muBase(p) ? m : '', gp: Math.abs(w - 1) > .06 || Math.abs(h - 1) > .06 ? [Math.round(g.g[0] * w), Math.round(g.g[1] * h)] : null, nd: nd !== nd0(p) ? `${de(nd, 1)} mm statt ${g.nd}` : g.nd, y: st ? c.slice(0, 2).map(v => ['merino', v]) : g.y.map((y, i) => [y[0], (p.mode === 'teile' ? c[i] : i ? c.at(-1) : c[0]) || y[1], y[2]]), note: [p.base ? '' : g.note, p.mixn, p.base || p.mode === 'zusammen' ? modeTxt(p) : '', own, ...co].filter(Boolean).join(' '),
    pcs: g.pcs.map(q => ({ ...q, s: q.s.map(s => ({ ...s, t: s.t.replace('beiden Garnen', 'allen Fäden'), ...(st ? { c: [0, 1], sp: 1 } : {}) })) })) };
}
const fabSpec = q => { const p = full(q), k = gid(p), g = G[k].g, r = dense(p), th = num(p.nd) ? +Math.min(1.25, Math.max(.6, Math.sqrt(nd0(p) / num(p.nd) / ratios(p)[0]))).toFixed(2) : 1, f = p.mode === 'zusammen' ? [r[0]] : p.mode === 'streifen' ? [r.reduce((a, b) => a + b, 0) / r.length] : r;
  return { kind: isH(p) && muOf(p) !== 'haekeln' ? hkind(muOf(p)) : muOf(p), ...(th !== 1 ? { th } : {}), mode: k === 'snuggle' ? 'streifen' : p.mode, g: f.map(v => g.map((n, i) => +(n * v * muF(p, i + 1)).toFixed(1))), y: p.mix.map(e => { const y = yarnOf(e) || {}; return { c: hex(y.color, '#8d92a3'), c2: y.color2 ? hex(y.color2) : '', n: e.n, tex: y.texture || 'glatt', loop: loop(y), w: +Math.sqrt((num(y.m) && num(y.g) ? num(y.g) / num(y.m) : .2) * (y.texture === 'flauschig' ? 1.5 : 1)).toFixed(3), mel: num(y.mel) || 0, sp: (y.sp || []).map(v => hex(v)), ...(e.to != null ? { to: e.to } : {}) }; }) }; };
const fabs = new Map(), sigOf = p => JSON.stringify(fabSpec(p)); let fabRun = false;
/** Fertiges Bild, falls es zur aktuellen Kombi passt; sonst eine Leinwand, die paintFabs() bestrickt */
const fabPic = (p, big) => { if (!S.yarn) return '<span class="fab"></span>'; const s = sigOf(p); return s === p.fsig && img(p.fimg) ? `<img class="fab" src="${img(p.fimg)}" alt="Stoffbild ${esc(p.title)}">` : `<canvas class="fab" role="img" aria-label="Stoffbild ${esc(p.title)}" data-fab="${esc(s)}" data-w="${big ? 920 : 460}" width="${big ? 920 : 460}" height="${big ? 560 : 280}"></canvas>`; };
async function paintFabs() { // nacheinander, damit die Seite bedienbar bleibt; das offene Projekt zuerst
  if (fabRun) return; fabRun = true;
  try { for (let c; (c = document.querySelector('dialog canvas[data-fab]') || document.querySelector('canvas[data-fab]'));) {
    const s = c.dataset.fab, w = +c.dataset.w, k = w + s; await new Promise(r => setTimeout(r, 40)); if (!c.isConnected) continue;
    if (!fabs.has(k)) { if (fabs.size > 90) fabs.delete(fabs.keys().next().value); fabs.set(k, FAB(JSON.parse(s), w)); }
    c.getContext('2d').drawImage(fabs.get(k), 0, 0); delete c.dataset.fab;
  } } catch (e) { console.error(e); document.querySelectorAll('canvas[data-fab]').forEach(c => delete c.dataset.fab); } fabRun = false;
}
function fit(p) { // Reicht der Vorrat? Je Garnstärke, glatt und flauschig getrennt; jede Farbe muss aus einem Posten kommen
  if (p.mix) return mixFit(p);
  const l = needs(p).filter(y => y.w); if (!l.length || !S.yarn?.length) return null; const miss = {}, fl = y => (y.tex ?? y.texture) === 'flauschig', lots = S.yarn.map(y => ({ w: y.weight, f: fl(y), m: metres(y) }));
  for (const y of [...l].sort((a, b) => b.need - a.need)) {
    const lot = lots.filter(s => s.w === y.w && s.f === fl(y)).sort((a, b) => b.m - a.m)[0], m = y.need - (lot?.m || 0), k = wn(y.w) + (fl(y) ? ' in Flausch' : ''); if (lot) lot.m = Math.max(0, -m); if (m > 0) miss[k] = (miss[k] || 0) + m;
  }
  const t = Object.entries(miss).map(([k, m]) => `${de(m, 0)} m ${k}`); return { ok: !t.length, miss: t.join(' und ') };
}
/** Angebot auf ein Projekt umrechnen: Knäuelzahl und Summe. */
function buy(d, p) {
  if (!p || !['wolle', undefined].includes(d.cat)) return ''; const all = needs(p), g = num(d.g); if (!all.length) return ''; const m = num(d.m), t = `<b>${esc(p.title)}</b>`;
  // Ohne Angabe die Stärke aus Metern je Gramm schätzen: mehr als eine Stufe daneben passt nicht
  const W = WEIGHTS.map(w => w[0]), r = m && g ? m / g : 0, est = d.weight || (r ? W[[6, 3.9, 2.9, 2, 1.4, 1.01, 0].findIndex(x => r >= x)] : ''), off = y => Math.abs(W.indexOf(y.w) - W.indexOf(est));
  let l = est ? all.filter(y => !y.w || off(y) <= (d.weight ? 0 : 1)) : all; if (!l.length) return `<p class="buy"><span class="miss">Andere Stärke:</span> ${t} braucht ${[...new Set(all.map(y => wn(y.w)))].join(' und ')}, das hier ist ${d.weight ? '' : 'etwa '}${wn(est)}.</p>`;
  const fl = /mohair|brushed|kid.?silk|flausch|boucl/i.test(d.title), same = l.filter(y => (y.tex === 'flauschig') === fl); if (same.length) l = same; else if (fl) return `<p class="buy"><span class="miss">Flauschgarn:</span> ${t} braucht glattes Garn.</p>`;
  const role = y => y.role && all.length > 1 ? ` ${esc(y.role)}` : '';
  if (!m) return `<p class="buy">${t} braucht ${l.map(y => `${de(y.need, 0)} m${role(y)}`).join(', ')}. Meter je Knäuel hier unbekannt: Bedarf durch die Meter auf der Banderole teilen.</p>`;
  const c = l.map(y => [y, ballsFor(y.need, m)]), n = c.reduce((a, x) => a + x[1], 0), pr = num(d.ballPrice);
  return `<div class="buy">${pile({ balls: n, color: l[0].c, texture: l[0].tex })}<div><b class="big">${kn2(n)}</b>${pr ? ` zusammen ${(n * pr).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}` : ''}<br>${t}${guide(p)?.sz ? `, Größe ${guide(p).sz[zOf(p)]}` : ''}: ${c.map(([y, b]) => `${c.length > 1 ? b + ' × ' : ''}${de(y.need, 0)} m${role(y)}`).join(', ')}, je Knäuel ${de(m, 0)} m${d.weight ? '' : '. Stärke vor dem Kauf prüfen'}</div></div>`;
}
const needRows = l => l.map(y => `<div class="need">${pile({ balls: y.balls || 1, color: y.c, texture: y.tex })}<div>${y.balls ? `<b class="big">${kn2(y.balls)}</b> ` : ''}${y.role ? esc(y.role) : ''}<br>${esc(y.n)}<br><span class="soft">${de(y.need, 0)} m ${wn(y.w)}${y.bm ? `, je ${de(y.g, 0)} g = ${de(y.bm, 0)} m` : ''}</span></div></div>`).join('');

/* ---------- Ansichten ---------- */
const wait = '<p class="empty soft">Lädt …</p>';
function drawYarn() {
  const l = S.yarn; if (!l) return $('shelf').innerHTML = `<div class="soft">Lädt …</div>`;
  const fl = [['', 'Alles'], ...YW.filter(w => l.some(y => y.weight === w[0])).map(w => [w[0], w[1]])];
  if (!fl.some(x => x[0] === S.f.y)) S.f.y = '';
  $('yseg').hidden = l.length < 4; seg('yseg', fl, S.f.y);
  const sum = l.reduce((a, y) => a + num(y.balls), 0), g = l.reduce((a, y) => a + num(y.balls) * num(y.g), 0), m = l.reduce((a, y) => a + metres(y), 0);
  $('ystats').innerHTML = l.length ? `<span><b>${de(sum)}</b> Knäuel</span><span><b>${de(g / 1000, 2)}</b> kg</span><span><b>${de(m, 0)}</b> m Faden</span>` : `<span>Noch leer. Tippe auf eine Farbe und leg dein erstes Knäuel ins Regal.</span>`;
  $('shelf').innerHTML = l.length ? l.filter(y => !S.f.y || y.weight === S.f.y).map(y => `<button data-id="${esc(y.id)}">${pile(y)}<span class="cap"><b>${esc(nm(y)[0])}</b><span>${de(y.balls)} × ${de(y.g, 0)} g${metres(y) ? `, ${de(metres(y), 0)} m` : ''}</span><span>${esc(nm(y)[1] || [wn(y.weight), y.fiber].filter(Boolean).join(', '))}</span></span></button>`).join('')
    : COLORS.map(([c, n], i) => `<button class="ghost" data-c="${c}">${pile({ balls: 1, color: c, texture: i === 1 || i === 2 ? 'flauschig' : 'glatt' })}<span class="cap"><b>${n}</b><span>dazulegen</span></span></button>`).join('');
}
function drawStash() {
  const l = S.stash; if (!l) return $('mshelf').innerHTML = `<div class="soft">Lädt …</div>`;
  const fl = [['', 'Alles'], ...KINDS.filter(k => l.some(m => m.kind === k[0]))]; if (!fl.some(x => x[0] === S.f.m)) S.f.m = '';
  $('mseg').hidden = fl.length < 3; seg('mseg', fl, S.f.m);
  $('mshelf').innerHTML = l.length ? l.filter(m => !S.f.m || m.kind === S.f.m).map(m => `<button data-id="${esc(m.id)}">${thing(m)}<span class="cap"><b>${esc(m.name)}</b><span>${esc([m.amount, m.size].filter(Boolean).join(', ') || kn(m.kind))}</span></span></button>`).join('')
    : KINDS.map(([k, n], i) => `<button class="ghost" data-k="${k}">${thing({ kind: k, color: COLORS[i % 5][0] })}<span class="cap"><b>${n}</b><span>dazulegen</span></span></button>`).join('');
  const rest = BASIC.map((b, i) => [b, i]).filter(([b]) => !l.some(m => m.name === b[1]));
  $('basic').innerHTML = rest.map(([b, i]) => `<button data-i="${i}">${thing({ kind: b[0], color: b[3] })}<span class="cap"><b>${b[1]}</b><span>${b[2]}</span></span></button>`).join(''); $('basic').parentElement.hidden = !rest.length;
}
const sortP = l => [...l].sort((a, b) => num(a.ord) - num(b.ord));
const pimg = (p, c = '') => p.mix && !img(p.img) ? fabPic(p) : img(p.img) ? `<img src="${img(p.img)}" alt="${esc(p.alt || p.title)}" ${c}>` : cr(p) === 'naehen' ? thing({ kind: 'stoff', color: '#3d4fa8' }) : pile({ balls: 1, color: '#c4122f' });
function drawProjects() {
  const l = S.projects; if (!l) return $('wallp').innerHTML = wait;
  $('way').innerHTML = sortP(l.filter(p => num(p.way))).sort((a, b) => a.way - b.way).map(p => `<button data-id="${esc(p.id)}" class="${p.status === 'fertig' ? 'done' : ''}">${pimg(p)}<b>${esc(p.short || p.title)}</b><span>${esc(p.learn || '')}</span></button>`).join('');
  $('way').closest('.pink').querySelector('p').hidden = !$('way').innerHTML;
  const fl = [['', 'Alle ' + l.length], ...STAT.filter(s => l.some(p => p.status === s[0])), ...(l.some(p => p.base) ? [['mix', 'Kombis']] : []), ...CRAFT.filter(c => l.some(p => p.craft === c[0]))]; if (!fl.some(x => x[0] === S.f.p)) S.f.p = '';
  seg('pseg', fl, S.f.p);
  $('wallp').innerHTML = sortP(l).filter(p => !S.f.p || p.status === S.f.p || cr(p) === S.f.p || (S.f.p === 'mix' && p.base)).map(p => { const f = fit(p); return `<button class="pc" data-id="${esc(p.id)}"><span class="im">${pimg(p, 'loading="lazy"')}${p.status !== 'wunsch' ? `<span class="st ${p.status === 'arbeit' ? 'a' : ''}">${(STAT.find(s => s[0] === p.status) || [, ''])[1]}</span>` : ''}</span><h3>${esc(p.title)}</h3><span class="sm">${lvl(num(p.level))}${LEVEL[num(p.level)] || ''}</span>${needTxt(p) ? `<span class="sm kn">${needTxt(p)}${f?.ok ? ', <span class="fit">Vorrat reicht</span>' : ''}</span>` : ''}</button>`; }).join('') || `<p class="empty">Noch nichts hier.</p>`;
  const q = $('q-proj'), v = q.value; q.innerHTML = '<option value="">Egal, zeig mir Gutes</option>' + sortP(l).map(p => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join(''); q.value = v;
  const c = $('f-proj'); c.innerHTML = '<option value="">Nicht umrechnen</option>' + sortP(l).filter(p => needs(p).length).map(p => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join(''); if (!l.some(p => p.id === S.f.c)) S.f.c = ''; c.value = S.f.c; drawNeed(); if (S.finds) drawFinds(); drawResults(); paintFabs();
}
const proj = id => S.projects?.find(p => p.id === id);
function drawNeed() { const p = proj($('q-proj').value), l = p ? needs(p) : [], g = guide(p); $('needinfo').innerHTML = !p || !['wolle', 'stoff'].includes($('q-cat').value) ? '' : g?.sew ? `Dafür brauchst du: ${esc(g.stoff)}.` : l.length ? `<b>Dafür brauchst du${g?.sz ? ` in Größe ${g.sz[zOf(p)]}` : ''}:</b> ${l.map(y => `${de(y.need, 0)} m ${wn(y.w)}${y.role ? ` (${esc(y.role)})` : ''}${y.balls ? `, bei ${de(y.bm, 0)} m je Knäuel ${kn2(y.balls)}` : ''}`).join('. ')}.` : 'Zu diesem Projekt fehlen die Meter. Beim Projekt eintragen, dann rechnet die Suche die Knäuel aus.'; }
const dealPic = c => c === 'stoff' ? thing({ kind: 'stoff', color: '#3d4fa8' }) : c === 'nadeln' ? thing({ kind: 'rundnadel', color: '#c4122f' }) : c === 'deko' ? thing({ kind: 'perlen', color: '#c4122f' }) : c === 'laeden' ? thing({ kind: 'sonst', color: '#c4122f' }) : pile({ balls: 3, color: '#f7a8b8', texture: 'flauschig' });
const deal = (d, btn, p) => `<article class="deal">${dealPic(d.cat)}<div>${d.price ? `<span class="pr">${esc(d.price).replace(/ ?(\/.*)$/, ' <small>$1</small>')}</span>${d.was ? `<s>${esc(d.was)}</s>` : ''}` : ''}</div><h3>${esc(d.title)}</h3><p class="soft">${esc([d.shop, d.where].filter(Boolean).join(', '))}</p>${d.note ? `<p>${esc(d.note)}</p>` : ''}${buy(d, p)}${d.checked ? `<p class="soft sm">Stand ${esc(d.checked)}</p>` : ''}<div class="row">${https(d.url) ? `<a class="b" href="${esc(d.url)}" target="_blank" rel="noopener">Ansehen</a>` : ''}${btn}</div></article>`;
function drawFinds() {
  const l = S.finds; if (!l) return $('finds').innerHTML = wait;
  seg('fseg', [['', 'Alles'], ...FCAT.filter(c => l.some(d => d.cat === c[0])), ...(l.some(d => d.fav) ? [['fav', 'Favoriten']] : [])], S.f.f);
  $('finds').innerHTML = l.filter(d => !S.f.f || (S.f.f === 'fav' ? d.fav : d.cat === S.f.f)).sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || num(a.ord) - num(b.ord)).map(d => deal(d, `<button class="b" data-fav="${esc(d.id)}" aria-pressed="${!!d.fav}">${d.fav ? 'Favorit ✓' : 'Favorit'}</button><button class="b" data-del="${esc(d.id)}">Weg</button>`, proj(S.f.c || d.pid))).join('') || '<p class="empty">Noch nichts gemerkt. Oben suchen und Treffer merken.</p>';
}
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function drawPlaces() {
  const l = S.places; if (!l) return $('places').innerHTML = wait;
  const ev = l.filter(p => p.kind === 'markt' && (!p.end || p.end >= today())).sort((a, b) => (reg(b) === S.f.r) - (reg(a) === S.f.r) || (a.end < b.end ? -1 : 1));
  $('event').parentElement.hidden = !ev.length;
  $('event').innerHTML = ev.map(e => `<div class="tick"><div class="d">${esc(e.day)}<span>${esc(e.month)}</span></div><div class="t"><h2>${esc(e.name)}</h2><p>${esc(e.hours)}</p><p>${esc(e.address)}</p><p>${esc(e.note)}</p><p class="row">${https(e.url) ? `<a href="${esc(e.url)}" target="_blank" rel="noopener">Zur Webseite</a>` : ''}<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.address)}" target="_blank" rel="noopener">Karte</a></p></div></div>`).join('<br>');
  const near = l.filter(p => p.kind !== 'markt' && reg(p) === S.f.r), s = near.filter(p => !S.f.t || p.town === S.f.t), cats = p => [...(p.cats || []), ...(p.kind === 'raeumung' ? ['raeumung'] : [])];
  seg('rseg', Object.entries(REG).map(([k, v]) => [k, v.label]), S.f.r); drawMap(near);
  if (S.f.s && !s.some(p => cats(p).includes(S.f.s))) S.f.s = '';
  seg('sseg', [['', 'Alle'], ...SCAT.filter(c => s.some(p => cats(p).includes(c[0])))], S.f.s);
  $('placeinfo').textContent = REG[S.f.r].info + ' Neu prüfen: oben „Läden: Räumung, Schließung“ wählen.';
  $('places').innerHTML = s.filter(p => !S.f.s || cats(p).includes(S.f.s)).sort((a, b) => (a.kind === 'raeumung' ? 0 : 1) - (b.kind === 'raeumung' ? 0 : 1) || num(a.ord) - num(b.ord)).map(p => `<article class="place">${p.kind === 'raeumung' ? `<span class="miss">${esc(p.flag || 'Räumung')}</span>` : ''}<h3>${esc(p.name)}</h3><p>${esc(p.address)}${REG[S.f.r].towns[p.town] ? `<span class="soft" style="white-space:nowrap">, etwa ${de(km(REG[S.f.r], p.town), 0)} km</span>` : ''}</p>${p.hours ? `<p class="soft">${esc(p.hours)}</p>` : ''}<p>${esc(p.note)}</p><p class="row">${https(p.url) ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">Webseite</a>` : ''}<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ' ' + p.address)}" target="_blank" rel="noopener">Karte</a></p></article>`).join('');
}
function drawMap(l) {
  const R = REG[S.f.r], on = Object.keys(R.towns).filter(t => l.some(p => p.town === t)); $('map').hidden = !on.length; if (!on.length) return;
  const kids = on.map(t => { const [n, , , side] = R.towns[t], [dx, dy] = vec(R, t), dist = Math.hypot(dx, dy), px = Math.min(R.max, Math.max(76, dist * R.px)) / dist, x = 250 + dx * px, y = 330 - dy * px, c = l.filter(p => p.town === t).length, act = S.f.t === t, k = 17 + Math.min(c, 4) * 3;
    const lx = side === 2 ? x : x + (side ? k + 9 : -k - 9), ly = side === 2 ? y + k + 19 : y - 1, an = side === 2 ? 'middle' : side ? 'start' : 'end';
    return `<g class="tw" data-t="${t}" role="button" tabindex="0" aria-pressed="${act}" aria-label="${n}, ${c} ${c === 1 ? 'Laden' : 'Läden'}"><circle cx="${x}" cy="${y}" r="40" fill="transparent"/>${act ? `<circle cx="${x}" cy="${y}" r="${k + 6}" fill="var(--ink)"/>` : ''}${ball(x, y, k, act ? '#c4122f' : '#3d4fa8')}<text x="${lx}" y="${ly}" text-anchor="${an}">${n}</text><text class="s" x="${lx}" y="${ly + 18}" text-anchor="${an}">${c} ${c === 1 ? 'Laden' : 'Läden'}, ${de(km(R, t), 0)} km</text></g>`; }).join('');
  $('map').innerHTML = `<svg viewBox="-120 50 770 500" role="group" aria-label="Karte rund um ${esc(R.homeName)}">${R.rings.map((d, i) => `<circle cx="250" cy="330" r="${d * R.px}" fill="${i ? 'none' : 'var(--bg)'}" fill-opacity=".55" stroke="var(--ink)" stroke-opacity=".35" stroke-width="2" stroke-dasharray="3 7"/><text class="s" x="${250 - d * R.px * .72}" y="${330 - (R.low ? -1 : 1) * d * R.px * .72 + (R.low ? 14 : -6)}" text-anchor="end">${d} km</text>`).join('')}<path d="M250 312 l17 15 h-5 v17 h-24 v-17 h-5z" fill="var(--red)"/><text x="250" y="${R.low ? 302 : 364}" text-anchor="middle">${esc(R.homeName)}</text>${kids}</svg><p class="soft sm">Ort antippen zum Filtern. Luftlinie, ungefähr.</p>`;
}
const yt = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
function drawLessons() {
  if (!LES.some(l => l.h)) LES.push(...HL); const n = LES.filter(l => S.done[l.id]).length;
  $('prog').textContent = n === LES.length ? 'Alle Techniken sitzen. Bereit für den Pullover.' : `${n} von ${LES.length} Techniken sitzen. `;
  const LK = LES.find(x => x.id === S.f.l)?.h ? 1 : 0; seg('lart', [['0', 'Stricken'], ['1', 'Häkeln']], String(LK)); $('lart').querySelectorAll('button').forEach(b => b.onclick = () => { S.f.l = LES.find(x => +!!x.h === +b.dataset.v).id; drawLessons(); }); seg('lseg', LES.filter(x => +!!x.h === LK).map(l => [l.id, (S.done[l.id] ? '✓ ' : '') + l.t]), S.f.l);
  const l = LES.find(x => x.id === S.f.l) || LES[0];
  $('lessons').innerHTML = `<h2>${l.t}</h2>${l.heft ? heftBild() : l.bp ? `${PLEH}<ol class="steps" style="padding:0;list-style:none">${BP[l.bp][1].map(([s, t]) => `<li>${s}<p>${cap(t)}</p></li>`).join('')}</ol>` : l.s ? `${PLEG}<ol class="steps" style="padding:0;list-style:none">${l.s.map(([k, t]) => `<li>${F[k]}<p>${cap(t)}</p></li>`).join('')}</ol>` : `<p style="margin:10px 0 16px">V heißt rechte Masche, Knötchen heißt linke Masche. Mehr steckt in keinem dieser Muster.</p><div class="sws">${l.sw.map(([a, b, fn, c]) => `<div>${swatch(fn, c)}<h3 style="margin-top:10px">${a}</h3><p class="soft">${b}</p></div>`).join('')}</div>`}
<div class="row" style="margin-top:18px;gap:12px 24px"><label class="chk"><input type="checkbox" id="lesdone"${S.done[l.id] ? ' checked' : ''}>Sitzt</label>${l.q || l.bp ? `<a href="${yt(l.q || BP[l.bp][2])}" target="_blank" rel="noopener">Video dazu</a>` : ''}${l.book ? `<span class="soft">Im DK-Buch: ${l.book}</span>` : ''}</div>`;
  $('lesdone').onchange = e => { S.done = { ...S.done, [l.id]: e.target.checked }; const d = S.done; save(() => db.doc('lernen/fortschritt').set({ done: d })); drawLessons(); }; paintFabs();
}
function drawStatic() {
  $('vids').innerHTML = VIDS.map(([i, t, by, why, q]) => `<a class="vid" style="text-decoration:none;color:inherit" href="${yt(q)}" target="_blank" rel="noopener"><span class="im"><img src="img/${i}.jpg" alt="" loading="lazy"></span><h3>${t}</h3><span class="soft">${by}</span><br><span>${why}</span></a>`).join('');
  $('thick').innerHTML = WEIGHTS.map(([, n, mm, w]) => `<div><svg viewBox="0 0 94 150" aria-hidden="true"><path d="M47 -10C10 30 84 56 47 80S10 130 47 164" fill="none" stroke="#35449c" stroke-width="${w + 3}"/><path d="M47 -10C10 30 84 56 47 80S10 130 47 164" fill="none" stroke="#5b6ccb" stroke-width="${w}"/><path d="M47 -10C10 30 84 56 47 80S10 130 47 164" fill="none" stroke="#a9b5f3" stroke-width="${w * .4}" stroke-dasharray="${w * .5 + 2} ${w * .5 + 2}"/></svg><b>${n}</b><br><span class="sm">${mm} mm</span></div>`).join('');
  $('bk').innerHTML = ball(76, 122, 44, '#f7a8b8', '', 'glatt');
}
const draw = { yarn: () => { drawYarn(); drawProjects(); }, projects: drawProjects, stash: drawStash, finds: drawFinds, places: drawPlaces };

/* ---------- Dialoge ---------- */
const show = h => { $('dc').innerHTML = h; if (!$('dlg').open) $('dlg').showModal(); $('dlg').scrollTop = 0; paintFabs(); };
const close = () => { S.open = null; $('dlg').close(); };
$('dx').onclick = close; $('dlg').addEventListener('close', () => S.open = null);
$('dlg').addEventListener('click', e => { if (e.target === $('dlg') && !$('dc').querySelector('form')) close(); });

/* ---------- Kombi: ansehen und Garne tauschen ---------- */
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function setMix(p, mix) { const r = proj(p.id); if (!r) return; if (!r.base && same(mix, full({ id: r.id, hk: r.hk }).mix0)) mix = null; r.mix = mix; upd('projects', r.id, { mix }); drawProjects(); mixDlg(r.id); }
function setOpt(id, d) { const r = proj(id), top = $('dlg').scrollTop; if (!r) return; Object.assign(r, d); upd('projects', id, d); drawProjects(); mixDlg(id); $('dlg').scrollTop = top; }
function mixDlg(id) {
  const q = proj(id); if (!q) return; const p = full(q), O = !p.base; S.open = null; const l = mixNeeds(p), f = mixFit(p), g = guide(p), M = mains(p), r = ratios(p), n = l.reduce((a, x) => a + x.balls, 0);
  const worst = dense(p).map(v => v * muF(p, 1)).reduce((a, b) => Math.abs(Math.log(b)) > Math.abs(Math.log(a)) ? b : a, 1), pc = Math.round(Math.abs(1 - 1 / worst) * 100), hk = muBase(p) === 'haekeln', mu = muOf(p), nd = ndOf(p), nf = ndFit(p), tight = nd / (nd0(p) / r[0]);
  const size = l.some(x => !x.bm) ? '<p class="hint"><b>Dicke unbekannt:</b> Gramm und Meter beim Garn eintragen, dann rechne ich Größe und Knäuel aus.</p>' : worst > 1.1 ? `<p class="hint"><b>Wird schmaler:</b> mit der Maschenzahl der Anleitung etwa ${pc} %. Ausgleichen: dickere Nadel, dickeres Garn oder ein Faden mehr.</p>` : worst < .9 ? `<p class="hint"><b>Wird breiter:</b> mit der Maschenzahl der Anleitung etwa ${pc} %. Ausgleichen: dünnere Nadel, dünneres Garn oder ein Faden weniger.</p>` : '<p class="hint ok"><b>Größe passt</b> zur Anleitung. Trotzdem zuerst eine Maschenprobe.</p>';
  const T = hk ? HMUS : MUSTER, mb = hk ? hBase(p) : mu && muBase(p), mk = hk && mu === 'haekeln' ? mb : mu, ks = Object.keys(T).filter(k => !hk || k === mb || etappen(gid(p), G[gid(p)], zOf(p), { must: k, base: mb, h: HMUS[k][2] / HMUS[mb][2] }).some(e => e.must)), spec = fabSpec(p), mini = k => { const z = fabSpec({ ...p, mu: k === mb ? '' : k }); return `<button data-mu="${k}" aria-pressed="${k === mk}"><canvas class="fab" data-fab="${esc(JSON.stringify({ ...z, mode: z.mode === 'teile' ? 'zusammen' : z.mode, y: z.mode === 'teile' ? z.y.slice(0, 1) : z.y, g: z.g.map(v => v.map(n => +(n / 1.8).toFixed(1))) }))}" data-w="230" width="230" height="140"></canvas><b>${T[k][0]}</b></button>`; };
  const has = (S.stash || []).some(m => /nadel/.test(m.kind) && [...`${m.name} ${m.size}`.matchAll(/([\d,.]+) ?mm/g)].some(x => num(x[1].replace(',', '.')) === nd));
  const masche = `<section><h3>Masche und Muster</h3>${hk && !hmOk(p) ? `<p class="soft">${/nordic|snuggle/.test(oid(p)) ? 'Nach dem Filzen sieht man kein Muster. Hier bleiben es feste Maschen.' : 'Tiere immer in festen Maschen: Sie sind dicht, so kommt keine Watte durch.'}</p>` : `<div class="mus">${ks.map(mini).join('')}</div><p><b>${T[mk][0]}:</b> ${T[mk][5]}${mk !== mb && more(p) > 1.05 ? ` Braucht etwa ${Math.round((more(p) - 1) * 100)} % mehr Garn, schon eingerechnet.` : ''}${hk && mk === mb ? ' So steht es in der Anleitung.' : ''}</p>${hk ? '<p><a href="#lernen" data-les="h-muster">Alle Häkelmuster zum Üben</a></p>' : ''}${mu !== muBase(p) && MWARN[gid(p)] ? `<p class="miss">${MWARN[gid(p)]}</p>` : ''}`}
<div class="ndl"><div><b>${hk ? 'Häkelnadel' : 'Nadel'}</b><span class="soft">dicker = größere, lockere Maschen</span></div><span class="st2"><button data-nd="-0.5" aria-label="Dünnere Nadel"${nd <= 2 ? ' disabled' : ''}>−</button><span>${de(nd, 1)} mm</span><button data-nd="0.5" aria-label="Dickere Nadel"${nd >= 15 ? ' disabled' : ''}>+</button></span><span>${nd === nf ? 'passt zum Garn' : `zum Garn passt ${de(nf, 1)} mm`}${has ? ', <span class="fit">hast du</span>' : ', nicht in deinem Material'}</span></div>
<p class="soft">Etwa ${Math.round(spec.g[0][0])} Maschen und ${Math.round(spec.g[0][1])} Reihen auf 10 cm.${tight > 1.22 ? ' <b>Locker:</b> fällt weich, wird etwas durchsichtig.' : tight < .82 ? ` <b>Sehr fest:</b> steif und mühsam zu ${hk ? 'häkeln' : 'stricken'}.` : ''}</p></section>`;
  const slot = (x, i) => { const have = num(x.y?.balls), res = planned(x.e.y, id), used = res.reduce((a, q) => a + q[1], 0), clash = x.balls && have >= x.balls && have - used < x.balls;
    return `<li><button class="ys" data-swap="${i}" aria-label="${esc(x.n)} tauschen">${pile({ balls: x.balls || 1, color: x.c, color2: x.c2, texture: x.tex })}</button><div><b>${esc(x.y ? nm(x.y)[0] : x.n)}</b><span>${esc(x.y ? nm(x.y)[1] || '' : 'Bitte ein anderes wählen')}${x.e.role ? `, ${esc(x.e.role)}` : ''}</span>
<span>${de(x.need, 0)} m${x.balls ? ` = <b>${kn2(x.balls)}</b>, ${ori(x.e) ? 'nicht im Regal' : `du hast ${de(have)}`}` : x.y ? ', Meter auf der Banderole fehlen noch' : ''}</span>${ori(x.e) ? '' : x.y && x.bm && have * x.bm < x.need ? '<span class="miss">Reicht nicht</span>' : clash ? `<span class="miss">Auch verplant für ${esc([...new Set(res.map(q => q[0].short || q[0].title))].join(', '))}</span>` : ''}
${x.e.to != null ? `<label class="to">Läuft mit bei<select data-to="${i}"><option value="all">allen Garnen</option>${M.map((_, k) => `<option value="${k}"${x.e.to === k ? ' selected' : ''}>${esc(mainName(p, k))}</option>`).join('')}</select></label>` : ''}<div class="row"><button class="b" data-swap="${i}">Tauschen</button>${p.mode === 'streifen' && x.e.to == null ? '' : `<span class="st2"><button data-n="${i}" data-d="-1" aria-label="Ein Faden weniger"${x.e.n < 2 ? ' disabled' : ''}>−</button><span>${x.e.n} ${x.e.n === 1 ? 'Faden' : 'Fäden'}</span><button data-n="${i}" data-d="1" aria-label="Ein Faden mehr"${x.e.n > 3 ? ' disabled' : ''}>+</button></span>`}${x.e.to != null || (p.mode !== 'teile' && M.length > 1) ? `<button class="b" data-rm="${i}">Weglassen</button>` : ''}</div></div></li>`; };
  show(`<div class="mx">${fabPic(p, true)}<div class="tx">${O ? '<div class="row"><button class="b" id="m-back">Zurück zum Projekt</button></div>' : ''}<div><h2>${esc(p.title)}</h2>${artSeg(p)}<p class="soft sm" style="margin-top:6px">8 cm Stoff in echter Maschengröße, aus den Garnen unten berechnet. Kein Foto.</p></div>${p.note && !O ? `<p>${esc(p.note)}</p>` : ''}
<section><h3>${O && !q.mix ? 'Garne der Anleitung' : 'Deine Garne'}${n ? `: ${kn2(n)}` : ''}</h3><p class="soft">${modeTxt(p)} Knäuel antippen zum Tauschen, das Bild ${hk ? 'häkelt' : 'strickt'} sich neu.</p><ul class="ysl">${l.map(slot).join('')}</ul>
<div class="row">${l.length < 6 ? `<button class="b" data-swap="add">${p.mode === 'zusammen' ? 'Garn' : 'Faden'} dazunehmen</button>${p.mode === 'streifen' ? '<button class="b" data-swap="stripe">Weiterer Streifen</button>' : ''}` : ''}${same(p.mix, p.mix0) && !p.mu && !p.nd ? '' : `<button class="b" id="m-reset">${O ? 'Zurück zum Original' : 'Zurück zur Ur-Kombi'}</button>`}<button class="b" id="m-copy">Als neue Kombi kopieren</button></div></section>
${masche}${O ? '' : `<section><h3>Verzieren</h3>${dekoBox(p)}</section>`}${size}${f ? `<p>${f.ok ? '<span class="fit">Dein Vorrat reicht.</span>' : `<span class="miss">Es fehlt: ${esc(f.miss)}.</span>`}</p>` : ''}
<div class="row">${mitBtn(p, g)}<button class="b" id="p-find">Wolle dafür suchen</button></div>
${O ? '' : `<label>Stand<select id="p-stat">${opt(STAT, p.status)}</select></label><div class="row"><button class="b" id="p-edit">Bearbeiten</button><button class="b" id="p-del">Löschen</button></div>`}</div></div>`);
  dlgBtns(q, g); artBind(q); if (O) $('m-back').onclick = () => projectDlg(id); const mix = () => p.mix.map(e => ({ ...e }));
  $('dc').querySelectorAll('[data-swap]').forEach(b => b.onclick = () => pickYarn(id, b.dataset.swap === 'add' ? -1 : b.dataset.swap === 'stripe' ? -2 : +b.dataset.swap));
  $('dc').querySelectorAll('[data-to]').forEach(s => s.onchange = () => { const m = mix(), top = $('dlg').scrollTop; m[+s.dataset.to].to = s.value === 'all' ? 'all' : +s.value; setMix(p, m); $('dlg').scrollTop = top; });
  $('dc').querySelectorAll('[data-n]').forEach(b => b.onclick = () => { const m = mix(), top = $('dlg').scrollTop, i = +b.dataset.n; m[i].n = Math.min(4, Math.max(1, m[i].n + +b.dataset.d)); setMix(p, m); $('dlg').scrollTop = top; $('dc').querySelector(`[data-n="${i}"][data-d="${b.dataset.d}"]:not(:disabled)`)?.focus({ preventScroll: true }); });
  $('dc').querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { // fällt ein Streifen weg, gehen seine Zusatzfäden mit und die übrigen rücken auf
    const m = mix(), e = m[+b.dataset.rm], k = p.mode !== 'zusammen' && e.to == null ? mains(p).indexOf(p.mix[+b.dataset.rm]) : -1;
    setMix(p, m.filter(q => q !== e && (k < 0 || q.to !== k)).map(q => k >= 0 && typeof q.to === 'number' && q.to > k ? { ...q, to: q.to - 1 } : q)); });
  if ($('m-reset')) $('m-reset').onclick = () => setOpt(id, { mix: O ? null : p.mix0.map(e => ({ ...e })), mu: null, nd: null });
  $('dc').querySelectorAll('[data-mu]').forEach(b => b.onclick = () => { setOpt(id, { mu: b.dataset.mu === (isH(p) ? hBase(p) : muBase(p)) ? null : b.dataset.mu }); $('dc').querySelector(`[data-mu="${b.dataset.mu}"]`)?.focus({ preventScroll: true }); });
  $('dc').querySelectorAll('[data-nd]').forEach(b => b.onclick = () => { const v = nd + +b.dataset.nd; setOpt(id, { nd: v === nf ? null : v }); $('dc').querySelector(`[data-nd="${b.dataset.nd}"]:not(:disabled)`)?.focus({ preventScroll: true }); });
  $('m-copy').onclick = async () => { const { id: _, gd, mz, alt, img: _i, way, learn, ...d } = p; if (await save(() => db.collection('projects').add({ ...d, title: `${p.title}, Variante`, base: oid(p), status: 'wunsch', mix: mix(), mix0: p.mix0, ord: num(p.ord) + .5 }))) { close(); toast('Variante liegt bei deinen Projekten'); } };
}
/** Umschalter Stricken/Häkeln; Fortschritt und Nadel jeder Fassung bleiben getrennt gemerkt */
const artSeg = p => !hat(p) ? '' : `<div class="art seg" role="group" aria-label="Technik">${[[0, G[oid(p)].sew ? 'Nähen' : 'Stricken'], [1, 'Häkeln']].map(([v, t]) => `<button data-art="${v}" aria-pressed="${!!p.hk === !!v}">${t}</button>`).join('')}</div>`;
function artBind(p) { $('dc').querySelectorAll('.mx [data-les]').forEach(a => a.onclick = () => { S.f.l = a.dataset.les; drawLessons(); close(); }); $('dc').querySelectorAll('[data-deko]').forEach(b => b.onclick = () => dekoDlg(p.id)); $('dc').querySelectorAll('[data-art]').forEach(b => b.onclick = () => { const r = proj(p.id), v = !!+b.dataset.art; if (!r || !!r.hk === v) return;
  const F = ['mz', 'gd', 'nd', 'mu', ...(G[oid(r)].sew ? ['mix'] : [])], now = {}, d = { hk: v }; r.mz = mzOf(r) || null; for (const k of F) { now[k] = r[k] ?? null; d[k] = r.alt?.[k] ?? null; } d.alt = now;
  const mx = !!$('dc').querySelector('.mx') && !(G[oid(r)].sew && !v), top = $('dlg').scrollTop; Object.assign(r, d); upd('projects', r.id, d); drawProjects(); mx ? mixDlg(r.id) : projectDlg(r.id); $('dlg').scrollTop = top; $('dc').querySelector(`[data-art="${+v}"]`)?.focus({ preventScroll: true }); }); }
function pickYarn(id, i) {
  const p = full(proj(id)), add = i === -2 || p.mode === 'zusammen' ? {} : { to: 'all' }, cur = p.mix[i], cy = cur && yarnOf(cur), L = lenE(p, cur || add) * more(p), n = cur?.n || 1, T = cy ? thick(cy) : 0;
  const card = y => { const res = planned(y.id, id).reduce((a, q) => a + q[1], 0), own = p.mix.filter((e, k) => e.y === y.id && k !== i).length, need = num(y.m) ? ballsFor(L * n, num(y.m)) : 0, free = Math.max(0, num(y.balls) - res);
    return `<button data-y="${esc(y.id)}" aria-pressed="${y.id === cur?.y}">${pile(y)}<span class="cap"><b>${esc(nm(y)[0])}</b><span>${esc(nm(y)[1] || wn(y.weight))}</span><span class="${need && num(y.balls) < need ? 'miss' : ''}">${need ? `braucht ${need}, du hast ${de(y.balls)}` : 'Meter unbekannt'}</span>${res ? `<span>${de(free)} noch nicht verplant</span>` : own ? '<span>schon in dieser Kombi</span>' : ''}</span></button>`; };
  const near = y => T && y.weight !== 'beilauf' && Math.abs(Math.log(thick(y) / T)) < .22, bl = y => y.weight === 'beilauf', A = S.yarn.filter(near), B = S.yarn.filter(y => !near(y) && !bl(y)), C = S.yarn.filter(bl), sec = (t, s, l) => l.length ? `<section><h3>${t}</h3><p class="soft">${s}</p><div class="pick">${l.map(card).join('')}</div></section>` : '';
  const li = [sec('Gleich dick', 'Passt ohne Umrechnen.', A), sec(T ? 'Dünner oder dicker' : 'Aus deinem Regal', 'Ändert die Größe. Wie viel, steht danach beim Projekt.', B), sec('Glitzer und Pailletten', 'Zum Mitstricken neben einem anderen Garn.', C)];
  show(`<div class="gd"><button class="b" id="g-back">Zurück</button><h2>${cy ? `${esc(nm(cy)[0])} tauschen gegen` : i === -2 ? 'Weiterer Streifen' : i < 0 ? `${p.mode === 'zusammen' ? 'Garn' : 'Faden'} dazunehmen` : 'Garn wählen'}</h2>${(i === -1 ? [li[2], li[1]] : li).join('') || '<p>Dein Regal ist noch leer.</p>'}</div>`);
  $('g-back').onclick = () => mixDlg(id);
  $('dc').querySelectorAll('[data-y]').forEach(b => b.onclick = () => { const m = p.mix.map(e => ({ ...e })); if (i < 0) m.push({ y: b.dataset.y, n: 1, ...add }); else { m[i].y = b.dataset.y; delete m[i].c; } setMix(p, m); });
}
const mitBtn = (p, g) => (g || cr(p) !== 'naehen' ? `<button class="b p" id="p-mit">${mitTxt(p)}</button>` : '') + (g ? '<button class="b" id="p-guide">Anleitung im Überblick</button>' : '');
function dlgBtns(p, g) {
  const id = p.id; if ($('p-mit')) $('p-mit').onclick = () => mitDlg(id);
  if ($('p-stat')) $('p-stat').onchange = e => upd('projects', id, { status: e.target.value });
  if (g) $('p-guide').onclick = () => guideDlg(id);
  if ($('p-edit')) $('p-edit').onclick = () => form('projects', p);
  if ($('p-del')) $('p-del').onclick = () => { close(); del('projects', p, p.title); };
  $('p-find').onclick = () => { close(); location.hash = 'angebote'; $('q-cat').value = cr(p) === 'naehen' ? 'stoff' : 'wolle'; $('q-proj').value = id; drawNeed(); $('q-text').focus(); };
}

function projectDlg(id) {
  const p = S.projects.find(x => x.id === id); if (!p) return; if (p.base) return mixDlg(id); S.open = null;
  const f = fit(p), g = guide(p), own = needs(p), ob = num(p.need) && num(p.ballm) ? Math.ceil(num(p.need) / num(p.ballm)) : 0;
  const need = g?.sew ? `<div class="need">${thing({ kind: 'stoff' })}<div><b>${esc(g.stoff)}</b></div></div>` : own.length ? `<div class="needs">${edited(p) ? `<div class="mfab">${fabPic(p)}<p class="soft sm">So sieht deine Einstellung aus, berechnet.</p></div>` : ''}${needRows(own)}<p>${g ? `Für die eigene Anleitung${g.sz ? `, Größe ${g.sz[zOf(p)]}` : ''}, mit Reserve.` : ''}${g && p.need ? ` Original: ${de(p.need, 0)} m${ob ? `, etwa ${kn2(ob)}` : ''}.` : ''}${f ? ` ${f.ok ? '<span class="fit">Dein Vorrat reicht.</span>' : `<span class="miss">${p.mix ? 'Es fehlt:' : 'Im Regal fehlen'} ${esc(f.miss)}.</span>`}` : ''}</p>${canMix(p) ? '<button class="b" id="p-mix">Garn, Masche und Muster ändern</button>' : ''}</div>` : p.yarn ? `<p><b>Garn</b> ${esc(p.yarn)}</p>` : '';
  const T = { anschlag: 'Anschlagen', rechts: 'Rechte Masche', links: 'Linke Masche', muster: 'Muster', zunahme: 'Zunehmen', abketten: 'Abketten' };
  show(`<div class="dl"><div class="pic">${pimg(p)}</div><div class="tx"><div><h2 style="padding-right:44px">${esc(p.title)}</h2><p style="margin-top:10px">${lvl(num(p.level))}${LEVEL[num(p.level)] || ''}${p.by ? `, von ${esc(p.by)}` : ''}</p>${artSeg(p)}</div>
${p.note ? `<p>${esc(p.note)}</p>` : ''}${need}${dekoBox(p)}${p.hk && g ? `<p><b>Häkelnadel</b> ${esc(de(ndOf(full(p)), 1))} mm<br><b>Maschenprobe</b> ${g.g[0]} ${UE[g.f || 'fm']} × ${g.g[1]} ${g.pcs[0].m ? 'Runden' : 'Reihen'} = 10 cm</p><p class="soft">Bild und Original zeigen die ${G[oid(p)].sew ? 'genähte' : 'gestrickte'} Fassung. Gehäkelt sieht es ähnlich aus, etwas fester.</p>` : p.needle ? `<p><b>${g ? 'Nadel im Original' : 'Nadel'}</b> ${esc(p.needle)}${p.gauge ? `<br><b>Maschenprobe</b> ${esc(p.gauge)}` : ''}</p>` : ''}
${(p.tech || []).length && !p.hk ? `<div><b>Das brauchst du</b><div class="tags" style="margin-top:8px">${p.tech.map(t => T[t] ? `<a href="#lernen" data-les="${t}">${S.done[t] ? '✓ ' : ''}${T[t]}</a>` : `<span>${esc(t)}</span>`).join('')}</div></div>` : ''}
<div class="row">${mitBtn(p, g)}${https(p.url) ? `<a class="b" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.linkt || (g ? 'Original-Anleitung' : 'Zur Anleitung'))}</a>` : ''}<button class="b" id="p-find">${cr(p) === 'naehen' ? 'Stoff' : 'Wolle'} dafür suchen</button></div>
<label>Stand<select id="p-stat">${opt(STAT, p.status)}</select></label><div class="row"><button class="b" id="p-edit">Bearbeiten</button><button class="b" id="p-del">Löschen</button></div></div></div>`);
  dlgBtns(p, g); artBind(p); if ($('p-mix')) $('p-mix').onclick = () => mixDlg(id);
  $('dc').querySelectorAll('[data-les]').forEach(a => a.onclick = () => { S.f.l = a.dataset.les; drawLessons(); close(); });
}

/* ---------- Eigene Anleitung ---------- */
let cid = 0;
function shape(p, z, g) { // Umriss eines Teils in cm, je Schritt ein oder zwei Flächen; y wächst in Strickrichtung
  const q = p.g || g.g, cm = n => n / q[0] * 10 / (p.m === 'rund' ? 2 : p.m === 'ball' ? Math.PI : 1); let y = 0, H = 0; const out = [];
  p.s.forEach(s => { const a = cm(at(s.s[0], z)), b = cm(at(s.s[1], z)), h = at(s.r, z) / q[1] * 10, y2 = y + h;
    if (s.k) { H ||= out.at(-1).w / 2; out.push({ y, y2, w: a, po: [[[-H, y], [-H, y2], [-H + b, y2], [-H + a, y]], [[H, y], [H, y2], [H - b, y2], [H - a, y]]] }); }
    else if (p.al) out.push({ y, y2, w: b, po: [[[0, y], [0, y2], [b, y2], [a, y]]] }); else out.push({ y, y2, w: b, po: [[[-a / 2, y], [-b / 2, y2], [b / 2, y2], [a / 2, y]]] });
    y = y2; });
  return out;
}
const box = l => { const x = l.map(p => p[0]), y = l.map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
function fillOf(s, g) { const c = (s.c || [0]).map(i => g.y[i][1]); if (!s.sp) return ['', c.length > 1 && c[0] !== c[1] ? mix(c[0], c[1], 45) : c[0]]; const id = 'st' + (++cid); return [`<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="${c[1]}"/><rect width="14" height="7" fill="${c[0]}"/></pattern>`, `url(#${id})`]; }
function stepPic(p, z, g, cur) { // bisher Fertiges blass, dieser Schritt kräftig, Rest gestrichelt
  const sh = shape(p, z, g), all = sh.flatMap(s => s.po.flat()), b = box(all), rot = b[3] - b[1] > 2 * (b[2] - b[0]) && !p.dn, W = rot ? b[3] - b[1] : b[2] - b[0], Hh = rot ? b[2] - b[0] : b[3] - b[1], k = Math.min((rot ? 204 : 118) / W, (rot ? 70 : 128) / Hh), ox = (rot ? 120 : 78) - W * k / 2, oy = 80 + Hh * k / 2;
  const P = ([x, y]) => (rot ? [ox + (y - b[1]) * k, oy - (x - b[0]) * k] : [ox + (x - b[0]) * k, p.dn ? oy - Hh * k + (y - b[1]) * k : oy - (y - b[1]) * k]).map(v => v.toFixed(1)).join(' ');
  const [df, fc] = fillOf(p.s[cur], g), c = sh[cur], q = c.po[0], mid = y => [q.reduce((a, v) => a + v[0], 0) / 4, y], h = c.y2 - c.y, bx = box(c.po.flat()), XY = v => P(v).split(' ').map(Number), [ax, ay] = XY([bx[2], c.y]), [ex, ey] = XY([bx[2], c.y2]), gap = Math.abs(ay - ey) < 20 ? (20 - Math.abs(ay - ey)) / 2 : 0, sg = ay > ey ? 1 : -1, first = cur === 0,
    mark = rot ? `${tx(Math.min(Math.max(ax, 24), 150), 28, first ? 'Start' : 'ab hier')}${tx(Math.max(Math.min(ex, 208), 100), 148, 'bis hier')}<path d="M${ax} 33V${ay}M${ex} ${XY([bx[0], c.y2])[1]}V134" stroke="var(--ink)" stroke-width="2"/>` : [[ax, ay, gap, first ? 'Start' : 'ab hier'], [ex, ey, -gap, 'bis hier']].map(([x, y, d, t]) => `<path d="M${x + 3} ${y}L166 ${y + d * sg}" stroke="var(--ink)" stroke-width="2"/>${tx(170, y + d * sg + 5, t, 'start')}`).join('');
  return `<svg viewBox="0 0 240 160" role="img" aria-label="${esc(p.n)}: Schritt ${cur + 1} von ${p.s.length}"><defs>${df}</defs>${sh.map((s, i) => s.po.map(o => `<path d="M${o.map(P).join('L')}Z" fill="${i < cur ? fillOf(p.s[i], { y: g.y.map(v => v) })[1].startsWith('url') ? g.y[0][1] : fillOf(p.s[i], g)[1] : i === cur ? fc : 'none'}" ${i < cur ? 'fill-opacity=".38"' : ''} stroke="var(--ink)" stroke-width="${i === cur ? 2.5 : 1.5}" ${i > cur ? 'stroke-dasharray="4 5" stroke-opacity=".6"' : ''} stroke-linejoin="round"/>`).join('')).join('')}${h * k > 34 ? arrow(`M${P(mid(c.y + h * .16))}L${P(mid(c.y2 - 17 / k))}`) : ''}${mark}</svg>`;
}
function layPic(g, z) { // alle Teile an ihrem Platz
  const pts = [], ct = [], el = g.lay.map(([i, x, y, r, top]) => { const p = g.pcs[i], sh = shape(p, z, g), h = sh.at(-1).y2, a = r * Math.PI / 180, X = at(x, z), Y = at(y, z); let s = '';
    const c0 = pts.length; sh.forEach((q, n) => q.po.forEach(o => { const l = o.map(([u, v]) => { v -= top ? h : 0; return [X + u * Math.cos(a) + v * Math.sin(a), -(Y - u * Math.sin(a) + v * Math.cos(a))]; }); pts.push(...l); s += `<path d="M${l.map(v => v.map(e => e.toFixed(2)).join(' ')).join('L')}Z" fill="${fillOf({ ...p.s[n], sp: 0 }, g)[1]}" stroke="var(--ink)" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`; })); const bb = box(pts.slice(c0)); ct.push([(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2, i]); return s; }).join(''), b = box(pts), m = (b[2] - b[0]) * .06 + 1, R = Math.max((b[2] - b[0]) / 1.3, b[3] - b[1]) * .038, ids = [...new Set(ct.map(c => c[2]))], nr = ids.length > 1 ? ct.map(([x, y, i]) => `<circle cx="${x}" cy="${y}" r="${R}" fill="#fff" stroke="#1c2250" stroke-width="1.6" vector-effect="non-scaling-stroke"/><text x="${x}" y="${y + R * .4}" text-anchor="middle" style="font:700 ${R * 1.15}px Figtree,sans-serif;fill:#1c2250">${ids.indexOf(i) + 1}</text>`).join('') : '';
  return `<div class="layw"><svg class="lay" viewBox="${b[0] - m} ${b[1] - m} ${b[2] - b[0] + 2 * m} ${b[3] - b[1] + 2 * m}" role="img" aria-label="Alle Teile an ihrem Platz">${el}${nr}</svg>${nr ? `<p class="soft">${ids.map((i, k) => `<b>${k + 1}</b> ${esc(g.pcs[i].n)}`).join(', ')}</p>` : ''}</div>`;
}
const sewPic = t => { const [a, b] = t.off || [0, 0], w = t.w - a + 1, h = t.h - b + 1; return `<svg viewBox="${a - .6} ${b - .6} ${w + .2} ${h + .2}" role="img" aria-label="Schnittteil ${t.n}"><path d="${Array.from({ length: Math.ceil(w) + 1 }, (_, i) => `M${a + i} ${b}V${b + Math.ceil(h)}`).join('')}${Array.from({ length: Math.ceil(h) + 1 }, (_, i) => `M${a} ${b + i}H${a + Math.ceil(w)}`).join('')}" stroke="var(--ink)" stroke-opacity=".18" stroke-width=".04"/><path d="M${t.p.map(p => p.map(v => v.toFixed(2)).join(' ')).join('L')}Z" fill="#f7a8b8" stroke="#c4122f" stroke-width=".12"/>${t.auge ? `<circle cx="${t.auge[0]}" cy="${t.auge[1]}" r=".5" fill="#1c2250"/>` : ''}${t.m.map(m => `<circle cx="${m[0]}" cy="${m[1]}" r=".28" fill="var(--ink)"/>`).join('')}</svg>`; };
function guideDlg(id) {
  const p = proj(id), g = guide(p); if (!g) return; S.open = null; const z = zOf(p), done = new Set(p.gd || []), top = $('dlg').scrollTop;
  const li = (key, pic, info, t, tip) => `<li class="${done.has(key) ? 'ok' : ''}">${pic}${info ? `<div class="inf">${info}</div>` : ''}<p>${esc(t)}</p>${tip ? `<p class="soft tip">${esc(tip)}</p>` : ''}<label class="chk"><input type="checkbox" data-gk="${key}"${done.has(key) ? ' checked' : ''}>Geschafft</label></li>`;
  const keys = [...g.pcs.flatMap((q, i) => q.s.map((_, j) => `${i}-${j}`)), ...(g.steps || []).map((_, i) => 's' + i), ...(g.fin || []).map((_, i) => 'f' + i)], n = keys.filter(k => done.has(k)).length, einh = g.craft === 'haekeln' ? (g.pcs.some(q => q.m) ? 'Runden' : 'Reihen') : 0;
  const body = g.sew ? `<section><h3>Schnitt, 1 Kästchen = 1 cm</h3><div class="sews">${SCHNITT.teile.map(t => `<figure style="--w:${t.w - (t.off?.[0] || 0) + 1}">${sewPic(t)}<figcaption><b>${t.n}</b><br>${t.x}</figcaption></figure>`).join('')}</div><p class="soft sm">Rosa Fläche = Nahtlinie. 0,7 cm Zugabe rundum dazurechnen. Punkte treffen beim Nähen aufeinander.</p></section><section><h3>Nähen</h3><ol class="steps tx1">${g.steps.map((t, i) => li('s' + i, '', '', t)).join('')}</ol></section>`
    : g.pcs.map((q, i) => { const gg = q.g || g.g, rl = s => { const f = einh ? !q.m || !!s.fl : q.m !== 'rund' || (/Reihe/.test(s.t) && !/Runde/.test(s.t)), n = at(s.r, z); return `${n} ${!f ? (n === 1 ? 'Runde' : 'Runden') : n === 1 ? 'Reihe' : 'Reihen'}`; }; return `<section><h3>${q.n}${q.x ? `, ${q.x}-mal stricken` : ''}</h3><ol class="steps">${q.s.map((s, j) => { const a = at(s.s[0], z), b = at(s.s[1], z), r = at(s.r, z); return li(`${i}-${j}`, stepPic(q, z, g, j), `<span>${a === b ? a : `${a} bis ${b}`} Maschen${s.k ? ' je Seite' : ''}</span><span>${rl(s)}</span><span>${de(r / gg[1] * 10, r / gg[1] < 1 ? 1 : 0)} cm</span>`, txt(s.t, z), s.tip && txt(s.tip, z)); }).join('')}</ol></section>`.replace('-mal stricken', einh ? '-mal häkeln' : '-mal stricken'); }).join('') + `<section><h3>Zusammensetzen</h3><div class="zus">${g.lay ? layPic(g, z) : ''}<ol class="steps tx1">${g.fin.map((t, i) => li('f' + i, '', '', txt(t, z))).join('')}</ol></div></section>${(d => d ? `<section><h3>Verzieren: ${MOT[d.m].n}</h3><div class="dkb">${dekoBild(p, d)}<button class="b" id="g-dk">Zur Motiv-Anleitung</button></div></section>` : '')(dkOf(p))}`;
  show(`<div class="gd"><div class="row"><button class="b" id="g-back">Zurück</button><button class="b p" id="g-mit">${mitTxt(p)}</button></div><div class="gh">${pimg(p)}<div><h2>${esc(p.title)}</h2><p>Eigene Anleitung, ${esc(at(g.meas, z))}</p>${g.sz ? `<div class="seg" id="gsz">${g.sz.map((s, i) => `<button data-v="${i}" aria-pressed="${i === z}">${s}</button>`).join('')}</div>` : ''}<p class="gp"><span style="width:${n / keys.length * 100}%"></span></p><p class="soft sm">${n} von ${keys.length} Schritten geschafft</p></div></div>
${g.sew ? `<div class="need">${thing({ kind: 'stoff' })}<div><b>${esc(g.stoff)}</b></div></div>` : `<div class="needs">${needRows(needs(p))}</div>`}
<div class="facts"><p><b>${g.craft === 'haekeln' ? 'Häkelnadel' : g.sew ? 'Maschine' : 'Nadel'}</b><br>${esc(g.nd)}</p>${g.g ? `<p><b>Maschenprobe 10 × 10 cm</b><br>${g.g[0]} Maschen, ${g.g[1]} ${einh || 'Reihen'}${g.gp ? `<br>Mit deiner Einstellung etwa ${g.gp[0]} und ${g.gp[1]}: Größe ändert sich` : ''}</p>` : ''}<p><b>Dazu</b><br>${g.ex.map(esc).join('<br>')}</p></div>
${g.note ? `<p>${esc(g.note)}</p>` : ''}${g.g ? '<p class="soft">Erst ein Probestück von 12 × 12 cm. Mehr Maschen als angegeben: dickere Nadel. Weniger: dünnere Nadel. Text zwischen zwei Sternchen immer wiederholen.</p>' : ''}
${g.must && isH(p) ? `<section><h3>Dein Muster: ${HMUS[g.must][0]}</h3><div class="mg">${fabPic(p)}<dl class="gl"><div><dt>Hin und her</dt><dd>${HMUS[g.must][3]} Wenden: ${je(HMUS[g.must][7].L, 'fm').replace(/feste Maschen?/, HMUS[g.must][7].L > 1 ? 'Luftmaschen' : 'Luftmasche')}.</dd></div><div><dt>In Runden</dt><dd>${HMUS[g.must][4]}</dd></div><div><dt>Wo?</dt><dd>${HMUS[g.must][7].lm ? 'Auf den geraden Flächen.' : 'Auf den Flächen, wo die Höhe reicht.'} Bündchen, Bänder und enge Zu- oder Abnahmen bleiben ${UE[hBase(p)]}.</dd></div><div><dt>Wie lang?</dt><dd>Die Reihenzahlen unten gelten für ${UE[hBase(p)]}. „Schritt für Schritt häkeln“ zeigt sie umgerechnet, sonst nach cm gehen.</dd></div></dl></div></section>` : ''}
${g.must && !isH(p) ? `<section><h3>Dein Muster: ${MUSTER[g.must][0]}</h3><div class="mg">${fabPic(p)}<dl class="gl"><div><dt>Hin und her</dt><dd>${MUSTER[g.must][3]}</dd></div><div><dt>In Runden</dt><dd>${MUSTER[g.must][4]}</dd></div><div><dt>Wo?</dt><dd>Auf den großen Flächen, wo ${MUSTER[muBase(p)][0].toLowerCase()} steht. Bündchen und Kordeln bleiben.</dd></div><div><dt>Wie lang?</dt><dd>Nach den cm in den Schritten gehen, nicht nach der Reihenzahl. Zu- und Abnahmen auf die gleiche Strecke verteilen.</dd></div></dl></div>${/^(rib|perl)/.test(g.must) ? '<p>Geht die Maschenzahl nicht auf: Randmaschen einfach rechts stricken.</p>' : ''}${MWARN[gid(p)] ? `<p class="miss">${MWARN[gid(p)]}</p>` : ''}</section>` : ''}
${g.sew ? '' : '<p class="soft">In den Skizzen: kräftig = das kommt jetzt, blass = schon fertig, gestrichelt = kommt noch. Der gelbe Pfeil zeigt, in welche Richtung es wächst.</p>'}${g.gl.length ? `<section><h3>Neue Griffe</h3><dl class="gl">${g.gl.map(k => `<div><dt>${GRIFF[k][0]} <a href="${yt(GRIFF[k][2])}" target="_blank" rel="noopener">Video</a></dt><dd>${GRIFF[k][1]}</dd></div>`).join('')}</dl><div class="grs">${g.gl.map(k => ({ zun: 'zunh' })[k] || k).filter(k => BP[k]).map(bild).join('')}</div></section>` : ''}
${body}<p class="soft sm">Maschen, Maße und Garn sind durchgerechnet, aber noch nicht probegestrickt. Zwischendurch messen, bei Kleidung anprobieren.</p></div>`);
  $('dlg').scrollTop = guideDlg.keep ? top : 0; guideDlg.keep = false;
  $('g-back').onclick = () => projectDlg(id); $('g-mit').onclick = () => mitDlg(id); if ($('g-dk')) $('g-dk').onclick = () => dekoDlg(id);
  $('gsz')?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; p.gs = +b.dataset.v; guideDlg.keep = true; upd('projects', id, { gs: p.gs }); guideDlg(id); $('gsz').querySelector(`[data-v="${p.gs}"]`).focus({ preventScroll: true }); });
  $('dc').querySelectorAll('[data-gk]').forEach(c => c.onchange = () => { c.checked ? done.add(c.dataset.gk) : done.delete(c.dataset.gk); const x = proj(id); x.gd = [...done]; upd('projects', id, { gd: x.gd, ...(x.status !== 'arbeit' && done.size === 1 && c.checked ? { status: 'arbeit' } : {}) }); c.closest('li').classList.toggle('ok', c.checked); const m = keys.filter(k => done.has(k)).length; $('dc').querySelector('.gp span').style.width = m / keys.length * 100 + '%'; $('dc').querySelector('.gp + p').textContent = `${m} von ${keys.length} Schritten geschafft`; });
}

const FORMS = {
  yarn: { t: ['Knäuel dazulegen', 'Knäuel ändern'], f: [['name', 'Name', 'text', 'z. B. DROPS Nepal', 1], ['balls', 'Anzahl Knäuel', 'num', '0,5 = halbes Knäuel'], ['g', 'Gramm je Knäuel', 'num'], ['m', 'Meter je Knäuel', 'num', 'steht auf der Banderole'], ['weight', 'Garnstärke', YW.map(w => [w[0], `${w[1]} (${w[2]}${w[3] ? ' mm' : ''})`])], ['texture', 'Aussehen', TEX], ['color', 'Farbe', 'color'], ['color2', 'Zweite Farbe', 'color2'], ['fiber', 'Material', 'text', 'z. B. 70 % Mohair, 30 % Seide'], ['needle', 'Nadelstärke', 'text', 'z. B. 5 mm'], ['note', 'Notiz', 'area', 'Farbnummer, Partie, Preis, Laden']], d: { name: '', balls: 1, g: 50, m: '', weight: 'dk', texture: 'glatt', color: '#3d4fa8', color2: '', fiber: '', needle: '', note: '' } },
  stash: { t: ['Material dazulegen', 'Material ändern'], f: [['kind', 'Was ist es', KINDS], ['name', 'Name', 'text', '', 0], ['amount', 'Menge', 'text', 'z. B. 1,5 m oder 40 Stück'], ['size', 'Größe', 'text', 'z. B. 4 mm oder 140 cm breit'], ['color', 'Farbe', 'color'], ['note', 'Notiz', 'area']], d: { kind: 'stoff', name: '', amount: '', size: '', color: '#3d4fa8', note: '' } },
  projects: { t: ['Projekt anlegen', 'Projekt ändern'], f: [['title', 'Name', 'text', '', 1], ['photo', 'Bild', 'file'], ['craft', 'Technik', CRAFT], ['status', 'Stand', STAT], ['level', 'Schwierigkeit', [1, 2, 3, 4].map(i => [String(i), LEVEL[i]])], ['weight', 'Garnstärke', [['', 'Weiß ich noch nicht'], ...WEIGHTS]], ['need', 'Meter gebraucht', 'num'], ['ballm', 'Meter je Knäuel', 'num', 'dann rechne ich die Knäuel aus'], ['needle', 'Nadel', 'text'], ['url', 'Link zur Anleitung', 'text', 'https://…'], ['note', 'Notiz', 'area']], d: { title: '', craft: 'stricken', status: 'wunsch', level: '2', weight: '', need: '', needle: '', url: '', note: '' } }
};
function form(col, item, vals) {
  const F0 = FORMS[col], v = { ...F0.d, ...item, ...vals }, id = item?.id;
  const field = ([k, l, t, ph, full]) => {
    const i = `f-${k}`, h = ph ? `<small>${ph}</small>` : '';
    if (Array.isArray(t)) return `<label>${l}<select id="${i}">${opt(t, String(v[k] ?? ''))}</select></label>`;
    if (t === 'area') return `<label class="full">${l}${h}<textarea id="${i}">${esc(v[k])}</textarea></label>`;
    if (t === 'color') return `<div class="full"><b class="sm">${l}</b><div class="sw" style="margin-top:6px">${COLORS.map(([c, n]) => `<button type="button" data-sw="${c}" style="background:${c}" aria-label="${n}"></button>`).join('')}<input type="color" id="${i}" value="${hex(v[k], '#3d4fa8')}" aria-label="Eigene Farbe" style="width:64px"></div></div>`;
    if (t === 'color2') return `<div><label class="chk"><input type="checkbox" id="f-two"${v[k] ? ' checked' : ''}>Zweifarbig</label><input type="color" id="${i}" value="${hex(v[k], '#f7a8b8')}" aria-label="${l}"${v[k] ? '' : ' hidden'}></div>`;
    if (t === 'file') return assets ? `<label>${l}<input type="file" id="${i}" accept="image/jpeg,image/png,image/webp"></label>` : '';
    return `<label class="${full ? 'full' : ''}">${l}${h}<input id="${i}" ${t === 'num' ? 'inputmode="decimal"' : ''} value="${esc(v[k])}" autocomplete="off"></label>`;
  };
  show(`<form class="f" id="fm" novalidate><h2>${F0.t[id ? 1 : 0]}</h2>${col !== 'projects' ? '<div class="prev full" id="pv"></div>' : ''}${F0.f.map(field).join('')}<p class="miss full" id="fe" hidden></p><div class="row full"><button class="b p">Speichern</button>${id && col !== 'projects' ? '<button type="button" class="b" id="fdel">Löschen</button>' : ''}</div></form>`);
  const read = () => { const o = {}; for (const [k, , t] of F0.f) { const e = $('f-' + k); if (!e || t === 'file') continue; o[k] = t === 'num' ? (e.value.trim() ? num(e.value) : '') : t === 'color2' ? ($('f-two').checked ? e.value : '') : e.value.trim(); } return o; };
  const sync = () => { const o = read(); S.open = { col, id, v: o }; if ($('pv')) $('pv').innerHTML = col === 'yarn' ? pile({ ...o, balls: o.balls === '' ? 1 : o.balls }) : thing(o); if ($('f-two')) $('f-color2').hidden = !$('f-two').checked; };
  $('fm').addEventListener('input', sync); $('fm').querySelectorAll('[data-sw]').forEach(b => b.onclick = () => { $('f-color').value = b.dataset.sw; sync(); }); sync();
  if ($('fdel')) $('fdel').onclick = () => { close(); del(col, item, item.name); };
  $('fm').onsubmit = async e => {
    e.preventDefault(); const o = read(), key = col === 'projects' ? 'title' : 'name', err = m => { $('fe').textContent = m; $('fe').hidden = false; };
    if (!o[key]) { if (col === 'stash') o.name = kn(o.kind); else { $('f-' + key).focus(); return err('Ein Name fehlt noch.'); } }
    if (o.url && !https(o.url)) return err('Der Link muss mit https:// beginnen.');
    const btn = $('fm').querySelector('.p'); btn.disabled = true;
    const file = $('f-photo')?.files[0];
    if (file) try { o.img = (await assets.upload(await shrink(file))).id; } catch { btn.disabled = false; return err('Das Bild ließ sich nicht hochladen. Ohne Bild speichern oder ein anderes wählen.'); }
    const { id: _, ...old } = item || {};
    const ok = await save(() => id ? db.doc(`${col}/${id}`).update(o) : db.collection(col).add({ ...old, ...o, ord: Date.now() }));
    btn.disabled = false; if (ok) { close(); toast(id ? 'Gespeichert' : 'Liegt jetzt im ' + (col === 'projects' ? 'Projektplan' : 'Regal')); }
  };
}
const shrink = f => new Promise((ok, no) => { const i = new Image(), u = URL.createObjectURL(f); i.onerror = no; i.onload = () => { const k = Math.min(1, 1200 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => b ? ok(b) : no(), 'image/jpeg', .84); }; i.src = u; });

/* ---------- Claude: Suche und Banderole ---------- */
const WHY = e => ({ not_granted: 'Claude darf hier noch nicht suchen. Seite neu laden und zustimmen.', rate_limited: 'Gerade zu viele Anfragen. Später noch einmal versuchen.', web_search_unavailable: 'Websuche ist hier nicht verfügbar.', image_rejected: 'Dieses Bild geht nicht. Bitte ein anderes wählen.' }[e?.code] || 'Das hat nicht geklappt. Bitte noch einmal versuchen.');
$('find').onsubmit = async e => {
  e.preventDefault(); if (ctl) return ctl.abort(); if (!sample) return $('res').textContent = 'Die Live-Suche läuft nur in der Claude-App, angemeldet.';
  const cat = $('q-cat').value, p = S.projects?.find(x => x.id === $('q-proj').value), text = $('q-text').value.slice(0, 120), city = $('q-city').value.slice(0, 60) || 'Berlin';
  const what = { wolle: 'hochwertige Strickwolle (Naturfasern wie Merino, Alpaka, Mohair, Baumwolle) im Sale, Restposten, Lagerverkauf oder Ausverkauf', stoff: 'hochwertige Stoffe zum Nähen im Sale, als Restposten, Coupons oder Lagerverkauf', nadeln: 'Stricknadeln, Rundnadel-Sets, Häkelnadeln oder Nähzubehör von guten Marken im Angebot', deko: 'Perlen, Bänder, Borten, Spitze und Knöpfe im Sale oder als Restposten', laeden: `Woll-, Stoff-, Handarbeits- oder Kurzwarenläden in ${city} und Umgebung (etwa 25 km), die schließen, umziehen oder Räumungsverkauf, Lagerverkauf oder Markttermine haben` }[cat];
  const pr = `Heute ist der ${today()}. Suche im Web nach: ${what}. Verkauf in oder nach Deutschland.${text ? ` Wunsch: ${text}.` : ''}${p ? ` Gedacht für das Projekt "${p.title}": ${guide(p)?.sew ? guide(p).stoff : needs(p).map(y => `${y.need} m Garn der Stärke ${wn(y.w)}, ${y.tex}, z. B. ${y.n}${y.role ? ` (${y.role})` : ''}`).join('; ') || p.yarn || ''}. Bevorzuge Garn genau dieser Stärke.` : ''} Bevorzuge aktuelle, konkrete Angebote mit echtem Preisnachlass und vergleiche den Preis je 100 g. Nimm nur Treffer, die du in den Suchergebnissen wirklich gefunden hast, mit ihrer echten URL. Erfinde keine Preise: unbekannt bleibt "". Lieber wenige gute Treffer als unsichere. Antworte nur mit einem JSON-Array mit höchstens 8 Objekten, bestes zuerst: {"title":"Produkt oder Laden","shop":"Händler","price":"4,95 € / 50 g","was":"7,95 €","where":"Ort oder online","note":"höchstens 18 Wörter: warum gut, bis wann","url":"https://…","g":50,"m":75,"ballPrice":4.95,"weight":"lace|sock|sport|dk|aran|dick|superdick"}. g = Gramm je Knäuel, m = Lauflänge in Metern je Knäuel, ballPrice = Preis je Knäuel in Euro als Zahl, weight = Garnstärke. Nur bei Garn füllen und nur, wenn es in den Treffern steht oder für genau dieses Garn bekannt ist, sonst "". Nichts gefunden: [].`;
  ctl = new AbortController(); $('go').textContent = 'Stopp'; $('res').innerHTML = `<div class="row"><svg class="spin" viewBox="0 0 100 100">${ball(50, 50, 48, '#f7a8b8')}</svg><span>Sucht im Netz. Du kannst solange weiterblättern.</span></div>`;
  try {
    const r = await sample.json(pr, { webSearch: true, cache: false, signal: ctl.signal });
    S.results = (Array.isArray(r) ? r : []).filter(d => d && typeof d === 'object' && d.title).slice(0, 8).map(d => { const o = { cat }; for (const k of ['title', 'shop', 'price', 'was', 'where', 'note', 'url']) o[k] = typeof d[k] === 'string' ? d[k].slice(0, 400) : ''; for (const k of ['g', 'm', 'ballPrice']) if (num(d[k]) > 0) o[k] = num(d[k]); if (WEIGHTS.some(w => w[0] === d.weight)) o.weight = d.weight; if (p) o.pid = p.id; return o; });
    drawResults();
  } catch (x) { $('res').textContent = x?.code === 'cancelled' ? 'Suche gestoppt.' : WHY(x); }
  ctl = null; $('go').textContent = 'Suchen';
};
function drawResults() {
  const l = S.results; if (!l) return;
  $('res').innerHTML = l.length ? `<p style="margin-bottom:14px">${l.length} Treffer. Preis vor dem Kauf im Shop prüfen.</p><div class="grid">${l.map((d, i) => deal(d, `<button class="b" data-keep="${i}"${d.kept ? ' disabled' : ''}>${d.kept ? 'Gemerkt' : 'Merken'}</button>`, proj(d.pid))).join('')}</div>` : 'Dazu gab es nichts Belastbares. Andere Stichworte oder „Egal“ probieren.';
}
$('res').onclick = async e => { const b = e.target.closest('[data-keep]'); if (!b) return; const d = S.results[b.dataset.keep]; b.disabled = true; const { kept, ...x } = d; if (await save(() => db.collection('finds').add({ ...x, checked: today().split('-').reverse().join('.'), ord: -Date.now() }))) { d.kept = true; toast('Gemerkt'); } drawResults(); };
$('q-proj').onchange = $('q-cat').onchange = drawNeed; $('f-proj').onchange = e => { S.f.c = e.target.value; drawFinds(); };
$('scan').onclick = () => $('scanfile').click();
$('scanfile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; const b = $('scan'); b.disabled = true; b.textContent = 'Liest die Banderole …';
  try {
    const r = await sample.json(`Das Foto zeigt ein Garnknäuel oder seine Banderole. Lies ab, was dort steht, und rate nichts dazu: Unbekanntes bleibt "". Farbe als Hex aus dem Foto schätzen. Antworte nur mit JSON: {"name":"Marke und Garn","g":50,"m":75,"weight":"lace|sock|sport|dk|aran|dick|superdick","texture":"glatt|flauschig|tweed|fein|dick","color":"#rrggbb","fiber":"Zusammensetzung","needle":"5 mm","note":"Farbnummer, Partie"}`, { images: await shrink(f) });
    const v = {}; for (const k of ['name', 'fiber', 'needle', 'note']) if (typeof r?.[k] === 'string') v[k] = r[k].slice(0, 200); for (const k of ['g', 'm']) if (num(r?.[k])) v[k] = num(r[k]);
    if (WEIGHTS.some(w => w[0] === r?.weight)) v.weight = r.weight; if (TEX.some(t => t[0] === r?.texture)) v.texture = r.texture; if (/^#[0-9a-f]{6}$/i.test(r?.color)) v.color = r.color;
    form('yarn', null, v); toast('Bitte kurz prüfen und speichern');
  } catch (x) { toast(WHY(x)); }
  b.disabled = false; b.textContent = 'Banderole fotografieren';
};

/* ---------- Klicks ---------- */
const on = (id, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) fn(b.dataset); });
on('shelf', d => d.c ? form('yarn', null, { color: d.c }) : d.id && form('yarn', S.yarn.find(y => y.id === d.id)));
on('mshelf', d => d.k ? form('stash', null, { kind: d.k }) : d.id && form('stash', S.stash.find(y => y.id === d.id)));
on('basic', async d => { const b = BASIC[d.i]; if (await save(() => db.collection('stash').add({ kind: b[0], name: b[1], amount: '', size: '', color: b[3], note: b[2], ord: Date.now() }))) toast('Liegt jetzt im Regal'); });
on('way', d => projectDlg(d.id)); on('wallp', d => projectDlg(d.id));
on('finds', d => { if (d.fav) upd('finds', d.fav, { fav: !S.finds.find(x => x.id === d.fav).fav }); if (d.del) { const x = S.finds.find(y => y.id === d.del); del('finds', x, 'Angebot'); } });
for (const [id, k, fn] of [['yseg', 'y', drawYarn], ['pseg', 'p', drawProjects], ['mseg', 'm', drawStash], ['fseg', 'f', drawFinds], ['sseg', 's', drawPlaces], ['lseg', 'l', drawLessons]]) on(id, d => { const x = $(id).scrollLeft; S.f[k] = d.v; fn(); $(id).scrollLeft = x; $(id).querySelector(`[data-v="${d.v}"]`)?.focus({ preventScroll: true }); });
on('rseg', d => { S.f.r = d.v; S.f.t = S.f.s = ''; $('q-city').value = REG[d.v].city; try { localStorage.setItem('wk-ort', d.v); } catch {} drawPlaces(); $('rseg').querySelector(`[data-v="${d.v}"]`).focus({ preventScroll: true }); });
const town = e => { const g = e.target.closest('.tw'); if (!g) return; const t = g.dataset.t; S.f.t = S.f.t === t ? '' : t; drawPlaces(); $('map').querySelector(`[data-t="${t}"]`)?.focus({ preventScroll: true }); };
$('map').addEventListener('click', town); $('map').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); town(e); } });
$('addY').onclick = () => form('yarn'); $('addM').onclick = () => form('stash'); $('addP').onclick = () => form('projects');
const route = () => { const v = location.hash.slice(1), k = ['wolle', 'projekte', 'material', 'angebote', 'lernen'].includes(v) ? v : 'wolle'; S.view = k; document.querySelectorAll('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + k)); document.querySelectorAll('nav a').forEach(a => a.hash === '#' + k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); scrollTo(0, 0); };
addEventListener('hashchange', route);

/* ---------- Start ---------- */
const QF = ['q-cat', 'q-text', 'q-city'];
window.claude?.hot?.snapshot(() => ({ f: S.f, open: S.open, results: S.results, q: QF.map(i => $(i).value) }));
async function start(st) {
  document.body.insertAdjacentHTML('afterbegin', DEFS);
  try { const o = localStorage.getItem('wk-ort'); if (REG[o]) S.f.r = o; } catch {} $('q-city').value = REG[S.f.r].city;
  if (st?.f) Object.assign(S.f, st.f); if (st?.q) QF.forEach((i, n) => $(i).value = st.q[n] ?? $(i).value); if (st?.results) { S.results = st.results; drawResults(); }
  drawStatic(); drawLessons(); Object.values(draw).forEach(f => f()); route();
  const use = n => window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
  use('assets').then(a => assets = a);
  use('sample').then(async s => { sample = s; const lim = await s?.limits().catch(() => null); $('scan').hidden = !lim?.images; if (!lim?.webSearch) { sample = lim?.images ? s : null; $('go').disabled = true; $('findinfo').textContent = 'Die Live-Suche braucht die Claude-App mit Websuche. Die gemerkten Angebote unten gehen trotzdem.'; } });
  const slow = setTimeout(() => toast('Deine Daten sind gerade nicht erreichbar. Sobald sie da sind, erscheinen sie.'), 10000);
  db = await use('db');
  if (!db) { clearTimeout(slow); for (const k in draw) S[k] ??= []; Object.values(draw).forEach(f => f()); return toast('Zum Speichern bitte in Claude anmelden.'); }
  for (const c of Object.keys(draw)) db.collection(c).onSnapshot(q => {
    if (!q.metadata.fromCache) clearTimeout(slow); else if (q.empty) return;
    S[c] = q.docs.map(d => ({ ...d.data(), id: d.id })).sort((a, b) => num(a.ord) - num(b.ord)); draw[c]();
    if (st?.open?.col === c) { const o = st.open; st.open = null; form(c, S[c].find(x => x.id === o.id), o.v); }
  }, () => { clearTimeout(slow); toast('Verbindung verloren. Seite neu laden.'); });
  db.doc('lernen/fortschritt').onSnapshot(d => { S.done = { ...(d.data()?.done || {}) }; drawLessons(); }, () => {});
}
