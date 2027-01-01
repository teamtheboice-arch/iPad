// Kleine Belohnungen: Emojis platzen am Knopf oder regnen, wenn etwas geschafft ist. Bei „Bewegung reduzieren“ bleibt alles ruhig.
const RUHIG = matchMedia('(prefers-reduced-motion:reduce)'), BALL = ['beere', 'creme', 'glitzer', 'kakao', 'petrol', 'salbei'];
const THEMA = [[/katze/i, '🐈🐾🧶'], [/hase/i, '🐇🥕🌸'], [/kitz|huendchen/i, '🦌🌿🍂'], [/hund/i, '🐕🦴🐾'], [/lamm|schaf/i, '🐑🌼☁️'], [/tuch|schal|raupe/i, '🧣✨🧶'], [/f(ä|ae)ust/i, '🧤❄️🧶'], [/bag|tote|tasche/i, '👜✨🧶'], [/rock/i, '💃🌸✨'], [/bonnet|haube|balaclava|kapuze/i, '🎀❄️🧶'], [/sweater|pulli|pullover|top|jacke|cardigan/i, '🧶💃✨']];
const themaVon = p => p ? (THEMA.find(t => t[0].test(p.title || '') || t[0].test(oid(p)))?.[1] || (cr(p) === 'naehen' ? '🪡🧵✂️' : '🧶🪡✨')) : '🧶🪡✨';
const zeichen = s => [...new Intl.Segmenter('de', { granularity: 'grapheme' }).segment(s)].map(x => x.segment);
let FE;
function festEbene() { // liegt auch über offenen Fenstern
  if (!FE) { FE = document.createElement('div'); FE.id = 'fest'; FE.setAttribute('aria-hidden', 'true'); if (FE.showPopover) FE.popover = 'manual'; }
  if (!FE.isConnected) document.body.append(FE); if (FE.showPopover) { try { FE.hidePopover(); } catch {} try { FE.showPopover(); } catch {} } return FE;
}
function festTeil(t, von, auf, o) { const e = document.createElement('span'), L = FE; if (t[0] === '#') { e.innerHTML = `<img src="img/b-${t.slice(1)}.webp" alt="">`; } else e.textContent = t; e.style.fontSize = o.gr + 'px'; L.append(e); const a = e.animate(auf, { duration: o.ms, delay: o.warte || 0, easing: o.kurve || 'linear', fill: 'both' }); a.onfinish = a.oncancel = () => { e.remove(); if (!L.childElementCount && L.hidePopover) try { L.hidePopover(); } catch {} }; }
/** Platzt an einem Knopf auf. text erscheint groß darüber, z. B. „+1“ */
function plopp(el, set = '🧶✨', n = 8, text = '') {
  if (RUHIG.matches || !el?.getBoundingClientRect) return; const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, z = zeichen(set); if (!r.width) return; festEbene();
  for (let i = 0; i < n; i++) { const w = Math.PI * (1.08 + .84 * (n > 1 ? i / (n - 1) : Math.random())) + (Math.random() - .5) * .2, d = Math.max(70, r.width * .5) + Math.random() * 90, X = x + Math.cos(w) * d, Y = y + Math.sin(w) * d, k = (Math.random() - .5) * 120;
    festTeil(z[i % z.length], 0, [{ transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(.2)`, opacity: 1 }, { transform: `translate(${X}px,${Y}px) translate(-50%,-50%) scale(1) rotate(${k / 2}deg)`, opacity: 1, offset: .45, easing: 'ease-in' }, { transform: `translate(${X + Math.cos(w) * 30}px,${Y + 130}px) translate(-50%,-50%) scale(.9) rotate(${k}deg)`, opacity: 0 }], { gr: 24 + Math.random() * 14, ms: 900 + Math.random() * 300, kurve: 'ease-out' }); }
  if (text) festTeil(text, 0, [{ transform: `translate(${x}px,${r.top + 6}px) translate(-50%,-50%) scale(.6)`, opacity: 0 }, { transform: `translate(${x}px,${r.top - 24}px) translate(-50%,-50%) scale(1.1)`, opacity: 1, offset: .25 }, { transform: `translate(${x}px,${r.top - 60}px) translate(-50%,-50%) scale(1)`, opacity: 0 }], { gr: n > 4 ? 46 : 30, ms: 900, kurve: 'ease-out' });
}
/** Großer Regen über den ganzen Bildschirm, mit deinen ausgeschnittenen Knäueln */
function regen(set = '🧶🪡✨', n = 46) {
  if (RUHIG.matches) return; const z = zeichen(set), W = innerWidth, H = innerHeight; festEbene();
  for (let i = 0; i < n; i++) { const gr = 26 + Math.random() * 34, x = Math.random() * W, k = (Math.random() - .5) * 500, t = i % 4 ? z[i % z.length] : '#' + BALL[i / 4 % BALL.length | 0];
    festTeil(t, 0, [{ transform: `translate(${x}px,-90px) rotate(0)` }, { transform: `translate(${x + (Math.random() - .5) * 180}px,${H + 90}px) rotate(${k}deg)` }], { gr, ms: 1900 + Math.random() * 1500, warte: Math.random() * 1100, kurve: 'cubic-bezier(.35,.1,.75,.9)' }); }
}
