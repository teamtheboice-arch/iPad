// Wochenplan: wer isst was, Ziele der Woche, automatisch füllen.
'use strict';
const NEBEN = /dessert|nachtisch|snack|süß|frühstück|breakfast|porridge|pudding|dip\b|pesto|soße|beilage|party|getränk|kuchen|gebäck/i, FRUEH = /frühstück|breakfast|porridge|bowl|müsli|granola/i;
const worte = r => [r.titel, ...(r.tags || [])].join(' ');
const hauptgericht = r => !NEBEN.test(worte(r)) && (naehr(r)?.kcal ?? 500) >= 200;
const wocheTage = () => [...Array(7)].map((_, i) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
const plan = () => S.stand.woche?.tage || {};
const planWer = (t, id) => S.stand.woche?.wer?.[t + '|' + id] || Object.fromEntries(esser().map(p => [p.id, 1]));
function setPlan(f) {
  const grenze = vorTagen(14), tage = Object.fromEntries(Object.entries(plan()).filter(([d]) => d >= grenze).map(([d, l]) => [d, [...l]])), wer = Object.fromEntries(Object.entries(S.stand.woche?.wer || {}).filter(([k]) => k.slice(0, 10) >= grenze));
  f(tage, wer); standSpeichern('woche', { tage, wer }); zeichne();
}
// Was ein Profil an einem Tag laut Plan isst.
function planTag(p, t) { const s = leerN(); let n = 0; for (const id of plan()[t] || []) { const r = S.rezepte.get(id), f = r && planWer(t, id)[p.id]; if (f) { plusN(s, naehr(r), f); n++; } } return { ...s, n }; }
const portionenFuer = (t, r) => esser().length > 1 || S.stand.woche?.wer?.[t + '|' + r.id] ? Math.max(1, Math.ceil(Object.values(planWer(t, r.id)).reduce((a, b) => a + b, 0))) : r.portionen;

function wocheZiel(p, bericht) {
  const tage = bericht ? [...Array(7)].map((_, i) => vorTagen(6 - i)) : wocheTage().map(tagIso), d = tage.map(t => bericht ? gegessen(p.id, t) : planTag(p, t)), da = d.filter(x => x.n);
  const soll = bericht ? { kcal: p.ziel.kcal, eiweiss: p.ziel.eiweiss } : sollTag(p); if (!da.length) return { tage, d, soll, da: 0 };
  const m = k => da.reduce((s, x) => s + x[k], 0) / da.length; return { tage, d, soll, da: da.length, kcal: m('kcal'), eiweiss: m('eiweiss') };
}
// Bestes Portionsmaß je geplantem Gericht, geteilt auf alle Gerichte des Tages.
function besterPlan(p) { const aus = []; for (const d of wocheTage()) { const t = tagIso(d), ids = (plan()[t] || []).filter(id => S.rezepte.has(id) && planWer(t, id)[p.id]), s = sollTag(p); for (const id of ids) { const g = besteGroesse(S.rezepte.get(id), p, { kcal: s.kcal / ids.length, eiweiss: s.eiweiss / ids.length }); if (g) aus.push([t, id, g.f]); } } return aus; }
const groessenAnders = p => besterPlan(p).some(([t, id, f]) => planWer(t, id)[p.id] !== f);
function mehrEiweiss(p) {
  const da = new Set(wocheTage().flatMap(d => plan()[tagIso(d)] || [])), r = alle().filter(r => !da.has(r.id) && naehr(r)).sort((a, b) => naehr(b).eiweiss / naehr(b).kcal - naehr(a).eiweiss / naehr(a).kcal)[0];
  return r ? `<button class="rang" data-a="rezept:${esc(r.id)}"><span class="bild">${bild(r)}</span><span><small>Mehr Eiweiß bringt</small><b>${esc(r.titel)}</b><small>${Math.round(naehr(r).eiweiss)} g je Portion</small></span></button>` : '';
}
function zielKarte(p, bericht) {
  const w = wocheZiel(p, bericht), fe = w.soll.eiweiss - (w.eiweiss || 0), fk = w.soll.kcal - (w.kcal || 0), max = Math.max(w.soll.kcal * 1.25, ...w.d.map(x => x.kcal));
  const satz = !w.da ? (bericht ? 'Noch nichts eingetragen.' : 'Noch nichts geplant.') : [fe > w.soll.eiweiss * .1 ? `Es fehlen etwa ${Math.round(fe)} g Eiweiß am Tag.` : 'Eiweiß passt.', fk > w.soll.kcal * .15 ? `Noch ${zK(fk)} kcal Platz am Tag.` : fk < -w.soll.kcal * .15 ? `Etwa ${zK(-fk)} kcal mehr als geplant.` : 'kcal passen.'].join(' ');
  const gut = w.da && fe <= w.soll.eiweiss * .1 && Math.abs(fk) <= w.soll.kcal * .15;
  return `<section class="wk zk"><div class="zkk">${kopf(p)}<div><b>${esc(p.name)}</b><small>${ZIELE[p.ziel.art][0]}${bericht ? '' : `, ${zK(w.soll.kcal)} kcal und ${Math.round(w.soll.eiweiss)} g Eiweiß am Tag aus dem Plan`}</small></div>${gut ? `<span class="okk">${ic('check')}</span>` : ''}</div>
    <div class="saeulen" role="img" aria-label="${esc(satz)}"><i class="ziellinie" style="bottom:${w.soll.kcal / max * 100}%"></i>${w.d.map((x, i) => `<span><i style="height:${x.kcal / max * 100}%;background:${esc(p.farbe)}"></i><small>${new Date(w.tage[i] + 'T12:00').toLocaleDateString('de-DE', { weekday: 'narrow' })}</small></span>`).join('')}</div>
    <p>${satz}</p>${w.da && !gut && !bericht ? (groessenAnders(p) ? `<button class="btn" data-a="groessen:${esc(p.id)}">${ic('sparkle')}Passende Portionen nehmen</button>` : fe > 0 ? mehrEiweiss(p) : '') : ''}</section>`;
}
// Welche Gerichte kommen allen Zielen am nächsten, und wer nimmt wie viel?
function fuerAlle(ps = esser().filter(hatZiel), l = alle().filter(hauptgericht)) {
  return l.map(r => { const g = ps.map(p => [p, besteGroesse(r, p)]); return g.some(x => !x[1]) ? null : { r, g, note: g.reduce((s, x) => s + x[1].note, 0) / (g.length || 1) + ((schnitt(r.id)?.s || 3) - 3) * .04 }; }).filter(Boolean).sort((a, b) => b.note - a.note);
}
const werChips = g => `<span class="wchips">${g.map(([p, f]) => `<span>${kopf(p)}${zeigF(f)}</span>`).join('')}</span>`;

function wocheSeite() {
  const w = plan(), tage = wocheTage(), es = esser(), zs = es.filter(hatZiel), ber = V.woche === 'bericht';
  const n = tage.reduce((s, d) => s + (w[tagIso(d)] || []).filter(id => S.rezepte.has(id)).length, 0), best = zs.length ? fuerAlle(zs).slice(0, 3) : [];
  return `<div class="seite"><div class="kopf"><h1>${es.length > 1 ? 'Unsere Woche' : 'Meine Woche'}</h1></div>
    ${zs.length ? `<div class="chips" style="margin-bottom:12px"><button class="chip" data-a="wocheart:" aria-pressed="${!ber}">${ic('calendar-dots')}Plan</button><button class="chip" data-a="wocheart:bericht" aria-pressed="${ber}">${ic('chart-bar')}Letzte 7 Tage</button></div>` : ''}
    ${ber && zs.length ? `<div class="zgitter">${zs.map(p => zielKarte(p, true)).join('')}</div><p class="klein leise">Zählt nur, was ihr eingetragen habt.</p></div>` : `
    <button class="btn blau gross breit" style="margin-bottom:14px" data-a="fuellen">${ic('sparkle')}Woche füllen lassen</button>
    <div class="tage">${tage.map((d, i) => { const t = tagIso(d); return `<div class="tag ${i ? '' : 'heute'}"><time datetime="${t}"><small>${i ? d.toLocaleDateString('de-DE', { weekday: 'short' }) : 'Heute'}</small>${d.getDate()}.</time><div class="plaetze">
      ${(w[t] || []).map(id => S.rezepte.get(id)).filter(Boolean).map(r => `<div class="platz"><button class="auf" data-a="rezept:${esc(r.id)}"><span class="bild">${bild(r)}</span><span>${esc(r.titel)}</span></button>${es.length > 1 ? `<button class="werauf" data-a="planwer:${t}:${esc(r.id)}" aria-label="Wer isst ${esc(r.titel)}?">${werChips(Object.entries(planWer(t, r.id)).map(([p, f]) => [S.profile.get(p), f]).filter(x => x[0]))}</button>` : ''}<button class="weg-x" data-a="ausplanen:${t}:${esc(r.id)}" aria-label="${esc(r.titel)} entfernen">${ic('x')}</button></div>`).join('')}
      <button class="platz neu" data-a="planen:${t}" aria-label="Rezept für ${d.toLocaleDateString('de-DE', { weekday: 'long' })} wählen">${ic('plus')}</button></div></div>`; }).join('')}</div>
    <button class="btn haupt gross breit" style="margin-top:18px" data-a="wochetopf" ${n ? '' : 'disabled'}>${ic('cooking-pot')}${n ? `${mz(n, 'Gericht', 'Gerichte')} in den Topf` : 'Tippe auf ein Plus und plane los'}</button>
    ${zs.length ? `<h2 style="margin:28px 0 12px">Ziele im Plan</h2><div class="zgitter">${zs.map(p => zielKarte(p)).join('')}</div>` : ''}
    ${best.length ? `<section class="wk"><h2>${zs.length > 1 ? 'Passt am besten für alle' : 'Passt am besten zum Ziel'}</h2>${best.map(x => `<div class="rang"><button class="auf" data-a="rezept:${esc(x.r.id)}"><span class="bild">${bild(x.r)}</span><span><b>${esc(x.r.titel)}</b>${werChips(x.g.map(([p, b]) => [p, b.f]))}</span></button><button class="rund" data-a="bestplan:${esc(x.r.id)}" aria-label="${esc(x.r.titel)} einplanen">${ic('plus')}</button></div>`).join('')}<p class="klein leise">Die Zahl am Kreis ist die Portion für die Person.</p></section>` : es.length ? `<p class="leise" style="margin-top:20px">Mit einem Ziel im Profil siehst du hier, ob der Plan dazu passt.</p>` : ''}</div>`}`;
}

// ---------- Woche füllen ----------
const FLEISCH = /fleisch|hack|hähnchen|huhn|hühner|pute|rind|schwein|speck|schinken|salami|wurst|lamm|ente/i, FISCH = /fisch|lachs|garnele|thunfisch|kabeljau|sardelle/i;
const allesText = r => (worte(r) + ' ' + r.zutaten.map(z => z.name + ' ' + (KAT.map[keyVon(z)]?.name || '')).join(' ')).toLowerCase();
// "Pasta, ohne Fisch, vegetarisch": jedes Wort ein Wunsch, "ohne" schließt aus.
function wunschNote(r, wunsch) {
  const t = allesText(r); let n = 0;
  for (const s of (wunsch || '').toLowerCase().split(/[,;.\n]| und /).map(x => x.trim()).filter(Boolean)) {
    const ohne = s.match(/^(?:ohne|kein\w*)\s+(.+)/), w = (ohne ? ohne[1] : s).replace(/^(mit|viel|mehr|gern|etwas)\s+/, ''), hat = w.startsWith('fleisch') ? FLEISCH.test(t) && !/veganes hack/.test(t) : w.startsWith('fisch') ? FISCH.test(t) : t.includes(w.replace(/(en|n|e|s)$/, ''));
    if (/^veg(etar|an)/.test(s)) { const v = !FLEISCH.test(t.replace(/veganes hack\w*|hühnerbrühe ersatz/g, '')) && !FISCH.test(t); if (!v) return -9; n += .1; continue; }
    if (ohne) { if (hat) return -9; } else n += hat ? .6 : 0;
  }
  return n;
}
function fuellListe(b) {
  const ps = [...b.wer].map(id => S.profile.get(id)).filter(hatZiel), jetzt = vorTagen(6);
  return alle().filter(r => b.mahl === 'frueh' ? FRUEH.test(worte(r)) : b.mahl === 'alles' ? true : hauptgericht(r)).map(r => {
    const w = wunschNote(r, b.wunsch); if (w < -1) return null; let n = w; const s = schnitt(r.id);
    if (ps.length) n += ps.reduce((a, p) => a + (besteGroesse(r, p)?.note || .2), 0) / ps.length;
    n += ((s?.s || 3) - 3) * (b.stil === 'lieb' ? .3 : .08) + (b.stil === 'lieb' && [...b.wer].some(id => istFav(r, S.profile.get(id))) ? .5 : 0);
    if (b.stil === 'schnell') n += r.energie === 1 ? .5 : gesamt(r) <= 30 ? .35 : -.2;
    if (b.stil === 'neu') n += r.gekocht ? -.3 : .4;
    if (letztes(r.id) >= jetzt) n -= .4; return { r, n: n + (r.titel.length * 7 % 10) / 200 };
  }).filter(Boolean).sort((a, b) => b.n - a.n).map(x => x.r.id);
}
function fuelle(b) { // leere Tage, möglichst ohne Wiederholung
  const l = fuellListe(b), da = new Set(Object.values(plan()).flat()), frisch = [...l.filter(id => !da.has(id)), ...l.filter(id => da.has(id))]; b.liste = frisch; b.vor = {}; let i = 0;
  for (const d of wocheTage()) { const t = tagIso(d), belegt = (plan()[t] || []).some(id => S.rezepte.has(id) && (b.mahl === 'alles' || (b.mahl === 'frueh') === FRUEH.test(worte(S.rezepte.get(id)))) && [...b.wer].some(p => planWer(t, id)[p])); if (!belegt && frisch.length) b.vor[t] = frisch[i++ % frisch.length]; }
}
const WoBlatt = {
  planwer(b) { const r = S.rezepte.get(b.id), w = planWer(b.t, b.id); return ['Wer isst mit?', `<h3>${esc(r.titel)}</h3>${esser().map(p => { const f = w[p.id], g = hatZiel(p) && besteGroesse(r, p); return `<div class="werz ${f ? '' : 'aus'}"><button class="werk" data-a="pwer:${esc(p.id)}" aria-pressed="${!!f}">${kopf(p)}<b>${esc(p.name)}</b></button>${f ? `<div class="stepper"><button class="rund" data-a="ppor:${esc(p.id)}:-1" aria-label="Weniger" ${f <= .5 ? 'disabled' : ''}>${ic('minus')}</button><b>${zeigF(f)}</b><button class="rund" data-a="ppor:${esc(p.id)}:1" aria-label="Mehr">${ic('plus')}</button></div>` : '<small class="leise">isst nicht mit</small>'}${g ? `<small class="leise">Zum Ziel passen ${zeigF(g.f)}</small>` : ''}</div>`; }).join('')}<button class="btn haupt gross" data-a="zu">${ic('check')}Fertig</button>`, 1]; },
  fuellen(b) {
    if (!b.vor) fuelle(b); const c = (f, v, t) => `<button class="chip" data-a="fset:${f}:${v}" aria-pressed="${b[f] === v}">${t}</button>`, es = esser(), ps = [...b.wer].map(id => S.profile.get(id)).filter(hatZiel), tage = Object.entries(b.vor);
    return ['Woche füllen', `${es.length > 1 ? `<div><b>Für wen?</b><div class="reihe" style="margin-top:6px">${es.map(p => `<button class="chip" data-a="fwer:${esc(p.id)}" aria-pressed="${b.wer.has(p.id)}">${kopf(p)}${esc(p.name)}</button>`).join('')}</div></div>` : ''}
      <div><b>Wonach?</b><div class="reihe" style="margin-top:6px">${c('stil', 'ziel', ps.length ? 'Passt zum Ziel' : 'Bunt gemischt')}${c('stil', 'schnell', 'Wenig Aufwand')}${c('stil', 'lieb', 'Lieblinge')}${c('stil', 'neu', 'Noch nie gekocht')}</div></div>
      <div><b>Für welche Mahlzeit?</b><div class="reihe" style="margin-top:6px">${c('mahl', 'haupt', 'Hauptgericht')}${c('mahl', 'frueh', 'Frühstück')}${c('mahl', 'alles', 'Egal')}</div></div>
      <form data-f="fwunsch" class="reihe" style="flex-wrap:nowrap"><input id="fwunsch" name="t" data-b="wunsch" value="${esc(b.wunsch)}" placeholder="Wunsch: Pasta, ohne Fisch" aria-label="Wunsch"><button class="btn">Los</button></form>
      ${tage.length ? `<div class="rliste">${tage.map(([t, id]) => { const r = S.rezepte.get(id); return `<div class="rang"><time><small>${new Date(t + 'T12:00').toLocaleDateString('de-DE', { weekday: 'short' })}</small></time><span class="bild">${bild(r)}</span><span><b>${esc(r.titel)}</b>${ps.length ? werChips(ps.map(p => [p, besteGroesse(r, p)?.f || 1])) : ''}</span><button class="rund" data-a="ftausch:${t}" aria-label="Anderes Gericht">${ic('shuffle')}</button><button class="rund" data-a="fweg:${t}" aria-label="Tag frei lassen">${ic('x')}</button></div>`; }).join('')}</div><button class="btn haupt gross" data-a="fja">${ic('check')}${mz(tage.length, 'Tag', 'Tage')} übernehmen</button>${b.liste.length < tage.length ? '<p class="klein leise">Es passen nur wenige Rezepte, darum wiederholt sich etwas.</p>' : ''}` : `<p class="leise">${b.liste.length ? 'Alle Tage sind schon belegt.' : 'Dazu passt kein Rezept. Ändere den Wunsch.'}</p>`}`];
  },
};
const WoTun = {
  wocheart(a) { V.woche = a; zeichne(); }, planwer(t, id) { zeigeBlatt({ art: 'planwer', t, id }); },
  pwer(p) { const { t, id } = V.blatt, w = { ...planWer(t, id) }; if (w[p]) delete w[p]; else w[p] = 1; setPlan((_, wer) => { wer[t + '|' + id] = w; }); blattNeu(); }, ppor(p, d) { const { t, id } = V.blatt, w = { ...planWer(t, id) }; w[p] = Math.min(4, Math.max(.5, w[p] + d * .5)); setPlan((_, wer) => { wer[t + '|' + id] = w; }); blattNeu(); },
  groessen(pid) { const p = S.profile.get(pid), alt = S.stand.woche; setPlan((_, wer) => { for (const [t, id, f] of besterPlan(p)) wer[t + '|' + id] = { ...planWer(t, id), [pid]: f }; }); meldung('Portionen angepasst.', 'Zurück', () => { standSpeichern('woche', alt); zeichne(); }); },
  bestplan(id) { const frei = wocheTage().map(tagIso).find(t => !(plan()[t] || []).some(x => S.rezepte.has(x))); if (!frei) return meldung('Alle Tage sind belegt.'); const x = fuerAlle(undefined, [S.rezepte.get(id)])[0]; setPlan((tage, wer) => { tage[frei] = [...(tage[frei] || []), id]; wer[frei + '|' + id] = Object.fromEntries(esser().map(p => [p.id, x?.g.find(y => y[0].id === p.id)?.[1].f || 1])); }); meldung(`Für ${new Date(frei + 'T12:00').toLocaleDateString('de-DE', { weekday: 'long' })} eingeplant.`); },
  fuellen() { if (!S.rezepte.size) return meldung('Dein Kochbuch ist noch leer.'); zeigeBlatt({ art: 'fuellen', wer: new Set(esser().map(p => p.id)), stil: 'ziel', mahl: 'haupt', wunsch: '' }); },
  fset(f, v) { V.blatt[f] = v; V.blatt.vor = null; blattNeu(); }, fwer(id) { const w = V.blatt.wer; w.has(id) && w.size > 1 ? w.delete(id) : w.add(id); V.blatt.vor = null; blattNeu(); },
  ftausch(t) { const b = V.blatt, l = b.liste, weg = new Set(Object.values(b.vor)), i = l.indexOf(b.vor[t]), rund = [...l.slice(i + 1), ...l.slice(0, i)]; b.vor[t] = rund.find(x => !weg.has(x)) || rund[0] || b.vor[t]; blattNeu(); }, fweg(t) { delete V.blatt.vor[t]; blattNeu(); },
  fja() { const b = V.blatt, alt = S.stand.woche || { tage: {} }, es = esser(); setPlan((tage, wer) => { for (const [t, id] of Object.entries(b.vor)) { const neu = !(tage[t] || []).includes(id); if (neu) tage[t] = [...(tage[t] || []), id]; if (es.length) wer[t + '|' + id] = { ...(neu ? {} : planWer(t, id)), ...Object.fromEntries([...b.wer].map(p => [p, hatZiel(S.profile.get(p)) ? besteGroesse(S.rezepte.get(id), S.profile.get(p))?.f || 1 : 1])) }; } }); zeigeBlatt(null); meldung('Woche gefüllt.', 'Zurück', () => { standSpeichern('woche', alt); zeichne(); }); },
};
const WoForm = { fwunsch() { V.blatt.vor = null; blattNeu(); } };
