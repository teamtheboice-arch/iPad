// Ein Bild nach dem anderen, groß: Weiter, Zurück, Wischen oder Abspielen. Merkt sich, wo du warst
const KI = {}, KQ = {}, KRUHE = matchMedia('(prefers-reduced-motion: reduce)'); let ktimer = 0, kswipe = null;
const kbilder = k => KQ[k] || BP[k][1];
/** Ein weißer Punkt läuft dreimal den Pfeil entlang */
const kpunkt = s => KRUHE.matches ? s : s.replace(/(<path class="ap" d="([^"]+)"[^>]*\/><path[^>]*\/>)/g, '$1<circle r="6.5" fill="#fff" stroke="#1c2250" stroke-width="2.5" opacity="0"><set attributeName="opacity" to="1" dur="4.8s"/><animateMotion path="$2" dur="1.6s" repeatCount="3"/></circle>');
const KFARB = hk => `<ul class="kf"><li><i style="background:#ffd23f"></i>Pfeil: diese Bewegung</li><li><i style="background:${NEW}"></i>neuer Faden</li><li><i style="background:${Y1}"></i>dein ${hk ? 'Häkelstück' : 'Strickstück'}</li><li><i style="background:${RC}"></i>${hk ? 'Häkelnadel' : 'rechte Nadel'}</li></ul>`;
function kinnen(k) {
  const l = kbilder(k), n = l.length, i = Math.min(KI[k] || 0, n - 1), [s, t] = l[i], m = /^([^:.]{3,30}): (.*)$/s.exec(t), last = i === n - 1;
  return `<div class="kb" data-kd="1">${kpunkt(s)}</div><div class="kt" aria-live="polite"><b><span>${i + 1}</span>${m ? m[1] : ''}</b><p>${m ? m[2] : t}</p></div>
<div class="kn"><button class="b" data-kd="-1"${i ? '' : ' disabled'}>Zurück</button><span class="kp" role="img" aria-label="Bild ${i + 1} von ${n}">${l.map((_, j) => `<i${j === i ? ' class="on"' : j < i ? ' class="ok"' : ''}></i>`).join('')}</span><button class="b kw" data-kd="${last ? 'neu' : 1}"${n === 1 ? ' hidden' : ''}>${last ? 'Von vorn' : 'Nächstes Bild'}</button></div>`;
}
const kino = (k, hk) => `<div class="kino" data-k="${k}"><div class="ki">${kinnen(k)}</div><div class="kx">${kbilder(k).length > 1 ? '<button data-kplay>Abspielen</button><button data-kall>Alle Bilder zeigen</button>' : ''}${BP[k]?.[2] ? `<a href="${yt(BP[k][2])}" target="_blank" rel="noopener">Video dazu</a>` : ''}</div><ol class="steps" hidden></ol>${KFARB(hk ?? HKB.has(k))}</div>`;
function kstop() { clearInterval(ktimer); ktimer = 0; document.querySelectorAll('[data-kplay]').forEach(b => { b.textContent = 'Abspielen'; }); }
function kgeh(el, d) { const k = el.dataset.k, n = kbilder(k).length, i = KI[k] || 0, j = d === 'neu' ? 0 : Math.max(0, Math.min(n - 1, i + +d)); if (j === i) return; const f = el.contains(document.activeElement) && document.activeElement.dataset.kd; KI[k] = j; el.querySelector('.ki').innerHTML = kinnen(k); if (f) (el.querySelector(`button[data-kd="${f}"]:not([disabled])`) || el.querySelector('.kw')).focus({ preventScroll: true }); }
document.addEventListener('click', e => {
  const el = e.target.closest?.('.kino'); if (!el) return; const d = e.target.closest('[data-kd]'), k = el.dataset.k, n = kbilder(k).length;
  if (d) { if (d.classList.contains('kb') && kswipe === 'zu') { kswipe = null; return; } kstop(); return kgeh(el, d.dataset.kd); }
  const pl = e.target.closest('[data-kplay]'); if (pl) { if (ktimer) return kstop(); kstop(); if ((KI[k] || 0) === n - 1) kgeh(el, 'neu'); pl.textContent = 'Anhalten'; ktimer = setInterval(() => { if (!el.isConnected || (KI[k] || 0) >= n - 1) return kstop(); kgeh(el, 1); }, 4500); return; }
  const al = e.target.closest('[data-kall]'); if (al) { const o = el.querySelector('ol'); o.hidden = !o.hidden; al.textContent = o.hidden ? 'Alle Bilder zeigen' : 'Alle Bilder ausblenden'; o.innerHTML = o.hidden ? '' : kbilder(k).map(([s, t]) => `<li>${s}<p>${cap(t)}</p></li>`).join(''); }
});
document.addEventListener('pointerdown', e => { const b = e.target.closest?.('.kb'); kswipe = b ? { x: e.clientX, y: e.clientY, el: b.closest('.kino') } : null; });
document.addEventListener('pointerup', e => { const s = kswipe; if (!s?.el) return; const x = e.clientX - s.x, y = e.clientY - s.y; kswipe = null; if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y)) { kstop(); kgeh(s.el, x < 0 ? 1 : -1); kswipe = 'zu'; setTimeout(() => { if (kswipe === 'zu') kswipe = null; }, 60); } });
/** Längere Aufgaben als kurze Liste zum Abhaken */
const saetze = t => t.replace(/([a-zäöüß\d)%”“]{2}[.!?]) (?=[A-ZÄÖÜ])/g, '$1\n').split('\n');
const wdh = t => esc(t).replace(/\*([^*]+)\*(?: wiederholen)?/g, '<span class="wdh">$1</span><small class="wdt">immer wiederholen</small>');
const aufgabe = (t, key, ck) => { const l = saetze(t); return l.length < 2 ? `<p class="gross">${wdh(t)}</p>` : `<div class="auf">${l.map((s, i) => `<label class="chk"><input type="checkbox" data-ck="${key}-${i}"${ck[`${key}-${i}`] ? ' checked' : ''}><span>${wdh(s)}</span></label>`).join('')}</div>`; };
/** Probestück in kleinen Etappen, damit nichts vorausgesetzt wird */
function probeEtappen(p, g) {
  const hk = hk0(g), a = Math.ceil(g.g[0] * 1.3 / 2) * 2, P = { k: 'a', part: 'Probestück' }, f = g.f || 'fm', mu = muBase(p);
  return hk ? [{ ...P, id: 'q1', t: 'Luftmaschen', d: `${a} Luftmaschen häkeln, ganz locker.`, kin: ['lm'], skip: 1 }, { ...P, id: 'q3', t: 'Häkeln', d: `Reihe für Reihe ${UE[f]} häkeln. Am Ende jeder Reihe wenden. Aufhören, wenn das Stück 12 cm hoch ist.`, kin: [f, 'wendh'] }]
    : [{ ...P, id: 'q1', t: 'Anschlagen', d: `${a} Maschen anschlagen, ganz locker.`, kin: ['anschlag'], skip: 1 }, { ...P, id: 'q2', t: 'Nadeln halten', d: 'Beide Nadeln so in die Hände nehmen.', kin: ['halt'] },
      { ...P, id: 'q3', t: 'Stricken', d: `${{ glatt: 'Erste Reihe rechts, zweite Reihe links, immer im Wechsel.', kraus: 'Jede Reihe rechts stricken.' }[mu] || MUSTER[mu][3]} Am Ende jeder Reihe wenden. Aufhören, wenn das Stück 12 cm hoch ist.`, kin: mu === 'kraus' ? ['rechts', 'wend'] : ['rechts', 'links', 'wend'] },
      { ...P, id: 'q4', t: 'Abketten', d: 'Alle Maschen locker abketten. Faden 15 cm lang abschneiden. Fadenende durch die letzte Masche ziehen.', kin: ['abk'] }];
}
/** Zwischenziele: immer nur bis zur nächsten Zehn denken */
const zehner = (n, goal) => { const a = Math.floor(n / 10) * 10, w = goal ? Math.min(10, goal - a) : 10, k = n - a; return w < 1 ? '' : `<div class="zp"><span role="img" aria-label="${k} von ${w}">${Array.from({ length: w }, (_, i) => `<i${i < k ? ' class="ok"' : ''}></i>`).join('')}</span><p>${n && !k ? `<b>${n} geschafft.</b> Kurz Hände lockern.` : `Mini-Ziel: noch ${w - k}`}</p></div>`; };
/** So liest du dein Stück: ein Gedanke pro Bild */
function liesBilder(hk, m, c) {
  if (hk) { const z = (s, n) => [`<svg viewBox="0 0 240 160" role="img" aria-label="Zeichen für ${n}">${hz(s, 120, 78, Y1, 13)}</svg>`, 0]; return [[hschau({ ...m, st: 6 }, 3, c), 'Hier geht es los: Beim gelben Ring einstechen, dann immer weiter nach links.'], ...[['fm', 'Kreuz', 'eine feste Masche'], ['hst', 'T', 'ein halbes Stäbchen'], ['stb', 'T mit Strich', 'ein Stäbchen'], ['lm', 'Oval', 'eine Luftmasche']].map(([s, a, b]) => [z(s, b)[0], `${a.length < 3 ? 'Ein T' : a}: Das Zeichen für ${b}.`]), [BP.wendh[1][0][0], 'Reihe fertig: Umdrehen wie eine Buchseite. Bei Runden nie umdrehen.']]; }
  return [[frame(blass([170, 200].map(x => cord(`M${x - 13} 128 C${x - 16} 95 ${x - 13} 60 ${x - 2} 50`)).join('')) + NB + act() + needle(-20, 62, 226, 62) + NF + actF() + blass([170, 200].map(x => cord(`M${x - 2} 50 C${x + 13} 48 ${x + 16} 92 ${x + 13} 128`)).join('')) + cloth + arrow('M126 8 V26') + tx(192, 24, '1 Masche')), 'Eine Masche: Eine Schlaufe auf der Nadel. Jede Schlaufe zählt 1.'],
    [frame(vF(0, 0, 4, 3, { w: 60, h: 54 }) + spot(90, 78, 32)), 'Rechte Masche: Sie sieht aus wie ein V.'], [frame(vF(0, 0, 4, 3, { w: 60, h: 54, p: 1 }) + spot(90, 78, 32)), 'Linke Masche: Sie sieht aus wie ein kleines Knötchen.'],
    [schau({ ...m, pat: 'glatt', st: 6 }, 5, c), 'Richtung: Immer rechts anfangen und nach links arbeiten.'], [BP.wend[1][1][0], 'Reihe fertig: Umdrehen wie eine Buchseite. Bei Runden nie umdrehen.']];
}
LES.unshift({ id: 'halten', bp: 'halt', t: 'Nadeln halten', book: 'Faden und Nadeln halten' });
