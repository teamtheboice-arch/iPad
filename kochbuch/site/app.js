// Oberfläche. Ansichten sind Funktionen, die HTML liefern; Klicks laufen über data-a="aktion:wert".
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ic = n => `<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const neuId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const tagIso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const mz = (n, e, m) => `${n} ${n === 1 ? e : m}`;

const V = { ansicht: 'kochbuch', suche: '', filter: '', fokus: false, blatt: null, live: null, trello: '' };
const ANSICHTEN = { kochbuch: ['Kochbuch', 'books'], topf: ['Topf', 'cooking-pot'], einkauf: ['Einkauf', 'shopping-cart'], woche: ['Woche', 'calendar-dots'] };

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
function kachel(key, gang = 'sonst') {
  const k = KAT.map[key];
  if (k && k.bild >= 0) return `<span class="kachel" style="background-size:${KAT.spalten * 100}% ${KAT.zeilen * 100}%;background-position:${k.bild % KAT.spalten / (KAT.spalten - 1) * 100}% ${Math.floor(k.bild / KAT.spalten) / (KAT.zeilen - 1) * 100}%"></span>`;
  const g = GAENGE[k?.gang || gang] || GAENGE.sonst;
  return `<span class="ersatz" style="background:${g[2]}">${ic(g[1])}</span>`;
}
function bild(r, n = 4) {
  if (r.bild) return `<img src="/_blob/${encodeURIComponent(r.bild)}" alt="" loading="lazy">`;
  const zs = [...r.zutaten].sort((a, b) => ((KAT.map[b.key]?.bild ?? -1) >= 0 && !KAT.map[b.key].vorrat) - ((KAT.map[a.key]?.bild ?? -1) >= 0 && !KAT.map[a.key].vorrat)).slice(0, n);
  while (zs.length < n) zs.push({});
  const f = [...r.id + r.titel].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7) % 5;
  return `<span class="collage" style="--f:${['#FFD24A', '#2F56CF', '#E8593F', '#3C9A4C', '#8A5CC2'][f]}">${zs.map(z => kachel(z.key, z.gang)).join('')}</span>`;
}
const fakten = r => `<div class="fakten">${r.zeit ? `<span>${ic('clock')}${r.zeit} Min</span>` : ''}<span title="${ENERGIE[r.energie]?.[0] || ''}">${ic(ENERGIE[r.energie]?.[1] || 'battery-medium')}${ENERGIE[r.energie]?.[0] || ''}</span></div>`;
function karte(r) {
  const drin = topf()[r.id];
  return `<article class="karte ${drin ? 'drin' : ''}" data-r="${esc(r.id)}"><button class="auf" data-a="rezept:${esc(r.id)}"><span class="bild">${bild(r)}</span><h3>${esc(r.titel)}</h3>${fakten(r)}</button>
  ${r.fav ? `<span class="herz" title="Liebling">${ic('heart.voll')}</span>` : ''}<button class="topfplus ${drin ? 'drin' : ''}" data-a="topf:${esc(r.id)}" aria-label="${esc(r.titel)} ${drin ? 'aus dem Topf nehmen' : 'in den Topf'}">${ic(drin ? 'check' : 'cooking-pot')}</button></article>`;
}
function topfBild(teile, schrift, ziel = true) {
  return `<div class="topf" ${ziel ? 'id="topf"' : ''}><svg viewBox="0 0 430 330" aria-hidden="true"><ellipse cx="215" cy="142" rx="158" ry="26" fill="#0c1a52"/></svg>
  <div class="inhalt">${teile.map(t => kachel(t.key, t.gang)).join('')}</div>
  <svg viewBox="0 0 430 330" aria-hidden="true"><path d="M58 176H30a18 18 0 0 0 0 48h30M372 176h28a18 18 0 0 1 0 48h-30" fill="none" style="stroke:var(--griff)" stroke-width="17" stroke-linecap="round"/>
  <path d="M55 142c4 24 72 32 160 32s156-8 160-32l-9 142c-2 25-19 38-44 38H108c-25 0-42-13-44-38Z" fill="#1f3fa8"/><path d="M55 142c4 24 72 32 160 32s156-8 160-32l-1 17c-6 23-73 31-159 31S62 182 56 159Z" fill="#fff"/>
  <path d="M84 214l4 62c1 11 6 17 14 19" fill="none" stroke="#7f9bf2" stroke-width="9" stroke-linecap="round"/></svg>
  <div class="schrift">${schrift}</div></div>`;
}
const WEGE = [['foto', 'camera', 'Foto vom Rezept', 'Buchseite, Screenshot, Zettel'], ['foto', 'fork-knife', 'Foto nur vom Gericht', 'Claude erkennt es und schreibt das Rezept'], ['text', 'article', 'Artikel oder Link', 'Text einfügen oder Adresse'], ['hand', 'pencil-simple', 'Selbst eintragen', 'Ohne Claude']];
const wege = () => `<div class="wege">${WEGE.map(([a, i, t, u], n) => `<button class="weg ${n ? '' : 'gelb'}" data-a="neu:${a}">${ic(i)}<span><b>${t}</b><span class="leise klein">${u}</span></span></button>`).join('')}</div>`;

// ---------- Ansichten ----------
const Seiten = {
  kochbuch() {
    const rs = alle();
    if (!rs.length) return `<div class="seite"><div class="kopf"><h1>Mein Kochbuch</h1><button class="rund" data-a="mehr" aria-label="Einstellungen">${ic('gear')}</button></div>
      <div class="leer"><div>${topfBild(['tomate', 'karotte', 'spaghetti', 'brokkoli'].map(key => ({ key })), 'Wirf dein erstes<br>Rezept rein', false)}</div>${wege()}</div>
      <p style="margin-top:22px"><button class="btn breit" data-a="starter">${ic('books')}Mit 3 Beispielrezepten starten</button></p></div>`;
    return `<div class="seite"><div class="kopf"><h1>Mein Kochbuch</h1><div class="reihe" style="flex-wrap:nowrap"><button class="btn haupt" data-a="neu">${ic('plus')}Rezept</button><button class="rund" data-a="mehr" aria-label="Einstellungen">${ic('gear')}</button></div></div>
      <div class="suche">${ic('magnifying-glass')}<input id="suche" type="search" placeholder="Gericht oder Zutat suchen" aria-label="Suchen" value="${esc(V.suche)}"></div>
      <div class="chips" id="chips">${chips(rs)}</div><div id="treffer">${treffer()}</div></div>`;
  },
  topf() {
    const drin = imTopf(), posten = rechneZusammen(drin, new Set(einst().vorrat)), kauf = posten.filter(p => !p.da), rs = alle();
    const teile = [...kauf].sort((a, b) => ((KAT.map[b.key]?.bild ?? -1) >= 0) - ((KAT.map[a.key]?.bild ?? -1) >= 0)).slice(0, 6);
    return `<div class="topfseite"><div class="topfbuehne"><div class="kopf" style="margin:0"><h1>Was kommt in den Topf?</h1></div>
      ${topfBild(teile, drin.length ? `${mz(kauf.length, 'Zutat', 'Zutaten')} zum Einkaufen` : 'Zieh Rezepte hier rein')}
      <div class="imtopf">${drin.map(({ rezept: r, portionen }) => `<div class="posten"><button class="bild" data-a="rezept:${esc(r.id)}" aria-label="${esc(r.titel)} ansehen">${bild(r)}</button><div><h3>${esc(r.titel)}</h3><button class="klein leise" style="min-height:32px;text-decoration:underline" data-a="topf:${esc(r.id)}">rausnehmen</button></div>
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
      ${da.length ? `<details class="da" id="da" ${V.daAuf ? 'open' : ''}><summary>Hast du bestimmt schon (${da.length})</summary>${da.map(p => `<div class="item"><span class="foto">${kachel(p.key, p.gang)}</span><div><span class="name">${esc(p.name)}</span><span class="menge">${esc(mengeText(p))}</span></div><button class="btn" data-a="brauch:${esc(p.id)}">Fehlt mir</button></div>`).join('')}</details>` : ''}
      <button class="btn ${e.widget ? '' : 'blau'} breit" style="margin-top:22px" data-a="widget" ${V.trello.startsWith('…') ? 'disabled' : ''}>${ic('device-mobile')}${esc(V.trello || (e.widget ? 'Mit Widget verbunden. Jetzt abgleichen' : 'Liste ans Widget schicken (über Trello)'))}</button>
      <p class="klein leise" style="margin-top:20px">Die Fotos zeigen echte Beispielprodukte zum Wiedererkennen. Was der Laden führt, kommt aus der Live-Suche und ist keine Bestandsgarantie. Fotos: Open Food Facts, CC BY-SA.</p></div>`;
  },
  woche() {
    const w = S.stand.woche?.tage || {}, tage = [...Array(7)].map((_, i) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
    const n = tage.reduce((s, d) => s + (w[tagIso(d)] || []).filter(id => S.rezepte.has(id)).length, 0);
    return `<div class="seite"><div class="kopf"><h1>Meine Woche</h1></div><div class="tage">${tage.map((d, i) => { const t = tagIso(d); return `<div class="tag ${i ? '' : 'heute'}"><time datetime="${t}"><small>${i ? d.toLocaleDateString('de-DE', { weekday: 'short' }) : 'Heute'}</small>${d.getDate()}.</time><div class="plaetze">
      ${(w[t] || []).map(id => S.rezepte.get(id)).filter(Boolean).map(r => `<div class="platz"><button class="auf" data-a="rezept:${esc(r.id)}"><span class="bild">${bild(r)}</span>${esc(r.titel)}</button><button class="weg-x" data-a="ausplanen:${t}:${esc(r.id)}" aria-label="${esc(r.titel)} entfernen">${ic('x')}</button></div>`).join('')}
      <button class="platz neu" data-a="planen:${t}" aria-label="Rezept für ${d.toLocaleDateString('de-DE', { weekday: 'long' })} wählen">${ic('plus')}</button></div></div>`; }).join('')}</div>
      <button class="btn haupt gross breit" style="margin-top:18px" data-a="wochetopf" ${n ? '' : 'disabled'}>${ic('cooking-pot')}${n ? `${mz(n, 'Gericht', 'Gerichte')} in den Topf` : 'Tippe auf ein Plus und plane los'}</button></div>`;
  },
};
const plusForm = () => `<form class="reihe" data-f="plus" style="flex-wrap:nowrap"><input id="plus" name="t" placeholder="Noch was? z. B. 2 l Milch" aria-label="Selbst etwas hinzufügen" autocomplete="off"><button class="btn" aria-label="Hinzufügen">${ic('plus')}</button></form>`;
function chips(rs) {
  const tags = [...new Set(rs.flatMap(r => r.tags || []))].slice(0, 12);
  const c = (f, i, t) => `<button class="chip" data-a="filter:${esc(f)}" aria-pressed="${V.filter === f}">${i ? ic(i) : ''}${esc(t)}</button>`;
  return `<button class="chip" data-a="zufall" style="background:var(--dotter);color:#14235a">${ic('shuffle')}Entscheide für mich</button>` + c('e1', 'battery-low', 'Akku leer') + c('schnell', 'clock', 'Bis 25 Min') + (rs.some(r => r.fav) ? c('fav', 'heart', 'Lieblinge') : '') + tags.map(t => c('#' + t, '', t)).join('');
}
function gefiltert() {
  const q = V.suche.toLowerCase().trim().split(/\s+/).filter(Boolean), f = V.filter;
  return alle().filter(r => (!f || (f === 'e1' ? r.energie === 1 : f === 'schnell' ? r.zeit && r.zeit <= 25 : f === 'fav' ? r.fav : (r.tags || []).includes(f.slice(1))))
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
const zeile = p => `<div class="item ${p.done ? 'done' : ''}"><button class="foto" data-a="posten:${esc(p.id)}" aria-label="Mehr zu ${esc(p.name)}">${kachel(p.key, p.gang)}</button><div><button class="name" data-a="posten:${esc(p.id)}">${esc(p.name)}</button><span class="menge">${esc(mengeText(p))}</span>${arten(p)}${liveZeile(p)}</div><button class="haken" data-a="haken:${esc(p.id)}" role="checkbox" aria-checked="${!!p.done}" aria-label="${esc(p.name)}">${ic('check')}</button></div>`;
function fokusSeite(k, fertig) {
  const offen = k.filter(p => !p.done), p = offen.find(x => !V.spaeter?.includes(x.id)) || offen[0];
  if (!p) return `<div class="seite"><div class="fokus">${topfBild(k.slice(0, 5), 'Alles im Korb', false)}<h2>Geschafft</h2><button class="btn haupt gross" data-a="fokusaus">Zur Liste</button></div></div>`;
  return `<div class="seite"><div class="kopf"><h3>${GAENGE[p.gang][0]}</h3><button class="btn" data-a="fokusaus">Ganze Liste</button></div><div class="balken"><i style="width:${fertig / k.length * 100}%"></i></div>
    <div class="fokus"><span class="foto">${kachel(p.key, p.gang)}</span><h2>${esc(p.name)}</h2><span class="menge">${esc(mengeText(p))}</span>${arten(p)}${liveZeile(p)}
    <button class="btn haupt gross breit" data-a="haken:${esc(p.id)}">${ic('check')}Im Korb</button><div class="reihe"><button class="btn" data-a="spaeter:${esc(p.id)}">Später</button><button class="btn" data-a="hab:${esc(p.id)}">Hab ich schon</button></div><p class="leise">Noch ${offen.length}</p></div></div>`;
}

// ---------- Fenster ----------
const Blaetter = {
  neu: () => ['Neues Rezept', wege(), 1],
  text: b => ['Artikel oder Link', `<form data-f="text" class="fi" style="padding:0"><label>Rezepttext, Artikel oder Adresse einfügen<textarea id="rohtext" name="t" rows="9" required placeholder="https://… oder den ganzen Text">${esc(V.rohtext)}</textarea></label><p class="klein leise">Ganzer Text klappt am genauesten. Bei einem Link sucht Claude das Rezept im Netz.</p><button class="btn haupt gross">${ic('article')}Rezept auslesen</button></form>`, 1],
  bilder: b => ['Fotos', `<div class="vorschau">${b.urls.map(u => `<img src="${u}" alt="Ausgewähltes Foto">`).join('')}</div><p>Gehören mehrere Fotos zu einem Rezept, liest Claude sie zusammen.</p><button class="btn haupt gross" data-a="lesen">Rezept auslesen</button><button class="btn" data-a="mehrfotos">${ic('plus')}Noch ein Foto</button><p class="klein leise">Alles drauf? Zutaten, jeder Schritt und auch die Rückseite.</p>`, 1],
  warte: b => ['', `<div class="warte">${topfBild(['tomate', 'zwiebel', 'karotte'].map(key => ({ key })), '', false)}<h2>${esc(b.text)}</h2><ol class="stufen">${['Wort für Wort abschreiben', 'Mit dem Original vergleichen, Schritte ordnen', 'Lücken schließen, falls nötig'].map((t, i) => `<li class="${i + 1 < b.n ? 'fertig' : i + 1 === b.n ? 'jetzt' : ''}">${i + 1 < b.n ? ic('check') : ''}<span>${t}</span></li>`).join('')}</ol><p class="leise">Gründlich dauert es etwa 1 bis 3 Minuten.</p><button class="btn" data-a="abbruch">Abbrechen</button></div>`, 1],
  fehler: b => ['Das ging nicht', `<div class="hinweis">${ic('warning')}<div>${esc(b.text)}</div></div><button class="btn haupt gross" data-a="${b.nochmal ? 'lesen' : 'neu:text'}">Noch mal versuchen</button><button class="btn" data-a="neu:hand">Selbst eintragen</button>`, 1],
  pruefen(b) {
    const d = b.d;
    return [d.id ? 'Rezept bearbeiten' : 'Passt das so?', `${pruefKarte(b)}
      ${b.url || d.bild ? `<div class="held"><img src="${b.url || '/_blob/' + encodeURIComponent(d.bild)}" alt="Foto zum Rezept"></div>` : ''}<button class="btn" data-a="rezeptfoto">${ic('image')}${b.url || d.bild ? 'Anderes Foto' : 'Foto vom Gericht dazu'}</button>
      <label>Name<input id="d-titel" data-d="titel" value="${esc(d.titel)}" placeholder="Wie heißt es?"></label>
      <div class="zwei"><label>Portionen<input id="d-port" data-d="portionen" inputmode="numeric" value="${esc(d.portionen)}"></label><label>Minuten<input id="d-zeit" data-d="zeit" inputmode="numeric" value="${esc(d.zeit ?? '')}"></label></div>
      <div><b>Geht auch bei welchem Akkustand?</b><div class="reihe" style="margin-top:6px">${[1, 2, 3].map(n => `<button class="chip" data-a="energie:${n}" aria-pressed="${d.energie === n}">${ic(ENERGIE[n][1])}${ENERGIE[n][0]}</button>`).join('')}</div></div>
      <div><h3 style="margin-bottom:8px">Zutaten</h3>${d.zutaten.map((z, i) => `${z.teil && z.teil !== d.zutaten[i - 1]?.teil ? `<h4 class="teil">${esc(z.teil)}</h4>` : ''}<div class="zz"><input id="z${i}m" data-d="zutaten.${i}.menge" inputmode="decimal" value="${z.menge ? esc(typeof z.menge === 'number' ? zeigeZahl(z.menge) : z.menge) : ''}" aria-label="Menge ${i + 1}" placeholder="Menge"><input id="z${i}e" data-d="zutaten.${i}.einheit" value="${esc(z.einheit)}" aria-label="Einheit ${i + 1}" placeholder="g, EL"><input id="z${i}n" data-d="zutaten.${i}.name" value="${esc(z.name)}" aria-label="Zutat ${i + 1}" placeholder="Zutat"><button data-a="zweg:${i}" aria-label="Zutat ${i + 1} entfernen">${ic('x')}</button></div>`).join('')}<button class="btn" data-a="zplus">${ic('plus')}Zutat</button></div>
      <label>Schritte, jeder in einer eigenen Zeile<textarea id="d-schritte" data-d="schritte" rows="14">${esc(d.schritte.join('\n'))}</textarea></label>
      <label>Schlagworte, mit Komma getrennt<input id="d-tags" data-d="tags" value="${esc(d.tags.join(', '))}" placeholder="schnell, Ofen, Lieblingsessen"></label>
      <button class="btn haupt gross" data-a="speichern">${ic('check')}Ins Kochbuch${b.ziel === 'topf' ? ' und in den Topf' : ''}</button>`];
  },
  rezept(b) {
    const r = S.rezepte.get(b.id); if (!r) return ['Rezept', '<p>Dieses Rezept gibt es nicht mehr.</p>', 1];
    const n = b.portionen || topf()[r.id] || r.portionen, f = n / r.portionen, drin = topf()[r.id];
    return [r.titel, `<div class="held">${bild(r)}</div>${fakten(r)}${r.geschaetzt ? `<p class="klein leise">Von Claude geschätzt. Du kannst es jederzeit bearbeiten.</p>` : ''}
      <button class="btn haupt gross" data-a="kochen:${esc(r.id)}">${ic('play')}Jetzt kochen</button>
      <div class="reihe"><button class="btn" style="flex:1" data-a="topf:${esc(r.id)}">${ic(drin ? 'check' : 'cooking-pot')}${drin ? 'Im Topf' : 'In den Topf'}</button><button class="btn" style="flex:1" data-a="fav:${esc(r.id)}" aria-pressed="${!!r.fav}">${ic(r.fav ? 'heart.voll' : 'heart')}Liebling</button></div>
      <div class="kopf" style="margin:0"><h3>Zutaten</h3><div class="stepper"><button class="rund" data-a="rp:-1" aria-label="Weniger Portionen" ${n < 2 ? 'disabled' : ''}>${ic('minus')}</button><b>${n}</b>${ic('users')}<button class="rund" data-a="rp:1" aria-label="Mehr Portionen">${ic('plus')}</button></div></div>
      <div class="zl">${r.zutaten.map((z, i) => `${z.teil && z.teil !== r.zutaten[i - 1]?.teil ? `<h4 class="teil">${esc(z.teil)}</h4>` : ''}<div>${kachel(z.key, z.gang)}<span><b>${esc(zeigeMenge(zahl(z.menge) && zahl(z.menge) * f, einheit(z.einheit)))}</b> ${esc(z.name)}</span></div>`).join('')}</div>
      <h3>So geht’s</h3><ol class="schritte">${r.schritte.map(s => `<li><span>${esc(s)}${brauch(r, s, f)}</span></li>`).join('') || '<p class="leise">Noch keine Schritte.</p>'}</ol>
      ${r.tipps?.length ? `<h3>Tipps</h3><ul class="tipps">${r.tipps.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${original(r.original)}
      <label>Meine Notiz<textarea id="notiz" data-notiz="${esc(r.id)}" rows="3" placeholder="Nächstes Mal mehr Knoblauch …">${esc(r.notiz)}</textarea></label>
      ${r.gekocht ? `<p class="leise">Schon ${r.gekocht}× gekocht</p>` : ''}${/^https:\/\//.test(r.quelle || '') ? `<p><a href="${esc(r.quelle)}" target="_blank" rel="noopener">Zur Quelle</a></p>` : ''}
      <div class="reihe"><button class="btn" data-a="bearbeiten:${esc(r.id)}">${ic('pencil-simple')}Bearbeiten</button><button class="btn" data-a="loeschen:${esc(r.id)}">${ic('trash')}Löschen</button></div>`];
  },
  kochen(b) {
    const r = S.rezepte.get(b.id); if (!r) return ['', '', 1];
    const s = r.schritte, i = b.i, f = (topf()[r.id] || r.portionen) / r.portionen;
    if (i >= s.length) return [r.titel, `<div class="koch"><div class="text" style="text-align:center;justify-items:center">${topfBild(r.zutaten.slice(0, 5), 'Guten Appetit', false)}</div><button class="btn haupt gross" data-a="gekocht:${esc(r.id)}">${ic('check')}Gekocht</button><button class="btn" data-a="schritt:-1">Zurück</button></div>`];
    const dauer = minuten(s[i]);
    return [r.titel, `<div class="koch"><div class="punkte" aria-label="Schritt ${i + 1} von ${s.length}">${s.map((_, n) => `<i class="${n <= i ? 'an' : ''}"></i>`).join('')}</div>
      <div class="text"><span>${esc(s[i])}</span>${brauch(r, s[i], f)}
      ${dauer ? `<button class="btn blau gross" style="justify-self:start" data-a="uhr:${dauer}">${ic('timer')}Timer ${dauer} Min</button>` : ''}</div>
      <div class="reihe" style="flex-wrap:nowrap"><button class="btn gross" data-a="schritt:-1" aria-label="Schritt zurück" ${i ? '' : 'disabled'}>${ic('caret-left')}</button><button class="btn haupt gross breit" data-a="schritt:1">${i + 1 < s.length ? 'Erledigt, weiter' : 'Letzter Schritt erledigt'}</button></div></div>`];
  },
  zufall(b) {
    const r = S.rezepte.get(b.id);
    return ['Heute gibt es', r ? `<div class="held">${bild(r)}</div><h2>${esc(r.titel)}</h2>${fakten(r)}<button class="btn haupt gross" data-a="zufallja:${esc(r.id)}">${ic('check')}Ja, das wird’s</button><button class="btn" data-a="zufall">${ic('shuffle')}Was anderes</button>` : '<p>Dazu passt gerade kein Rezept. Nimm den Filter raus.</p>', 1];
  },
  laden: () => ['Wo kaufst du ein?', `<div class="reihe">${LAEDEN.map(l => `<button class="btn ${einst().laden === l ? 'blau' : ''}" data-a="ladenwahl:${esc(l)}">${esc(l)}</button>`).join('')}</div><form data-f="laden" class="reihe" style="flex-wrap:nowrap"><input id="ladenfrei" name="t" aria-label="Anderer Laden" placeholder="Anderer Laden, gern mit Stadt" value="${LAEDEN.includes(einst().laden) ? '' : esc(einst().laden)}"><button class="btn">Nehmen</button></form>`, 1],
  posten(b) {
    const p = liste().find(x => x.id === b.id); if (!p) return ['', '', 1]; const k = KAT.map[p.key];
    return [p.name, `<div style="width:min(100%,230px);margin:auto">${kachel(p.key, p.gang)}</div><p style="text-align:center"><b>${esc(mengeText(p))}</b>${p.von?.length ? `<br><span class="leise">für ${esc(p.von.join(', '))}</span>` : ''}</p>${liveZeile(p)}
      <button class="btn" data-a="liveeins:${esc(p.id)}">${ic('globe')}Bei ${esc(einst().laden)} neu suchen</button><button class="btn" data-a="hab:${esc(p.id)}">${ic('house')}Hab ich schon</button><button class="btn" data-a="immer:${esc(p.id)}">Hab ich immer da, nicht mehr fragen</button><button class="btn" data-a="postenweg:${esc(p.id)}">${ic('trash')}Von der Liste nehmen</button>
      ${k?.code ? `<p class="klein leise">Beispielfoto: <a href="https://world.openfoodfacts.org/product/${esc(k.code)}" target="_blank" rel="noopener">Open Food Facts</a>, CC BY-SA</p>` : ''}`, 1];
  },
  listemehr: () => ['Einkaufsliste', `<button class="btn" data-a="kopieren">${ic('copy')}Als Text kopieren</button><button class="btn" data-a="aufraeumen">${ic('check')}Erledigtes entfernen</button><button class="btn" data-a="listeleer">${ic('trash')}Liste leeren</button>`, 1],
  planen: b => ['Was gibt es dann?', `<div class="gitter" style="margin:0">${alle().map(r => `<button data-a="einplanen:${b.tag}:${esc(r.id)}" class="karte" style="text-align:left"><span class="bild">${bild(r)}</span><h3>${esc(r.titel)}</h3>${fakten(r)}</button>`).join('') || '<p>Dein Kochbuch ist noch leer.</p>'}</div>`],
  mehr: () => ['Einstellungen', `<div><h3>Immer im Haus</h3><p class="klein leise">Landet nie auf der Einkaufsliste.</p><div class="reihe" style="margin-top:8px">${einst().vorrat.filter(v => v[0] !== '-').map(v => `<button class="chip" data-a="vorratweg:${esc(v)}" aria-label="${esc(KAT.map[v]?.name || v)} nicht mehr immer da">${esc(KAT.map[v]?.name || v.replace(/^x-/, ''))}${ic('x')}</button>`).join('') || '<span class="leise">Noch nichts gemerkt. Tippe in der Liste auf ein Produkt.</span>'}</div></div>
      <div><h3>Sicherung</h3><div class="reihe" style="margin-top:8px"><button class="btn" data-a="sichern">${ic('download-simple')}Kochbuch sichern</button><button class="btn" data-a="einspielen">${ic('upload-simple')}Sicherung einspielen</button></div><p class="klein leise" style="margin-top:8px">Rezepte als Datei, ohne die Bilder.</p></div>
      <p class="leise klein">${S.modus === 'db' ? 'Alles wird privat in dieser App gespeichert und ist auf all deinen Geräten gleich.' : 'Gespeichert wird gerade nur in diesem Browser.'}</p>`, 1],
};
// Mengen zu einem Schritt, passend zu den Portionen. Kommt eine Zutat öfter vor, ist es die Gesamtmenge.
function brauch(r, s, f) {
  const z = zutatenFuer(r, s), oft = x => r.schritte.filter(t => zutatenFuer(r, t).includes(x)).length > 1;
  const fest = Math.abs(f - 1) > .01 && /\d\s*(g|kg|ml|l|EL|TL)\b/.test(s);
  return (z.length ? `<div class="brauch">${z.map(x => { const m = zeigeMenge(zahl(x.menge) && zahl(x.menge) * f, einheit(x.einheit)); return `<span>${kachel(x.key, x.gang)}${m ? `<b>${esc(m)}</b> ` : ''}${esc(x.name)}${m && oft(x) ? ' <small>insgesamt</small>' : ''}</span>`; }).join('')}</div>` : '') + (fest ? `<small class="leise">Mengen im Satz gelten für ${mz(r.portionen, 'Portion', 'Portionen')}.</small>` : '');
}
const original = (o, urls) => o && (o.zutaten.length || o.schritte.length) ? `<details class="original"><summary>Original vergleichen</summary>${(urls || []).map(u => `<img src="${esc(u)}" alt="Foto vom Original">`).join('')}<h4>Zutaten</h4><ul>${o.zutaten.map(t => `<li>${esc(t)}</li>`).join('')}</ul><h4>Zubereitung</h4><p>${o.schritte.map(esc).join(' ')}</p></details>` : '';
// Ergebnis vom Nachzählen: grün = vollständig, gelb = bitte ansehen.
function pruefKarte(b) {
  const p = b.pruef, d = b.d, zeile = (ok, t) => `<li class="${ok ? 'gut' : 'schau'}">${ic(ok ? 'check' : 'warning')}<span>${t}</span></li>`;
  if (!p) return d.geschaetzt ? `<div class="hinweis">${ic('warning')}<div><b>Geschätzt.</b> Schau kurz über Mengen und Zutaten.</div></div>` : '';
  const gut = !p.frei && !p.abgeschnitten && !p.fragen.length;
  return `<section class="pruef"><h3>${gut ? 'Alles übernommen' : 'Bitte kurz ansehen'}</h3><ul>
    ${d.nurGericht ? zeile(0, '<b>Geschätzt.</b> Auf dem Foto ist nur das Gericht. Mengen und Schritte hat Claude abgeleitet.') : zeile(1, `<b>${p.z} von ${p.z}</b> Zutatenzeilen übernommen`) + (p.s ? zeile(1, `<b>${p.s} von ${p.s}</b> Sätzen übernommen, jetzt ${mz(d.schritte.length, 'kleiner Schritt', 'kleine Schritte')}`) : zeile(0, '<b>Zubereitung geschätzt.</b> Im Original war keine zu finden.'))}
    ${p.abgeschnitten ? zeile(0, p.link ? '<b>Der Link war nicht ganz lesbar.</b> Kopiere den Rezepttext rein, dann ist es vollständig.' : '<b>Da fehlt wohl ein Stück.</b> Das Original sieht abgeschnitten aus.') : ''}${p.fragen.map(t => zeile(0, esc(t))).join('')}</ul>
    ${p.abgeschnitten ? (p.link ? `<button class="btn" data-a="neu:text">${ic('article')}Text einfügen</button>` : b.urls ? `<button class="btn" data-a="mehrfotos">${ic('plus')}Foto vom Rest dazu</button>` : '') : ''}
    ${p.weitere.length ? `<p class="klein">Hier steht noch mehr. Stattdessen lesen:</p><div class="reihe">${p.weitere.map((t, i) => `<button class="chip" data-a="anderes:${i}">${esc(t)}</button>`).join('')}</div>` : ''}${original(d.original, b.urls)}</section>`;
}
function minuten(s) { // bei "8 bis 10 Minuten" der längere Wert
  const m = s.match(/(\d+(?:[.,]\d+)?\s*[½¼¾]?|[½¼¾])(?:\s*(?:-|–|bis)\s*(\d+(?:[.,]\d+)?\s*[½¼¾]?))?\s*(Min|Std|Stunde)(?:\S*\s+(?:und\s+)?(\d+)\s*Min)?/i);
  return m ? Math.min(1440, Math.round(zahl(m[2] || m[1]) * (/min/i.test(m[3]) ? 1 : 60) + (/min/i.test(m[3]) ? 0 : +m[4] || 0))) : 0;
}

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
  d.innerHTML = `<div class="fk"><h2>${esc(t)}</h2><button class="rund" data-a="zu" aria-label="Schließen">${ic('x')}</button></div>${b.art === 'kochen' ? h : `<div class="fi">${h}</div>`}`;
  if (!d.open) d.showModal();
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
    const { d, pruef } = await rezeptLesen({ ...quelle, wunsch, signal: lauf.signal, stufe: n => { if (!lauf.signal.aborted && V.blatt?.art === 'warte') { V.blatt.n = n; blattNeu(); } } });
    if (lauf.signal.aborted) return;
    // Das Foto wird nur beim Gericht zum Titelbild, nicht bei einer abfotografierten Textseite.
    const alsBild = foto && d.nurGericht;
    zeigeBlatt({ art: 'pruefen', d, pruef, ziel, urls: foto ? quelle.bilder.map(b => URL.createObjectURL(b)) : null, blob: alsBild ? foto : null, url: alsBild ? URL.createObjectURL(foto) : null });
  } catch (e) { if (!lauf.signal.aborted) zeigeBlatt({ art: 'fehler', text: fehlerText(e), nochmal: true, ziel }); }
}
async function nimmBilder(dateien, ziel) {
  const bs = [...dateien].filter(f => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name)).slice(0, 6);
  if (!bs.length) return meldung('Das ist kein Bild.');
  try {
    const neu = await Promise.all(bs.map(b => verkleinere(b)));
    if (dateiZiel === 'titel' && V.blatt?.art === 'pruefen') { V.blatt.blob = neu[0]; V.blatt.url = URL.createObjectURL(neu[0]); return blattNeu(); }
    quelle = { bilder: [...(dateiZiel === 'dazu' ? quelle.bilder : []), ...neu].slice(0, 6), text: '' };
    zeigeBlatt({ art: 'bilder', ziel, urls: quelle.bilder.map(b => URL.createObjectURL(b)) });
  } catch (e) { meldung(e.message); }
}
async function speichern(b, knopf) {
  const d = b.d; d.zutaten = d.zutaten.filter(z => z.name.trim());
  if (!d.titel.trim()) { $('#d-titel').focus(); return meldung('Gib dem Rezept noch einen Namen.'); }
  if (!d.zutaten.length) return meldung('Mindestens eine Zutat fehlt noch.');
  knopf.disabled = true;
  const alt = S.rezepte.get(d.id), r = { notiz: '', gekocht: 0, fav: false, bild: null, ...alt, ...saeubern(d), geschaetzt: !!d.geschaetzt, id: d.id || neuId(), erstellt: alt?.erstellt || Date.now() };
  if (b.blob) r.bild = await fotoSpeichern(b.blob) || r.bild;
  rezeptSpeichern(r);
  if (b.ziel === 'topf') { setTopf({ ...topf(), [r.id]: r.portionen }); V.ansicht = 'topf'; }
  zeigeBlatt(null); quelle = { bilder: [], text: '' }; V.rohtext = ''; zeichne(); meldung(b.ziel === 'topf' ? 'Gespeichert und im Topf.' : 'Ins Kochbuch gelegt.');
}
function listeMachen() {
  const neu = rechneZusammen(imTopf(), new Set(einst().vorrat)), alt = new Map(liste().map(p => [p.id, p]));
  for (const p of neu) { const a = alt.get(p.id); if (a && !a.manuell && a.menge === undefined && mengeText(a) === mengeText(p)) Object.assign(p, { done: a.done, da: a.da, tid: a.tid, sync: a.sync }); }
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
const widgetSpaeter = (ms = 1500) => { if (einst().widget) { clearTimeout(wz); wz = setTimeout(widget, ms); } };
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
  zu() { abbruch?.abort(); zeigeBlatt(null); },
  neu(a, ziel) {
    ziel ??= V.blatt?.ziel;
    if (!a) return zeigeBlatt({ art: 'neu', ziel });
    if (a === 'foto') { V.ziel = ziel; dateiZiel = 'lesen'; return $('#datei').click(); }
    if (a === 'text') return zeigeBlatt({ art: 'text', ziel });
    zeigeBlatt({ art: 'pruefen', ziel, d: { titel: '', portionen: 2, zeit: null, energie: 2, tags: [], zutaten: [...Array(3)].map(() => ({ menge: '', einheit: '', name: '', key: null })), schritte: [], geschaetzt: false } });
  },
  mehrfotos() { V.ziel = V.blatt.ziel; dateiZiel = 'dazu'; $('#datei').click(); },
  rezeptfoto() { dateiZiel = 'titel'; $('#datei').click(); },
  lesen() { auslesen(V.blatt?.ziel); }, anderes(i) { auslesen(V.blatt.ziel, V.blatt.pruef.weitere[i]); },
  abbruch() { abbruch?.abort(); zeigeBlatt(null); },
  starter() { STARTER.forEach((r, i) => rezeptSpeichern({ ...r, id: 'start-' + (i + 1), zutaten: r.zutaten.map(z => ({ ...z, gang: KAT.map[z.key]?.gang || 'sonst' })), notiz: '', gekocht: 0, fav: false, bild: null, geschaetzt: false, quelle: null, erstellt: Date.now() - i })); zeichne(); },
  filter(...t) { const f = t.slice(0, -1).filter(x => x !== undefined).join(':'); V.filter = V.filter === f ? '' : f; zeichne(); }, filterweg() { V.filter = V.suche = ''; zeichne(); $('#suche').value = ''; },
  zufall() { const l = gefiltert(), a = l.length > 1 ? l.filter(r => r.id !== V.blatt?.id) : l; zeigeBlatt({ art: 'zufall', id: a[Math.floor(Math.random() * a.length)]?.id }); },
  zufallja(id) { inTopf(id, true); zeigeBlatt({ art: 'rezept', id }); meldung('Liegt im Topf.'); },
  rezept: id => zeigeBlatt({ art: 'rezept', id }),
  topf(id) { inTopf(id); if (V.blatt) blattNeu(); },
  topfleer() { const alt = topf(); setTopf({}); zeichne(); meldung('Topf ist leer.', 'Zurückholen', () => { setTopf(alt); zeichne(); }); },
  port(id, d) { setTopf({ ...topf(), [id]: Math.min(100, Math.max(1, topf()[id] + +d)) }); zeichne(); },
  rp(d) { const r = S.rezepte.get(V.blatt.id), n = Math.min(100, Math.max(1, (V.blatt.portionen || topf()[r.id] || r.portionen) + +d)); V.blatt.portionen = n; if (topf()[r.id]) { setTopf({ ...topf(), [r.id]: n }); zeichne(); } blattNeu(); },
  fav(id) { const r = S.rezepte.get(id); rezeptSpeichern({ ...r, fav: !r.fav }); blattNeu(); zeichne(); },
  bearbeiten(id) { zeigeBlatt({ art: 'pruefen', d: JSON.parse(JSON.stringify(S.rezepte.get(id))) }); },
  loeschen(id) { const r = S.rezepte.get(id); if (topf()[id]) inTopf(id, false); rezeptSpeichernWeg(id); zeigeBlatt(null); zeichne(); meldung('Rezept gelöscht.', 'Zurückholen', () => { rezeptSpeichern(r); zeichne(); }); },
  energie(n) { V.blatt.d.energie = +n; blattNeu(); }, zplus() { V.blatt.d.zutaten.push({ menge: '', einheit: '', name: '', key: null }); blattNeu(); $(`#z${V.blatt.d.zutaten.length - 1}m`)?.focus(); }, zweg(i) { V.blatt.d.zutaten.splice(+i, 1); blattNeu(); },
  speichern(_, __, e) { speichern(V.blatt, e); },
  kochen(id) { zeigeBlatt({ art: 'kochen', id, i: 0 }); }, schritt(d) { V.blatt.i += +d; zeigeBlatt(V.blatt); tick(); },
  gekocht(id) { const r = S.rezepte.get(id); rezeptSpeichern({ ...r, gekocht: (r.gekocht || 0) + 1 }); if (topf()[id]) inTopf(id, false); zeigeBlatt(null); zeichne(); meldung('Stark. Guten Appetit!'); },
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
  wochetopf() { const w = S.stand.woche?.tage || {}, t = {}, bis = tagIso(new Date(Date.now() + 6 * 864e5)); for (const [d, ids] of Object.entries(w)) if (d >= tagIso() && d <= bis) for (const id of ids) if (S.rezepte.has(id)) t[id] = (t[id] || 0) + S.rezepte.get(id).portionen; setTopf({ ...topf(), ...t }); Tun.geh('topf'); },
  async sichern() { const d = await nutze('downloads'), data = JSON.stringify({ kochbuch: 1, rezepte: alle() }, null, 1); if (!d) return meldung('Sichern geht in dieser Ansicht nicht.'); try { await d.save({ filename: `kochbuch-${tagIso()}.json`, data }); } catch { meldung('Nicht gesichert. Versuch es noch mal.'); } },
  einspielen: () => $('#sicherung').click(),
};
const rezeptSpeichernWeg = id => Speicher.schreibe('recipes/' + id, null);
function listeWeg(neu, t) { const alt = liste(); setListe(neu); zeigeBlatt(null); zeichne(); widgetSpaeter(); meldung(t, 'Zurückholen', () => { setListe(alt); zeichne(); widgetSpaeter(); }); }
function plane(t, f) { const alt = S.stand.woche?.tage || {}, neu = {}, grenze = tagIso(new Date(Date.now() - 14 * 864e5)); for (const [d, v] of Object.entries(alt)) if (d >= grenze) neu[d] = v; neu[t] = f(neu[t] || []); standSpeichern('woche', { tage: neu }); zeichne(); }
function waehleLaden(l) { l = kurz(l, 40); if (!l) return; setEinst({ laden: l }); zeigeBlatt(null); zeichne(); if (kaufen().length) pruefeLive(); }

let gezogen = false;
document.addEventListener('click', e => {
  if (gezogen) { gezogen = false; e.preventDefault(); return; }
  if (e.target === $('#blatt')) { const r = e.target.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom) if (!['pruefen', 'text', 'kochen'].includes(V.blatt?.art)) Tun.zu(); return; }
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const [a, ...w] = b.dataset.a.split(':'); while (w.length < 2) w.push(undefined);
  Tun[a]?.(...w, b);
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target.dataset.f, t = e.target.elements.t?.value || '';
  if (f === 'plus' && t.trim()) { $('#plus').value = ''; plusPosten(' ' + t.trim()); $('#plus')?.focus({ preventScroll: true }); }
  if (f === 'laden') waehleLaden(t);
  if (f === 'text' && t.trim()) { V.rohtext = t; quelle = { bilder: [], text: t }; auslesen(V.blatt.ziel); }
});
let notizZeit;
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'suche') { V.suche = t.value; $('#treffer').innerHTML = treffer(); }
  if (t.id === 'rohtext') V.rohtext = t.value;
  if (t.dataset.d && V.blatt?.d) {
    const d = V.blatt.d, [k, i, f] = t.dataset.d.split('.');
    if (f) { const vor = zKey(d.zutaten[i]); d.zutaten[i][f] = t.value; if (f === 'name') for (const b of d.bezuege || []) b.z = b.z.map(x => x === vor ? zKey(d.zutaten[i]) : x); if (f === 'name') d.zutaten[i].key = findeKey(t.value); }
    else d[k] = k === 'schritte' ? t.value.split('\n').map(s => s.trim()).filter(Boolean) : k === 'tags' ? t.value.split(',').map(s => s.trim()).filter(Boolean) : t.value;
  }
  if (t.dataset.notiz) { clearTimeout(notizZeit); const id = t.dataset.notiz, v = t.value.slice(0, 2000); notizZeit = setTimeout(() => S.rezepte.has(id) && rezeptSpeichern({ ...S.rezepte.get(id), notiz: v }), 600); }
  merke();
});
document.addEventListener('toggle', e => { if (e.target.id === 'da') V.daAuf = e.target.open; }, true);
$('#datei').onchange = e => { nimmBilder(e.target.files, V.ziel); e.target.value = ''; };
$('#sicherung').onchange = async e => {
  try { const j = JSON.parse(await e.target.files[0].text()); if (!j.kochbuch || !Array.isArray(j.rezepte)) throw 0; let n = 0; for (const r of j.rezepte) if (/^[\w-]{1,40}$/.test(r?.id || '') && !S.rezepte.has(r.id)) { rezeptSpeichern({ ...saeubern(r), id: r.id, notiz: kurz(r.notiz, 2000), fav: !!r.fav, gekocht: Math.max(0, r.gekocht | 0), bild: typeof r.bild === 'string' ? r.bild : null, erstellt: +r.erstellt || Date.now() }); n++; } zeigeBlatt(null); zeichne(); meldung(`${mz(n, 'Rezept', 'Rezepte')} zurückgeholt.`); } catch { meldung('Das ist keine Kochbuch-Sicherung.'); }
  e.target.value = '';
};
$('#blatt').addEventListener('cancel', e => { e.preventDefault(); Tun.zu(); });
$('#blatt').addEventListener('close', () => { V.blatt = null; document.body.append($('#toast')); if ($('#uhren')) document.body.append($('#uhren')); });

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
  dateiZiel = V.blatt?.art === 'pruefen' ? 'titel' : 'lesen';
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
  let erst = true;
  const langsam = setTimeout(() => { if (!S.bereit) $('#main').innerHTML = '<p class="lade">Dein Kochbuch antwortet noch nicht. Ich warte weiter …</p>'; }, 10000);
  await Speicher.start(() => {
    zeichne();
    if (S.bereit && erst) { erst = false; clearTimeout(langsam); if (alt?.blatt && Blaetter[alt.blatt.art]) zeigeBlatt(alt.blatt); widgetSpaeter(300); }
    else if (V.blatt && ['posten', 'laden'].includes(V.blatt.art)) blattNeu();
  });
}
if (window.claude?.hot?.ready) window.claude.hot.ready(d => { start(d || {}); }); else start(window.claude?.hot?.data ?? {});
