// Rezepte von App zu App: Auswahl als Datei, als Text oder als QR-Codes. Der Inhalt steckt im Paket selbst, nichts liegt auf einem Server.
'use strict';
const B45 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
const b45 = u => { let s = ''; for (let i = 0; i < u.length; i += 2) { let n = i + 1 < u.length ? u[i] * 256 + u[i + 1] : u[i]; for (let k = i + 1 < u.length ? 3 : 2; k--;) { s += B45[n % 45]; n = Math.floor(n / 45); } } return s; };
const un45 = s => { const a = []; for (let i = 0; i < s.length; i += 3) { const t = [...s.slice(i, i + 3)].map(c => B45.indexOf(c)); if (t.includes(-1) || t.length < 2) throw new Error('kaputt'); const n = t.reduce((x, v, k) => x + v * 45 ** k, 0); if (t.length === 3) a.push(n >> 8, n & 255); else a.push(n & 255); } return new Uint8Array(a); };
const strom = async (u, art) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new art('deflate-raw'))).arrayBuffer());
const packe = async o => b45(await strom(new TextEncoder().encode(JSON.stringify(o)), CompressionStream));
async function entpacke(s) { const r = new Blob([un45(s)]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), t = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; if ((n += value.length) > 4e6) throw new Error('zu groß'); t.push(value); } return JSON.parse(await new Blob(t).text()); }
function schlank(r, ganz) {
  const o = { i: r.id, t: r.titel, p: r.portionen, z: r.zutaten.map(z => [z.menge || 0, z.einheit || 0, z.name, z.key || 0, z.key ? 0 : z.gang, z.teil || 0]), s: r.schritte, zt: zeiten(r), e: r.energie, g: r.tags, tp: r.tipps?.length ? r.tipps : undefined, ge: r.geraete?.length ? r.geraete : undefined, q: r.quelle || undefined, sch: r.geschaetzt || undefined, ki: r.ki || undefined,
    b: r.bezuege?.length ? r.bezuege.map(b => [r.schritte.indexOf(b.s), ...b.z.map(k => r.zutaten.findIndex(z => zKey(z) === k))]).filter(x => x[0] >= 0) : undefined };
  return ganz ? { ...o, nwx: r.nwx, o: r.original || undefined } : o;
}
function dick(o) { // alles aus fremder Hand wird geprüft
  if (!o || typeof o !== 'object' || !Array.isArray(o.z) || !Array.isArray(o.s)) return null;
  const zutaten = o.z.filter(Array.isArray).map(z => ({ menge: z[0] || null, einheit: z[1] || '', name: z[2], key: z[3] || null, gang: z[4] || KAT.map[z[3]]?.gang, teil: z[5] || '' })), schritte = texte(o.s, 300);
  const r = saeubern({ titel: o.t, portionen: o.p, zeiten: o.zt, energie: o.e, tags: o.g, tipps: o.tp, geraete: o.ge, quelle: o.q, geschaetzt: o.sch, ki: o.ki, zutaten, schritte, original: o.o, bezuege: (Array.isArray(o.b) ? o.b : []).filter(Array.isArray).map(([s, ...z]) => ({ s: schritte[s], z: z.map(i => zutaten[i]).filter(Boolean).map(zKey) })) });
  const nwx = {}; if (o.nwx && typeof o.nwx === 'object') for (const [k, v] of Object.entries(o.nwx).slice(0, 100)) if (Array.isArray(v) && v.length === 14 && v.every(x => typeof x === 'number' && x >= 0 && x < 2e4)) nwx[kurz(k, 250)] = v;
  return r.zutaten.length ? { ...r, ...(Object.keys(nwx).length ? { nwx } : {}), alteId: kurz(o.i, 40), foto: typeof o.f === 'string' && /^data:image\/jpeg;base64,[\w+/=]+$/.test(o.f) && o.f.length < 9e5 ? o.f : null } : null;
}
const absender = () => { const i = ich(); return { id: i?.id || 'x', n: i?.name || 'Kochbuch', f: i?.farbe || FARBEN[0] }; };
const gewaehlt = () => [...(V.wahl || [])].map(id => S.rezepte.get(id)).filter(Boolean);
const alsUrl = b => new Promise((ok, nein) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = nein; f.readAsDataURL(b); });
async function dateiPaket(rs, fortschritt) {
  const r = []; for (const [i, x] of rs.entries()) { fortschritt(i); const o = schlank(x, true); const u = x.bild ? '/_blob/' + encodeURIComponent(x.bild) : vorlage(x) ? x.id + '.webp' : ''; if (u) try { o.f = await alsUrl(await verkleinere(await (await fetch(u)).blob(), 900)); } catch { /* ohne Foto */ } r.push(o); }
  return { kb: 2, von: absender(), r };
}
const lib = {}; const ladeLib = f => lib[f] ||= new Promise((ok, nein) => { const s = document.createElement('script'); s.src = f; s.onload = ok; s.onerror = () => { delete lib[f]; nein(new Error('Ein Teil der App konnte nicht geladen werden.')); }; document.head.append(s); });
const QRLEN = 900, QRMAX = 24;
async function qrTeile(rs) { const s = await packe({ kb: 2, von: absender(), r: rs.map(r => schlank(r)) }), n = Math.ceil(s.length / QRLEN), id = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0'); return [...Array(n)].map((_, i) => `KB2/${id}/${i + 1}/${n}/` + s.slice(i * QRLEN, (i + 1) * QRLEN)); }
function qrSvg(t) { const q = qrcode(0, 'L'); q.addData(t, 'Alphanumeric'); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) { let w = 1; while (x + w < n && q.isDark(y, x + w)) w++; d += `M${x + 4} ${y + 4}h${w}v1h-${w}z`; x += w - 1; } return `<svg viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges" role="img" aria-label="QR-Code"><path fill="#fff" d="M0 0h${n + 8}v${n + 8}H0z"/><path fill="#000" d="${d}"/></svg>`; }
// Liest Codes aus einem Foto. Erst mit dem Browser, sonst mit jsQR in zwei Größen.
async function qrLesen(datei) {
  const b = await createImageBitmap(await verkleinere(datei, 2400)), aus = [];
  if ('BarcodeDetector' in window) try { aus.push(...(await new BarcodeDetector({ formats: ['qr_code'] }).detect(b)).map(x => x.rawValue)); } catch { /* dann jsQR */ }
  if (!aus.length) { await ladeLib('jsqr.js'); for (const m of [1400, 2400, 900]) { const f = Math.min(1, m / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * f; c.height = b.height * f; const x = c.getContext('2d'); x.drawImage(b, 0, 0, c.width, c.height); const r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (r?.data) { aus.push(r.data); break; } } }
  b.close(); return aus.filter(t => /^KB2\//.test(t));
}
const Empf = { id: null, n: 0, teile: {} };
async function nimmCode(t) {
  const m = t.match(/^KB2\/([0-9A-Z]{4})\/(\d+)\/(\d+)\/([\s\S]+)$/); if (!m) return false; const [, id, i, n, s] = m; if (+n > 200 || +i > +n || !+i) return false;
  if (Empf.id !== id) Object.assign(Empf, { id, n: +n, teile: {} }); Empf.teile[i] = s;
  if (Object.keys(Empf.teile).length === Empf.n) { const g = [...Array(Empf.n)].map((_, k) => Empf.teile[k + 1]).join(''); Object.assign(Empf, { id: null, n: 0, teile: {} }); zeigePaket(await entpacke(g)); }
  return true;
}
function zeigePaket(j) {
  const roh = Array.isArray(j?.r) ? j.r : null; if (j?.kb !== 2 || !roh) throw new Error('Das ist kein Rezept-Paket.');
  const v = j.von || {}, von = { id: kurz(v.id, 40).replace(/[^\w-]/g, ''), name: kurz(v.n, 30) || 'Kochbuch', farbe: FARBEN.includes(v.f) ? v.f : FARBEN[0] }, rs = roh.slice(0, 300).map(dick).filter(Boolean);
  if (!rs.length) throw new Error('In dem Paket ist kein Rezept.');
  zeigeBlatt({ art: 'paket', von, rs, da: rs.map(r => alle().find(x => x.herkunft === von.id + ':' + r.alteId || x.id === r.alteId && sanft(x.titel) === sanft(r.titel)) || doppelt(r.titel) || null), ja: null });
}
async function empfangeDatei(f) { if (f.size > 6e7) throw new Error('Die Datei ist zu groß.'); const t = await f.text(); return empfangeText(t); }
async function empfangeText(t) { t = t.trim(); let j; if (/^\{/.test(t)) { try { j = JSON.parse(t); } catch { throw new Error('Die Datei ist unvollständig.'); } return zeigePaket(j); } const k = t.replace(/^KOCHBUCH:/, '').replace(/\s/g, '').replaceAll('_', ' '); try { j = await entpacke(k); } catch { throw new Error('Der Text ist unvollständig. Kopier ihn noch mal ganz.'); } zeigePaket(j); }

const TeilBlatt = {
  teilen(b) {
    const rs = gewaehlt(), n = b.codes?.length;
    return [mz(rs.length, 'Rezept', 'Rezepte') + ' teilen', `${ich() ? '' : `<div class="hinweis">${ic('users')}<div>Ohne Profil kommt dein Name nicht mit.</div><button class="btn" data-a="profilneu">Anlegen</button></div>`}
      <button class="weg gelb" data-a="teildatei" ${b.stand ? 'disabled' : ''}>${ic('package')}<span><b>${b.stand ? esc(b.stand) : 'Als Datei schicken'}</b><span class="leise klein">Mit allen Fotos. Per WhatsApp, Mail oder AirDrop</span></span></button>
      <button class="weg" data-a="teilqr">${ic('qr-code')}<span><b>QR-Codes zeigen</b><span class="leise klein">Ohne Fotos. Die andere Person fotografiert sie in ihrer App</span></span></button>
      <button class="weg" data-a="teiltext">${ic('copy')}<span><b>Als Text kopieren</b><span class="leise klein">Ohne Fotos. In der anderen App einfügen</span></span></button>
      <p class="klein leise">In der anderen App: Wir, dann „Rezepte empfangen“. Dort entsteht ein Profil mit deinem Namen und die Rezepte landen komplett im Kochbuch. Sterne und Ziele schicke ich nicht mit.</p>`, 1];
  },
  qr(b) { const n = b.codes.length; return [n > 1 ? `Code ${b.i + 1} von ${n}` : 'Dein QR-Code', `<div class="qr">${qrSvg(b.codes[b.i])}</div>${n > 1 ? `<div class="reihe" style="flex-wrap:nowrap"><button class="btn gross" data-a="qrw:-1" aria-label="Vorheriger Code" ${b.i ? '' : 'disabled'}>${ic('caret-left')}</button><button class="btn haupt gross breit" data-a="qrw:1" ${b.i + 1 < n ? '' : 'disabled'}>${b.i + 1 < n ? 'Nächster Code' : 'Das war der letzte'}</button></div>` : ''}<p class="klein leise">In der anderen App: Wir, „Rezepte empfangen“, „QR-Codes fotografieren“. ${n > 1 ? `${n === 2 ? 'Beide' : `Alle ${n}`} Codes aufnehmen, die Reihenfolge ist egal.` : ''}</p>`, 1]; },
  empfangen: b => ['Rezepte empfangen', `<button class="weg gelb" data-a="empfdatei">${ic('package')}<span><b>Datei öffnen</b><span class="leise klein">Die Datei, die du bekommen hast</span></span></button><button class="weg" data-a="empfqr">${ic('qr-code')}<span><b>QR-Codes fotografieren</b><span class="leise klein">${Empf.n ? `${Object.keys(Empf.teile).length} von ${Empf.n} gelesen, weiter so` : 'Ein Foto je Code, scharf und gerade'}</span></span></button>${Empf.n ? `<div class="balken" style="margin:0"><i style="width:${Object.keys(Empf.teile).length / Empf.n * 100}%"></i></div><p class="klein">Es fehlt noch Code ${[...Array(Empf.n)].map((_, i) => i + 1).filter(i => !Empf.teile[i]).join(', ')}.</p>` : ''}
      <form data-f="empftext" class="fi" style="padding:0"><label>Oder Text einfügen<textarea name="t" id="empft" rows="3" required></textarea></label><button class="btn">${ic('check')}Lesen</button></form>`, 1],
  paket(b) {
    b.ja ||= new Set(b.rs.map((_, i) => i).filter(i => !b.da[i]));
    return [`Von ${b.von.name}`, `<div class="pkopf">${kopf(b.von, 'riesig')}<p>${mz(b.rs.length, 'Rezept', 'Rezepte')} für dein Kochbuch. ${b.da.some(Boolean) ? 'Was du schon hast, ist abgewählt.' : ''}</p></div><div class="rliste">${b.rs.map((r, i) => `<button class="rang" data-a="pja:${i}" role="checkbox" aria-checked="${b.ja.has(i)}"><span class="bild">${r.foto ? `<img src="${esc(r.foto)}" alt="">` : bild({ ...r, id: 'p' + i })}</span><span><b>${esc(r.titel)}</b><small>${b.da[i] ? 'Hast du schon' : `${r.zutaten.length} Zutaten, ${r.schritte.length} Schritte`}</small></span><i class="ok2">${ic('check')}</i></button>`).join('')}</div><button class="btn haupt gross" data-a="paketja" ${b.ja.size && !b.stand ? '' : 'disabled'}>${ic('books')}${b.stand || `${mz(b.ja.size, 'Rezept', 'Rezepte')} übernehmen`}</button>`];
  },
};
const TeilTun = {
  waehlen() { V.ansicht = 'kochbuch'; V.wahl = new Set(); zeigeBlatt(null); location.hash = 'kochbuch'; zeichne(); scrollTo(0, 0); }, wahlaus() { V.wahl = null; zeichne(); }, wahl(id) { V.wahl.has(id) ? V.wahl.delete(id) : V.wahl.add(id); zeichne(); }, wahlalle() { const l = gefiltert(); const alleDa = l.every(r => V.wahl.has(r.id)); for (const r of l) alleDa ? V.wahl.delete(r.id) : V.wahl.add(r.id); zeichne(); },
  wahltopf() { const t = { ...topf() }; for (const r of gewaehlt()) t[r.id] ??= r.portionen; setTopf(t); V.wahl = null; Tun.geh('topf'); },
  teilen(id) { if (id) V.wahl = new Set([id]); if (!gewaehlt().length) return meldung('Wähl erst Rezepte aus.'); zeigeBlatt({ art: 'teilen' }); },
  async teildatei() { const b = V.blatt, rs = gewaehlt(), d = await nutze('downloads'); if (!d) return meldung('Dateien gehen in dieser Ansicht nicht. Nimm „Als Text kopieren“.'); try { const j = await dateiPaket(rs, i => { b.stand = `Packt ${i + 1} von ${rs.length} …`; if (V.blatt === b) blattNeu(); }); await d.save({ filename: `rezepte-${tagIso()}.json`, data: JSON.stringify(j) }); V.wahl = null; zeichne(); if (V.blatt === b) zeigeBlatt(null); meldung('Datei ist fertig. Schick sie weiter.'); } catch { meldung('Das hat nicht geklappt. Versuch es mit weniger Rezepten.'); b.stand = ''; if (V.blatt === b) blattNeu(); } },
  async teilqr() { try { await ladeLib('qrcode.js'); const codes = await qrTeile(gewaehlt()); if (codes.length > QRMAX) return meldung(`Das wären ${codes.length} Codes. Nimm die Datei oder weniger Rezepte.`); zeigeBlatt({ art: 'qr', codes, i: 0 }); } catch (e) { meldung(fehlerText(e)); } },
  qrw(d) { V.blatt.i += +d; blattNeu(); },
  async teiltext() { const t = 'KOCHBUCH:' + (await packe({ kb: 2, von: absender(), r: gewaehlt().map(r => schlank(r)) })).replaceAll(' ', '_'); try { await navigator.clipboard.writeText(t); meldung('Kopiert. In der anderen App einfügen.'); } catch { zeigeBlatt({ art: 'text2', t }); } },
  empfangen: () => zeigeBlatt({ art: 'empfangen' }), empfdatei: () => $('#paketdatei').click(), empfqr() { dateiZiel = 'qr'; $('#datei').click(); },
  pja(i) { const j = V.blatt.ja; j.has(+i) ? j.delete(+i) : j.add(+i); blattNeu(); },
  async paketja() {
    const b = V.blatt, { von } = b; let p = profile().find(x => x.paket === von.id && von.id !== 'x') || S.profile.get(von.id); if (!p) { p = { id: von.id.length > 6 && !S.profile.has(von.id) ? von.id : neuId(), name: von.name, farbe: von.farbe, uid: null, ziel: null, gast: true, paket: von.id, erstellt: Date.now() }; profilSpeichern(p); }
    const l = [...b.ja].map(i => b.rs[i]); let n = 0;
    for (const { foto, alteId, ...r } of l) { b.stand = `${++n} von ${l.length} …`; if (V.blatt === b) blattNeu(); let bildId = null; if (foto) { const [, d] = foto.split(','); bildId = await fotoSpeichern(new Blob([Uint8Array.from(atob(d), c => c.charCodeAt(0))], { type: 'image/jpeg' })); } rezeptSpeichern({ notiz: '', gekocht: 0, fav: false, ...r, id: neuId() + n, bild: bildId, ki: !!(bildId && r.ki), von: p.id, herkunft: von.id + ':' + alteId, erstellt: Date.now() + n }); }
    if (V.blatt === b) zeigeBlatt(null); V.ansicht = 'kochbuch'; zeichne(); meldung(`${mz(n, 'Rezept', 'Rezepte')} von ${p.name} im Kochbuch.`);
  },
};
TeilBlatt.text2 = b => ['Text zum Kopieren', `<label>Alles markieren und kopieren<textarea rows="8" readonly>${esc(b.t)}</textarea></label>`, 1];
const TeilForm = { async empftext(t) { try { /^\s*KB2\//.test(t) ? (await nimmCode(t.trimStart()), V.blatt?.art === 'empfangen' && blattNeu()) : await empfangeText(t); } catch (e) { meldung(fehlerText(e)); } } };
