{
const $ = id => document.getElementById(id);
const https = u => /^https:\/\/[^\s"'<>]+$/i.test(u || '') ? u : '';
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };
const de = (n, d = 1) => Number(n || 0).toLocaleString('de-DE', { maximumFractionDigits: d });
const img = p => /^img\/[a-z0-9-]+\.jpg$/.test(p || '') ? p : /^[\w-]+$/.test(p || '') ? '/_blob/' + p : '';
// Eigene Orte (Startpunkt, Ortsmitten, Region) stehen in orte.js, nicht im Repo
const ORTE = window.ORTE || { home: [0, 0], homeName: '', label: '', towns: {}, reg: {} }, HOME = ORTE.home, TOWNS = ORTE.towns;
const REG = { ...ORTE.reg, berlin: ['Berlin', 'Wollläden, die gerade schließen: in Berlin keiner gefunden, Stand 27.12.2026.', 'Berlin'] };
const S = { yarn: null, projects: null, stash: null, finds: null, places: null, done: {}, view: 'wolle', f: { y: '', p: '', m: '', f: '', s: '', t: '', r: Object.keys(REG)[0], l: 'anschlag' }, open: null, results: null };
let db, sample, assets, ctl;

/* ---------- Feste Listen ---------- */
const WEIGHTS = [['lace', 'Lace', '1,5–2,25', 3], ['sock', 'Sockenwolle', '2,25–3,25', 5], ['sport', 'Sport', '3,25–3,75', 7], ['dk', 'DK', '3,75–4,5', 10], ['aran', 'Aran', '4,5–5,5', 14], ['dick', 'Dick', '5,5–8', 20], ['superdick', 'Superdick', '8–12', 29]];
const wn = w => (WEIGHTS.find(x => x[0] === w) || [, ''])[1];
const TEX = [['glatt', 'Glatt'], ['flauschig', 'Flauschig (Mohair, Alpaka)'], ['tweed', 'Tweed, meliert'], ['fein', 'Fein, dünner Faden'], ['dick', 'Dick, wenig Windungen']];
const KINDS = [['stoff', 'Stoff'], ['stricknadel', 'Stricknadeln'], ['rundnadel', 'Rundnadel'], ['haekelnadel', 'Häkelnadel'], ['perlen', 'Perlen'], ['band', 'Band, Borte'], ['knopf', 'Knöpfe'], ['naehgarn', 'Nähgarn'], ['marker', 'Maschenmarkierer'], ['sonst', 'Sonstiges']];
const kn = k => (KINDS.find(x => x[0] === k) || [, 'Material'])[1];
const STAT = [['wunsch', 'Wunsch'], ['next', 'Als Nächstes'], ['arbeit', 'In Arbeit'], ['fertig', 'Fertig']];
const CRAFT = [['stricken', 'Stricken'], ['haekeln', 'Häkeln'], ['naehen', 'Nähen']];
const LEVEL = ['', 'Zum Anfangen', 'Machbar', 'Fordernd', 'Für später'];
const COLORS = [['#3d4fa8', 'Kornblume'], ['#8fb4e8', 'Himmelblau'], ['#f7a8b8', 'Rosa'], ['#c4122f', 'Kirschrot'], ['#e9dcc4', 'Creme'], ['#8a6a55', 'Braun'], ['#6f9a4c', 'Grün'], ['#8d92a3', 'Grau']];
const FCAT = [['wolle', 'Wolle'], ['stoff', 'Stoff'], ['nadeln', 'Werkzeug'], ['deko', 'Perlen, Bänder']];
const SCAT = [['wolle', 'Wolle'], ['stoff', 'Stoff'], ['deko', 'Perlen, Bänder'], ['raeumung', 'Räumung, Umzug']];
const km = t => Math.hypot((TOWNS[t][1] - HOME[0]) * 111.2, (TOWNS[t][2] - HOME[1]) * 69.4);
const reg = p => p.region || 'berlin';
const BASIC = [['rundnadel', 'Rundnadel 3,5 mm', '60 cm, für das Halstuch', '#3d4fa8'], ['rundnadel', 'Rundnadel 5 mm', '80 cm, für Pullover', '#f7a8b8'], ['marker', 'Maschenmarkierer', 'Metall zum Stricken, Plastik zum Häkeln', '#c4122f'], ['haekelnadel', 'Häkelnadel 4 mm', 'rettet gefallene Maschen', '#8fb4e8'], ['sonst', 'Wollnadel, Schere', 'zum Fäden vernähen', '#6f9a4c']];
const LES = [
  { id: 'anschlag', t: 'Maschen anschlagen', book: 'Maschenanschlag, Kreuzanschlag', s: [['c1', 'Fadenende abmessen: etwa dreimal so lang wie das Strickstück breit wird.'], ['c2', 'Anfangsschlinge auf die Nadel, locker anziehen.'], ['c3', 'Fadenende über den Daumen, Knäuelfaden über den Zeigefinger.'], ['c4', 'Nadel: 1 unter den Daumenfaden, 2 Zeigefingerfaden holen, 3 zurück durch die Daumenschlinge. Daumen raus, festziehen.']] },
  { id: 'rechts', t: 'Rechte Masche', book: 'Rechte Maschen', q: 'Nimble Needles continental knit stitch slow motion', s: [['k1', 'Faden liegt hinten. Von vorn nach hinten in die Masche stechen.'], ['k2', 'Faden um die rechte Nadel holen.'], ['k3', 'Schlinge durch die Masche nach vorn ziehen.'], ['k4', 'Alte Masche von der linken Nadel gleiten lassen.']] },
  { id: 'links', t: 'Linke Masche', book: 'Linke Maschen', q: 'Nimble Needles continental purl stitch', s: [['p1', 'Faden liegt vorn. Von rechts nach links in die Masche stechen.'], ['p2', 'Faden von oben um die Nadel legen.'], ['p3', 'Schlinge nach hinten durch die Masche schieben.'], ['p4', 'Alte Masche abgleiten lassen. Vorn liegt jetzt ein Knötchen.']] },
  { id: 'muster', t: 'Muster lesen', book: 'Kraus rechts, glatt rechts, Rippenmuster, Perlmuster', sw: [['Kraus rechts', 'jede Reihe rechts', (x, y) => y % 2, '#3d4fa8'], ['Glatt rechts', 'Hinreihe rechts, Rückreihe links', () => 1, '#c4122f'], ['Rippen 2/2', '2 rechts, 2 links im Wechsel', x => x % 4 < 2, '#5b6ccb'], ['Perlmuster', '1 rechts, 1 links, jede Reihe versetzt', (x, y) => (x + y) % 2, '#e07f95']] },
  { id: 'zunahme', t: 'Zunehmen: M1L und M1R', book: 'Zunahmen aus dem Querfaden', q: 'B.Hooked M1R M1L knitting increase', s: [['i1', 'Den Querfaden zwischen zwei Maschen suchen.'], ['i2', 'M1L, neigt sich nach links: von vorn auf die Nadel heben, hinten einstechen, rechts stricken.'], ['i3', 'M1R, neigt sich nach rechts: von hinten auf die Nadel heben, vorn einstechen, rechts stricken.']] },
  { id: 'abketten', t: 'Abketten', book: 'Abketten, elastisches Abketten', q: 'ModeKnits simple elastic bind off for ribbing', s: [['b1', 'Zwei Maschen rechts stricken.'], ['b2', 'Mit der linken Nadel die erste über die zweite heben.'], ['b3', 'Eine Masche bleibt. Nächste stricken, wieder drüberheben. Bei Rippen locker bleiben, sonst dehnt der Rand nicht.']] }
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
const metres = y => num(y.balls) * num(y.m);
function fit(p) { // Reicht der Vorrat? Gleiche Garnstärke, Lauflänge zusammengezählt je Garn
  if (!num(p.need) || !p.weight || !S.yarn?.length) return null;
  const c = S.yarn.filter(y => y.weight === p.weight && metres(y) > 0).sort((a, b) => metres(b) - metres(a))[0];
  return c ? { y: c, ok: metres(c) >= num(p.need), miss: Math.ceil(num(p.need) - metres(c)) } : { y: null, ok: false, miss: num(p.need) };
}

/* ---------- Ansichten ---------- */
const wait = '<p class="empty soft">Lädt …</p>';
function drawYarn() {
  const l = S.yarn; if (!l) return $('shelf').innerHTML = `<div class="soft">Lädt …</div>`;
  const fl = [['', 'Alles'], ...WEIGHTS.filter(w => l.some(y => y.weight === w[0])).map(w => [w[0], w[1]])];
  if (!fl.some(x => x[0] === S.f.y)) S.f.y = '';
  $('yseg').hidden = l.length < 4; seg('yseg', fl, S.f.y);
  const sum = l.reduce((a, y) => a + num(y.balls), 0), g = l.reduce((a, y) => a + num(y.balls) * num(y.g), 0), m = l.reduce((a, y) => a + metres(y), 0);
  $('ystats').innerHTML = l.length ? `<span><b>${de(sum)}</b> Knäuel</span><span><b>${de(g / 1000, 2)}</b> kg</span><span><b>${de(m, 0)}</b> m Faden</span>` : `<span>Noch leer. Tippe auf eine Farbe und leg dein erstes Knäuel ins Regal.</span>`;
  $('shelf').innerHTML = l.length ? l.filter(y => !S.f.y || y.weight === S.f.y).map(y => `<button data-id="${esc(y.id)}">${pile(y)}<span class="cap"><b>${esc(y.name)}</b><span>${de(y.balls)} × ${de(y.g, 0)} g${metres(y) ? `, ${de(metres(y), 0)} m` : ''}</span><span>${esc([wn(y.weight), y.fiber].filter(Boolean).join(', '))}</span></span></button>`).join('')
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
const pimg = (p, c = '') => img(p.img) ? `<img src="${img(p.img)}" alt="${esc(p.alt || p.title)}" ${c}>` : p.craft === 'naehen' ? thing({ kind: 'stoff', color: '#3d4fa8' }) : pile({ balls: 1, color: '#c4122f' });
function drawProjects() {
  const l = S.projects; if (!l) return $('wallp').innerHTML = wait;
  $('way').innerHTML = sortP(l.filter(p => num(p.way))).sort((a, b) => a.way - b.way).map(p => `<button data-id="${esc(p.id)}" class="${p.status === 'fertig' ? 'done' : ''}">${pimg(p)}<b>${esc(p.short || p.title)}</b><span>${esc(p.learn || '')}</span></button>`).join('');
  $('way').closest('.pink').querySelector('p').hidden = !$('way').innerHTML;
  const fl = [['', 'Alle ' + l.length], ...STAT.filter(s => l.some(p => p.status === s[0])), ...CRAFT.filter(c => l.some(p => p.craft === c[0]))]; if (!fl.some(x => x[0] === S.f.p)) S.f.p = '';
  seg('pseg', fl, S.f.p);
  $('wallp').innerHTML = sortP(l).filter(p => !S.f.p || p.status === S.f.p || p.craft === S.f.p).map(p => { const f = fit(p); return `<button class="pc" data-id="${esc(p.id)}"><span class="im">${pimg(p, 'loading="lazy"')}${p.status !== 'wunsch' ? `<span class="st ${p.status === 'arbeit' ? 'a' : ''}">${(STAT.find(s => s[0] === p.status) || [, ''])[1]}</span>` : ''}</span><h3>${esc(p.title)}</h3><span class="sm">${lvl(num(p.level))}${LEVEL[num(p.level)] || ''}${f?.ok ? ' <span class="fit">Vorrat reicht</span>' : ''}</span></button>`; }).join('') || `<p class="empty">Noch nichts hier.</p>`;
  const q = $('q-proj'), v = q.value; q.innerHTML = '<option value="">Egal, zeig mir Gutes</option>' + sortP(l).map(p => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join(''); q.value = v;
}
const dealPic = c => c === 'stoff' ? thing({ kind: 'stoff', color: '#3d4fa8' }) : c === 'nadeln' ? thing({ kind: 'rundnadel', color: '#c4122f' }) : c === 'deko' ? thing({ kind: 'perlen', color: '#c4122f' }) : c === 'laeden' ? thing({ kind: 'sonst', color: '#c4122f' }) : pile({ balls: 3, color: '#f7a8b8', texture: 'flauschig' });
const deal = (d, btn) => `<article class="deal">${dealPic(d.cat)}<div>${d.price ? `<span class="pr">${esc(d.price).replace(/ ?(\/.*)$/, ' <small>$1</small>')}</span>${d.was ? `<s>${esc(d.was)}</s>` : ''}` : ''}</div><h3>${esc(d.title)}</h3><p class="soft">${esc([d.shop, d.where].filter(Boolean).join(', '))}</p>${d.note ? `<p>${esc(d.note)}</p>` : ''}${d.checked ? `<p class="soft sm">Stand ${esc(d.checked)}</p>` : ''}<div class="row">${https(d.url) ? `<a class="b" href="${esc(d.url)}" target="_blank" rel="noopener">Ansehen</a>` : ''}${btn}</div></article>`;
function drawFinds() {
  const l = S.finds; if (!l) return $('finds').innerHTML = wait;
  seg('fseg', [['', 'Alles'], ...FCAT.filter(c => l.some(d => d.cat === c[0])), ...(l.some(d => d.fav) ? [['fav', 'Favoriten']] : [])], S.f.f);
  $('finds').innerHTML = l.filter(d => !S.f.f || (S.f.f === 'fav' ? d.fav : d.cat === S.f.f)).sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || num(a.ord) - num(b.ord)).map(d => deal(d, `<button class="b" data-fav="${esc(d.id)}" aria-pressed="${!!d.fav}">${d.fav ? 'Favorit ✓' : 'Favorit'}</button><button class="b" data-del="${esc(d.id)}">Weg</button>`)).join('') || '<p class="empty">Noch nichts gemerkt. Oben suchen und Treffer merken.</p>';
}
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function drawPlaces() {
  const l = S.places; if (!l) return $('places').innerHTML = wait;
  const ev = l.filter(p => p.kind === 'markt' && (!p.end || p.end >= today())).sort((a, b) => (reg(b) === S.f.r) - (reg(a) === S.f.r) || (a.end < b.end ? -1 : 1));
  $('event').parentElement.hidden = !ev.length;
  $('event').innerHTML = ev.map(e => `<div class="tick"><div class="d">${esc(e.day)}<span>${esc(e.month)}</span></div><div class="t"><h2>${esc(e.name)}</h2><p>${esc(e.hours)}</p><p>${esc(e.address)}</p><p>${esc(e.note)}</p><p class="row">${https(e.url) ? `<a href="${esc(e.url)}" target="_blank" rel="noopener">Zur Webseite</a>` : ''}<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.address)}" target="_blank" rel="noopener">Karte</a></p></div></div>`).join('<br>');
  const near = l.filter(p => p.kind !== 'markt' && reg(p) === S.f.r), s = near.filter(p => !S.f.t || p.town === S.f.t), cats = p => [...(p.cats || []), ...(p.kind === 'raeumung' ? ['raeumung'] : [])];
  seg('rseg', Object.entries(REG).map(([k, v]) => [k, v[0]]), S.f.r); drawMap(near);
  if (S.f.s && !s.some(p => cats(p).includes(S.f.s))) S.f.s = '';
  seg('sseg', [['', 'Alle'], ...SCAT.filter(c => s.some(p => cats(p).includes(c[0])))], S.f.s);
  $('placeinfo').textContent = REG[S.f.r][1] + ' Neu prüfen: oben „Läden: Räumung, Schließung“ wählen.';
  $('places').innerHTML = s.filter(p => !S.f.s || cats(p).includes(S.f.s)).sort((a, b) => (a.kind === 'raeumung' ? 0 : 1) - (b.kind === 'raeumung' ? 0 : 1) || num(a.ord) - num(b.ord)).map(p => `<article class="place">${p.kind === 'raeumung' ? `<span class="miss">${esc(p.flag || 'Räumung')}</span>` : ''}<h3>${esc(p.name)}</h3><p>${esc(p.address)}${TOWNS[p.town] ? `<span class="soft" style="white-space:nowrap">, etwa ${de(km(p.town), 0)} km</span>` : ''}</p>${p.hours ? `<p class="soft">${esc(p.hours)}</p>` : ''}<p>${esc(p.note)}</p><p class="row">${https(p.url) ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">Webseite</a>` : ''}<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ' ' + p.address)}" target="_blank" rel="noopener">Karte</a></p></article>`).join('');
}
function drawMap(l) {
  const on = Object.keys(TOWNS).filter(t => l.some(p => p.town === t)); $('map').hidden = !on.length; if (!on.length) return;
  const X = n => 250 + (n - HOME[1]) * 69.4 * 21, Yy = n => 330 - (n - HOME[0]) * 111.2 * 21;
  const kids = on.map(t => { const [n, la, lo, right] = TOWNS[t], x = X(lo), y = Yy(la), c = l.filter(p => p.town === t).length, act = S.f.t === t, k = 17 + Math.min(c, 4) * 3;
    return `<g class="tw" data-t="${t}" role="button" tabindex="0" aria-pressed="${act}" aria-label="${n}, ${c} ${c === 1 ? 'Laden' : 'Läden'}"><circle cx="${x}" cy="${y}" r="40" fill="transparent"/>${act ? `<circle cx="${x}" cy="${y}" r="${k + 6}" fill="var(--ink)"/>` : ''}${ball(x, y, k, act ? '#c4122f' : '#3d4fa8')}<text x="${x + (right ? k + 9 : -k - 9)}" y="${y - 1}" text-anchor="${right ? 'start' : 'end'}">${n}</text><text class="s" x="${x + (right ? k + 9 : -k - 9)}" y="${y + 17}" text-anchor="${right ? 'start' : 'end'}">${c} ${c === 1 ? 'Laden' : 'Läden'}, ${de(km(t), 0)} km</text></g>`; }).join('');
  $('map').innerHTML = `<svg viewBox="-120 50 770 500" role="group" aria-label="Karte rund um ${ORTE.label}">${[5, 10].map(d => `<circle cx="250" cy="330" r="${d * 21}" fill="${d === 5 ? 'var(--bg)' : 'none'}" fill-opacity=".55" stroke="var(--ink)" stroke-opacity=".35" stroke-width="2" stroke-dasharray="3 7"/><text class="s" x="${250 - d * 21 * .72}" y="${330 - d * 21 * .72 - 6}" text-anchor="end">${d} km</text>`).join('')}<path d="M250 312 l17 15 h-5 v17 h-24 v-17 h-5z" fill="var(--red)"/><text x="250" y="364" text-anchor="middle">${ORTE.homeName}</text>${kids}</svg><p class="soft sm">Ort antippen zum Filtern. Luftlinie, ungefähr.</p>`;
}
const yt = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
function drawLessons() {
  const n = LES.filter(l => S.done[l.id]).length;
  $('prog').textContent = n === LES.length ? 'Alle sechs Techniken sitzen. Bereit für den Pullover.' : `${n} von ${LES.length} Techniken sitzen. Blau ist dein Gestrick, Rot der neue Faden.`;
  seg('lseg', LES.map(l => [l.id, (S.done[l.id] ? '✓ ' : '') + l.t]), S.f.l);
  const l = LES.find(x => x.id === S.f.l) || LES[0];
  $('lessons').innerHTML = `<h2>${l.t}</h2>${l.s ? `<ol class="steps" style="padding:0;list-style:none">${l.s.map(([k, t]) => `<li>${F[k]}<p>${t}</p></li>`).join('')}</ol>` : `<p style="margin:10px 0 16px">V heißt rechte Masche, Knötchen heißt linke Masche. Mehr steckt in keinem dieser Muster.</p><div class="sws">${l.sw.map(([a, b, fn, c]) => `<div>${swatch(fn, c)}<h3 style="margin-top:10px">${a}</h3><p class="soft">${b}</p></div>`).join('')}</div>`}
<div class="row" style="margin-top:18px;gap:12px 24px"><label class="chk"><input type="checkbox" id="lesdone"${S.done[l.id] ? ' checked' : ''}>Sitzt</label>${l.q ? `<a href="${yt(l.q)}" target="_blank" rel="noopener">Video dazu</a>` : ''}<span class="soft">Im DK-Buch: ${l.book}</span></div>`;
  $('lesdone').onchange = e => { S.done = { ...S.done, [l.id]: e.target.checked }; const d = S.done; save(() => db.doc('lernen/fortschritt').set({ done: d })); drawLessons(); };
}
function drawStatic() {
  $('vids').innerHTML = VIDS.map(([i, t, by, why, q]) => `<a class="vid" style="text-decoration:none;color:inherit" href="${yt(q)}" target="_blank" rel="noopener"><span class="im"><img src="img/${i}.jpg" alt="" loading="lazy"></span><h3>${t}</h3><span class="soft">${by}</span><br><span>${why}</span></a>`).join('');
  $('thick').innerHTML = WEIGHTS.map(([, n, mm, w]) => `<div><svg viewBox="0 0 94 150" aria-hidden="true"><path d="M47 -10C10 30 84 56 47 80S10 130 47 164" fill="none" stroke="#35449c" stroke-width="${w + 3}"/><path d="M47 -10C10 30 84 56 47 80S10 130 47 164" fill="none" stroke="#5b6ccb" stroke-width="${w}"/><path d="M47 -10C10 30 84 56 47 80S10 130 47 164" fill="none" stroke="#a9b5f3" stroke-width="${w * .4}" stroke-dasharray="${w * .5 + 2} ${w * .5 + 2}"/></svg><b>${n}</b><br><span class="sm">${mm} mm</span></div>`).join('');
  $('bk').innerHTML = ball(76, 122, 44, '#f7a8b8', '', 'glatt');
}
const draw = { yarn: () => { drawYarn(); drawProjects(); }, projects: drawProjects, stash: drawStash, finds: drawFinds, places: drawPlaces };

/* ---------- Dialoge ---------- */
const show = h => { $('dc').innerHTML = h; if (!$('dlg').open) $('dlg').showModal(); $('dlg').scrollTop = 0; };
const close = () => { S.open = null; $('dlg').close(); };
$('dx').onclick = close; $('dlg').addEventListener('close', () => S.open = null);
$('dlg').addEventListener('click', e => { if (e.target === $('dlg') && !$('dc').querySelector('form')) close(); });

function projectDlg(id) {
  const p = S.projects.find(x => x.id === id); if (!p) return; S.open = null;
  const f = fit(p), balls = num(p.need) && num(p.ballm) ? Math.ceil(num(p.need) / num(p.ballm)) : 0;
  const need = p.need || p.yarn ? `<div class="need">${p.craft === 'naehen' ? thing({ kind: 'stoff' }) : pile({ balls: balls || 1, color: p.color || '#3d4fa8', texture: p.texture })}<div><b>${esc(p.yarn || wn(p.weight))}</b>${p.need ? `<br>${de(p.need, 0)} m${balls ? `, etwa ${balls} Knäuel` : ''}` : ''}${f ? `<br>${f.ok ? `<span class="fit">Reicht: ${esc(f.y.name)}</span>` : f.y ? `<span class="miss">${esc(f.y.name)}: es fehlen ${de(f.miss, 0)} m</span>` : `<span class="soft">Nichts in dieser Stärke im Regal</span>`}` : ''}</div></div>` : '';
  const T = { anschlag: 'Anschlagen', rechts: 'Rechte Masche', links: 'Linke Masche', muster: 'Muster', zunahme: 'Zunehmen', abketten: 'Abketten' };
  show(`<div class="dl"><div class="pic">${pimg(p)}</div><div class="tx"><div><h2 style="padding-right:44px">${esc(p.title)}</h2><p style="margin-top:10px">${lvl(num(p.level))}${LEVEL[num(p.level)] || ''}${p.by ? `, von ${esc(p.by)}` : ''}</p></div>
${p.note ? `<p>${esc(p.note)}</p>` : ''}${need}${p.needle ? `<p><b>Nadel</b> ${esc(p.needle)}${p.gauge ? `<br><b>Maschenprobe</b> ${esc(p.gauge)}` : ''}</p>` : ''}
${(p.tech || []).length ? `<div><b>Das brauchst du</b><div class="tags" style="margin-top:8px">${p.tech.map(t => T[t] ? `<a href="#lernen" data-les="${t}">${S.done[t] ? '✓ ' : ''}${T[t]}</a>` : `<span>${esc(t)}</span>`).join('')}</div></div>` : ''}
<div class="row">${https(p.url) ? `<a class="b p" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.linkt || 'Zur Anleitung')}</a>` : ''}<button class="b" id="p-find">${p.craft === 'naehen' ? 'Stoff' : 'Wolle'} dafür suchen</button></div>
<label>Stand<select id="p-stat">${opt(STAT, p.status)}</select></label><div class="row"><button class="b" id="p-edit">Bearbeiten</button><button class="b" id="p-del">Löschen</button></div></div></div>`);
  $('p-stat').onchange = e => upd('projects', id, { status: e.target.value });
  $('p-edit').onclick = () => form('projects', p);
  $('p-del').onclick = () => { close(); del('projects', p, p.title); };
  $('p-find').onclick = () => { close(); location.hash = 'angebote'; $('q-cat').value = p.craft === 'naehen' ? 'stoff' : 'wolle'; $('q-proj').value = id; $('q-text').focus(); };
  $('dc').querySelectorAll('[data-les]').forEach(a => a.onclick = () => { S.f.l = a.dataset.les; drawLessons(); close(); });
}

const FORMS = {
  yarn: { t: ['Knäuel dazulegen', 'Knäuel ändern'], f: [['name', 'Name', 'text', 'z. B. DROPS Nepal', 1], ['balls', 'Anzahl Knäuel', 'num', '0,5 = halbes Knäuel'], ['g', 'Gramm je Knäuel', 'num'], ['m', 'Meter je Knäuel', 'num', 'steht auf der Banderole'], ['weight', 'Garnstärke', WEIGHTS.map(w => [w[0], `${w[1]} (${w[2]} mm)`])], ['texture', 'Aussehen', TEX], ['color', 'Farbe', 'color'], ['color2', 'Zweite Farbe', 'color2'], ['fiber', 'Material', 'text', 'z. B. 70 % Mohair, 30 % Seide'], ['needle', 'Nadelstärke', 'text', 'z. B. 5 mm'], ['note', 'Notiz', 'area', 'Farbnummer, Partie, Preis, Laden']], d: { name: '', balls: 1, g: 50, m: '', weight: 'dk', texture: 'glatt', color: '#3d4fa8', color2: '', fiber: '', needle: '', note: '' } },
  stash: { t: ['Material dazulegen', 'Material ändern'], f: [['kind', 'Was ist es', KINDS], ['name', 'Name', 'text', '', 0], ['amount', 'Menge', 'text', 'z. B. 1,5 m oder 40 Stück'], ['size', 'Größe', 'text', 'z. B. 4 mm oder 140 cm breit'], ['color', 'Farbe', 'color'], ['note', 'Notiz', 'area']], d: { kind: 'stoff', name: '', amount: '', size: '', color: '#3d4fa8', note: '' } },
  projects: { t: ['Projekt anlegen', 'Projekt ändern'], f: [['title', 'Name', 'text', '', 1], ['photo', 'Bild', 'file'], ['craft', 'Technik', CRAFT], ['status', 'Stand', STAT], ['level', 'Schwierigkeit', [1, 2, 3, 4].map(i => [String(i), LEVEL[i]])], ['weight', 'Garnstärke', [['', 'Weiß ich noch nicht'], ...WEIGHTS]], ['need', 'Meter gebraucht', 'num'], ['needle', 'Nadel', 'text'], ['url', 'Link zur Anleitung', 'text', 'https://…'], ['note', 'Notiz', 'area']], d: { title: '', craft: 'stricken', status: 'wunsch', level: '2', weight: '', need: '', needle: '', url: '', note: '' } }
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
  const pr = `Heute ist der ${today()}. Suche im Web nach: ${what}. Verkauf in oder nach Deutschland.${text ? ` Wunsch: ${text}.` : ''}${p ? ` Gedacht für das Projekt "${p.title}": ${[p.yarn, wn(p.weight), p.need ? `${p.need} m Lauflänge nötig` : '', p.needle].filter(Boolean).join(', ')}. Rechne in "note" aus, wie viele Knäuel nötig sind und was es zusammen kostet, wenn die Lauflänge bekannt ist.` : ''} Bevorzuge aktuelle, konkrete Angebote mit echtem Preisnachlass und vergleiche den Preis je 100 g. Nimm nur Treffer, die du in den Suchergebnissen wirklich gefunden hast, mit ihrer echten URL. Erfinde keine Preise: unbekannt bleibt "". Lieber wenige gute Treffer als unsichere. Antworte nur mit einem JSON-Array mit höchstens 8 Objekten, bestes zuerst: {"title":"Produkt oder Laden","shop":"Händler","price":"4,95 € / 50 g","was":"7,95 €","where":"Ort oder online","note":"höchstens 18 Wörter: warum gut, bis wann","url":"https://…"}. Nichts gefunden: [].`;
  ctl = new AbortController(); $('go').textContent = 'Stopp'; $('res').innerHTML = `<div class="row"><svg class="spin" viewBox="0 0 100 100">${ball(50, 50, 48, '#f7a8b8')}</svg><span>Sucht im Netz. Du kannst solange weiterblättern.</span></div>`;
  try {
    const r = await sample.json(pr, { webSearch: true, cache: false, signal: ctl.signal });
    S.results = (Array.isArray(r) ? r : []).filter(d => d && typeof d === 'object' && d.title).slice(0, 8).map(d => { const o = { cat }; for (const k of ['title', 'shop', 'price', 'was', 'where', 'note', 'url']) o[k] = typeof d[k] === 'string' ? d[k].slice(0, 400) : ''; return o; });
    drawResults();
  } catch (x) { $('res').textContent = x?.code === 'cancelled' ? 'Suche gestoppt.' : WHY(x); }
  ctl = null; $('go').textContent = 'Suchen';
};
function drawResults() {
  const l = S.results; if (!l) return;
  $('res').innerHTML = l.length ? `<p style="margin-bottom:14px">${l.length} Treffer. Preis vor dem Kauf im Shop prüfen.</p><div class="grid">${l.map((d, i) => deal(d, `<button class="b" data-keep="${i}"${d.kept ? ' disabled' : ''}>${d.kept ? 'Gemerkt' : 'Merken'}</button>`)).join('')}</div>` : 'Dazu gab es nichts Belastbares. Andere Stichworte oder „Egal“ probieren.';
}
$('res').onclick = async e => { const b = e.target.closest('[data-keep]'); if (!b) return; const d = S.results[b.dataset.keep]; b.disabled = true; const { kept, ...x } = d; if (await save(() => db.collection('finds').add({ ...x, checked: today().split('-').reverse().join('.'), ord: -Date.now() }))) { d.kept = true; toast('Gemerkt'); } drawResults(); };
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
on('rseg', d => { S.f.r = d.v; S.f.t = S.f.s = ''; $('q-city').value = REG[d.v][2]; try { localStorage.setItem('wk-ort', d.v); } catch {} drawPlaces(); $('rseg').querySelector(`[data-v="${d.v}"]`).focus({ preventScroll: true }); });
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
  try { const o = localStorage.getItem('wk-ort'); if (REG[o]) S.f.r = o; } catch {} $('q-city').value = REG[S.f.r][2];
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
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
