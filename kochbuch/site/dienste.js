// Alles, was nach draußen geht: Speicher, Fotos, Claude, Trello. Jeder Dienst darf fehlen.
const nutze = n => Promise.resolve(window.claude?.use?.(n)).catch(() => null);
const TRELLO = KONFIG.trello || {};

// ---------- Speicher ----------
// S.rezepte, S.profile, S.mahl (gekocht und gegessen), S.sterne: Map id->Dokument. S.stand: {topf, liste, woche, einst, live, kuehl}
const S = { rezepte: new Map(), profile: new Map(), mahl: new Map(), sterne: new Map(), stand: {}, bereit: false, modus: 'laedt', uid: null, besitzer: null };
const KARTEN = { recipes: 'rezepte', profile: 'profile', mahl: 'mahl', sterne: 'sterne' };
const Speicher = {
  db: null, offen: new Map(), laeuft: new Set(),
  async start(neu) {
    this.neu = neu;
    this.db = await nutze('db');
    if (!this.db) { this.lokalLesen(); S.bereit = true; S.modus = 'lokal'; return neu(); }
    let warte = 5;
    nutze('user').then(async u => { if (!u) return; [S.uid, S.besitzer] = [await u.id(), await u.isOwner()]; if (S.bereit) neu(); });
    const da = () => { if (warte && !--warte) { S.bereit = true; S.modus = 'db'; } neu(); };
    const abo = (name, setze) => {
      let erst = true;
      this.db.collection(name).onSnapshot(snap => {
        // Aus dem Zwischenspeicher noch nicht freigeben: sonst könnte ein alter Stand zurückgeschrieben werden.
        if (erst && snap.metadata?.fromCache) return;
        const neuD = new Map(snap.docs.map(d => [d.id, d.data()]));
        setze(neuD, id => this.offen.has(name + '/' + id) || this.laeuft.has(name + '/' + id));
        if (erst) { erst = false; da(); } else neu();
      }, () => { S.fehler = 'Das Kochbuch konnte nicht geladen werden. Lade die Seite neu.'; neu(); });
    };
    for (const [name, feld] of Object.entries(KARTEN)) abo(name, (d, eigen) => {
      const alt = S[feld]; S[feld] = d;
      for (const id of new Set([...alt.keys(), ...d.keys()])) if (eigen('' + id)) alt.has(id) ? d.set(id, alt.get(id)) : d.delete(id);
    });
    abo('state', (d, eigen) => { for (const [id, v] of d) if (!eigen(id)) S.stand[id] = v; });
  },
  lokalLesen() {
    try { const j = JSON.parse(localStorage.getItem('kochbuch') || '{}'); for (const f of Object.values(KARTEN)) S[f] = new Map(j[f] || []); S.stand = j.stand || {}; } catch { /* leer starten */ }
  },
  schreibe(pfad, daten) { // daten === null löscht
    const [k, id] = pfad.split('/');
    if (KARTEN[k]) daten ? S[KARTEN[k]].set(id, daten) : S[KARTEN[k]].delete(id); else S.stand[id] = daten;
    if (!this.db) {
      try { localStorage.setItem('kochbuch', JSON.stringify({ ...Object.fromEntries(Object.values(KARTEN).map(f => [f, [...S[f]]])), stand: S.stand })); } catch { meldung('Speicher im Browser ist voll oder gesperrt.'); }
      return;
    }
    this.offen.set(pfad, daten === null ? null : JSON.parse(JSON.stringify(daten)));
    this.los(pfad);
  },
  async los(pfad) { // je Dokument nur ein Schreibvorgang, der letzte Stand gewinnt
    if (this.laeuft.has(pfad)) return;
    this.laeuft.add(pfad);
    try {
      while (this.offen.has(pfad)) {
        const d = this.offen.get(pfad); this.offen.delete(pfad);
        const doc = this.db.doc(pfad);
        await (d === null ? doc.delete() : doc.set(d));
      }
    } catch (e) { meldung(/denied|permission|forbidden|not_granted/i.test(e?.code || '') ? 'Hier darfst du nur lesen. Lass dich als Bearbeiter einladen.' : 'Nicht gespeichert. Prüf deine Verbindung und versuch es noch mal.'); }
    this.laeuft.delete(pfad);
  },
};
const rezeptSpeichern = r => Speicher.schreibe('recipes/' + r.id, r);
const standSpeichern = (id, v) => Speicher.schreibe('state/' + id, v);

// ---------- Fotos ----------
async function verkleinere(datei, max = 2800) {
  const url = URL.createObjectURL(datei);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const f = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * f); c.height = Math.round(img.naturalHeight * f);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok, nein) => c.toBlob(b => b ? ok(b) : nein(), 'image/jpeg', .88));
  } catch { throw new Error('Dieses Bild lässt sich nicht öffnen. Nimm ein JPG, PNG oder einen Screenshot.'); }
  finally { URL.revokeObjectURL(url); }
}
async function fotoSpeichern(blob) {
  const a = await nutze('assets');
  if (!a) return null;
  try { return (await a.upload(await verkleinere(blob, 1400))).id; } catch { meldung('Foto konnte nicht gespeichert werden. Das Rezept bleibt erhalten.'); return null; }
}

// Schneidet das Gericht aus dem Foto. Kleine Ausschnitte werden hochgerechnet und nachgeschärft.
async function ausschneiden(blob, [x0, y0, x1, y1]) {
  const b = await createImageBitmap(blob), w = Math.max(1, (x1 - x0) * b.width), h = Math.max(1, (y1 - y0) * b.height);
  const f = Math.min(3, 1400 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * f); c.height = Math.round(h * f);
  const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(b, x0 * b.width, y0 * b.height, w, h, 0, 0, c.width, c.height); b.close();
  if (f > 1.15) {
    const W = c.width, H = c.height, bild = x.getImageData(0, 0, W, H), z = bild.data, q = new Uint8ClampedArray(z), k = Math.min(.9, .35 * f);
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) for (let p = (j * W + i) * 4, e = p + 3; p < e; p++) z[p] = q[p] * (1 + k) - (q[p - 4] + q[p + 4] + q[p - W * 4] + q[p + W * 4]) * k / 4;
    x.putImageData(bild, 0, 0);
  }
  return { blob: await new Promise((ok, nein) => c.toBlob(v => v ? ok(v) : nein(new Error('Bild nicht lesbar.')), 'image/jpeg', .9)), klein: Math.max(w, h) < 800 };
}
// Baut ein Gericht-Foto neu: Claude beschreibt es, Higgsfield malt es, die Werkbank dort reicht es als JPG zurück.
async function kiBild(d, vorlage, stand, signal) {
  const [mcp, sample] = [await nutze('mcp'), await nutze('sample')];
  if (!mcp || !sample) throw new Error('KI-Bilder gehen nur, wenn du die App in Claude öffnest.');
  const ruf = async (tool, input) => {
    let r; try { r = await mcp.callTool('Higgsfield', tool, input); }
    catch (e) { throw new Error(/connect|auth|grant|denied/.test(e?.code || '') ? 'Higgsfield ist nicht verbunden oder nicht erlaubt.' : 'Higgsfield antwortet gerade nicht. Versuch es später noch mal.'); }
    if (signal.aborted) throw new Error('abgebrochen');
    const t = (r?.content || []).filter(c => c.type === 'text').map(c => c.text).join('\n');
    let j = r?.payload; if (!j || typeof j === 'string') { try { j = JSON.parse(t); } catch { j = null; } }
    return { j, r };
  };
  stand('Claude beschreibt das Gericht');
  const p = await sample.json(`Schreibe auf Englisch einen Prompt für einen Bildgenerator: ein appetitliches, realistisches Kochbuch-Foto von diesem fertigen Gericht, weiches Tageslicht, schlichtes Geschirr, ohne Text, ohne Menschen, ohne Logos.${vorlage ? ' Das Bild zeigt das Original. Beschreibe Anrichtung, Farben, Geschirr, Untergrund und Blickwinkel so genau, dass es fast gleich aussieht.' : ''}
Antworte nur mit JSON: {"prompt":string}
Gericht: ${JSON.stringify({ titel: d.titel, zutaten: d.zutaten.map(z => z.name).slice(0, 30), schritte: d.schritte.slice(-4) })}`, { ...(vorlage ? { images: [vorlage] } : {}), modelTier: 'default', signal });
  if (!p?.prompt) throw new Error('Das hat nicht geklappt. Versuch es noch mal.');
  stand('Das Foto entsteht, etwa 1 Minute');
  const a = (await ruf('generate_image_batch', { requests: [{ index: 0, params: { model: 'auto', use_case: 'product', aspect_ratio: '4:3', prompt: kurz(p.prompt, 1800) } }] })).j?.jobs?.[0];
  if (!/^[0-9a-f-]{36}$/i.test(a?.job_id || '')) throw new Error(/limit/i.test(a?.error || '') ? 'Dein Tageslimit bei Higgsfield ist erreicht. Morgen geht es wieder.' : 'Higgsfield hat das Bild nicht angenommen. Vielleicht fehlen Credits.');
  let url = ''; for (let i = 0; i < 16 && !url; i++) {
    const j = (await ruf('jobs_wait', { jobs: [{ index: 0, job_id: a.job_id }], timeout_seconds: 15 })).j?.jobs?.[0];
    if (j?.status === 'completed') url = j.result_url || '-'; else if (/fail|nsfw|ip_|cancel/.test(j?.status || '')) throw new Error('Higgsfield konnte das Bild nicht machen.');
    else await new Promise(r => setTimeout(r, 1500));
  }
  if (!/^https:\/\/[\w./-]+$/.test(url)) throw new Error('Das Bild dauert zu lange. Es liegt später in deinem Higgsfield.');
  stand('Foto wird geholt');
  const { r } = await ruf('sandbox_exec', { command: `curl -sfo kochbuch.src '${url}' && convert kochbuch.src -resize 1400x1400 -quality 84 -define jpeg:extent=460kb kochbuch.jpg`, image_paths: ['kochbuch.jpg'], timeout_seconds: 60 });
  const b = (r?.content || []).find(c => c.type === 'image' && c.data); if (!b) throw new Error('Das Bild ist fertig, kam aber nicht hier an. Es liegt in deinem Higgsfield.');
  return new Blob([Uint8Array.from(atob(b.data), c => c.charCodeAt(0))], { type: b.mimeType || 'image/jpeg' });
}

// ---------- Claude ----------
const FEHLER = { not_granted: 'Claude darf hier noch nicht helfen. Tippe noch mal und erlaube es.', rate_limited: 'Claude braucht kurz Pause. Versuch es in ein paar Minuten noch mal.', image_rejected: 'Dieses Bild konnte Claude nicht lesen. Versuch einen Screenshot.', invalid_json: 'Die Antwort war unvollständig. Versuch es noch mal.' };
const fehlerText = e => FEHLER[e?.code] || (e instanceof Error && !e.code ? e.message : 'Das hat nicht geklappt. Versuch es noch mal.');

// Live-Suche: welches Produkt führt dieser Laden gerade? Ein Paket mit bis zu 5 Posten.
async function sucheImLaden(posten, laden, signal) {
  const sample = await nutze('sample');
  if (!sample || !(await sample.limits().catch(() => ({}))).webSearch) throw new Error('Die Live-Suche ist in dieser Ansicht nicht verfügbar. Deine Liste funktioniert trotzdem.');
  const j = await sample.json(`Suche im Web nach dem aktuellen Sortiment von "${laden}" (Supermarkt). Finde zu jeder Zutat EIN passendes Produkt, das dieser Laden führt. Bevorzuge die Seite des Ladens selbst, sonst Prospekt- oder Preisseiten.${regalFuer(laden) ? ` Nimm am liebsten die günstige Eigenmarke des Ladens (zum Beispiel ${regalFuer(laden)[2]}).` : ''} "beispiel" ist ein Produkt, das es dort schon gab: prüfe es zuerst.
Zutaten: ${JSON.stringify(posten.map((p, i) => ({ nr: i, zutat: p.name, ...(p.arten?.length ? { genau: p.arten.join(' + ') } : {}), ...(produkt(p.key, laden) ? { beispiel: produkt(p.key, laden).name } : {}), menge: mengeText(p) })))}
Antworte nur mit JSON: {"treffer":[{"nr":number,"gefunden":boolean,"produkt":string|null,"groesse":string|null,"preis":string|null,"url":string|null}]}
Regeln: gefunden=true nur, wenn ein Suchergebnis dieses Produkt bei genau diesem Laden zeigt, und url ist genau dieses Ergebnis. Nichts raten. Preis nur, wenn er dort steht, sonst null.`, { webSearch: true, modelTier: 'default', cache: false, signal });
  const heute = Date.now(), aus = {};
  posten.forEach((p, i) => {
    const t = (j?.treffer || []).find(x => x?.nr === i), ok = t?.gefunden === true && /^https:\/\//.test(t.url || '') && t.produkt;
    aus[p.id] = ok ? { ok: 1, produkt: kurz(t.produkt, 80), groesse: kurz(t.groesse, 24), preis: kurz(t.preis, 16), url: kurz(t.url, 500), am: heute } : { ok: 0, am: heute };
  });
  return aus;
}

// ---------- Trello-Brücke zum Widget ----------
const Bruecke = {
  kette: Promise.resolve(), status: '', 
  reihe(f) { const p = this.kette.then(f, f); this.kette = p.catch(() => {}); return p; },
  async ruf(tool, input) {
    const mcp = await nutze('mcp');
    if (!mcp) throw new Error('Trello ist hier nicht erreichbar. Öffne die App in Claude und verbinde Trello.');
    let r;
    try { r = await mcp.callTool('Trello', tool, input); }
    catch (e) { throw new Error(/connect|auth|grant|denied/.test(e?.code || '') ? 'Trello ist nicht verbunden oder nicht erlaubt. Verbinde es in den Claude-Einstellungen.' : 'Trello antwortet gerade nicht. Versuch es gleich noch mal.'); }
    let p = r?.payload;
    if (p == null || typeof p === 'string') { try { p = JSON.parse(typeof p === 'string' ? p : r.content.find(c => c.type === 'text').text); } catch { p = null; } }
    return p;
  },
  async lese(id) {
    const p = await this.ruf('trelloReadChecklist', { action: 'get', checklistId: id }), c = p?.checkItems ? p : p?.checklist;
    if (!Array.isArray(c?.checkItems)) throw new Error('Trello hat unerwartet geantwortet. Versuch es gleich noch mal.');
    return c.checkItems.map(i => ({ id: i.id, text: i.name, done: i.state === 'COMPLETE', pos: i.position }));
  },
  schreibe(x) { return this.ruf('trelloWriteChecklist', x); },
  text: p => [p.name, mengeText(p)].filter(Boolean).join(' · '),

  // Abgleich in beide Richtungen. p.sync = zuletzt gemeinsamer Haken, p.tid = Trello-Eintrag.
  // Trello kann nichts löschen, darum wandern überzählige Einträge in die "Ablage" und werden wiederverwendet.
  abgleich(posten, fortschritt = () => {}) {
    return this.reihe(async () => {
      const da = await this.lese(TRELLO.einkauf), nachId = new Map(da.map(i => [i.id, i])), frei = new Set(da);
      const aend = {}; // id -> Felder für die App
      const paare = posten.map(p => { let i = nachId.get(p.tid); if (!i || !frei.has(i)) i = [...frei].find(x => x.text === this.text(p)); if (i) frei.delete(i); return [p, i]; });
      let ablage = null, n = 0;
      for (const [idx, [p, i0]] of paare.entries()) {
        let i = i0, done = p.done; const text = this.text(p), pos = (idx + 1) * 1000;
        if (i && p.tid === i.id && p.sync !== undefined && i.done !== p.sync) done = i.done; // im Widget geändert
        if (!i) {
          i = [...frei][0];
          if (i) { frei.delete(i); await this.schreibe({ action: 'update_item', checklistId: TRELLO.einkauf, itemId: i.id, text, checked: done, pos }); }
          else {
            ablage ??= await this.lese(TRELLO.ablage);
            const a = ablage.shift();
            if (a) { i = a; await this.schreibe({ action: 'update_item', checklistId: TRELLO.ablage, itemId: a.id, text, checked: done, pos, toChecklistId: TRELLO.einkauf }); }
            else {
              i = await this.schreibe({ action: 'add_item', checklistId: TRELLO.einkauf, text, pos });
              if (!i?.id) throw new Error('Trello hat den Eintrag nicht bestätigt. Versuch es noch mal.');
              if (done) await this.schreibe({ action: 'update_item', checklistId: TRELLO.einkauf, itemId: i.id, checked: true });
            }
          }
        } else {
          const u = {}; if (i.text !== text) u.text = text; if (i.done !== done) u.checked = done; if (i.pos !== pos) u.pos = pos;
          if (Object.keys(u).length) await this.schreibe({ action: 'update_item', checklistId: TRELLO.einkauf, itemId: i.id, ...u });
        }
        aend[p.id] = { tid: i.id, sync: done, done, vorher: p.done };
        fortschritt(++n, paare.length);
      }
      for (const i of frei) await this.schreibe({ action: 'update_item', checklistId: TRELLO.einkauf, itemId: i.id, checked: false, toChecklistId: TRELLO.ablage });
      return aend;
    });
  },
};
