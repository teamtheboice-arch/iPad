// Alle Zeichnungen der Seite: Knäuel, Material, Maschen-Schritte.
// Farben aus der Datenbank laufen immer durch hex(), nie roh ins SVG.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hex = (c, d = '#6f7fd0') => /^#[0-9a-f]{6}$/i.test(c || '') ? c : d;
const mix = (c, k, p) => `color-mix(in srgb,${c} ${100 - p}%,${k})`;
let uid = 0;

/* ---------- Knäuel ---------- */
function ball(cx, cy, r, color, color2, tex) {
  const c = hex(color), c2 = hex(color2, c), id = 'b' + (++uid), dark = mix(c, '#101030', 34), lite = mix(c, '#fff', 30), alt = c2 !== c ? c2 : lite;
  const chunky = tex === 'dick', step = chunky ? 9 : tex === 'fein' ? 4 : 6, w = chunky ? 2.6 : 1.5;
  const lens = (rx, rot, dx) => {
    let s = `<g transform="rotate(${rot}) translate(${dx} 0)"><ellipse rx="${rx}" ry="51" fill="${c}" stroke="${dark}" stroke-width="${w}"/>`;
    for (let x = rx - step, i = 0; x > 0; x -= step, i++) s += `<ellipse rx="${x}" ry="51" fill="none" stroke="${i % 2 ? dark : alt}" stroke-width="${i % 2 ? w : w * (c2 !== c ? 2.4 : 1)}"/>`;
    return s + '</g>';
  };
  let fuzz = '';
  if (tex === 'flauschig') {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 150; i++) {
      const a = rnd() * 6.283, r1 = 40 + rnd() * 9, r2 = r1 + 6 + rnd() * 11, b = a + (rnd() - .5) * .35;
      fuzz += `M${(r1 * Math.cos(a)).toFixed(1)} ${(r1 * Math.sin(a)).toFixed(1)}L${(r2 * Math.cos(b)).toFixed(1)} ${(r2 * Math.sin(b)).toFixed(1)}`;
    }
    fuzz = `<circle r="54" fill="${c}" opacity=".22"/><path d="${fuzz}" stroke="${lite}" stroke-width="1.1" stroke-linecap="round" opacity=".85"/>`;
  }
  let dots = '';
  if (tex === 'tweed') for (let i = 0; i < 34; i++) { const a = i * 2.4, q = 44 * Math.sqrt(i / 34); dots += `<circle cx="${(q * Math.cos(a)).toFixed(1)}" cy="${(q * Math.sin(a)).toFixed(1)}" r="1.7" fill="${i % 3 ? '#fff' : '#c4122f'}"/>`; }
  if (tex === 'pailletten') for (let i = 0; i < 46; i++) { const a = i * 2.4, q = 45 * Math.sqrt(i / 46), x = (q * Math.cos(a)).toFixed(1), y = (q * Math.sin(a)).toFixed(1); dots += `<g transform="translate(${x} ${y}) rotate(${i * 47 % 180})"><ellipse rx="4.2" ry="3.2" fill="${i % 3 ? mix(c, '#fff', 62) : '#fff'}" stroke="${dark}" stroke-width=".7"/><circle r=".9" fill="${dark}"/></g>`; }
  if (tex === 'glitzer') for (let i = 0; i < 30; i++) { const a = i * 2.4 + .6, q = 45 * Math.sqrt(i / 30), k = [5.5, 2.6, 3.8][i % 3], n = k * .2; dots += `<path transform="translate(${(q * Math.cos(a)).toFixed(1)} ${(q * Math.sin(a)).toFixed(1)})" d="M0 ${-k}L${n} ${-n}L${k} 0L${n} ${n}L0 ${k}L${-n} ${n}L${-k} 0L${-n} ${-n}z" fill="#fff" stroke="${dark}" stroke-width=".3"/>`; }
  return `<g transform="translate(${cx} ${cy}) scale(${r / 50})"><clipPath id="${id}"><circle r="48"/></clipPath>
<g clip-path="url(#${id})"><circle r="50" fill="${c}"/>${lens(48, 28, 0)}${lens(26, -48, -9)}${lens(17, 82, 14)}${dots}<ellipse cx="6" cy="34" rx="50" ry="26" fill="#101030" opacity=".13"/><ellipse cx="-17" cy="-25" rx="15" ry="9" transform="rotate(-35 -17 -25)" fill="#fff" opacity=".26"/></g>
<circle r="48" fill="none" stroke="${dark}" stroke-width="1.6"/>${fuzz}</g>`;
}
const PILE = { 1: [[80, 74, 54]], 2: [[42, 90, 38], [118, 90, 38]], 3: [[44, 95, 33], [114, 95, 33], [79, 38, 33]], 4: [[29, 102, 26], [80, 102, 26], [131, 102, 26], [55, 58, 26]], 5: [[29, 102, 26], [80, 102, 26], [131, 102, 26], [55, 58, 26], [105, 58, 26]], 6: [[29, 102, 26], [80, 102, 26], [131, 102, 26], [55, 58, 26], [105, 58, 26], [80, 14, 26]] };
/** Stapel: so viele Knäuel, wie wirklich da sind (ab 7 mit Zahl); angefangenes Knäuel ist kleiner. */
function pile(y) {
  const n = Math.max(0, Number(y.balls) || 0), full = Math.floor(n + 1e-6), rest = n - full > .04 ? n - full : 0;
  const shown = Math.min(6, Math.max(1, full + (rest ? 1 : 0))), spots = PILE[shown], tex = y.texture;
  let s = '';
  spots.forEach(([x, cy, r], i) => {
    const part = rest && full < 6 && i === shown - 1, k = part ? Math.max(.45, Math.cbrt(rest)) : 1;
    s += ball(x, cy + r * (1 - k), r * k, y.color, y.color2, tex);
  });
  const [bx, by, br] = spots[shown === 1 ? 0 : shown > 3 ? 2 : 1];
  const tail = `<path d="M${bx + br * .5} ${by + br * .82} q18 12 ${Math.max(6, 158 - bx - br * .5 - 14)} ${128 - by - br * .82 - 2}" fill="none" stroke="${hex(y.color)}" stroke-width="3" stroke-linecap="round"/>`;
  return `<svg viewBox="-6 -16 172 146" aria-hidden="true" class="pile"${n ? '' : ' style="opacity:.3"'}>${tail}${s}</svg>`;
}

/* ---------- Material ---------- */
function thing(m) {
  const c = hex(m.color, '#c4122f'), d = mix(c, '#101030', 30), l = mix(c, '#fff', 45), L = `stroke="${d}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
  const wood = '#d9a566', wd = '#8a5a2b', steel = '#aab2c8', S = {
    stoff: `<g ${L}><rect x="18" y="86" width="124" height="28" rx="13" fill="${c}"/><rect x="24" y="58" width="112" height="28" rx="13" fill="${l}"/><rect x="18" y="30" width="124" height="28" rx="13" fill="${c}"/></g><g fill="#fff" opacity=".75">${[40, 62, 84, 106, 124].map(x => `<circle cx="${x}" cy="44" r="4"/><circle cx="${x - 6}" cy="100" r="4"/>`).join('')}</g><path d="M36 72h88" stroke="${d}" stroke-width="2" stroke-dasharray="6 5"/>`,
    stricknadel: `<g stroke="${wd}" stroke-width="1.5"><path d="M26 112 L128 14 l6 -2 -2 6 L34 120z" fill="${wood}"/><path d="M134 112 L32 14 l-6 -2 2 6 L126 120z" fill="${wood}"/></g><circle cx="28" cy="116" r="9" fill="${c}" ${L}/><circle cx="132" cy="116" r="9" fill="${c}" ${L}/>`,
    rundnadel: `<path d="M46 62C14 138 146 138 114 62" fill="none" stroke="${c}" stroke-width="5"/><g fill="${wood}" stroke="${wd}" stroke-width="1.5"><path d="M41 64 L56 14 l3 -4 1 5 L51 67z"/><path d="M119 64 L104 14 l-3 -4 -1 5 L109 67z"/></g>`,
    haekelnadel: `<path d="M24 118 L118 24" stroke="${steel}" stroke-width="9" stroke-linecap="round"/><path d="M52 90 L84 58" stroke="${c}" stroke-width="17" stroke-linecap="round"/><path d="M118 24 q12 -12 16 0 q0 8 -9 8" fill="none" stroke="${steel}" stroke-width="7" stroke-linecap="round"/>`,
    perlen: `<path d="M44 34h72v12q14 8 14 24v34q0 14 -14 14H44q-14 0 -14 -14V70q0 -16 14 -24z" fill="#fff" fill-opacity=".55" stroke="${d}" stroke-width="2.5"/><rect x="40" y="18" width="80" height="18" rx="5" fill="${d}"/>${[[46, 104], [66, 106], [86, 104], [106, 105], [56, 88], [77, 88], [98, 88], [115, 90], [44, 74], [68, 71], [90, 71], [110, 74]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="10" fill="${i % 3 === 0 ? l : i % 3 === 1 ? c : '#f7bfcb'}" stroke="${d}" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="2.6" fill="${d}"/>`).join('')}`,
    band: `<path d="M96 100 q40 10 52 -8 q4 20 -10 26 H80z" fill="${l}" ${L}/><circle cx="72" cy="68" r="50" fill="${c}" ${L}/><circle cx="72" cy="68" r="37" fill="none" stroke="${l}" stroke-width="4"/><circle cx="72" cy="68" r="26" fill="none" stroke="${d}" stroke-width="2"/><circle cx="72" cy="68" r="14" fill="#fff" ${L}/>`,
    knopf: `<g ${L}><circle cx="58" cy="54" r="38" fill="${c}"/><circle cx="58" cy="54" r="27" fill="${l}"/><circle cx="116" cy="94" r="24" fill="${c}"/><circle cx="116" cy="94" r="16" fill="${l}"/></g><g fill="${d}">${[[50, 46], [66, 46], [50, 62], [66, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5"/>`).join('')}<circle cx="110" cy="94" r="3.5"/><circle cx="122" cy="94" r="3.5"/></g>`,
    naehgarn: `<g ${L}><rect x="46" y="14" width="68" height="16" rx="6" fill="${wood}" stroke="${wd}"/><rect x="54" y="30" width="52" height="72" fill="${c}"/><rect x="46" y="102" width="68" height="16" rx="6" fill="${wood}" stroke="${wd}"/></g>${[40, 50, 60, 70, 80, 90].map(y => `<path d="M54 ${y} l52 5" stroke="${d}" stroke-width="2"/>`).join('')}<path d="M106 92 q26 -4 30 -40" fill="none" stroke="${c}" stroke-width="2.5"/>`,
    marker: `<g fill="none" stroke-width="7" stroke-linecap="round"><path d="M52 104 V54 a18 18 0 0 1 36 0 V96 a8 8 0 0 1 -16 0" stroke="${c}"/><path d="M106 110 V74 a13 13 0 0 1 26 0 V104" stroke="${steel}" stroke-width="4.5"/></g><path d="M52 104 q0 10 20 -6" fill="none" stroke="${d}" stroke-width="4"/>`,
    filz: `<path d="M34 96C6 92 8 50 40 48C44 14 102 8 114 40C150 40 156 90 122 98C104 118 54 116 34 96z" fill="${c}" ${L}/><g fill="none" stroke-linecap="round"><path d="M30 82C30 60 60 54 82 64S124 82 134 62" stroke="${l}" stroke-width="9"/><path d="M44 58C58 34 92 28 106 46" stroke="${hex(m.color2, "") || l}" stroke-width="7"/><path d="M42 96C62 84 92 104 116 88" stroke="${hex(m.color2, "") || l}" stroke-width="7"/><path d="M28 72C40 54 70 50 90 58S126 70 136 54M50 46C64 28 92 26 104 38M50 104C70 94 94 108 112 98" stroke="${d}" stroke-width="1.8" opacity=".6"/></g>`,
    filznadel: `<rect x="24" y="78" width="112" height="38" rx="7" fill="#f3e3a6" stroke="#b79a3d" stroke-width="2.5"/><path d="M46 16h16l74 64" fill="none" stroke="${steel}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" transform="translate(-24 0)"/><path d="M58 32l14 12" stroke="${c}" stroke-width="16" stroke-linecap="round"/><path d="M84 59l5 -5M92 66l5 -5M100 73l5 -5" stroke="${steel}" stroke-width="2.5"/>`,
    wollnadel: `<path d="M22 112L126 18" stroke="${steel}" stroke-width="8" stroke-linecap="round"/><path d="M106 36L122 21" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M114 29C150 40 150 74 112 74S66 96 104 110S146 108 150 100" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`,
    schere: `<g stroke-linejoin="round"><path d="M88 72L40 10q-8 12 2 22L74 78z" fill="${steel}" stroke="#6b7390" stroke-width="2"/><path d="M72 72L120 10q8 12 -2 22L86 78z" fill="#c9cfdf" stroke="#6b7390" stroke-width="2"/></g><g fill="none" stroke="${c}" stroke-width="9"><circle cx="56" cy="98" r="18"/><circle cx="104" cy="98" r="18"/></g><circle cx="80" cy="66" r="4.5" fill="#6b7390"/>`,
    massband: `<path d="M64 112H150V92H64" fill="${l}" ${L}/><circle cx="60" cy="62" r="50" fill="${c}" ${L}/><circle cx="60" cy="62" r="34" fill="${l}" stroke="${d}" stroke-width="2"/><circle cx="60" cy="62" r="10" fill="#fff" ${L}/><path d="M84 112v-9M98 112v-13M112 112v-9M126 112v-13M140 112v-9" stroke="${d}" stroke-width="2.5"/>`,
    sonst: `<g ${L}><rect x="24" y="52" width="112" height="64" rx="8" fill="${c}"/><rect x="18" y="34" width="124" height="22" rx="7" fill="${l}"/></g><circle cx="80" cy="84" r="11" fill="#fff" stroke="${d}" stroke-width="2.5"/>`
  };
  return `<svg viewBox="0 0 160 126" aria-hidden="true" class="pile">${S[m.kind] || S.sonst}</svg>`;
}

/* ---------- Maschenbilder: Nadel links = blau gefüllt, rechts = rot, neuer Faden = rosa/rot ---------- */
const Y1 = '#5b6ccb', Y1d = '#35449c', NEW = '#e23a55', NEWd = '#96142b';
const cord = (d, c = Y1, e = Y1d, w = 9) => `<path d="${d}" fill="none" stroke="${e}" stroke-width="${w + 3}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const needle = (x1, y1, x2, y2, c = '#e0b070') => { // Spitze bei x2,y2
  const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  return `<g transform="translate(${x1} ${y1}) rotate(${a})"><path d="M0 -6H${L - 20}Q${L - 6} -4 ${L} 0Q${L - 6} 4 ${L - 20} 6H0z" fill="${c}" stroke="${c === RC ? '#0f5a45' : '#7a4d20'}" stroke-width="1.8"/></g>`;
};
const bdg = (x, y, t) => `<g class="bd"><circle cx="${x}" cy="${y}" r="10.5" fill="#fff" stroke="${t === 'R' ? '#0f5a45' : '#7a4d20'}" stroke-width="3"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" style="font-size:13px;fill:#1c2250">${t}</text></g>`; // L und R auf den Nadeln
const LN = (tip = 176) => needle(-20, 62, tip, 62) + bdg(11, 62, 'L'), RC = '#35b58b';
const backLeg = (x, w = 13) => cord(`M${x - w} 128 C${x - w - 3} 95 ${x - w} 60 ${x - 2} 50`);
const frontLeg = (x, w = 13) => cord(`M${x - 2} 50 C${x + w} 48 ${x + w + 3} 92 ${x + w} 128`);
const others = [40], blass = s => `<g opacity=".38">${s}</g>`; // blass = gerade nicht wichtig
const arrow = (d, n, x, y) => `<path class="ap" d="${d}" fill="none" stroke="#1c2250" stroke-width="10.5" stroke-linecap="round" marker-end="url(#pfo)"/><path d="${d}" fill="none" stroke="#ffd23f" stroke-width="6" stroke-linecap="round" marker-end="url(#pf)"/>${n ? `<g class="nr"><circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y + 5}" text-anchor="middle">${n}</text></g>` : ''}`; // gelb = diese Bewegung
const spot = (x, y, r = 13) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#1c2250" stroke-width="7"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#ffd23f" stroke-width="4"/>`; // gelber Ring = genau hier
const pin = (x, y, t, X, Y) => `<path d="M${x} ${y > Y ? y - 14 : y + 5}L${X} ${Y}" stroke="var(--ink)" stroke-width="2"/>${tx(x, y, t)}`;
const tx = (x, y, t, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;
const frame = (inner, label = "Skizze zum Schritt") => `<svg viewBox="0 0 240 160" role="img" aria-label="${esc(label)}">${inner}</svg>`;
const cloth = `<path d="M-10 126H250V170H-10z" fill="var(--bg)"/><g opacity=".4"><path d="M-10 126H250V170H-10z" fill="${Y1}"/><path d="${Array.from({ length: 14 }, (_, i) => `M${i * 19 - 8} 132l9 11 9 -11M${i * 19 - 8} 147l9 11 9 -11`).join('')}" fill="none" stroke="${Y1d}" stroke-width="3"/></g>`;

const act = (n = 24) => backLeg(126, n), actF = (n = 24) => frontLeg(126, n), NB = blass(others.map(x => backLeg(x)).join('')), NF = blass(others.map(x => frontLeg(x)).join('')), RHN = needle(214, 187, 70, 34, RC), RF = `<g clip-path="url(#low)">${RHN}</g>` + bdg(180, 149, 'R');
const HAND = (u = '', o = '', nam, n = [120, -30, 120, 42]) => `<g fill="#f7bfcb" stroke="#1c2250" stroke-width="2.5"><path d="M36 170 V62 a20 20 0 0 1 40 0 V170z"/><path d="M164 170 V42 a18 18 0 0 1 36 0 V170z"/></g>` + cord('M120 26 Q96 36 78 70 Q56 92 34 74', NEW, NEWd, 7) + cord('M120 26 Q146 30 162 48 Q182 66 202 52', NEW, NEWd, 7) + cord('M200 62 Q180 78 164 66 L132 156', NEW, NEWd, 7) + u + cord('M36 84 Q56 104 80 92 L108 156', NEW, NEWd, 7) + needle(...n, RC) + (nam ? `<g style="--ink:#1c2250">${`<g transform="rotate(-90 61 126)">${tx(61, 126, 'Daumen')}</g><g transform="rotate(-90 187 116)">${tx(187, 116, 'Zeigefinger')}</g>`}</g>` : '') + o;
const F = {
  // rechte Masche
  k1: frame(cord('M70 8 Q170 4 246 30', NEW, NEWd, 6) + NB + act() + RHN + LN() + NF + actF() + cloth + RF + spot(127, 95, 11) + arrow('M206 124 L164 82') + tx(188, 44, 'Faden hinten'), 'Rechte Nadel sticht von vorn in die Masche und kommt hinten heraus'),
  k2: frame(cord('M84 58 Q150 84 246 44', NEW, NEWd, 6) + NB + act() + RHN + cord('M4 14 Q60 2 92 22 Q108 38 84 58', NEW, NEWd, 6) + LN() + NF + actF() + cloth + RF + arrow('M140 6 Q146 34 118 44'), 'Faden von links über die Spitze der rechten Nadel legen'),
  k3: frame(cord('M4 12 Q90 0 116 60', NEW, NEWd, 6) + cord('M138 60 Q190 20 246 40', NEW, NEWd, 6) + NB + act() + cord('M116 56 C108 84 110 118 126 118', NEW, NEWd, 7) + LN() + NF + actF() + cloth + needle(262, 146, 92, 84, RC) + cord('M126 118 C142 118 142 84 138 72', NEW, NEWd, 7) + bdg(206, 126, 'R') + arrow('M72 84 Q74 128 108 134'), 'Nadel zieht den neuen Faden als Schlinge nach vorn durch die Masche'),
  k4: frame(cord('M4 12 Q150 -4 196 40 Q214 70 206 122', NEW, NEWd, 6) + NB + needle(-20, 62, 96, 62) + bdg(11, 62, 'L') + NF + cord('M142 130 C138 100 150 88 168 88 C186 88 198 100 194 130') + cord('M150 108 C146 70 152 50 168 48', NEW, NEWd, 8) + needle(260, 62, 126, 62, RC) + bdg(226, 62, 'R') + cord('M168 48 C186 48 192 74 186 108', NEW, NEWd, 8) + cloth + arrow('M84 88 Q104 112 128 108') + tx(110, 36, 'neue Masche', 'middle'), 'Alte Masche rutscht von der linken Nadel, die neue sitzt rechts'),
  // linke Masche
  p1: frame(NB + act() + LN() + NF + needle(262, 104, 78, 30, RC) + bdg(214, 85, 'R') + actF() + cloth + cord('M4 112 Q110 118 170 110 T246 122', NEW, NEWd, 6) + spot(149, 58, 11) + arrow('M226 58 L184 42') + tx(60, 98, ''), 'Rechte Nadel sticht von rechts nach links in die Masche, der Faden liegt vorn'),
  p2: frame(NB + act() + LN() + NF + cord('M106 26 Q124 22 126 50', NEW, NEWd, 6) + needle(262, 104, 78, 30, RC) + bdg(214, 85, 'R') + actF() + cloth + cord('M4 108 Q84 108 96 66 Q100 40 106 26', NEW, NEWd, 6) + cord('M126 58 Q150 104 246 124', NEW, NEWd, 6) + arrow('M66 108 Q66 40 88 18'), 'Faden von vorn über die rechte Nadel legen'),
  p3: frame(NB + needle(262, 40, 84, 24, RC) + bdg(220, 36, 'R') + cord('M116 108 C102 66 110 16 128 16 C146 16 146 62 142 108', NEW, NEWd, 7) + act() + LN() + NF + actF() + cloth + arrow('M180 112 Q200 88 180 58') + tx(214, 92, 'hinten'), 'Nadel schiebt den neuen Faden als Schlinge nach hinten durch die Masche'),
  p4: frame(NB + needle(-20, 62, 96, 62) + bdg(11, 62, 'L') + NF + cord('M150 108 C146 70 152 50 168 48', NEW, NEWd, 8) + needle(260, 62, 126, 62, RC) + bdg(226, 62, 'R') + cord('M168 48 C186 48 192 74 186 108', NEW, NEWd, 8) + cord('M142 112 Q168 90 196 112') + cloth + cord('M4 118 Q120 122 206 112', NEW, NEWd, 6) + spot(168, 101, 15) + arrow('M84 86 Q104 100 130 94') + tx(150, 34, 'vorn ein Knötchen'), 'Alte Masche rutscht ab, vorn liegt ein Knötchen'),
  // Anschlag
  c1: frame(`<rect x="20" y="104" width="200" height="22" rx="4" fill="#ffd9e0" stroke="var(--ink)" stroke-width="2"/><path d="${Array.from({ length: 19 }, (_, i) => `M${30 + i * 10} 104v${i % 5 ? 7 : 13}`).join('')}" stroke="var(--ink)" stroke-width="2"/>` + cord('M20 84 H86 M86 84 H152 M152 84 H218', NEW, NEWd, 7) + `<path d="M22 60h62M88 60h62M154 60h62" stroke="var(--ink)" stroke-width="3"/>` + tx(53, 48, '1×') + tx(119, 48, '2×') + tx(185, 48, '3×') + tx(120, 148, 'Breite vom Strickstück'), 'Fadenende: dreimal die Breite abmessen'),
  c2: frame(cord('M20 120 Q70 120 110 100 C150 76 146 34 112 34 C76 34 76 80 116 100', NEW, NEWd, 8) + cord('M116 100 Q160 122 224 120', NEW, NEWd, 8) + spot(113, 100, 15) + tx(44, 146, 'Ende') + tx(196, 146, 'zum Knäuel') + arrow('M168 76 Q176 20 128 12'), 'Faden zu einem Kringel legen'),
  c2b: frame(cord('M224 120 Q172 124 134 108', NEW, NEWd, 8) + cord('M20 120 Q70 120 110 100 C150 76 146 34 112 34 C76 34 76 80 116 100', NEW, NEWd, 8) + cord('M134 108 C96 96 98 60 112 60 C128 60 128 92 150 112', '#f07f92', NEWd, 7) + tx(44, 146, 'Ende') + tx(196, 146, 'zum Knäuel') + arrow('M170 98 Q160 66 134 62'), 'Den Knäuelfaden als Schlaufe durch den Kringel holen'),
  c2c: frame(needle(250, 50, 40, 50, RC) + bdg(214, 50, 'R') + cord('M128 112 C104 94 98 34 120 32 C142 30 138 88 114 102', NEW, NEWd, 7) + cord('M108 100 Q122 90 134 104 Q130 122 34 126', NEW, NEWd, 7) + cord('M126 114 Q150 128 220 126', NEW, NEWd, 7) + arrow('M84 146 H40') + arrow('M160 146 H204') + tx(122, 150, 'ziehen'), 'Schlaufe auf die Nadel, an beiden Fäden ziehen'),
  c3: frame(HAND('', tx(120, 104, '') + pin(30, 24, 'Ende', 42, 66) + pin(212, 20, 'Knäuel', 196, 44), 1), 'Fadenende über dem Daumen, Knäuelfaden über dem Zeigefinger'),
  c4: frame(HAND(arrow('M62 152 L104 104'), ''), 'Nadel von unten unter dem Daumenfaden hindurch'),
  c5: frame(HAND('', arrow('M100 108 Q178 96 152 50')), 'Nadel über den Zeigefingerfaden und ihn mitnehmen'),
  c6: frame(HAND(arrow('M146 48 Q150 96 112 98 Q92 104 62 150')), 'Mit dem Faden durch die Daumenschlinge zurück'),
  c7: frame(needle(250, 46, 40, 46, RC) + bdg(214, 46, 'R') + [100, 136].map(x => cord(`M${x + 6} 78 C${x - 16} 70 ${x - 12} 28 ${x} 28 C${x + 12} 28 ${x + 14} 70 ${x - 6} 78`, NEW, NEWd, 7)).join('') + cord('M94 80 Q118 90 142 80', NEW, NEWd, 7) + cord('M98 84 L60 136', NEW, NEWd, 6) + cord('M138 84 L178 136', NEW, NEWd, 6) + arrow('M46 98 L28 124') + arrow('M194 98 L212 124') + tx(118, 124, 'ziehen'), 'Daumen heraus, an beiden Fäden sanft festziehen'),
  // Zunahme
  i1: frame([40, 74].map(x => backLeg(x)).join('') + needle(-20, 62, 96, 62) + bdg(11, 62, 'L') + [40, 74].map(x => frontLeg(x)).join('') + [168, 202].map(x => backLeg(x)).join('') + needle(260, 62, 144, 62, RC) + bdg(230, 62, 'R') + [168, 202].map(x => frontLeg(x)).join('') + cloth + cord('M87 112 Q121 128 155 112', NEW, NEWd, 8) + spot(121, 118, 15) + arrow('M121 36 V84') + tx(121, 22, 'dieser Querfaden'), 'Querfaden zwischen zwei Maschen'),
  i2: frame(cloth + cord('M84 122 C92 96 98 58 116 52', NEW, NEWd, 8) + LN(172) + cord('M116 52 C140 50 146 92 158 122', NEW, NEWd, 8) + arrow('M214 116 Q214 84 166 82') + tx(120, 28, 'von vorn auf die Nadel'), 'Querfaden von vorn auf die linke Nadel heben'),
  i2b: frame(needle(214, 187, 74, 26, RC) + cloth + cord('M84 122 C92 96 98 58 116 52', NEW, NEWd, 8) + LN(172) + cord('M116 52 C140 50 146 92 158 122', NEW, NEWd, 8) + `<g clip-path="url(#low)">${needle(214, 187, 74, 26, RC)}</g>` + bdg(180, 148, 'R') + spot(98, 82, 11) + arrow('M206 118 L168 78') + tx(176, 28, 'hinten hinein'), 'Ins hintere Maschenglied stechen und rechts stricken'),
  i3: frame(cloth + cord('M158 122 C146 92 140 50 116 52', NEW, NEWd, 8) + LN(172) + cord('M116 52 C98 58 92 96 84 122', NEW, NEWd, 8) + arrow('M26 116 Q24 86 74 84') + tx(120, 28, 'von hinten auf die Nadel'), 'Querfaden von hinten auf die linke Nadel heben'),
  // Abketten
  b1: frame(LN(70) + cloth + [132, 178].map((x, i) => cord(`M${x - 14} 128 C${x - 17} 90 ${x - 14} 50 ${x} 50`, i ? Y1 : NEW, i ? Y1d : NEWd)).join('') + needle(260, 62, 98, 62, RC) + [132, 178].map((x, i) => cord(`M${x} 50 C${x + 14} 50 ${x + 17} 90 ${x + 14} 128`, i ? Y1 : NEW, i ? Y1d : NEWd)).join('') + tx(132, 34, '2.') + bdg(224, 62, 'R') + tx(178, 34, '1.'), 'Zwei Maschen rechts stricken'),
  b2: frame(cloth + cord('M118 128 C115 90 118 50 132 50', NEW, NEWd) + needle(260, 62, 98, 62, RC) + cord('M132 50 C146 50 149 90 146 128', NEW, NEWd) + cord('M168 128 C160 100 130 96 112 74 C100 56 96 36 112 34 C130 32 150 80 192 128') + needle(20, 20, 118, 48) + bdg(226, 62, 'R') + bdg(38, 25, 'L') + spot(114, 46, 13) + arrow('M190 88 Q176 8 112 14'), 'Erste Masche über die zweite heben'),
  b3: frame(cloth + `<g>${[190, 216].map(x => cord(`M${x - 18} 122 Q${x - 6} 108 ${x + 10} 122`)).join('')}</g>` + cord('M118 128 C115 90 118 50 132 50', NEW, NEWd) + needle(260, 62, 98, 62, RC) + cord('M132 50 C146 50 149 90 146 128', NEW, NEWd) + LN(70) + frontLeg(48) + bdg(224, 62, 'R') + tx(196, 96, 'Rand') + tx(132, 34, '1 bleibt'), 'Eine Masche bleibt, weiter bis zum Ende')
};
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><marker id="pfo" viewBox="0 0 12 12" refX="4" refY="6" markerWidth="29" markerHeight="29" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 0.6L11 6L1 11.4z" fill="#1c2250" stroke="#1c2250" stroke-width="1" stroke-linejoin="round"/></marker><marker id="pf" viewBox="0 0 12 12" refX="4" refY="6" markerWidth="29" markerHeight="29" markerUnits="userSpaceOnUse" orient="auto"><path d="M2 2.6L8.6 6L2 9.4z" fill="#ffd23f"/></marker><marker id="pr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c4122f"/></marker><clipPath id="low"><path d="M106 118L150 78H320V260H106z"/></clipPath></defs></svg>`;

/** Musterprobe: fn(col,row) → 1 = V (rechts), 0 = Knötchen (links) */
function swatch(fn, c = '#5b6ccb') {
  let s = ''; const d = mix(c, '#101030', 42);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 10; x++) {
    const X = x * 20, Yy = y * 17;
    s += fn(x, y) ? `<path d="M${X + 2} ${Yy + 1}L${X + 10} ${Yy + 13}L${X + 18} ${Yy + 1}" fill="none" stroke="${c}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M${X + 10} ${Yy + 13}V${Yy + 17}" stroke="${d}" stroke-width="1.5"/>`
      : `<path d="M${X + 4} ${Yy + 12}Q${X + 10} ${Yy + 1} ${X + 16} ${Yy + 12}" fill="none" stroke="${c}" stroke-width="7.5" stroke-linecap="round"/>`;
  }
  return `<svg viewBox="0 0 200 136" aria-hidden="true"><rect width="200" height="136" fill="${d}"/>${s}</svg>`;
}
