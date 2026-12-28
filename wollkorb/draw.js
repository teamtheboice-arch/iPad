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
    sonst: `<g ${L}><rect x="24" y="52" width="112" height="64" rx="8" fill="${c}"/><rect x="18" y="34" width="124" height="22" rx="7" fill="${l}"/></g><circle cx="80" cy="84" r="11" fill="#fff" stroke="${d}" stroke-width="2.5"/>`
  };
  return `<svg viewBox="0 0 160 126" aria-hidden="true" class="pile">${S[m.kind] || S.sonst}</svg>`;
}

/* ---------- Maschenbilder: Nadel links = blau gefüllt, rechts = rot, neuer Faden = rosa/rot ---------- */
const Y1 = '#5b6ccb', Y1d = '#35449c', NEW = '#e23a55', NEWd = '#96142b';
const cord = (d, c = Y1, e = Y1d, w = 9) => `<path d="${d}" fill="none" stroke="${e}" stroke-width="${w + 3}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const needle = (x1, y1, x2, y2, c = '#e0b070') => { // Spitze bei x2,y2
  const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  return `<g transform="translate(${x1} ${y1}) rotate(${a})"><path d="M0 -6H${L - 20}Q${L - 6} -4 ${L} 0Q${L - 6} 4 ${L - 20} 6H0z" fill="${c}" stroke="#7a4d20" stroke-width="1.8"/></g>`;
};
const LN = (tip = 176) => needle(-20, 62, tip, 62), RC = '#f0cf9c';
const backLeg = (x, w = 13) => cord(`M${x - w} 128 C${x - w - 3} 95 ${x - w} 60 ${x - 2} 50`);
const frontLeg = (x, w = 13) => cord(`M${x - 2} 50 C${x + w} 48 ${x + w + 3} 92 ${x + w} 128`);
const others = [28, 66];
const arrow = d => `<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="3.5" stroke-linecap="round" marker-end="url(#pf)"/>`;
const tx = (x, y, t, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;
const frame = (inner, label) => `<svg viewBox="0 0 240 160" role="img" aria-label="${esc(label)}">${inner}</svg>`;
const cloth = `<path d="M-10 126H250V170H-10z" fill="${Y1}"/><path d="${Array.from({ length: 14 }, (_, i) => `M${i * 19 - 8} 132l9 11 9 -11M${i * 19 - 8} 147l9 11 9 -11`).join('')}" fill="none" stroke="${Y1d}" stroke-width="3"/>`;

const F = {
  // rechte Masche
  k1: frame(cord('M18 10 Q120 0 236 70', NEW, NEWd, 6) + others.map(x => backLeg(x)).join('') + backLeg(122, 20) + needle(232, 150, 92, 14, RC) + LN() + others.map(x => frontLeg(x)).join('') + frontLeg(122, 22) + `<g clip-path="url(#low)">${needle(232, 150, 92, 14, RC)}</g>` + cloth, 'Rechte Nadel sticht von vorn nach hinten in die Masche'),
  k2: frame(cord('M112 42 Q96 60 150 58 Q200 60 236 92', NEW, NEWd, 6) + others.map(x => backLeg(x)).join('') + backLeg(122, 20) + needle(232, 150, 92, 14, RC) + cord('M18 6 Q90 -4 120 24 Q124 34 112 44', NEW, NEWd, 6) + LN() + others.map(x => frontLeg(x)).join('') + frontLeg(122, 22) + `<g clip-path="url(#low)">${needle(232, 150, 92, 14, RC)}</g>` + cloth + arrow('M62 24 Q84 22 100 46'), 'Faden um die rechte Nadel holen'),
  k3: frame(cord('M18 10 Q130 0 180 60 Q170 80 158 92', NEW, NEWd, 6) + others.map(x => backLeg(x)).join('') + backLeg(122, 20) + LN() + others.map(x => frontLeg(x)).join('') + frontLeg(122, 22) + cloth + needle(236, 128, 104, 84, RC) + cord('M128 118 C116 96 124 78 140 82 C158 88 154 104 150 120', NEW, NEWd, 7) + arrow('M100 40 Q84 66 96 100'), 'Schlinge nach vorn durch die Masche ziehen'),
  k4: frame(others.map(x => backLeg(x)).join('') + needle(-20, 62, 104, 62) + others.map(x => frontLeg(x)).join('') + cord('M18 10 Q120 -4 186 40 Q214 70 204 118', NEW, NEWd, 6) + cord('M146 130 C142 98 150 84 170 84 C190 84 196 98 192 130') + cord('M152 108 C148 70 154 50 168 48', NEW, NEWd, 7) + needle(260, 62, 130, 62, RC) + cord('M168 48 C186 48 190 74 186 108', NEW, NEWd, 7) + cloth + arrow('M108 92 Q122 104 138 100'), 'Alte Masche von der linken Nadel gleiten lassen'),
  // linke Masche
  p1: frame(others.map(x => backLeg(x)).join('') + backLeg(122, 20) + LN() + others.map(x => frontLeg(x)).join('') + needle(246, 96, 84, 34, RC) + frontLeg(122, 22) + cloth + cord('M18 100 Q110 108 160 104 T236 120', NEW, NEWd, 6), 'Faden vorn, rechte Nadel sticht von rechts nach links ein'),
  p2: frame(others.map(x => backLeg(x)).join('') + backLeg(122, 20) + LN() + others.map(x => frontLeg(x)).join('') + cord('M106 32 Q124 24 128 50', NEW, NEWd, 6) + needle(246, 96, 84, 34, RC) + frontLeg(122, 22) + cloth + cord('M18 96 Q92 96 102 62 Q104 44 106 32', NEW, NEWd, 6) + cord('M128 58 Q150 96 236 124', NEW, NEWd, 6) + arrow('M66 92 Q82 80 84 56'), 'Faden von oben um die Nadel legen'),
  p3: frame(others.map(x => backLeg(x)).join('') + needle(246, 40, 88, 26, RC) + cord('M120 104 C104 66 114 18 130 18 C150 18 148 62 146 104', NEW, NEWd, 7) + backLeg(122, 20) + LN() + others.map(x => frontLeg(x)).join('') + frontLeg(122, 22) + cloth + arrow('M196 104 Q204 74 184 52'), 'Schlinge nach hinten durchschieben'),
  p4: frame(others.map(x => backLeg(x)).join('') + needle(-20, 62, 104, 62) + others.map(x => frontLeg(x)).join('') + cord('M152 108 C148 70 154 50 168 48', NEW, NEWd, 7) + needle(260, 62, 130, 62, RC) + cord('M168 48 C186 48 190 74 186 108', NEW, NEWd, 7) + cord('M144 112 Q170 92 196 112') + cloth + cord('M18 98 Q120 104 206 100', NEW, NEWd, 6) + arrow('M108 86 Q122 78 138 86'), 'Alte Masche abgleiten lassen, vorn liegt ein Knötchen'),
  // Anschlag
  c1: frame(`<rect x="20" y="104" width="200" height="22" rx="4" fill="#ffd9e0" stroke="var(--ink)" stroke-width="2"/><path d="${Array.from({ length: 19 }, (_, i) => `M${30 + i * 10} 104v${i % 5 ? 7 : 13}`).join('')}" stroke="var(--ink)" stroke-width="2"/>` + cord('M20 84 H86 M86 84 H152 M152 84 H218', NEW, NEWd, 7) + `<path d="M22 60h62M88 60h62M154 60h62" stroke="var(--ink)" stroke-width="3"/>` + tx(53, 48, '1×') + tx(119, 48, '2×') + tx(185, 48, '3×') + tx(120, 148, 'Breite vom Strickstück'), 'Fadenende: dreimal die Breite abmessen'),
  c2: frame(needle(236, 70, 30, 70, RC) + cord('M128 128 C100 110 98 58 118 52 C140 50 138 104 112 118', NEW, NEWd, 7) + cord('M104 116 Q120 106 134 122 Q130 140 60 150', NEW, NEWd, 7) + cord('M126 132 Q150 146 226 146', NEW, NEWd, 7) + tx(48, 132, 'Ende') + tx(206, 132, 'Knäuel'), 'Anfangsschlinge auf die Nadel'),
  c3: frame(`<g fill="#f7bfcb" stroke="var(--ink)" stroke-width="2.5"><path d="M36 170 V62 a20 20 0 0 1 40 0 V170z"/><path d="M164 170 V42 a18 18 0 0 1 36 0 V170z"/></g>` + cord('M120 26 Q96 36 78 70 Q56 92 34 74', NEW, NEWd, 7) + cord('M36 84 Q56 104 80 92 L108 156', NEW, NEWd, 7) + cord('M120 26 Q146 30 162 48 Q182 66 202 52', NEW, NEWd, 7) + cord('M200 62 Q180 78 164 66 L132 156', NEW, NEWd, 7) + needle(120, -30, 120, 40, RC) + tx(56, 148, 'Daumen') + tx(182, 148, 'Zeigef.'), 'Faden als V über Daumen und Zeigefinger'),
  c4: frame(`<circle cx="48" cy="84" r="26" fill="#f7bfcb" stroke="var(--ink)" stroke-width="2.5"/><circle cx="196" cy="84" r="24" fill="#f7bfcb" stroke="var(--ink)" stroke-width="2.5"/>` + cord('M122 20 Q70 34 44 52 A33 33 0 0 0 48 117 Q84 122 112 152', NEW, NEWd, 7) + cord('M122 20 Q168 32 194 52 A31 31 0 0 1 192 115 Q156 122 132 152', NEW, NEWd, 7) + `<path d="M100 134 Q84 100 104 84 Q134 62 168 74 Q196 34 166 34 Q124 58 104 84 Q92 96 96 112" fill="none" stroke="var(--ink)" stroke-width="3.5" stroke-dasharray="7 6" marker-end="url(#pf)"/>` + `<g class="nr">${[[88, 128, 1], [176, 90, 2], [118, 62, 3]].map(([x, y, n]) => `<circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y + 5}" text-anchor="middle">${n}</text>`).join('')}</g>`, 'Weg der Nadel: unter den Daumenfaden, Zeigefingerfaden holen, zurück durch die Daumenschlinge'),
  // Zunahme
  i1: frame(cloth + needle(-20, 62, 100, 62) + needle(260, 62, 140, 62, RC) + [44, 78].map(x => backLeg(x) + needle(-20, 62, 100, 62) + frontLeg(x)).join('') + [164, 198].map(x => cord(`M${x - 13} 128 C${x - 16} 90 ${x - 13} 50 ${x} 50 C${x + 13} 50 ${x + 16} 90 ${x + 13} 128`)).join('') + cloth + cord('M91 112 Q121 126 151 112', NEW, NEWd, 8) + arrow('M121 66 V98'), 'Querfaden zwischen zwei Maschen finden'),
  i2: frame(cloth + cord('M84 122 C92 96 98 58 116 52', NEW, NEWd, 8) + needle(-20, 62, 172, 62) + cord('M116 52 C140 50 146 92 158 122', NEW, NEWd, 8) + arrow('M200 116 Q212 90 158 86') + tx(120, 28, 'von vorn auf die Nadel'), 'M1L: Querfaden von vorn aufnehmen, hinten einstechen'),
  i3: frame(cloth + cord('M158 122 C146 92 140 50 116 52', NEW, NEWd, 8) + needle(-20, 62, 172, 62) + cord('M116 52 C98 58 92 96 84 122', NEW, NEWd, 8) + arrow('M30 116 Q24 92 82 90') + tx(120, 28, 'von hinten auf die Nadel'), 'M1R: Querfaden von hinten aufnehmen, vorn einstechen'),
  // Abketten
  b1: frame(needle(-20, 62, 70, 62) + cloth + [132, 178].map((x, i) => cord(`M${x - 14} 128 C${x - 17} 90 ${x - 14} 50 ${x} 50`, i ? Y1 : NEW, i ? Y1d : NEWd)).join('') + needle(260, 62, 98, 62, RC) + [132, 178].map((x, i) => cord(`M${x} 50 C${x + 14} 50 ${x + 17} 90 ${x + 14} 128`, i ? Y1 : NEW, i ? Y1d : NEWd)).join('') + tx(132, 34, '2.') + tx(178, 34, '1.'), 'Zwei Maschen rechts stricken'),
  b2: frame(cloth + cord('M118 128 C115 90 118 50 132 50', NEW, NEWd) + needle(260, 62, 98, 62, RC) + cord('M132 50 C146 50 149 90 146 128', NEW, NEWd) + cord('M168 128 C160 100 130 96 112 74 C100 56 96 36 112 34 C130 32 150 80 192 128') + needle(20, 20, 118, 48) + arrow('M182 74 Q150 14 92 22'), 'Erste Masche über die zweite heben'),
  b3: frame(cloth + `<g>${[190, 216].map(x => cord(`M${x - 18} 122 Q${x - 6} 108 ${x + 10} 122`)).join('')}</g>` + cord('M118 128 C115 90 118 50 132 50', NEW, NEWd) + needle(260, 62, 98, 62, RC) + cord('M132 50 C146 50 149 90 146 128', NEW, NEWd) + needle(-20, 62, 70, 62) + cord('M46 128 C42 90 44 50 56 50') + tx(196, 96, 'Rand') + tx(132, 34, '1 bleibt'), 'Eine Masche bleibt, weiter bis zum Ende')
};
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><marker id="pf" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker><marker id="pr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c4122f"/></marker><clipPath id="low"><path d="M152 80H300V200H100z"/></clipPath></defs></svg>`;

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
