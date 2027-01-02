// Oberfläche. Ansichten sind Funktionen, die HTML liefern; Klicks laufen über data-a="aktion:wert".
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ic = n => `<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const neuId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const tagIso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const mz = (n, e, m) => `${n} ${n === 1 ? e : m}`;

const V = { ansicht: 'kochbuch', sort: 'neu', wahl: null, suche: '', filter: '', fokus: false, blatt: null, live: null, trello: '' };
const ANSICHTEN = { kochbuch: ['Kochbuch', 'books'], topf: ['Topf', 'cooking-pot'], einkauf: ['Einkauf', 'shopping-cart'], woche: ['Woche', 'calendar-dots'], wir: ['Wir', 'users-three'] };

const einst = () => ({ laden: 'REWE', vorrat: [], widget: false, ...S.stand.einst });
const topf = () => S.stand.topf?.r || {};
const liste = () => S.stand.liste?.posten || [];
const setTopf = r => standSpeichern('topf', { r });
const setListe = posten => standSpeichern('liste', { ...S.stand.liste, posten });
const setEinst = x => standSpeichern('einst', { ...einst(), ...x });
const alle = () => [...S.rezepte.values()].sort((a, b) => (b.erstellt || 0) - (a.erstellt || 0));
const imTopf = () => Object.entries(topf()).map(([id, portionen]) => ({ rezept: S.rezepte.get(id), portionen })).filter(x => x.rezept);
const kaufen = () => liste().filter(p => !p.da);

// ---------- Bausteine ----------
const ausschnitt = (i, { spalten: s, zeilen: z }) => `background-size:${s * 100}% ${z * 100}%;background-position:${i % s / (s - 1) * 100}% ${Math.floor(i / s) / (z - 1) * 100}%`;
// Kochbuch: immer die schöne Zutat. Produktfotos gibt es nur in der Einkaufsliste (produktFoto).
function kachel(key, gang = 'sonst') {
  const k = KAT.map[key];
  if (k && k.bild >= 0) return `<span class="kachel" style="${ausschnitt(k.bild, KAT)}"></span>`;
  const g = GAENGE[k?.gang || gang] || GAENGE.sonst;
  return `<span class="ersatz" style="background:${g[2]}">${ic(g[1])}</span>`;
}
const imRegal = p => produkt(p.key, einst().laden, () => { zeichne(); if (V.blatt?.art === 'posten') blattNeu(); });
const produktFoto = p => { const x = imRegal(p); return x ? `<span class="kachel" style="background-image:url(${x.datei});${ausschnitt(x.i, x)}"></span>` : kachel(keyVon(p), p.gang); };
const produktName = p => { const x = imRegal(p); return x ? `<span class="such">z. B. <b>${esc(x.name)}</b>${x.menge ? ' · ' + esc(x.menge) : ''}</span>` : ''; };
const vorlage = r => /^start-[123]$/.test(r.id) && !r.bild;
const kiMarke = r => r.ki || vorlage(r) ? '<small class="ki">KI-Bild</small>' : '';
function bild(r, n = 4) {
  if (r.bild) return `<img src="/_blob/${encodeURIComponent(r.bild)}" alt="" loading="lazy">`;
  if (vorlage(r)) return `<img src="${r.id}.webp" alt="" loading="lazy">`;
  const gut = z => { const k = KAT.map[keyVon(z)]; return !!k && !k.vorrat; }, eins = new Set(), zs = [...r.zutaten].sort((a, b) => gut(b) - gut(a)).filter(z => { const k = keyVon(z) || z.name; return !eins.has(k) && eins.add(k); }).slice(0, n);
  while (zs.length < n) zs.push({});
  const f = [...r.id + r.titel].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7) % 5;
  return `<span class="collage" style="--f:${['#FFD24A', '#2F56CF', '#E8593F', '#3C9A4C', '#8A5CC2'][f]}">${zs.map(z => kachel(keyVon(z), z.gang)).join('')}</span>`;
}
const fakten = r => `<div class="fakten">${gesamt(r) ? `<span>${ic('clock')}${dauer(gesamt(r))}</span>` : ''}<span title="${ENERGIE[r.energie]?.[0] || ''}">${ic(ENERGIE[r.energie]?.[1] || 'battery-medium')}${ENERGIE[r.energie]?.[0] || ''}</span></div>`;
// Ehrliche Zeit: was du tust, was der Herd tut, was von allein passiert.
const PHASEN = [['vor', 'fork-knife', 'Vorbereiten'], ['garen', 'cooking-pot', 'Herd oder Ofen'], ['ruhen', 'pause', 'Ruhen, Abkühlen']];
function zeitBalken(r, start) {
  const z = zeiten(r); if (!z) return '';
  const g = gesamt(r), da = PHASEN.filter(([k]) => z[k]);
  return `<section class="zeiten" aria-label="Zeit"><h3>${dauer(g)} <small>bis zum Essen</small></h3><div class="zb">${da.map(([k]) => `<i class="${k}" style="flex:${z[k]}"></i>`).join('')}</div><ul>${da.map(([k, i, t]) => `<li class="${k}">${ic(i)}<span><b>${dauer(z[k])}</b> ${t}</span></li>`).join('')}</ul>${start ? `<p class="klein leise">Fängst du jetzt an, gibt es gegen <b>${new Date(Date.now() + g * 6e4).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr</b> Essen.${r.zeiten ? '' : ' Vorbereiten ist geschätzt.'}</p>` : ''}</section>`;
}
function zahlen(r) { // Sterne, wie oft gekocht, kcal
  const s = schnitt(r.id), n = naehr(r), x = passtHeute(r), t = [s ? `<span class="st">${ic('star.voll')}${s.s.toLocaleString('de-DE', { maximumFractionDigits: 1 })}</span>` : '', r.gekocht ? `<span>${r.gekocht}× gekocht</span>` : '', n ? `<span class="${x ? 'pk ' + x.art : ''}" ${x ? `title="${esc(x.kurz)}"` : ''}>${zK(n.kcal)} kcal</span>` : ''].filter(Boolean);
  return t.length ? `<div class="fakten zwo">${t.join('')}</div>` : '';
}
function karte(r) {
  const drin = topf()[r.id], an = V.wahl?.has(r.id), von = S.profile.size > 1 && vonWem(r);
  if (V.wahl && V.ansicht === 'kochbuch' && !V.blatt) return `<article class="karte wahl ${an ? 'an' : ''}"><button class="auf" data-a="wahl:${esc(r.id)}" role="checkbox" aria-checked="${!!an}"><span class="bild">${bild(r)}</span><h3>${esc(r.titel)}</h3><i class="ok2">${ic('check')}</i></button></article>`;
  return `<article class="karte ${drin ? 'drin' : ''}" data-r="${esc(r.id)}"><button class="auf" data-a="rezept:${esc(r.id)}"><span class="bild">${bild(r)}${von ? kopf(von, 'ecke') : ''}</span><h3>${esc(r.titel)}</h3>${fakten(r)}${zahlen(r)}</button>
  ${istFav(r) ? `<span class="herz" title="Liebling">${ic('heart.voll')}</span>` : ''}<button class="topfplus ${drin ? 'drin' : ''}" data-a="topf:${esc(r.id)}" aria-label="${esc(r.titel)} ${drin ? 'aus dem Topf nehmen' : 'in den Topf'}">${ic(drin ? 'check' : 'cooking-pot')}</button></article>`;
}
function topfBild(teile, schrift, ziel = true) {
  return `<div class="topf" ${ziel ? 'id="topf"' : ''}><svg viewBox="0 0 430 330" aria-hidden="true"><ellipse cx="215" cy="142" rx="158" ry="26" fill="#0c1a52"/></svg>
  <div class="inhalt">${teile.map(t => kachel(keyVon(t), t.gang)).join('')}</div>
  <svg viewBox="0 0 430 330" aria-hidden="true"><path d="M58 176H30a18 18 0 0 0 0 48h30M372 176h28a18 18 0 0 1 0 48h-30" fill="none" style="stroke:var(--griff)" stroke-width="17" stroke-linecap="round"/>
  <path d="M55 142c4 24 72 32 160 32s156-8 160-32l-9 142c-2 25-19 38-44 38H108c-25 0-42-13-44-38Z" fill="#1f3fa8"/><path d="M55 142c4 24 72 32 160 32s156-8 160-32l-1 17c-6 23-73 31-159 31S62 182 56 159Z" fill="#fff"/>
  <path d="M84 214l4 62c1 11 6 17 14 19" fill="none" stroke="#7f9bf2" stroke-width="9" stroke-linecap="round"/></svg>
  <div class="schrift">${schrift}</div></div>`;
}
const WEGE = [['stapel', 'images', 'Viele auf einmal', 'Ganzen Stapel Fotos oder Screenshots wählen'], ['foto', 'camera', 'Foto vom Rezept', 'Buchseite, Screenshot, Zettel'], ['foto', 'fork-knife', 'Foto nur vom Gericht', 'Claude erkennt es und schreibt das Rezept'], ['text', 'article', 'Artikel oder Link', 'Text einfügen oder Adresse'], ['hand', 'pencil-simple', 'Selbst eintragen', 'Ohne Claude']];
const wege = () => `<div class="wege">${WEGE.map(([a, i, t, u], n) => `<button class="weg ${n ? '' : 'gelb'}" data-a="${a === 'stapel' ? 'neustapel' : 'neu:' + a}">${ic(i)}<span><b>${t}</b><span class="leise klein">${u}</span></span></button>`).join('')}</div>`;

// ---------- Ansichten ----------
const Seiten = {
  kochbuch() {
    const rs = alle();
    if (!rs.length) return `<div class="seite"><div class="kopf"><h1>Mein Kochbuch</h1><button class="rund" data-a="mehr" aria-label="Einstellungen">${ic('gear')}</button></div>
      <div class="leer"><div>${topfBild(['tomate', 'karotte', 'spaghetti', 'brokkoli'].map(key => ({ key })), 'Wirf dein erstes<br>Rezept rein', false)}</div>${wege()}</div>
      <p style="margin-top:22px"><button class="btn breit" data-a="starter">${ic('books')}Mit 3 Beispielrezepten starten</button></p></div>`;
    return `<div class="seite"><div class="kopf"><h1>${esser().length > 1 ? 'Unser' : 'Mein'} Kochbuch</h1><div class="reihe" style="flex-wrap:nowrap"><button class="btn haupt" data-a="neu">${ic('plus')}Rezept</button><button class="rund" data-a="mehr" aria-label="Einstellungen">${ic('gear')}</button></div></div>
      <div id="stapelstand">${stapelStand()}</div>${!ich() && !LS.get('kochbuch-ohne') ? `<div class="hinweis">${ic('users-three')}<div><b>Wer kocht hier?</b> Mit Profil zählen Sterne, Lieblinge und Ziele.</div><button class="btn blau" data-a="geh:wir">Los</button><button class="rund" data-a="ohneprofil" aria-label="Nicht mehr zeigen">${ic('x')}</button></div>` : ''}
      <div class="schnell"><button data-a="kuehl">${ic('snowflake')}Was ist da?</button><button data-a="zufall">${ic('shuffle')}Entscheide für mich</button><button data-a="${V.wahl ? 'wahlaus' : 'waehlen'}" aria-pressed="${!!V.wahl}">${ic('check-square')}Auswählen</button></div>
      <div class="suche">${ic('magnifying-glass')}<input id="suche" type="search" placeholder="Gericht oder Zutat suchen" aria-label="Suchen" value="${esc(V.suche)}"></div>
      <div class="chips" id="chips">${chips(rs)}</div>
      <label class="sort">${ic('sort-ascending')}<select id="sort" aria-label="Sortieren">${Object.entries(SORT).filter(([k]) => k !== 'passt' || hatZiel(ich())).map(([k, x]) => `<option value="${k}" ${V.sort === k ? 'selected' : ''}>${x[0]}</option>`).join('')}</select></label>
      <div id="treffer">${treffer()}</div>${V.wahl ? `<div class="wahlleiste"><button class="rund" data-a="wahlaus" aria-label="Auswahl beenden">${ic('x')}</button><b>${V.wahl.size} gewählt</b><button class="btn" data-a="wahlalle">Alle</button><button class="btn" data-a="wahltopf" ${V.wahl.size ? '' : 'disabled'}>${ic('cooking-pot')}Topf</button><button class="btn haupt" data-a="teilen" ${V.wahl.size ? '' : 'disabled'}>${ic('share-network')}Teilen</button></div>` : ''}</div>`;
  },
  topf() {
    const drin = imTopf(), posten = rechneZusammen(drin, new Set(einst().vorrat)), kauf = posten.filter(p => !p.da), rs = alle();
    const teile = [...kauf].sort((a, b) => ((KAT.map[b.key]?.bild ?? -1) >= 0) - ((KAT.map[a.key]?.bild ?? -1) >= 0)).slice(0, 6);
    return `<div class="topfseite"><div class="topfbuehne"><div class="kopf" style="margin:0"><h1>Was kommt in den Topf?</h1></div>
      ${topfBild(teile, drin.length ? `${mz(kauf.length, 'Zutat', 'Zutaten')} zum Einkaufen` : 'Zieh Rezepte hier rein')}
      <div class="imtopf">${drin.map(({ rezept: r, portionen }) => `<div class="posten"><button class="bild" data-a="rezept:${esc(r.id)}" aria-label="${esc(r.titel)} ansehen">${bild(r)}</button><div><h3>${esc(r.titel)}</h3>${r.notiz ? `<p class="klein merk">${ic('pencil-simple')}<span>${esc(r.notiz)}</span></p>` : ''}<button class="klein leise" style="min-height:32px;text-decoration:underline" data-a="topf:${esc(r.id)}">rausnehmen</button></div>
        <div class="stepper"><button class="rund" data-a="port:${esc(r.id)}:-1" aria-label="Weniger Portionen" ${portionen < 2 ? 'disabled' : ''}>${ic('minus')}</button><b aria-label="${portionen} Portionen">${portionen}</b><button class="rund" data-a="port:${esc(r.id)}:1" aria-label="Mehr Portionen">${ic('plus')}</button></div></div>`).join('') || `<p>Antippen oder hochziehen. Mehrere Rezepte rechne ich zu einer Liste zusammen.</p>`}
        ${drin.length ? `<button class="btn haupt gross breit" data-a="listemachen">${ic('shopping-cart')}Einkaufsliste machen</button><button class="btn breit" data-a="topfleer">Topf leeren</button>` : ''}
        <div class="reihe"><button class="btn" style="flex:1" data-a="neu:foto:topf">${ic('camera')}Foto rein</button><button class="btn" style="flex:1" data-a="neu:text:topf">${ic('article')}Artikel rein</button></div></div>
      </div></div>
      <div class="seite"><h2 style="margin-bottom:8px">Aus deinem Kochbuch</h2>${rs.length ? `<div class="regal" id="regal">${rs.map(karte).join('')}</div>` : `<p class="leise">Noch leer. Wirf oben ein Foto rein oder hol dir Beispielrezepte.</p><p style="margin-top:12px"><button class="btn" data-a="starter">3 Beispielrezepte holen</button></p>`}</div>`;
  },
  einkauf() {
    const l = liste(), k = kaufen(), fertig = k.filter(p => p.done).length, e = einst(), da = l.filter(p => p.da);
    if (!l.length) return `<div class="seite"><div class="kopf"><h1>Einkaufsliste</h1></div><div class="leer"><div>${topfBild([], 'Noch nichts zu holen', false)}</div><div class="wege"><button class="btn haupt gross" data-a="geh:topf">${ic('cooking-pot')}Rezepte in den Topf</button>${plusForm()}</div></div></div>`;
    if (V.fokus) return fokusSeite(k, fertig);
    const gaenge = REIHENFOLGE.map(g => [g, k.filter(p => p.gang === g)]).filter(x => x[1].length);
    const live = S.stand.live || {}, offen = k.filter(p => !p.done && !live[liveId(p)]);
    return `<div class="seite"><div class="kopf"><h1>${fertig === k.length && k.length ? 'Alles im Korb' : `Noch ${k.length - fertig} von ${k.length}`}</h1><button class="rund" data-a="listemehr" aria-label="Mehr zur Liste">${ic('gear')}</button></div>
      <div class="balken" role="progressbar" aria-label="Fortschritt" aria-valuemin="0" aria-valuemax="${k.length}" aria-valuenow="${fertig}"><i style="width:${k.length ? fertig / k.length * 100 : 0}%"></i></div>
      <div class="steuer"><button class="btn" data-a="laden">${ic('storefront')}Laden: ${esc(e.laden)}</button><button class="btn blau" data-a="fokus" ${fertig === k.length ? 'disabled' : ''}>${ic('basket')}Eins nach dem anderen</button></div>
      ${V.live ? `<div class="hinweis">${ic('globe')}<div role="status"><b>Suche live bei ${esc(e.laden)}</b><br>${V.live.n} von ${V.live.von} Produkten geprüft</div><button class="btn" data-a="livestopp">Stopp</button></div>`
        : offen.length ? `<div class="hinweis">${ic('globe')}<div>${esc(V.liveFehler || `${mz(offen.length, 'Produkt', 'Produkte')} noch nicht bei ${e.laden} geprüft`)}</div><button class="btn" data-a="live">Prüfen</button></div>` : ''}
      <div class="liste2">${gaenge.map(([g, ps]) => `<section class="gang" style="--g:${GAENGE[g][2]}"><h2>${ic(GAENGE[g][1])}${GAENGE[g][0]}<span>${ps.filter(p => !p.done).length || ic('check')}</span></h2>${ps.map(zeile).join('')}</section>`).join('')}</div>
      <div style="margin-top:22px">${plusForm()}</div>
      ${da.length ? `<details class="da" id="da" ${V.daAuf ? 'open' : ''}><summary>Hast du bestimmt schon (${da.length})</summary>${da.map(p => `<div class="item"><span class="foto">${kachel(keyVon(p), p.gang)}</span><div><span class="name">${esc(p.name)}</span><span class="menge">${esc(mengeText(p))}</span></div><button class="btn" data-a="brauch:${esc(p.id)}">Fehlt mir</button></div>`).join('')}</details>` : ''}
      ${KONFIG.trello ? `<button class="btn ${e.widget ? '' : 'blau'} breit" style="margin-top:22px" data-a="widget" ${V.trello.startsWith('…') ? 'disabled' : ''}>${ic('device-mobile')}${esc(V.trello || (e.widget ? 'Mit Widget verbunden. Jetzt abgleichen' : 'Liste ans Widget schicken (über Trello)'))}</button>` : ''}
      <p class="klein leise" style="margin-top:20px">Mit „z. B.“: echtes Beispielprodukt${regalFuer(e.laden)?.[0] ? ` von ${esc(e.laden)}` : ''} zum Wiedererkennen. Ohne „z. B.“: Bild der Zutat (KI). Was der Laden gerade führt, kommt aus der Live-Suche, ohne Bestandsgarantie. Produktfotos: Open Food Facts, CC BY-SA.</p></div>`;
  },
  woche: () => wocheSeite(),
  wir: () => wirSeite(),
};
const plusForm = () => `<form class="reihe" data-f="plus" style="flex-wrap:nowrap"><input id="plus" name="t" placeholder="Noch was? z. B. 2 l Milch" aria-label="Selbst etwas hinzufügen" autocomplete="off"><button class="btn" aria-label="Hinzufügen">${ic('plus')}</button></form>`;
function chips(rs) {
  const zahlen = new Map(); // "Schnell" und "schnell" sind dasselbe, Häufiges zuerst
  for (const r of rs) for (const k of new Set((r.tags || []).map(t => t.toLowerCase()))) zahlen.set(k, (zahlen.get(k) || 0) + 1);
  const tags = [...zahlen].sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0]), gross = t => rs.flatMap(r => r.tags || []).filter(x => x.toLowerCase() === t).sort()[0];
  const wer = profile().filter(p => rs.some(r => vonWem(r)?.id === p.id));
  const c = (f, i, t) => `<button class="chip" data-a="filter:${esc(f)}" aria-pressed="${V.filter === f}">${i ? ic(i) : ''}${esc(t)}</button>`;
  return c('e1', 'battery-low', 'Akku leer') + c('schnell', 'clock', 'Bis 25 Min') + (rs.some(r => istFav(r)) ? c('fav', 'heart', 'Lieblinge') : '') + (wer.length > 1 ? wer.map(p => c('v-' + p.id, '', 'Von ' + p.name)).join('') : '') + tags.map(t => c('#' + t, '', gross(t)[0].toUpperCase() + gross(t).slice(1))).join('');
}
const SORT = { neu: ['Neueste zuerst'], stern: ['Beste Sterne', r => schnitt(r.id)?.s || 0], oft: ['Am meisten gekocht', r => r.gekocht || 0], lang: ['Lange nicht gekocht', r => r.gekocht ? -new Date(letztes(r.id) || 0) : -9e15], eiweiss: ['Viel Eiweiß', r => naehr(r)?.eiweiss || 0], leicht: ['Wenig kcal', r => -(naehr(r)?.kcal || 9e9)], passt: ['Passt heute', r => ({ ja: 2, halb: 1 })[passtHeute(r)?.art] || 0], az: ['A bis Z'] };
function gefiltert() {
  const s = SORT[V.sort], l = gefiltertRoh(); return V.sort === 'az' ? l.sort((a, b) => a.titel.localeCompare(b.titel, 'de')) : s?.[1] ? l.sort((a, b) => s[1](b) - s[1](a)) : l;
}
function gefiltertRoh() {
  const q = V.suche.toLowerCase().trim().split(/\s+/).filter(Boolean), f = V.filter;
  return alle().filter(r => (!f || (f === 'e1' ? r.energie === 1 : f === 'schnell' ? gesamt(r) && gesamt(r) <= 25 : f === 'fav' ? istFav(r) : f.startsWith('v-') ? vonWem(r)?.id === f.slice(2) : (r.tags || []).some(t => t.toLowerCase() === f.slice(1))))
    && q.every(w => (r.titel + ' ' + (r.tags || []).join(' ') + ' ' + r.zutaten.map(z => z.name).join(' ')).toLowerCase().includes(w)));
}
const treffer = () => { const t = gefiltert(); return t.length ? `<div class="gitter">${t.map(karte).join('')}</div>` : `<p class="leise" style="padding:30px 0">Nichts gefunden. <button class="btn" data-a="filterweg">Alle zeigen</button></p>`; };
const liveId = p => einst().laden + '|' + (p.key || p.id);
function liveZeile(p) {
  const t = (S.stand.live || {})[liveId(p)];
  if (!t) return '';
  if (!t.ok) return `<div class="live leise">${ic('magnifying-glass')}<span>Online kein Nachweis bei ${esc(einst().laden)}</span></div>`;
  return `<div class="live ja">${ic('check-circle.voll')}<span><a href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.produkt)}</a>${[t.groesse, t.preis].filter(Boolean).map(x => ' · ' + esc(x)).join('')}</span></div>`;
}
const arten = p => p.arten?.length ? `<span class="leise klein" style="display:block">${esc(p.arten.join(' + '))}</span>` : '';
const zeile = p => `<div class="item ${p.done ? 'done' : ''}"><button class="foto" data-a="posten:${esc(p.id)}" aria-label="Mehr zu ${esc(p.name)}">${produktFoto(p)}</button><div><button class="name" data-a="posten:${esc(p.id)}">${esc(p.name)}</button><span class="menge">${esc(mengeText(p))}</span>${arten(p)}${produktName(p)}${liveZeile(p)}</div><button class="haken" data-a="haken:${esc(p.id)}" role="checkbox" aria-checked="${!!p.done}" aria-label="${esc(p.name)}">${ic('check')}</button></div>`;
function fokusSeite(k, fertig) {
  const offen = k.filter(p => !p.done), p = offen.find(x => !V.spaeter?.includes(x.id)) || offen[0];
  if (!p) return `<div class="seite"><div class="fokus">${topfBild(k.slice(0, 5), 'Alles im Korb', false)}<h2>Geschafft</h2><button class="btn haupt gross" data-a="fokusaus">Zur Liste</button></div></div>`;
  return `<div class="seite"><div class="kopf"><h3>${GAENGE[p.gang][0]}</h3><button class="btn" data-a="fokusaus">Ganze Liste</button></div><div class="balken"><i style="width:${fertig / k.length * 100}%"></i></div>
    <div class="fokus"><span class="foto">${produktFoto(p)}</span><h2>${esc(p.name)}</h2><span class="menge">${esc(mengeText(p))}</span>${arten(p)}${produktName(p)}${liveZeile(p)}
    <button class="btn haupt gross breit" data-a="haken:${esc(p.id)}">${ic('check')}Im Korb</button><div class="reihe"><button class="btn" data-a="spaeter:${esc(p.id)}">Später</button><button class="btn" data-a="hab:${esc(p.id)}">Hab ich schon</button></div><p class="leise">Noch ${offen.length}</p></div></div>`;
}

// ---------- Fenster ----------
const Blaetter = {
  neu: () => ['Neues Rezept', wege(), 1],
  text: b => ['Artikel oder Link', `<form data-f="text" class="fi" style="padding:0"><label>Rezepttext, Artikel oder Adresse einfügen<textarea id="rohtext" name="t" rows="9" required placeholder="https://… oder den ganzen Text">${esc(V.rohtext)}</textarea></label><p class="klein leise">Ganzer Text klappt am genauesten. Bei einem Link sucht Claude das Rezept im Netz.</p><button class="btn haupt gross">${ic('article')}Rezept auslesen</button></form><button class="btn" data-a="stapeltext">${ic('images')}Mehrere Links oder Texte</button>`, 1],
  bilder: b => ['Fotos', `<div class="vorschau">${b.urls.map(u => `<img src="${u}" alt="Ausgewähltes Foto">`).join('')}</div><p>Gehören mehrere Fotos zu einem Rezept, liest Claude sie zusammen.</p><button class="btn haupt gross" data-a="lesen">${b.urls.length > 1 ? 'Zusammen ein Rezept' : 'Rezept auslesen'}</button>${b.urls.length > 1 ? `<button class="btn blau gross" data-a="ausbilder">${ic('images')}Verschiedene Rezepte</button>` : ''}<button class="btn" data-a="mehrfotos">${ic('plus')}Noch ein Foto</button><p class="klein leise">Alles drauf? Zutaten, jeder Schritt und auch die Rückseite.</p>`, 1],
  warte: b => ['', `<div class="warte">${topfBild(['tomate', 'zwiebel', 'karotte'].map(key => ({ key })), '', false)}<h2>${esc(b.text)}</h2><ol class="stufen">${['Wort für Wort abschreiben', 'Mit dem Original vergleichen, Schritte ordnen', 'Lücken schließen, falls nötig'].map((t, i) => `<li class="${i + 1 < b.n ? 'fertig' : i + 1 === b.n ? 'jetzt' : ''}">${i + 1 < b.n ? ic('check') : ''}<span>${t}</span></li>`).join('')}</ol><p class="leise">Gründlich dauert es etwa 1 bis 3 Minuten.</p><button class="btn" data-a="abbruch">Abbrechen</button></div>`, 1],
  fehler: b => ['Das ging nicht', `<div class="hinweis">${ic('warning')}<div>${esc(b.text)}</div></div><button class="btn haupt gross" data-a="${b.nochmal ? 'lesen' : 'neu:text'}">Noch mal versuchen</button><button class="btn" data-a="neu:hand">Selbst eintragen</button>`, 1],
  pruefen(b) {
    const d = b.d;
    return [d.id ? 'Rezept bearbeiten' : 'Passt das so?', `${pruefKarte(b)}
      ${titelFoto(b)}
      <label>Name<input id="d-titel" data-d="titel" value="${esc(d.titel)}" placeholder="Wie heißt es?"></label>
      <label style="max-width:180px">Portionen<input id="d-port" data-d="portionen" inputmode="numeric" value="${esc(d.portionen)}"></label>
      <div><b>Zeit in Minuten, zusammen <span id="d-gesamt">${dauer(summeVon(d.zeiten))}</span></b><div class="drei">${PHASEN.map(([k, i, t]) => `<label>${ic(i)}${t}<input id="d-${k}" data-d="zeiten.${k}" inputmode="numeric" value="${esc(d.zeiten?.[k] || '')}" placeholder="0"></label>`).join('')}</div></div>
      <div><b>Geht auch bei welchem Akkustand?</b><div class="reihe" style="margin-top:6px">${[1, 2, 3].map(n => `<button class="chip" data-a="energie:${n}" aria-pressed="${d.energie === n}">${ic(ENERGIE[n][1])}${ENERGIE[n][0]}</button>`).join('')}</div></div>
      <div><h3 style="margin-bottom:8px">Zutaten</h3>${d.zutaten.map((z, i) => `${z.teil && z.teil !== d.zutaten[i - 1]?.teil ? `<h4 class="teil">${esc(z.teil)}</h4>` : ''}<div class="zz"><input id="z${i}m" data-d="zutaten.${i}.menge" inputmode="decimal" value="${z.menge ? esc(typeof z.menge === 'number' ? zeigeZahl(z.menge) : z.menge) : ''}" aria-label="Menge ${i + 1}" placeholder="Menge"><input id="z${i}e" data-d="zutaten.${i}.einheit" value="${esc(z.einheit)}" aria-label="Einheit ${i + 1}" placeholder="g, EL"><input id="z${i}n" data-d="zutaten.${i}.name" value="${esc(z.name)}" aria-label="Zutat ${i + 1}" placeholder="Zutat"><button data-a="zweg:${i}" aria-label="Zutat ${i + 1} entfernen">${ic('x')}</button></div>`).join('')}<button class="btn" data-a="zplus">${ic('plus')}Zutat</button></div>
      <label>Schritte, jeder in einer eigenen Zeile<textarea id="d-schritte" data-d="schritte" rows="14">${esc(d.schritte.join('\n'))}</textarea></label>
      <label>Schlagworte, mit Komma getrennt<input id="d-tags" data-d="tags" value="${esc(d.tags.join(', '))}" placeholder="schnell, Ofen, Lieblingsessen"></label>
      ${b.stapel ? `<button class="btn haupt gross" data-a="zu">${ic('check')}Passt, zurück zum Stapel</button>` : `<button class="btn haupt gross" data-a="speichern">${ic('check')}${d.id ? 'Speichern' : 'Ins Kochbuch'}${b.ziel === 'topf' ? ' und in den Topf' : ''}</button>`}`];
  },
  rezept(b) {
    const r = S.rezepte.get(b.id); if (!r) return ['Rezept', '<p>Dieses Rezept gibt es nicht mehr.</p>', 1];
    const n = b.portionen || topf()[r.id] || r.portionen, f = n / r.portionen, drin = topf()[r.id];
    return [r.titel, `<div class="held">${bild(r)}${kiMarke(r)}</div>${fakten(r)}<div class="rsterne">${sterne(ich() ? note(ich().id, r.id) : 0, 'stern:' + r.id)}<div><b>${schnitt(r.id) ? `Schnitt ${schnitt(r.id).s.toLocaleString('de-DE', { maximumFractionDigits: 1 })} aus ${mz(schnitt(r.id).n, 'Bewertung', 'Bewertungen')}` : 'Noch keine Sterne'}</b><small>${r.gekocht ? `${r.gekocht}× gekocht${letztes(r.id) ? ', zuletzt ' + tagName(letztes(r.id)).toLowerCase() : ''}` : 'Noch nie gekocht'}${vonWem(r) && S.profile.size > 1 ? `, von ${esc(vonWem(r).name)}` : ''}</small></div></div>${naehrKarte(r)}${zeitBalken(r, true)}${r.notiz ? `<p class="merk">${ic('pencil-simple')}<span>${esc(r.notiz)}</span></p>` : ''}${r.geschaetzt ? `<p class="klein leise">Von Claude geschätzt. Du kannst es jederzeit bearbeiten.</p>` : ''}
      <button class="btn haupt gross" data-a="kochen:${esc(r.id)}">${ic('play')}Jetzt kochen</button>
      <div class="reihe"><button class="btn" style="flex:1" data-a="topf:${esc(r.id)}">${ic(drin ? 'check' : 'cooking-pot')}${drin ? 'Im Topf' : 'In den Topf'}</button><button class="btn" style="flex:1" data-a="fav:${esc(r.id)}" aria-pressed="${istFav(r)}">${ic(istFav(r) ? 'heart.voll' : 'heart')}Liebling</button></div>
      <div class="reihe"><button class="btn" style="flex:1" data-a="anpassen:${esc(r.id)}">${ic('sparkle')}Anpassen</button><button class="btn" style="flex:1" data-a="teilen:${esc(r.id)}">${ic('share-network')}Teilen</button></div>
      <div class="kopf" style="margin:0"><h3>Zutaten</h3><div class="stepper"><button class="rund" data-a="rp:-1" aria-label="Weniger Portionen" ${n < 2 ? 'disabled' : ''}>${ic('minus')}</button><b>${n}</b>${ic('users')}<button class="rund" data-a="rp:1" aria-label="Mehr Portionen">${ic('plus')}</button></div></div>
      <div class="zl">${r.zutaten.map((z, i) => `${z.teil && z.teil !== r.zutaten[i - 1]?.teil ? `<h4 class="teil">${esc(z.teil)}</h4>` : ''}<div>${kachel(keyVon(z), z.gang)}<span><b>${esc(zeigeMenge(zahl(z.menge) && zahl(z.menge) * f, einheit(z.einheit)))}</b> ${esc(z.name)}</span></div>`).join('')}</div>
      <h3>So geht’s</h3><ol class="schritte">${r.schritte.length ? `<li class="vorab"><span><b>Alles bereitstellen.</b> Zutaten rausstellen, abwiegen und so sortieren, wie sie zusammen reinkommen.<button class="btn" data-a="kochen:${esc(r.id)}">${ic('check')}Checkliste mit Bildern</button></span></li>` : ''}${r.schritte.map(s => `<li><span>${esc(s)}${brauch(r, s, f)}</span></li>`).join('') || '<p class="leise">Noch keine Schritte.</p>'}</ol>
      ${r.tipps?.length ? `<h3>Tipps</h3><ul class="tipps">${r.tipps.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${original(r.original)}
      <label>Meine Notiz<textarea id="notiz" data-notiz="${esc(r.id)}" rows="3" placeholder="Nächstes Mal mehr Knoblauch …">${esc(r.notiz)}</textarea></label>
      ${/^https:\/\//.test(r.quelle || '') ? `<p><a href="${esc(r.quelle)}" target="_blank" rel="noopener">Zur Quelle</a></p>` : ''}
      <div class="reihe"><button class="btn" data-a="bearbeiten:${esc(r.id)}">${ic('pencil-simple')}Bearbeiten</button><button class="btn" data-a="loeschen:${esc(r.id)}">${ic('trash')}Löschen</button></div>`];
  },
  kochen(b) {
    const r = S.rezepte.get(b.id); if (!r) return ['', '', 1];
    const f = (topf()[r.id] || r.portionen) / r.portionen, punkte = n => `<div class="punkte" aria-label="Schritt ${n + 1} von ${r.schritte.length + 1}">${[0, ...r.schritte].map((_, x) => `<i class="${x <= n ? 'an' : ''}"></i>`).join('')}</div>`;
    if (!b.i) return [r.titel, bereitSeite(r, b, f, punkte(0))];
    const s = r.schritte, i = b.i - 1; // Schritt 1 ist immer das Bereitstellen
    if (i >= s.length) return [r.titel, `<div class="koch"><div class="text" style="text-align:center;justify-items:center">${topfBild(r.zutaten.slice(0, 5), 'Guten Appetit', false)}</div><button class="btn haupt gross" data-a="gekocht:${esc(r.id)}">${ic('star')}Gekocht, jetzt bewerten</button><button class="btn" data-a="schritt:-1">Zurück</button></div>`];
    const min = minuten(s[i]);
    return [r.titel, `<div class="koch">${punkte(b.i)}
      <div class="text"><span>${esc(s[i])}</span>${brauch(r, s[i], f)}
      ${min ? `<button class="btn blau gross" style="justify-self:start" data-a="uhr:${min}">${ic('timer')}Timer ${dauer(min)}</button>` : ''}</div>
      <div class="reihe" style="flex-wrap:nowrap"><button class="btn gross" data-a="schritt:-1" aria-label="Schritt zurück">${ic('caret-left')}</button><button class="btn haupt gross breit" data-a="schritt:1">${i + 1 < s.length ? 'Erledigt, weiter' : 'Letzter Schritt erledigt'}</button></div></div>`];
  },
  zufall(b) {
    const r = S.rezepte.get(b.id);
    return ['Heute gibt es', r ? `<div class="held">${bild(r)}${kiMarke(r)}</div><h2>${esc(r.titel)}</h2>${fakten(r)}<button class="btn haupt gross" data-a="zufallja:${esc(r.id)}">${ic('check')}Ja, das wird’s</button><button class="btn" data-a="zufall">${ic('shuffle')}Was anderes</button>` : '<p>Dazu passt gerade kein Rezept. Nimm den Filter raus.</p>', 1];
  },
  laden: () => ['Wo kaufst du ein?', `<div class="reihe">${LAEDEN.map(l => `<button class="btn ${einst().laden === l ? 'blau' : ''}" data-a="ladenwahl:${esc(l)}">${esc(l)}</button>`).join('')}</div><form data-f="laden" class="reihe" style="flex-wrap:nowrap"><input id="ladenfrei" name="t" aria-label="Anderer Laden" placeholder="Anderer Laden, gern mit Stadt" value="${LAEDEN.includes(einst().laden) ? '' : esc(einst().laden)}"><button class="btn">Nehmen</button></form>`, 1],
  posten(b) {
    const p = liste().find(x => x.id === b.id); if (!p) return ['', '', 1]; const k = imRegal(p);
    return [p.name, `<div style="width:min(100%,230px);margin:auto">${produktFoto(p)}</div><p style="text-align:center"><b>${esc(mengeText(p))}</b>${p.von?.length ? `<br><span class="leise">für ${esc(p.von.join(', '))}</span>` : ''}${k ? `<br>${produktName(p)}` : ''}</p>${liveZeile(p)}
      <button class="btn" data-a="liveeins:${esc(p.id)}">${ic('globe')}Bei ${esc(einst().laden)} neu suchen</button><button class="btn" data-a="hab:${esc(p.id)}">${ic('house')}Hab ich schon</button><button class="btn" data-a="immer:${esc(p.id)}">Hab ich immer da, nicht mehr fragen</button><button class="btn" data-a="postenweg:${esc(p.id)}">${ic('trash')}Von der Liste nehmen</button>
      ${k?.code ? `<p class="klein leise">Beispielfoto: <a href="https://world.openfoodfacts.org/product/${esc(k.code)}" target="_blank" rel="noopener">Open Food Facts</a>, CC BY-SA</p>` : ''}`, 1];
  },
  listemehr: () => ['Einkaufsliste', `<button class="btn" data-a="kopieren">${ic('copy')}Als Text kopieren</button><button class="btn" data-a="aufraeumen">${ic('check')}Erledigtes entfernen</button><button class="btn" data-a="listeleer">${ic('trash')}Liste leeren</button>`, 1],
  planen: b => ['Was gibt es dann?', `<div class="gitter" style="margin:0">${alle().map(r => `<button data-a="einplanen:${b.tag}:${esc(r.id)}" class="karte" style="text-align:left"><span class="bild">${bild(r)}</span><h3>${esc(r.titel)}</h3>${fakten(r)}</button>`).join('') || '<p>Dein Kochbuch ist noch leer.</p>'}</div>`],
  mehr: () => ['Einstellungen', `<div><h3>Immer im Haus</h3><p class="klein leise">Landet nie auf der Einkaufsliste.</p><div class="reihe" style="margin-top:8px">${einst().vorrat.filter(v => v[0] !== '-').map(v => `<button class="chip" data-a="vorratweg:${esc(v)}" aria-label="${esc(KAT.map[v]?.name || v)} nicht mehr immer da">${esc(KAT.map[v]?.name || v.replace(/^x-/, ''))}${ic('x')}</button>`).join('') || '<span class="leise">Noch nichts gemerkt. Tippe in der Liste auf ein Produkt.</span>'}</div></div>
      <div><h3>Sicherung</h3><div class="reihe" style="margin-top:8px"><button class="btn" data-a="sichern">${ic('download-simple')}Kochbuch sichern</button><button class="btn" data-a="einspielen">${ic('upload-simple')}Sicherung einspielen</button></div><p class="klein leise" style="margin-top:8px">Rezepte, Profile, Sterne und Mahlzeiten als Datei, ohne deine Fotos.</p></div>
      <p class="leise klein">${S.modus === 'db' ? 'Gespeichert in dieser App, auf all deinen Geräten gleich. Wen du einlädst, sieht alles: Rezepte, Profile, Ziele und was gegessen wurde.' : 'Gespeichert wird gerade nur in diesem Browser.'}</p>`, 1],
};
// Vor jedem Kochen und Backen: alles abgewogen und sortiert hinstellen.
function bereitSeite(r, b, f, punkte) {
  const da = b.da || {}, g = geraete(r), gr = schalen(r), n = r.zutaten.length + g.length, fertig = Object.values(da).filter(Boolean).length;
  const knopf = (k, h) => `<button id="b-${k}" data-a="da:${k}" role="checkbox" aria-checked="${!!da[k]}">${h}<i class="ok">${ic('check')}</i></button>`;
  return `<div class="koch bereit">${punkte}<div><h2>Erst alles bereitstellen</h2><p class="leise">Abwiegen, sortieren, antippen. Danach wirfst du nur noch zusammen.</p></div>
    ${g.length ? `<div class="reihe geraete">${g.map((t, i) => knopf('g' + i, `<span>${esc(t)}</span>`)).join('')}</div>` : ''}
    ${gr.map(([s, l]) => `<section class="schale"><h3>${s === 999 ? 'Außerdem' : l.length > 1 ? `Kommt zusammen in Schritt ${s + 2}` : `Für Schritt ${s + 2}`}</h3><div class="mg">${l.map(i => { const z = r.zutaten[i], e = einheit(z.einheit), m = zeigeMenge(zahl(z.menge) && zahl(z.menge) * f, e); return knopf('z' + i, `${kachel(keyVon(z), z.gang)}<span>${m ? `<b>${esc(m)}</b>` : ''}${esc(z.name)}<small>${m ? handgriff(e) : 'bereitstellen'}</small></span>`); }).join('')}</div></section>`).join('')}
    <div class="unten"><button class="btn haupt gross breit" data-a="schritt:1">${fertig >= n ? 'Alles bereit, los geht’s' : `${fertig} von ${n} bereit, weiter`}</button></div></div>`;
}
// Titelbild im Prüf-Fenster: aus dem Rezeptfoto geschnitten, eigenes Foto oder KI.
function titelFoto(b) {
  const d = b.d, src = b.url || (d.bild ? '/_blob/' + encodeURIComponent(d.bild) : '');
  if (b.schneiden) { const [x0, y0, x1, y1] = b.box; return `<div class="schnitt" id="schnitt"><img src="${esc(b.urls[b.nr])}" alt="Dein Foto"><div class="rahmen" style="left:${x0 * 100}%;top:${y0 * 100}%;width:${(x1 - x0) * 100}%;height:${(y1 - y0) * 100}%"><i data-e="00"></i><i data-e="10"></i><i data-e="01"></i><i data-e="11"></i></div></div>
    <p class="klein leise">Zieh den Rahmen genau um das Gericht.</p>${b.urls.length > 1 ? `<button class="btn" data-a="schnittbild">Nächstes Foto (${b.nr + 1} von ${b.urls.length})</button>` : ''}<button class="btn blau" data-a="schnittfertig">${ic('check')}So übernehmen</button>`; }
  return `${src ? `<div class="held"><img src="${esc(src)}" alt="Foto zum Rezept">${d.ki ? '<small class="ki">KI-Bild</small>' : ''}</div>` : ''}${b.klein ? '<p class="klein leise">Das Bild im Original ist klein. Ich habe es vergrößert und nachgeschärft.</p>' : ''}
    ${b.kiStand ? `<div class="hinweis">${ic('image')}<div role="status">${esc(b.kiStand)} …</div><button class="btn" data-a="kistopp">Stopp</button></div>` : b.kiFrage ? `<div class="hinweis">${ic('image')}<div>${src ? 'Dein Foto wird sauber nachgebaut.' : 'Ich lasse ein Foto vom Gericht entstehen.'} Kostet etwa 1 Higgsfield-Credit. Dorthin geht nur eine Beschreibung.</div></div><div class="reihe"><button class="btn blau" data-a="kija">Ja, machen</button><button class="btn" data-a="kinein">Lieber nicht</button></div>` : `<div class="reihe">${b.urls ? `<button class="btn" data-a="schneiden">${ic('image')}${b.url ? 'Ausschnitt ändern' : 'Aus dem Foto ausschneiden'}</button>` : ''}<button class="btn" data-a="rezeptfoto">${ic('camera')}${src ? 'Anderes Foto' : 'Foto vom Gericht'}</button>${KONFIG.kiBild ? `<button class="btn" data-a="kibild">${ic('image')}${src ? 'Mit KI nachbauen' : 'KI-Bild machen'}</button>` : ''}${src ? `<button class="btn" data-a="ohnefoto">Ohne Foto</button>` : ''}</div>`}`;
}
const summeVon = z => PHASEN.reduce((n, [k]) => n + (zahl(z?.[k]) || 0), 0);
// Mengen zu einem Schritt, passend zu den Portionen. Kommt eine Zutat öfter vor, ist es die Gesamtmenge.
function brauch(r, s, f) {
  const z = zutatenFuer(r, s), oft = x => r.schritte.filter(t => zutatenFuer(r, t).includes(x)).length > 1;
  const fest = Math.abs(f - 1) > .01 && /\d\s*(g|kg|ml|l|EL|TL)\b/.test(s);
  return (z.length ? `<div class="brauch">${z.map(x => { const m = zeigeMenge(zahl(x.menge) && zahl(x.menge) * f, einheit(x.einheit)); return `<span>${kachel(keyVon(x), x.gang)}${m ? `<b>${esc(m)}</b> ` : ''}${esc(x.name)}${m && oft(x) ? ' <small>insgesamt</small>' : ''}</span>`; }).join('')}</div>` : '') + (fest ? `<small class="leise">Mengen im Satz gelten für ${mz(r.portionen, 'Portion', 'Portionen')}.</small>` : '');
}
const original = (o, urls) => o && (o.zutaten.length || o.schritte.length) ? `<details class="original"><summary>Original vergleichen</summary>${(urls || []).map(u => `<img src="${esc(u)}" alt="Foto vom Original">`).join('')}<h4>Zutaten</h4><ul>${o.zutaten.map(t => `<li>${esc(t)}</li>`).join('')}</ul><h4>Zubereitung</h4><p>${o.schritte.map(esc).join(' ')}</p></details>` : '';
// Ergebnis vom Nachzählen: grün = vollständig, gelb = bitte ansehen.
function pruefKarte(b) {
  const p = b.pruef, d = b.d, zeile = (ok, t) => `<li class="${ok ? 'gut' : 'schau'}">${ic(ok ? 'check' : 'warning')}<span>${t}</span></li>`;
  if (!p) return d.geschaetzt ? `<div class="hinweis">${ic('warning')}<div><b>Geschätzt.</b> Schau kurz über Mengen und Zutaten.</div></div>` : '';
  const gut = !p.frei && !p.abgeschnitten && !p.fragen.length;
  return `<section class="pruef"><h3>${gut ? 'Alles übernommen' : 'Bitte kurz ansehen'}</h3><ul>
    ${d.nurGericht ? zeile(0, '<b>Geschätzt.</b> Auf dem Foto ist nur das Gericht. Mengen und Schritte hat Claude abgeleitet.') : zeile(1, `<b>${p.z} von ${p.z}</b> Zutatenzeilen übernommen`) + (p.s ? zeile(1, `<b>${p.s} von ${p.s}</b> Sätzen übernommen, jetzt ${mz(d.schritte.length, 'kleiner Schritt', 'kleine Schritte')}`) : zeile(0, '<b>Zubereitung geschätzt.</b> Im Original war keine zu finden.'))}
    ${p.zeit ? zeile(1, p.zeit) : ''}${p.abgeschnitten ? zeile(0, p.link ? '<b>Der Link war nicht ganz lesbar.</b> Kopiere den Rezepttext rein, dann ist es vollständig.' : '<b>Da fehlt wohl ein Stück.</b> Das Original sieht abgeschnitten aus.') : ''}${p.fragen.map(t => zeile(0, esc(t))).join('')}</ul>
    ${p.abgeschnitten && !b.stapel ? (p.link ? `<button class="btn" data-a="neu:text">${ic('article')}Text einfügen</button>` : b.urls ? `<button class="btn" data-a="mehrfotos">${ic('plus')}Foto vom Rest dazu</button>` : '') : ''}
    ${p.weitere.length ? `<p class="klein">Hier steht noch mehr. Stattdessen lesen:</p><div class="reihe">${p.weitere.map((t, i) => `<button class="chip" data-a="anderes:${i}">${esc(t)}</button>`).join('')}</div>` : ''}${original(d.original, b.urls)}</section>`;
}

Object.assign(Blaetter, FamBlatt, WoBlatt, StBlatt, TeilBlatt);

// ---------- Zeichnen ----------
let letzteAnsicht = '';
function zeichne() {
  if (S.fehler && !S.bereit) { $('#main').innerHTML = `<p class="lade">${esc(S.fehler)}</p>`; return; }
  if (!S.bereit) return;
  const a = document.activeElement, f = a?.id && $('#main').contains(a) ? [a.id, a.value, a.selectionStart, a.selectionEnd] : null;
  const regal = $('#regal')?.scrollLeft, ch = $('#chips')?.scrollLeft, plus = $('#plus')?.value;
  const n = imTopf().length, k = kaufen().filter(p => !p.done).length;
  $('#nav').innerHTML = Object.entries(ANSICHTEN).map(([id, [t, i]]) => `<button data-a="geh:${id}" ${V.ansicht === id ? 'aria-current="page"' : ''}>${ic(V.ansicht === id ? i + '.voll' : i)}${t}${id === 'topf' && n ? `<b>${n}</b>` : id === 'einkauf' && k ? `<b>${k}</b>` : ''}</button>`).join('');
  $('#main').innerHTML = (S.modus === 'lokal' ? `<p class="hinweis" style="border-radius:0">Hier wird nur in diesem Browser gespeichert. Melde dich bei Claude an, um alles zu behalten.</p>` : '') + Seiten[V.ansicht]();
  if (regal) $('#regal') && ($('#regal').scrollLeft = regal); if (ch) $('#chips') && ($('#chips').scrollLeft = ch); if (plus && $('#plus')) $('#plus').value = plus;
  if (f) { const e = document.getElementById(f[0]); if (e) { if ('value' in e && f[1] !== undefined) e.value = f[1]; e.focus({ preventScroll: true }); try { e.setSelectionRange(f[2], f[3]); } catch { /* kein Textfeld */ } } }
  if (letzteAnsicht !== V.ansicht) { letzteAnsicht = V.ansicht; scrollTo(0, 0); }
}
function zeigeBlatt(b, behalten) {
  const d = $('#blatt'), oben = d.scrollTop, a = document.activeElement?.id;
  V.blatt = b;
  if (!b) { if (d.open) d.close(); return; }
  const [t, h, kurzes] = Blaetter[b.art](b);
  d.className = kurzes ? 'kurz' : ''; d.setAttribute('aria-label', t || 'Fenster');
  const to = $('#toast'), imBlatt = to && d.contains(to); if (imBlatt) document.body.append(to); // sonst ginge die Meldung beim Neuzeichnen verloren
  d.innerHTML = `<div class="fk"><h2>${esc(t)}</h2><button class="rund" data-a="zu" aria-label="Schließen">${ic('x')}</button></div>${b.art === 'kochen' ? h : `<div class="fi">${h}</div>`}`;
  if (!d.open) d.showModal();
  if (to?.classList.contains('an')) d.append(to);
  d.scrollTop = behalten ? oben : 0;
  if (behalten && a) document.getElementById(a)?.focus({ preventScroll: true });
}
const blattNeu = () => V.blatt && zeigeBlatt(V.blatt, true);
let toastZeit;
function meldung(t, knopf, tun) {
  const e = $('#toast'), ziel = $('#blatt').open ? $('#blatt') : document.body;
  if (e.parentNode !== ziel) ziel.append(e);
  e.textContent = ''; e.append(t);
  if (knopf) { const b = document.createElement('button'); b.textContent = knopf; b.onclick = () => { e.classList.remove('an'); tun(); }; e.append(b); }
  e.classList.add('an'); clearTimeout(toastZeit); toastZeit = setTimeout(() => e.classList.remove('an'), knopf ? 7000 : 3500);
}

// ---------- Abläufe ----------
let abbruch, quelle = { bilder: [], text: '' }, dateiZiel = 'lesen';
async function auslesen(ziel, wunsch = '') {
  abbruch?.abort(); const lauf = abbruch = new AbortController(), foto = quelle.bilder[0];
  zeigeBlatt({ art: 'warte', n: 1, text: foto ? 'Claude schaut sich dein Foto an' : 'Claude liest das Rezept' });
  try {
    const { d, pruef, foto: stelle } = await rezeptLesen({ ...quelle, wunsch, signal: lauf.signal, stufe: n => { if (!lauf.signal.aborted && V.blatt?.art === 'warte') { V.blatt.n = n; blattNeu(); } } });
    if (lauf.signal.aborted) return;
    // Titelbild: das Gericht selbst oder das Bild, das auf der Rezeptseite abgedruckt ist.
    const b = { art: 'pruefen', d, pruef, ziel, urls: foto ? quelle.bilder.map(b => URL.createObjectURL(b)) : null, bilder: quelle.bilder, nr: stelle?.n || 0, box: stelle?.box || [0, 0, 1, 1] };
    if (foto && (d.nurGericht || stelle)) try { await schnittNehmen(b); } catch { /* dann ohne Bild */ }
    if (!lauf.signal.aborted) zeigeBlatt(b);
  } catch (e) { if (!lauf.signal.aborted) zeigeBlatt({ art: 'fehler', text: fehlerText(e), nochmal: true, ziel }); }
}
async function schnittNehmen(b) { const x = await ausschneiden(b.bilder[b.nr], b.box); Object.assign(b, { blob: x.blob, url: URL.createObjectURL(x.blob), klein: x.klein, schneiden: false }); b.d.ki = false; }
async function kiLauf(b) {
  const halt = b.halt = new AbortController(), zeig = () => V.blatt === b && blattNeu();
  b.kiFrage = false; b.kiStand = 'Einen Moment'; zeig();
  try {
    const alt = b.blob || (b.d.bild ? await (await fetch('/_blob/' + encodeURIComponent(b.d.bild))).blob().catch(() => null) : null);
    const neu = await kiBild(b.d, alt, t => { b.kiStand = t; zeig(); }, halt.signal);
    if (!halt.signal.aborted) { Object.assign(b, { blob: neu, url: URL.createObjectURL(neu), klein: false }); b.d.ki = true; }
  } catch (e) { if (!halt.signal.aborted && V.blatt === b) meldung(fehlerText(e)); }
  b.kiStand = ''; zeig();
}
async function nimmBilder(dateien, ziel) {
  const alleB = [...dateien].filter(f => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name)), viele = dateiZiel === 'stapel' || (dateiZiel === 'lesen' && alleB.length > 6), bs = alleB.slice(0, viele ? 40 : dateiZiel === 'qr' ? 30 : dateiZiel === 'kuehl' ? 12 : 6);
  if (!bs.length) return meldung('Das ist kein Bild.');
  if (viele) { let weg = 0; for (const f of bs) try { const blob = await verkleinere(f); St.fotos.push({ blob, url: URL.createObjectURL(blob) }); if (V.blatt?.art !== 'stapelfotos') zeigeBlatt({ art: 'stapelfotos' }); else blattNeu(); } catch { weg++; } if (!St.fotos.length) return meldung('Diese Bilder lassen sich nicht öffnen.'); if (weg || alleB.length > 40) meldung(weg ? `${mz(weg, 'Foto ging', 'Fotos gingen')} nicht auf.` : 'Ich nehme die ersten 40 Fotos.'); return gruppiere(); }
  if (dateiZiel === 'qr') { let n = 0; for (const f of bs) try { const c = await qrLesen(f); for (const t of c) if (await nimmCode(t)) n++; } catch (e) { meldung(fehlerText(e)); } if (V.blatt?.art === 'empfangen') blattNeu(); return n ? undefined : meldung('Kein Code erkannt. Näher ran, gerade halten, ohne Spiegelung.'); }
  if (dateiZiel === 'kuehl') { try { return kuehlLesen(await Promise.all(bs.map(b => verkleinere(b, 1800)))); } catch (e) { return meldung(e.message); } }
  try {
    const neu = await Promise.all(bs.map(b => verkleinere(b)));
    if (dateiZiel === 'titel' && V.blatt?.art === 'pruefen') { V.blatt.blob = neu[0]; V.blatt.url = URL.createObjectURL(neu[0]); V.blatt.klein = V.blatt.schneiden = false; V.blatt.d.ki = false; return blattNeu(); }
    quelle = { bilder: [...(dateiZiel === 'dazu' ? quelle.bilder : []), ...neu].slice(0, 6), text: '' };
    zeigeBlatt({ art: 'bilder', ziel, urls: quelle.bilder.map(b => URL.createObjectURL(b)) });
  } catch (e) { meldung(e.message); }
}
// Aus dem Prüf-Fenster oder dem Stapel ins Kochbuch.
async function rezeptSichern(b, wer = ich()) {
  const d = b.d; d.zutaten = d.zutaten.filter(z => z.name.trim());
  const alt = S.rezepte.get(d.id), r = { notiz: '', gekocht: 0, fav: false, bild: null, von: wer?.id || null, ...alt, ...saeubern(d), geschaetzt: !!d.geschaetzt, id: d.id || neuId() + Math.random().toString(36).slice(2, 4), erstellt: alt?.erstellt || Date.now() };
  b.halt?.abort(); r.bild = d.bild || (b.stapel && alt?.bild) || null;
  if (b.blob) { const neu = await fotoSpeichern(b.blob); if (neu) r.bild = neu; else r.ki = !!alt?.ki; }
  rezeptSpeichern(r); return r;
}
async function speichern(b, knopf) {
  const d = b.d; d.zutaten = d.zutaten.filter(z => z.name.trim());
  if (!d.titel.trim()) { $('#d-titel').focus(); return meldung('Gib dem Rezept noch einen Namen.'); }
  if (!d.zutaten.length) return meldung('Mindestens eine Zutat fehlt noch.');
  knopf.disabled = true;
  const r = await rezeptSichern(b);
  if (b.ziel === 'topf') { setTopf({ ...topf(), [r.id]: r.portionen }); V.ansicht = 'topf'; }
  zeigeBlatt(null); quelle = { bilder: [], text: '' }; V.rohtext = ''; zeichne(); meldung(b.ziel === 'topf' ? 'Gespeichert und im Topf.' : d.id ? 'Gespeichert.' : 'Ins Kochbuch gelegt.');
}
function listeMachen() {
  const da = S.stand.kuehl?.am > Date.now() - 4 * 864e5 ? kuehl().map(x => x.key).filter(Boolean) : []; // was im Kühlschrank fotografiert wurde
  const neu = rechneZusammen(imTopf(), new Set([...einst().vorrat, ...da])), alt = new Map(liste().map(p => [p.id, p]));
  for (const p of neu) { const a = alt.get(p.id) || [...alt.values()].find(x => !x.manuell && keyVon(x) === p.id); if (a && !a.manuell && a.menge === undefined && mengeText(a) === mengeText(p)) Object.assign(p, { done: a.done, da: a.da, tid: a.tid, sync: a.sync }); }
  const frei = [...alt.values()].filter(p => p.manuell && !p.done && !neu.some(n => n.id === p.id));
  setListe(sortiere([...neu, ...frei])); V.ansicht = 'einkauf'; V.fokus = false; location.hash = 'einkauf'; zeichne();
  pruefeLive(); widgetSpaeter();
}
async function pruefeLive(nur) {
  V.live?.stopp.abort(); V.liveFehler = '';
  const laden = einst().laden, frisch = Date.now() - 5 * 864e5, live = { ...(S.stand.live || {}) };
  for (const [k, v] of Object.entries(live)) if (v.am < frisch) delete live[k]; // Alte Funde verfallen
  const ps = nur || kaufen().filter(p => !p.done && !live[laden + '|' + (p.key || p.id)]);
  if (!ps.length) return;
  const lauf = V.live = { n: 0, von: ps.length, stopp: new AbortController() }; zeichne();
  try {
    for (let i = 0; i < ps.length; i += 5) {
      const teil = ps.slice(i, i + 5), r = await sucheImLaden(teil, laden, lauf.stopp.signal);
      if (V.live !== lauf) return;
      for (const p of teil) live[laden + '|' + (p.key || p.id)] = r[p.id];
      standSpeichern('live', { ...live }); lauf.n += teil.length; zeichne(); if (V.blatt?.art === 'posten') blattNeu();
    }
  } catch (e) { if (V.live === lauf && !lauf.stopp.signal.aborted) V.liveFehler = fehlerText(e); }
  if (V.live === lauf) { V.live = null; zeichne(); }
}
let wz;
const widgetSpaeter = (ms = 1500) => { if (KONFIG.trello && einst().widget) { clearTimeout(wz); wz = setTimeout(widget, ms); } };
async function widget(vonHand) {
  if (V.trelloLaeuft) { V.trelloNochmal = true; return; }
  V.trelloLaeuft = true; V.trello = '… wird abgeglichen'; if (vonHand) zeichne();
  try {
    const aend = await Bruecke.abgleich(kaufen().map(p => ({ ...p })), (n, v) => { V.trello = `… ${n} von ${v} abgeglichen`; if (vonHand) zeichne(); });
    let anders = false;
    setListe(liste().map(p => { const a = aend[p.id]; if (!a) return p; if (p.done !== a.vorher) { anders = true; return { ...p, tid: a.tid, sync: a.sync }; } return { ...p, tid: a.tid, sync: a.sync, done: a.done }; }));
    if (vonHand) { if (!einst().widget) setEinst({ widget: true }); meldung('Die Liste ist im Widget.'); }
    V.trello = ''; if (anders) V.trelloNochmal = true;
  } catch (e) { V.trello = ''; if (vonHand) meldung(fehlerText(e)); }
  V.trelloLaeuft = false; zeichne();
  if (V.trelloNochmal) { V.trelloNochmal = false; widgetSpaeter(400); }
}
const aenderePosten = (id, x) => { setListe(liste().map(p => p.id === id ? { ...p, ...x } : p)); zeichne(); widgetSpaeter(); };
function plusPosten(t) {
  const m = t.trim().match(/^([\d.,½¼¾]+)?\s*(kg|g|ml|l|liter|dosen?|bund|pck\.?|packung|stück|becher|gläser|glas)?\s+(.+)$/i), name = kurz(m && (m[1] || m[2]) ? m[3] : t, 60);
  if (!name) return;
  const k = findeKey(name), kat = KAT.map[k], [n, e] = grund(zahl(m?.[1]), m?.[2] || ''), id = k || 'x-' + stamm(name).replace(/[^a-z0-9äöüß]+/g, '-'), alt = liste().find(p => p.id === id);
  if (alt) { const teile = { ...alt.teile }; if (n) teile[e] = (teile[e] || 0) + n; setListe(liste().map(p => p.id === id ? { ...p, teile, da: false, done: false, manuell: true } : p)); }
  else setListe(sortiere([...liste(), { id, key: k, name: kat?.name || name, gang: kat?.gang || 'sonst', teile: n ? { [e]: n } : {}, von: [], da: false, done: false, manuell: true }]));
  zeichne(); widgetSpaeter();
}

// ---------- Timer ----------
const uhren = []; let ton;
function uhr(min) {
  try { ton ??= new AudioContext(); ton.resume(); } catch { /* ohne Ton */ }
  uhren.push({ bis: Date.now() + min * 6e4 }); tick();
}
function piep() { if (!ton) return; for (let i = 0; i < 6; i++) { const o = ton.createOscillator(), g = ton.createGain(), t = ton.currentTime + i * .35; o.frequency.value = 880; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(g).connect(ton.destination); o.start(t); o.stop(t + .26); } }
function tick() {
  let e = $('#uhren'); if (!e) { e = document.createElement('div'); e.id = 'uhren'; }
  const ziel = $('#blatt').open ? $('#blatt') : document.body; if (e.parentNode !== ziel) ziel.append(e);
  const jetzt = Date.now();
  for (const u of uhren) if (!u.aus && jetzt >= u.bis) { u.aus = 1; piep(); }
  const html = uhren.map((u, i) => { const s = Math.max(0, Math.ceil((u.bis - jetzt) / 1000)); return `<button class="btn ${u.aus ? 'haupt' : 'blau'}" data-a="uhrweg:${i}" aria-label="Timer beenden">${ic('timer')}<span class="uhr">${u.aus ? 'Fertig' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')}</span>${ic('x')}</button>`; }).join('');
  if (e.dataset.h !== html) { e.dataset.h = html; e.innerHTML = html; }
}
setInterval(() => uhren.length && tick(), 500);

// ---------- Klicks ----------
const inTopf = (id, an) => { const t = { ...topf() }, r = S.rezepte.get(id); if (!r) return; if (an ?? !t[id]) t[id] ??= r.portionen; else delete t[id]; setTopf(t); zeichne(); };
const Tun = {
  geh(a) { V.ansicht = a; if (location.hash.slice(1) !== a) location.hash = a; zeichne(); },
  zu() { abbruch?.abort(); if (Diktat.an) Diktat.d.stop(); const s = V.blatt?.stapel; zeigeBlatt(s ? { art: 'stapel' } : null); if (V.wahl) zeichne(); }, ohneprofil() { LS.set('kochbuch-ohne', '1'); zeichne(); },
  neu(a, ziel) {
    ziel ??= V.blatt?.ziel;
    if (!a) return zeigeBlatt({ art: 'neu', ziel });
    if (a === 'foto') { V.ziel = ziel; dateiZiel = 'lesen'; return $('#datei').click(); }
    if (a === 'text') return zeigeBlatt({ art: 'text', ziel });
    zeigeBlatt({ art: 'pruefen', ziel, d: { titel: '', portionen: 2, zeit: null, energie: 2, tags: [], zutaten: [...Array(3)].map(() => ({ menge: '', einheit: '', name: '', key: null })), schritte: [], geschaetzt: false } });
  },
  mehrfotos() { V.ziel = V.blatt.ziel; dateiZiel = 'dazu'; $('#datei').click(); },
  schneiden() { V.blatt.schneiden = true; if (V.blatt.box.join() === '0,0,1,1') V.blatt.box = [.08, .08, .92, .92]; blattNeu(); },
  schnittbild() { V.blatt.nr = (V.blatt.nr + 1) % V.blatt.urls.length; blattNeu(); },
  async schnittfertig(_, __, e) { e.disabled = true; try { await schnittNehmen(V.blatt); } catch { meldung('Dieser Ausschnitt geht nicht.'); } blattNeu(); },
  ohnefoto() { Object.assign(V.blatt, { blob: null, url: null, klein: false }); V.blatt.d.bild = null; V.blatt.d.ki = false; blattNeu(); },
  kibild() { V.blatt.kiFrage = true; blattNeu(); }, kinein() { V.blatt.kiFrage = false; blattNeu(); }, kija() { kiLauf(V.blatt); }, kistopp() { V.blatt.halt?.abort(); V.blatt.kiStand = ''; blattNeu(); },
  da(k) { V.blatt.da = { ...V.blatt.da, [k]: !V.blatt.da?.[k] }; blattNeu(); merke(); },
  rezeptfoto() { dateiZiel = 'titel'; $('#datei').click(); },
  lesen() { auslesen(V.blatt?.ziel); }, anderes(i) { auslesen(V.blatt.ziel, V.blatt.pruef.weitere[i]); },
  abbruch() { abbruch?.abort(); zeigeBlatt(null); },
  starter() { STARTER.forEach((r, i) => rezeptSpeichern({ ...r, id: 'start-' + (i + 1), zutaten: r.zutaten.map(z => ({ ...z, gang: KAT.map[z.key]?.gang || 'sonst' })), notiz: '', gekocht: 0, fav: false, bild: null, geschaetzt: false, quelle: null, von: ich()?.id || null, erstellt: Date.now() - i })); zeichne(); },
  filter(...t) { const f = t.slice(0, -1).filter(x => x !== undefined).join(':'); V.filter = V.filter === f ? '' : f; zeichne(); }, filterweg() { V.filter = V.suche = ''; zeichne(); $('#suche').value = ''; },
  zufall() { const l = gefiltert(), a = l.length > 1 ? l.filter(r => r.id !== V.blatt?.id) : l; zeigeBlatt({ art: 'zufall', id: a[Math.floor(Math.random() * a.length)]?.id }); },
  zufallja(id) { inTopf(id, true); zeigeBlatt({ art: 'rezept', id }); meldung('Liegt im Topf.'); },
  rezept: id => zeigeBlatt({ art: 'rezept', id }),
  topf(id) { inTopf(id); if (V.blatt) blattNeu(); },
  topfleer() { const alt = topf(); setTopf({}); zeichne(); meldung('Topf ist leer.', 'Zurückholen', () => { setTopf(alt); zeichne(); }); },
  port(id, d) { setTopf({ ...topf(), [id]: Math.min(100, Math.max(1, topf()[id] + +d)) }); zeichne(); },
  rp(d) { const r = S.rezepte.get(V.blatt.id), n = Math.min(100, Math.max(1, (V.blatt.portionen || topf()[r.id] || r.portionen) + +d)); V.blatt.portionen = n; if (topf()[r.id]) { setTopf({ ...topf(), [r.id]: n }); zeichne(); } blattNeu(); },
  fav(id) { const r = S.rezepte.get(id), i = ich(); i ? sterneSetzen(i.id, id, { fav: !istFav(r) }) : rezeptSpeichern({ ...r, fav: !r.fav }); blattNeu(); zeichne(); },
  bearbeiten(id) { const d = JSON.parse(JSON.stringify(S.rezepte.get(id))); d.zeiten = { ...zeiten(d) }; zeigeBlatt({ art: 'pruefen', d }); },
  loeschen(id) { const r = S.rezepte.get(id); if (topf()[id]) inTopf(id, false); rezeptSpeichernWeg(id); zeigeBlatt(null); zeichne(); meldung('Rezept gelöscht.', 'Zurückholen', () => { rezeptSpeichern(r); zeichne(); }); },
  energie(n) { V.blatt.d.energie = +n; blattNeu(); }, zplus() { V.blatt.d.zutaten.push({ menge: '', einheit: '', name: '', key: null }); blattNeu(); $(`#z${V.blatt.d.zutaten.length - 1}m`)?.focus(); }, zweg(i) { V.blatt.d.zutaten.splice(+i, 1); blattNeu(); },
  speichern(_, __, e) { speichern(V.blatt, e); },
  kochen(id) { zeigeBlatt({ art: 'kochen', id, i: 0 }); }, schritt(d) { V.blatt.i += +d; zeigeBlatt(V.blatt); tick(); },
  gekocht(id) { const t = tagIso(), w = (plan()[t] || []).includes(id) ? planWer(t, id) : Object.fromEntries((ich() ? [ich()] : []).map(p => [p.id, 1])); zeigeBlatt({ art: 'nachher', id, es: { ...w }, st: Object.fromEntries(esser().map(p => [p.id, note(p.id, id)])), text: '' }); },
  uhr: m => uhr(+m), uhrweg(i) { uhren.splice(+i, 1); tick(); },
  listemachen: listeMachen, live: () => pruefeLive(), livestopp() { V.live?.stopp.abort(); V.live = null; zeichne(); }, liveeins(id) { zeigeBlatt(null); pruefeLive([liste().find(p => p.id === id)]); },
  haken(id) { const p = liste().find(x => x.id === id); aenderePosten(id, { done: !p.done }); if (!V.fokus) document.querySelector(`[data-a="haken:${CSS.escape(id)}"]`)?.focus({ preventScroll: true }); },
  posten: id => zeigeBlatt({ art: 'posten', id }),
  hab(id) { zeigeBlatt(null); aenderePosten(id, { da: true }); }, brauch(id) { V.daAuf = true; const v = einst().vorrat.filter(x => x !== id); if (v.length !== einst().vorrat.length) setEinst({ vorrat: v }); aenderePosten(id, { da: false, done: false }); },
  immer(id) { setEinst({ vorrat: [...new Set([...einst().vorrat, id])] }); zeigeBlatt(null); aenderePosten(id, { da: true }); }, vorratweg(id) { setEinst({ vorrat: einst().vorrat.filter(x => x !== id) }); blattNeu(); },
  postenweg(id) { const alt = liste(); zeigeBlatt(null); setListe(alt.filter(p => p.id !== id)); zeichne(); widgetSpaeter(); meldung('Entfernt.', 'Zurückholen', () => { setListe(alt); zeichne(); widgetSpaeter(); }); },
  fokus() { V.fokus = true; V.spaeter = []; zeichne(); scrollTo(0, 0); }, fokusaus() { V.fokus = false; zeichne(); scrollTo(0, 0); }, spaeter(id) { V.spaeter.push(id); if (kaufen().filter(p => !p.done).every(p => V.spaeter.includes(p.id))) V.spaeter = [id]; zeichne(); },
  laden: () => zeigeBlatt({ art: 'laden' }), ladenwahl(...t) { waehleLaden(t.slice(0, -1).filter(Boolean).join(':')); },
  listemehr: () => zeigeBlatt({ art: 'listemehr' }), widget: () => widget(true), mehr: () => zeigeBlatt({ art: 'mehr' }),
  async kopieren() { const t = REIHENFOLGE.map(g => [g, kaufen().filter(p => p.gang === g && !p.done)]).filter(x => x[1].length).map(([g, ps]) => GAENGE[g][0] + '\n' + ps.map(p => '- ' + Bruecke.text(p)).join('\n')).join('\n\n'); try { await navigator.clipboard.writeText(t); meldung('Liste kopiert.'); } catch { meldung('Kopieren ist hier gesperrt.'); } },
  aufraeumen() { listeWeg(liste().filter(p => !p.done || p.da), 'Erledigtes entfernt.'); }, listeleer() { listeWeg([], 'Liste geleert.'); },
  planen: tag => zeigeBlatt({ art: 'planen', tag }), einplanen(t, id) { plane(t, l => [...new Set([...l, id])]); zeigeBlatt(null); }, ausplanen(t, id) { plane(t, l => l.filter(x => x !== id)); },
  wochetopf() { const w = S.stand.woche?.tage || {}, t = {}, bis = tagIso(new Date(Date.now() + 6 * 864e5)); for (const [d, ids] of Object.entries(w)) if (d >= tagIso() && d <= bis) for (const id of ids) if (S.rezepte.has(id)) t[id] = (t[id] || 0) + portionenFuer(d, S.rezepte.get(id)); setTopf({ ...topf(), ...t }); Tun.geh('topf'); },
  async sichern() { const d = await nutze('downloads'), data = JSON.stringify({ kochbuch: 1, rezepte: alle(), profile: profile(), mahl: [...S.mahl.values()], sterne: [...S.sterne.values()] }, null, 1); if (!d) return meldung('Sichern geht in dieser Ansicht nicht.'); try { await d.save({ filename: `kochbuch-${tagIso()}.json`, data }); } catch { meldung('Nicht gesichert. Versuch es noch mal.'); } },
  einspielen: () => $('#sicherung').click(),
};
Object.assign(Tun, FamTun, WoTun, StTun, TeilTun);
const Formen = { ...FamForm, ...WoForm, ...StForm, ...TeilForm };
const rezeptSpeichernWeg = id => Speicher.schreibe('recipes/' + id, null);
function listeWeg(neu, t) { const alt = liste(); setListe(neu); zeigeBlatt(null); zeichne(); widgetSpaeter(); meldung(t, 'Zurückholen', () => { setListe(alt); zeichne(); widgetSpaeter(); }); }
const plane = (t, f) => setPlan((tage, wer) => { tage[t] = f(tage[t] || []); for (const k of Object.keys(wer)) if (k.startsWith(t) && !tage[t].includes(k.slice(11))) delete wer[k]; });
function waehleLaden(l) { l = kurz(l, 40); if (!l) return; setEinst({ laden: l }); zeigeBlatt(null); zeichne(); if (kaufen().length) pruefeLive(); }

let gezogen = false;
document.addEventListener('click', e => {
  if (gezogen) { gezogen = false; e.preventDefault(); return; }
  if (e.target === $('#blatt')) { const r = e.target.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom) if (!['pruefen', 'text', 'kochen', 'nachher', 'vergleich', 'anpassen', 'stapelfotos', 'stapeltext', 'paket', 'ziel'].includes(V.blatt?.art)) Tun.zu(); return; }
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const [a, ...w] = b.dataset.a.split(':'); while (w.length < 2) w.push(undefined);
  const to = $('#toast'); if (!to.querySelector('button') || a === 'stapel') to.classList.remove('an');
  Tun[a]?.(...w, b);
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target.dataset.f, t = e.target.elements.t?.value || '';
  if (f === 'plus' && t.trim()) { $('#plus').value = ''; plusPosten(' ' + t.trim()); $('#plus')?.focus({ preventScroll: true }); }
  if (f === 'laden') waehleLaden(t);
  if (Formen[f] && (t.trim() || f === 'fwunsch')) Formen[f](t, e.target);
  if (f === 'text' && t.trim()) { V.rohtext = t; quelle = { bilder: [], text: t }; auslesen(V.blatt.ziel); }
});
let notizZeit;
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'suche') { V.suche = t.value; $('#treffer').innerHTML = treffer(); }
  if (t.id === 'rohtext') V.rohtext = t.value;
  if (t.id === 'sort') { V.sort = t.value; $('#treffer').innerHTML = treffer(); }
  const bl = V.blatt; if (bl && t.dataset.b) { bl[t.dataset.b] = t.value; if (t.dataset.neu) { blattNeu(); const e2 = document.getElementById(t.id); e2?.setSelectionRange(e2.value.length, e2.value.length); } if (bl.art === 'nachher' && t.id === 'n-text') $('[data-a=nfertig]').lastChild.textContent = t.value.trim() ? 'Speichern und Rezept anpassen' : 'Speichern'; }
  if (bl?.k && t.dataset.k) bl.k[t.dataset.k] = t.value; if (bl?.z && t.dataset.z) bl.z[t.dataset.z] = t.value;
  if (t.dataset.d && V.blatt?.d) {
    const d = V.blatt.d, [k, i, f] = t.dataset.d.split('.');
    if (k === 'zeiten') { d.zeiten = { ...d.zeiten, [i]: t.value }; $('#d-gesamt').textContent = dauer(summeVon(d.zeiten)); }
    else if (f) { const vor = zKey(d.zutaten[i]); d.zutaten[i][f] = t.value; if (f === 'name') for (const b of d.bezuege || []) b.z = b.z.map(x => x === vor ? zKey(d.zutaten[i]) : x); if (f === 'name') d.zutaten[i].key = findeKey(t.value); }
    else d[k] = k === 'schritte' ? t.value.split('\n').map(s => s.trim()).filter(Boolean) : k === 'tags' ? t.value.split(',').map(s => s.trim()).filter(Boolean) : t.value;
  }
  if (t.dataset.notiz) { clearTimeout(notizZeit); const id = t.dataset.notiz, v = t.value.slice(0, 2000); notizZeit = setTimeout(() => S.rezepte.has(id) && rezeptSpeichern({ ...S.rezepte.get(id), notiz: v }), 600); }
  merke();
});
document.addEventListener('toggle', e => { if (e.target.id === 'da') V.daAuf = e.target.open; }, true);
$('#datei').onchange = e => { nimmBilder(e.target.files, V.ziel); e.target.value = ''; };
$('#sicherung').onchange = async e => {
  try { const j = JSON.parse(await e.target.files[0].text()); if (j.kb === 2) { e.target.value = ''; return zeigePaket(j); } if (!j.kochbuch || !Array.isArray(j.rezepte)) throw 0; let n = 0; for (const r of j.rezepte) if (/^[\w-]{1,40}$/.test(r?.id || '') && !S.rezepte.has(r.id)) { rezeptSpeichern({ ...saeubern(r), id: r.id, notiz: kurz(r.notiz, 2000), fav: !!r.fav, gekocht: Math.max(0, r.gekocht | 0), bild: typeof r.bild === 'string' ? r.bild : null, von: kurz(r.von, 40) || null, erstellt: +r.erstellt || Date.now() }); n++; } mehrZurueck(j); zeigeBlatt(null); zeichne(); meldung(`${mz(n, 'Rezept', 'Rezepte')} zurückgeholt.`); } catch { meldung('Das ist keine Kochbuch-Sicherung.'); }
  e.target.value = '';
};
function mehrZurueck(j) {
  const gut = (x, k) => /^[\w-]{1,90}$/.test(x?.[k] || ''), l = k => Array.isArray(j[k]) ? j[k].slice(0, 20000) : [], zn = o => Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => /^[\w-]+$/.test(k) && typeof v === 'number'));
  for (const p of l('profile')) if (gut(p, 'id') && !S.profile.has(p.id)) profilSpeichern({ id: p.id, name: kurz(p.name, 30) || '?', farbe: FARBEN.includes(p.farbe) ? p.farbe : FARBEN[0], uid: null, gast: !!p.gast, ziel: ZIELE[p.ziel?.art] ? { art: p.ziel.art, ...zn(p.ziel) } : null, erstellt: +p.erstellt || Date.now() });
  for (const m of l('mahl')) if (gut(m, 'id') && !S.mahl.has(m.id) && /^\d{4}-\d\d-\d\d$/.test(m.tag)) mahlSpeichern({ id: m.id, r: gut(m, 'r') ? m.r : null, titel: kurz(m.titel, 120), tag: m.tag, am: +m.am || 0, koch: gut(m, 'koch') ? m.koch : null, esser: zn(m.esser), n: zn(m.n) });
  for (const s of l('sterne')) if (gut(s, 'p') && gut(s, 'r') && !S.sterne.has(sId(s.p, s.r))) sterneSetzen(s.p, s.r, { s: Math.min(5, Math.max(0, s.s | 0)), ...(typeof s.fav === 'boolean' ? { fav: s.fav } : {}) });
}
$('#paketdatei').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) try { await empfangeDatei(f); } catch (x) { meldung(fehlerText(x)); } };
$('#blatt').addEventListener('cancel', e => { e.preventDefault(); Tun.zu(); });
$('#blatt').addEventListener('close', () => { V.blatt = null; document.body.append($('#toast')); if ($('#uhren')) document.body.append($('#uhren')); });

// Rahmen um das Gericht ziehen: an den Ecken die Größe, in der Mitte die Lage
document.addEventListener('pointerdown', e => {
  const r = e.target.closest('.rahmen'); if (!r || !V.blatt?.box) return;
  e.preventDefault(); const b = V.blatt, f = $('#schnitt').getBoundingClientRect(), a = [...b.box], x = e.clientX, y = e.clientY, ecke = e.target.dataset.e, g = (v, u, o) => Math.min(o, Math.max(u, v));
  const weiter = v => {
    const dx = (v.clientX - x) / f.width, dy = (v.clientY - y) / f.height, n = [...a];
    if (ecke) { const i = +ecke[0] * 2, j = +ecke[1] * 2 + 1; n[i] = i ? g(a[2] + dx, a[0] + .08, 1) : g(a[0] + dx, 0, a[2] - .08); n[j] = j > 1 ? g(a[3] + dy, a[1] + .08, 1) : g(a[1] + dy, 0, a[3] - .08); }
    else { const mx = g(dx, -a[0], 1 - a[2]), my = g(dy, -a[1], 1 - a[3]); n[0] += mx; n[2] += mx; n[1] += my; n[3] += my; }
    b.box = n; r.style.cssText = `left:${n[0] * 100}%;top:${n[1] * 100}%;width:${(n[2] - n[0]) * 100}%;height:${(n[3] - n[1]) * 100}%`;
  };
  const ende = () => { removeEventListener('pointermove', weiter); removeEventListener('pointerup', ende); removeEventListener('pointercancel', ende); };
  addEventListener('pointermove', weiter); addEventListener('pointerup', ende); addEventListener('pointercancel', ende);
});
// Karte aus dem Regal in den Topf ziehen (Finger, Stift, Maus)
document.addEventListener('pointerdown', e => {
  gezogen = false;
  const k = e.target.closest('.regal .karte'); if (!k || e.button || e.target.closest('.topfplus')) return;
  const x0 = e.clientX, y0 = e.clientY; let geist = null;
  const ueber = v => { const r = $('#topf')?.getBoundingClientRect(); return r && v.clientX > r.left - 30 && v.clientX < r.right + 30 && v.clientY > r.top - 30 && v.clientY < r.bottom + 30; };
  const weiter = v => {
    if (!geist) { if (Math.hypot(v.clientX - x0, v.clientY - y0) < 10) return; geist = k.querySelector('.bild').cloneNode(true); geist.classList.add('geist'); document.body.append(geist); }
    geist.style.left = v.clientX + 'px'; geist.style.top = v.clientY + 'px'; $('#topf')?.classList.toggle('ziel', ueber(v));
    if (v.clientY < 70) scrollBy(0, -14);
  };
  const ende = v => { removeEventListener('pointermove', weiter); removeEventListener('pointerup', ende); removeEventListener('pointercancel', ende); if (!geist) return; geist.remove(); $('#topf')?.classList.remove('ziel'); if (v.type === 'pointerup') { gezogen = true; setTimeout(() => gezogen = false, 50); if (ueber(v)) inTopf(k.dataset.r, true); } };
  addEventListener('pointermove', weiter); addEventListener('pointerup', ende); addEventListener('pointercancel', ende);
});
document.addEventListener('dragstart', e => { if (e.target.closest?.('.karte')) e.preventDefault(); });
// Dateien, Text und Links direkt auf die Seite werfen oder einfügen
document.addEventListener('dragover', e => { e.preventDefault(); $('#topf')?.classList.add('ziel'); });
document.addEventListener('dragleave', e => { if (!e.relatedTarget) $('#topf')?.classList.remove('ziel'); });
const nimmAn = (dt, ziel) => {
  const f = [...dt.files], t = dt.getData('text/uri-list') || dt.getData('text/plain');
  dateiZiel = V.blatt?.art === 'pruefen' ? 'titel' : V.blatt?.art === 'kuehl' ? 'kuehl' : V.blatt?.art === 'stapelfotos' ? 'stapel' : V.blatt?.art === 'empfangen' ? 'qr' : 'lesen';
  const paket = f.find(x => /\.json$/i.test(x.name)); if (paket) return empfangeDatei(paket).catch(x => meldung(fehlerText(x)));
  if (f.length) nimmBilder(f, ziel); else if (t.trim().length > 12) { V.rohtext = t; zeigeBlatt({ art: 'text', ziel }); }
};
document.addEventListener('drop', e => { e.preventDefault(); $('#topf')?.classList.remove('ziel'); nimmAn(e.dataTransfer, V.ansicht === 'topf' ? 'topf' : undefined); });
document.addEventListener('paste', e => { if (e.target.closest('input,textarea') && !e.clipboardData.files.length) return; e.preventDefault(); nimmAn(e.clipboardData, V.ansicht === 'topf' ? 'topf' : undefined); });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (ANSICHTEN[h] && h !== V.ansicht) { V.ansicht = h; zeichne(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.bereit) widgetSpaeter(300); });

// Offenen Entwurf über ein Neuladen retten
const merke = () => window.claude?.hot?.snapshot?.(() => ({ ansicht: V.ansicht, rohtext: V.rohtext, blatt: V.blatt?.art === 'pruefen' ? { art: 'pruefen', ziel: V.blatt.ziel, d: V.blatt.d } : V.blatt?.art === 'text' ? { art: 'text', ziel: V.blatt.ziel } : V.blatt?.art === 'kochen' ? { ...V.blatt } : null }));
async function start(alt = {}) {
  const h = location.hash.slice(1); V.ansicht = ANSICHTEN[h] ? h : ANSICHTEN[alt?.ansicht] ? alt.ansicht : 'kochbuch'; V.rohtext = alt?.rohtext || ''; merke();
  try { await ladeKatalog(); } catch { meldung('Zutatenfotos fehlen gerade. Alles andere geht.'); }
  ladeNaehr().then(() => S.bereit && zeichne()).catch(() => {}); Diktat.start();
  let erst = true;
  const langsam = setTimeout(() => { if (!S.bereit) $('#main').innerHTML = '<p class="lade">Dein Kochbuch antwortet noch nicht. Ich warte weiter …</p>'; }, 10000);
  await Speicher.start(() => {
    zeichne();
    if (S.bereit && erst) { erst = false; clearTimeout(langsam); if (alt?.blatt && Blaetter[alt.blatt.art]) zeigeBlatt(alt.blatt); widgetSpaeter(300); }
    else if (V.blatt && ['posten', 'laden', 'profil', 'planwer'].includes(V.blatt.art)) blattNeu();
  });
}
if (window.claude?.hot?.ready) window.claude.hot.ready(d => { start(d || {}); }); else start(window.claude?.hot?.data ?? {});
