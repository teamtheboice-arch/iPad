// Stoffbild: rechnet aus Garnfarben, Fadenzahl und Maschenprobe ein Stück Gestrick. Jeder Ausschnitt zeigt 8 cm.
// spec = { kind: glatt|kraus|haekeln, mode: zusammen|streifen|teile, y: [{ c, c2, n, w, tex, loop, mel, sp }], g: [[Maschen, Reihen] je 10 cm, bei streifen/teile je Garn] }
const FAB = (() => {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  function dice(seed) { // Zufall mit festem Start: gleiche Garne ergeben immer dasselbe Bild
    let a = seed * 2654435761 >>> 0; const u = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const T = new Float32Array(8192); for (let i = 0; i < 8192; i++) T[i] = Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(6.2832 * u());
    return { u, n: (m = 0, s = 1) => m + s * T[u() * 8192 | 0], T, r: (a, b) => a + (b - a) * u() };
  }
  function noise(D, W, H, cell) { // weiches Rauschen, etwa -1.5 bis 1.5
    const gw = Math.ceil(W / cell) + 2, gh = Math.ceil(H / cell) + 2, g = Float32Array.from({ length: gw * gh }, () => D.n()), o = new Float32Array(W * H), s = t => t * t * (3 - 2 * t);
    for (let y = 0; y < H; y++) { const v = y / cell, j = v | 0, b = s(v - j); for (let x = 0; x < W; x++) { const q = x / cell, i = q | 0, a = s(q - i), k = j * gw + i; o[y * W + x] = (g[k] * (1 - a) + g[k + 1] * a) * (1 - b) + (g[k + gw] * (1 - a) + g[k + gw + 1] * a) * b; } }
    return o;
  }
  function blur(src, W, H, sig) { // dreimal Kastenfilter = fast Gauß
    let a = Float32Array.from(src), b = new Float32Array(W * H); const r = Math.max(1, Math.round((Math.sqrt(4 * sig * sig + 1) - 1) / 2)), n = 2 * r + 1;
    const run = (s, d, len, cnt, st, ln) => { for (let l = 0; l < cnt; l++) { const o = l * ln; let sum = 0; for (let i = -r; i <= r; i++) sum += s[o + Math.min(len - 1, Math.max(0, i)) * st]; for (let i = 0; i < len; i++) { d[o + i * st] = sum / n; sum += s[o + Math.min(len - 1, i + r + 1) * st] - s[o + Math.max(0, i - r) * st]; } } };
    for (let i = 0; i < 3; i++) { run(a, b, W, H, 1, W); run(b, a, H, W, W, 1); } return a;
  }
  function soft(ctx, src, W, H, rad, al) { // weichzeichnen ohne ctx.filter, das kennt Safari auf älteren iPads nicht
    const k = Math.max(1.5, rad * 1.6), s = cv(W / k, H / k), x = s.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, s.width, s.height);
    ctx.save(); ctx.globalAlpha = al; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(s, 0, 0, W, H); ctx.restore();
  }
  function paths(kind, g, W, H, CM, D) {
    const w = CM * 10 / g[0], h = CM * 10 / g[1], out = [], nx = Math.ceil(W / w) + 2, ny = Math.ceil(H / h) + 3; let s0 = 0;
    for (let r = -2; r < ny; r++) for (let c = -1; c < nx; c++) {
      const x = c * w + D.n(0, w * .018), y = r * h + D.n(0, h * .03), hk = h * D.n(1, .045);
      if (kind !== 'kraus') {
        for (const q of [-1, 1]) { const cx = x + w / 2;
          const [P, R] = kind === 'glatt' ? [[cx + q * w * .045, y + hk * 1.22, cx + q * w * .13, y + hk * .8, cx + q * w * .31, y + hk * .42, cx + q * w * .285, y - hk * .4], w * .212] : [[cx + q * w * .02, y + hk * .8, cx + q * w * .22, y + hk * .72, cx + q * w * .42, y + hk * .42, cx + q * w * .5, y + hk * .02], Math.min(w * .25, h * .27)];
          out.push({ P, R: R * D.n(1, .03), pr: 0, r, s0 }); s0 += h * 1.5; }
        if (kind === 'haekeln') out.push({ P: [x + w * .05, y + h * .98, x + w * .3, y + h * .86, x + w * .7, y + h * .86, x + w * .95, y + h * .98], R: h * .2, pr: 3, r, s0 });
      } else if (r % 2 === 0) { const hh = 2 * h;
        out.push({ P: [x + w * .02, y + hh * .6, x + w * .1, y + hh * .02, x + w * .9, y + hh * .02, x + w * .98, y + hh * .6], R: w * .235 * D.n(1, .05), pr: 1, r, s0 }); s0 += w * 1.4;
        out.push({ P: [x + w * .52, y + hh * .44, x + w * .6, y + hh * 1.03, x + w * 1.4, y + hh * 1.03, x + w * 1.48, y + hh * .44], R: w * .235 * D.n(1, .05), pr: 2, r, s0 }); s0 += w * 1.4; }
    }
    return { out, w, h };
  }
  const PAT = { links: [1, 1, () => 1], rib1: [2, 1.25, c => c % 2], rib2: [4, 1.2, c => c % 4 > 1], perl: [2, 1, (c, r) => (c + r) % 2] }; // Rapport, Anteil der rechten Maschen, wo steht eine linke?
  function pattern(kind, g, W, H, CM, D) { // Muster aus rechten (V) und linken Maschen (Querbogen); Rippen ziehen die linken nach hinten
    const w = CM * 10 / g[0], h = CM * 10 / g[1], [per, f, purl] = PAT[kind], rib = kind[0] === 'r', out = [], ny = Math.ceil(H / h) + 3; let s0 = 0;
    const X = [-per * w]; for (let c = 0; X.at(-1) < W + 2 * w; c++) X.push(X.at(-1) + w * (rib ? (purl(c) ? 2 - f : f) : 1));
    for (let r = -2; r < ny; r++) for (let c = 0; c < X.length - 1; c++) {
      const W1 = X[c + 1] - X[c], x = X[c] + D.n(0, w * .018), y = r * h + D.n(0, h * .03), hk = h * D.n(1, .045), k = rib ? w * f : w;
      if (!purl(c, r + 2)) for (const q of [-1, 1]) { const cx = x + W1 / 2; out.push({ P: [cx + q * k * .045, y + hk * 1.22, cx + q * k * .13, y + hk * .8, cx + q * k * .31, y + hk * .42, cx + q * k * .285, y - hk * .4], R: k * .212 * D.n(1, .03), pr: 0, r, s0, dz: rib ? .5 : -.35 }); s0 += h * 1.5; }
      else { const dz = rib ? -1.7 : 0, R = Math.min(k * .2, h * .3);
        out.push({ P: [x + W1 * .02, y + h * .78, x + W1 * .1, y + h * .04, x + W1 * .9, y + h * .04, x + W1 * .98, y + h * .78], R: R * D.n(1, .05), pr: 1, r, s0, dz: dz + .35 }); s0 += w * 1.4;
        out.push({ P: [x - W1 * .46, y + h * .62, x - W1 * .36, y + h * 1.2, x + W1 * .36, y + h * 1.2, x + W1 * .46, y + h * .62], R: R * D.n(1, .05), pr: 2, r, s0, dz }); s0 += w * 1.4; }
    }
    return { out, w, h };
  }
  function hpaths(kind, g, W, H, CM, D) { // Häkelmuster: Stäbchen als gedrehte Pfosten, darüber die Maschenköpfe; Lücken bleiben offen
    const w = CM * 10 / g[0], h = CM * 10 / g[1], out = [], nx = Math.ceil(W / w) + 3, ny = Math.ceil(H / h) + 3; let s0 = 0;
    const add = (P, R, pr, r, dz = 0) => { out.push({ P, R: R * D.n(1, .04), pr, r, s0, dz }); s0 += h; }, kopf = (x, y, r, R, dz = .35) => { add([x - w * .12, y + R * 1.1, x + w * .25, y - R * .9, x + w * .75, y - R * .9, x + w * 1.08, y + R * .7], R, 1, r, dz); add([x - w * .08, y + R * 1.5, x + w * .3, y + R * 2.6, x + w * .7, y + R * 2.6, x + w * 1.12, y + R * 1.1], R, 2, r, dz - .1); };
    for (let r = -2; r < ny; r++) for (let c = -2; c < nx; c++) { const x = c * w + D.n(0, w * .02), y = r * h + D.n(0, h * .015), cx = x + w / 2;
      if (kind === 'h_stb' || kind === 'h_gitter') { const lu = kind === 'h_gitter' && (c & 1), R = Math.min(w * .25, h * .14); if (!lu) { const k = kind === 'h_gitter' ? 1.25 : 1; for (const q of [-1, 1]) add([cx + q * w * .16 * k, y + h * 1.12, cx + q * w * .3 * k, y + h * .72, cx - q * w * .16, y + h * .5, cx - q * w * .15, y - h * .02], R * k, 0, r, q * .3); add([cx - w * .26 * k, y + h * .66, cx - w * .1, y + h * .5, cx + w * .1, y + h * .48, cx + w * .28 * k, y + h * .42], R * .85, 1, r, .5); } kopf(x, y, r, R * (lu ? .85 : .8), .9); }
      else if (kind === 'h_rippe') { const R = Math.min(w * .2, h * .13); for (const q of [-1, 1]) add([cx + q * w * .06, y + h * 1.02, cx + q * w * .2, y + h * .8, cx + q * w * .3, y + h * .55, cx + q * w * .34, y + h * .25], R * 1.1, 0, r, -.5); add([x - w * .1, y + h * .3, x + w * .25, y - h * .02, x + w * .75, y - h * .02, x + w * 1.1, y + h * .26], R * 1.35, 1, r, 1.5); add([x - w * .05, y + h * .36, x + w * .3, y + h * .52, x + w * .7, y + h * .52, x + w * 1.08, y + h * .34], R, 2, r, .3); }
      else { const lu = (c + r) & 1, R = Math.min(w * .3, h * .32); if (!lu) { for (const q of [-1, 1]) add([cx + q * w * .02, y + h * 1.5, cx + q * w * .3, y + h * 1.2, cx + q * w * .56, y + h * .75, cx + q * w * .5, y + h * .05], R * 1.12, 0, r, .5); add([cx - w * .55, y + h * .42, cx - w * .2, y + h * .02, cx + w * .2, y + h * .02, cx + w * .55, y + h * .42], R * .85, 1, r, .9); } else add([x - w * .3, y + h * .62, x + w * .25, y + h * .36, x + w * .75, y + h * .36, x + w * 1.3, y + h * .62], R * 1.1, 1, r, -.2); } }
    return { out, w, h };
  }
  /** Ein Gestrick aus Fäden, die zusammen laufen (stripe: Fäden wechseln alle 4 Reihen) */
  function cloth(ys, kind, g, W, H, seed, stripe, th = 1) { // th: Fadendicke im Verhältnis zur Masche, unter 1 = locker
    const CM = W / 8, k1 = W / 920, D = dice(seed), { out: ps, w, h } = (PAT[kind] ? pattern : kind.startsWith('h_') ? hpaths : paths)(kind, g, W, H, CM, D), WX = noise(D, W, H, 150 * k1), WY = noise(D, W, H, 130 * k1);
    const Y = ys.map(y => ({ ...y, rgb: rgb(y.c), rgb2: y.c2 ? rgb(y.c2) : null, spc: (y.sp || []).map(rgb), fz: y.tex === 'flauschig', gl: y.tex === 'glitzer', pa: y.tex === 'pailletten' }));
    const rep = l => l.flatMap(y => Array(y.n).fill(y)), M = Y.filter(y => y.to == null), rows = stripe ? M.map((y, k) => rep([y, ...Y.filter(q => q.to === k || q.to === 'all')])) : null, strands = stripe ? rows.flat() : rep(Y);
    const RGB = new Float32Array(W * H * 3), Z = new Float32Array(W * H).fill(-1e9), L = [-.421, -.622, .662], fuzz = [], T = D.T;
    if (th !== 1) for (const q of ps) q.R *= th;
    for (const { P, R, pr, r, s0, dz = 0 } of ps) {
      const ln = [0, 2, 4].reduce((a, i) => a + Math.hypot(P[i + 2] - P[i], P[i + 3] - P[i + 1]), 0), nt = Math.max(6, ln * 1.5 | 0), nu = Math.max(5, R * 3.2 | 0);
      const use = stripe ? rows[((r >> 2) % rows.length + rows.length) % rows.length] : strands, n = use.length, sum = use.reduce((a, y) => a + y.w, 0), cut = []; let acc = 0; for (const y of use) cut.push(acc += y.w / sum);
      const nc = Math.max(3, ln / (R * 1.3) | 0), cols = use.map(y => Array.from({ length: nc }, () => {
        let b = y.rgb2 && Math.sin(s0 / (CM * 9)) > 0 ? y.rgb2 : y.rgb; if (y.spc.length > 1) { b = b.map(v => v + (255 - v) * .22); if (D.u() < .27) b = y.spc[D.u() * y.spc.length | 0]; } const a = y.mel || 4, m = D.n(0, a); return b.map(v => v + m + D.n(0, a * .1)); }));
      const nep = use.map(y => y.spc.length === 1 && D.u() < .16 ? [D.u(), D.r(-.6, .6)] : null), off = D.u() * 8192 | 0;
      const per = [.9, .5].map(v => R * v), mid = [0, 0, 0, 0];
      const us = Array.from({ length: nu }, (_, i) => { const u = -1 + 2 * i / (nu - 1); return [u, Math.sqrt(Math.max(0, 1 - u * u)), Math.asin(u)]; });
      for (let i = 0; i < nt; i++) {
        const t = i / (nt - 1), m = 1 - t, a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, e = t * t * t, px = a * P[0] + b * P[2] + c * P[4] + e * P[6], py = a * P[1] + b * P[3] + c * P[5] + e * P[7];
        let dx = m * m * (P[2] - P[0]) + 2 * m * t * (P[4] - P[2]) + t * t * (P[6] - P[4]), dy = m * m * (P[3] - P[1]) + 2 * m * t * (P[5] - P[3]) + t * t * (P[7] - P[5]); const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
        const prof = pr ? Math.min(1, Math.max(.35, Math.min(t, m) / .1)) ** .5 : Math.min(1, Math.max(0, Math.min(t / .42, m / .16))) ** .6, rad = R * (.55 + .45 * prof), s = s0 + t * ln;
        const sn = Math.sin(Math.PI * t), dep = pr === 0 ? 1.5 * Math.sin(Math.PI * t * .97) ** .8 - .15 : pr === 1 ? .95 * sn ** .6 + .25 : pr === 2 ? .8 * sn ** .6 : -.9, dq = dep + dz, tw = s / (R * 3.4) + Math.sin(s / (R * 9) + r) * .6;
        const sf0 = t * (nc - 1), sg = Math.min(sf0 | 0, nc - 2), fr = sf0 - sg; if (i === nt >> 1) mid.splice(0, 4, px, py, dx, dy);
        for (let j = 0; j < nu; j++) {
          const [u, hz, th] = us[j], z = R * (hz + dq); let X = px - dy * u * rad, Yy = py + dx * u * rad; const xi = X < 0 ? 0 : X >= W ? W - 1 : X | 0, yi = Yy < 0 ? 0 : Yy >= H ? H - 1 : Yy | 0, q = yi * W + xi;
          X = Math.round(X + WX[q] * w * .05); Yy = Math.round(Yy + WY[q] * h * .06); if (X < 0 || X >= W || Yy < 0 || Yy >= H) continue; const o = Yy * W + X; if (z <= Z[o]) continue; Z[o] = z;
          let ix = 0, v = th / Math.PI + .5; if (n > 1) { let f = (th + tw) / 6.28318; f -= Math.floor(f); while (ix < n - 1 && f > cut[ix]) ix++; const lo = ix ? cut[ix - 1] : 0; v = (f - lo) / (cut[ix] - lo); }
          const y = use[ix], sf = y.fz; let ply = v * (n === 1 ? 1 : .9) - s / (R * (n === 1 ? 1.9 : 1.3)); ply -= Math.floor(ply); const pg = Math.abs(ply - .5) * 2;
          let gr = sf ? 1 - .1 * pg ** 3 : 1 - .3 * pg ** 5; if (n > 1) gr *= 1 - .42 * (Math.abs(v - .5) * 2) ** 5;
          const ac = Math.max(-1, Math.min(1, u * .96 + ((ply - .5) * (sf ? .12 : .55) + (n === 1 ? 0 : (v - .5) * .95)) * .35)), nd = -dy * ac * L[0] + dx * ac * L[1] + Math.sqrt(1 - ac * ac) * L[2];
          let sh = (.3 + .42 * Math.max(0, nd) + .18 * (1 + nd)) * gr * (1 + T[(off + (i / 5 | 0) * 97 + j) & 8191] * .045 + T[(off + i * 31 + j * 7) & 8191] * .03), add = 0;
          if (y.gl || y.pa) { const k = Math.abs(T[(off + (s / (R * .3) | 0) * 53 + ix * 11 + (v * 3 | 0) * 401) & 8191]), p = y.gl ? 1 : .4; sh *= 1 + p * (k * .75 - .5); if (k > 1.7) add = 95 * p; }
          const A = cols[ix][sg], B = cols[ix][sg + 1], N = nep[ix], mk = N ? Math.exp(-((((t - N[0]) * ln / (R * .45)) ** 2) + ((u - N[1]) / .28) ** 2)) : 0;
          for (let c3 = 0; c3 < 3; c3++) { let col = A[c3] * (1 - fr) + B[c3] * fr; if (mk) col = col * (1 - mk) + y.spc[0][c3] * mk; RGB[o * 3 + c3] = col * sh + add; }
        }
      }
      for (const y of use) fuzz.push([mid[0], mid[1], y, R, ln]);
    }
    const R = ps.reduce((a, p) => a + p.R, 0) / ps.length, mean = [0, 1, 2].map(i => strands.reduce((a, y) => a + y.rgb[i], 0) / strands.length);
    for (let o = 0; o < W * H; o++) if (Z[o] < -1e8) { Z[o] = -R * .8; for (let i = 0; i < 3; i++) RGB[o * 3 + i] = mean[i] * .34; }
    const b1 = blur(Z, W, H, R * .5), b2 = blur(Z, W, H, R * 1.3), C = cv(W, H), x = C.getContext('2d', { willReadFrequently: true }), I = x.createImageData(W, H), lim = v => v < 0 ? 0 : v > 2 ? 2 : v;
    for (let o = 0; o < W * H; o++) { const ao = Math.max(.25, 1 - lim((b1[o] - Z[o]) / R) * .2) * Math.max(.25, 1 - lim((b2[o] - Z[o]) / R) * .26); for (let i = 0; i < 3; i++) I.data[o * 4 + i] = RGB[o * 3 + i] * ao; I.data[o * 4 + 3] = 255; }
    x.putImageData(I, 0, 0);
    const wt = strands.reduce((a, y) => a + y.w, 0), ratio = stripe ? Y.filter(y => y.fz).length / Y.length : strands.reduce((a, y) => a + (y.fz ? y.w : 0), 0) / wt, all = Y.length === 1 && Y[0].loop;
    const hairs = (k, who, cnt, lo, hi, al, li, wd) => { // eigene Ebene: übereinanderliegende Härchen decken nicht stärker
      const q = cv(W * k, H * k), ctx = q.getContext('2d'); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const [cx, cy, y, rr] of fuzz) { if (!who(y)) continue; let m = cnt + D.n(0, Math.sqrt(cnt)); m = Math.floor(m) + (D.u() < m % 1 ? 1 : 0);
        for (let i = 0; i < m; i++) { let px = cx + D.n(0, rr * 1.1), py = cy + D.n(0, rr * 1.1), an = D.u() * 6.283; const le = D.r(lo, hi) * k1 / 8, cu = D.n(0, y.loop ? .55 : .22), f = D.r(.78, 1) + li, ex = li > 0 ? D.r(0, 26) : 0, b = y.spc.length > 1 ? y.rgb.map(v => v + (255 - v) * .22) : y.rgb;
          ctx.beginPath(); ctx.moveTo(px * k, py * k); for (let q = 0; q < 8; q++) { px += Math.cos(an) * le; py += Math.sin(an) * le; an += cu + D.n(0, .19); ctx.lineTo(px * k, py * k); }
          ctx.strokeStyle = `rgba(${b.map(v => Math.min(255, v * f + ex) | 0).join()},${D.r(.6, 1).toFixed(2)})`; ctx.lineWidth = wd * k1 * k; ctx.stroke(); } }
      x.save(); x.globalAlpha = al; x.imageSmoothingQuality = 'high'; x.drawImage(q, 0, 0, W, H); x.restore(); };
    if (all) { // reines Bouclé: lauter kleine Schlingen
      const kk = Y[0].rgb, bump = noise(D, W, H, 35 * k1), N = 5200; x.fillStyle = `rgb(${kk.map(v => v * .66 | 0)})`; x.fillRect(0, 0, W, H); x.lineCap = 'butt';
      for (let i = 0; i < N; i++) { const X = D.u() * W, Yy = D.u() * H, rx = D.r(6.5, 17) * k1, ry = D.r(6.5, 17) * k1, a = D.u() * 6.283, sp = D.r(1.9, 5.2), f = .8 + .2 * i / N + bump[(Yy | 0) * W + (X | 0)] * .045 + D.n(0, .02) + D.n(0, (Y[0].mel || 4) * .003), col = g => `rgb(${kk.map(v => Math.min(255, v * f * g) | 0)})`;
        x.lineWidth = 7.5 * k1; x.strokeStyle = col(.85); x.beginPath(); x.ellipse(X + k1, Yy + 3.2 * k1, rx, ry, 0, a, a + sp); x.stroke(); x.lineWidth = 6.3 * k1; x.strokeStyle = col(1); x.beginPath(); x.ellipse(X, Yy, rx, ry, 0, a, a + sp); x.stroke();
        if (i === N / 3 | 0 || i === 2 * N / 3 | 0) soft(x, C, W, H, 2 * k1, .8); }
      soft(x, C, W, H, 1.6 * k1, .6); hairs(1, () => 1, 5, 12, 42, .3, .08, .6);
    } else {
      if (ratio) { soft(x, C, W, H, R * .42, .22 + .3 * ratio); const kr = .45 + .55 * ratio, m = Math.max(.3, w * h / (5632 * k1 * k1)), F = y => y.fz;
        hairs(1 / 3, F, 20 * m, 35, 95, .3, .03, 3.5); hairs(1, F, 30 * m, 20, 70, kr * .32, .09, 1.1); hairs(1, F, 20 * m, 25, 90, kr * .42, .16, .6);
        hairs(1, y => y.loop, 5 * m, 26, 48, .85, .02, 5.5); hairs(1, y => y.loop, 3 * m, 26, 48, .7, .1, 3.5); }
      hairs(1, y => !y.fz && !y.gl && !y.pa, 3.5 * Math.max(.35, w * h / (5632 * k1 * k1)), 8, 26, .3, .1, .5);
    }
    for (const [cx, cy, y, rr, ln] of fuzz) { // Glanzpunkte und Pailletten liegen obenauf
      if (y.gl && D.u() < ln / (CM * 1.1)) { const X = cx + D.n(0, rr * 1.4), Yy = cy + D.n(0, rr * 1.4), s = D.r(1.5, 5) * k1; x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2, l = i % 2 ? s * .22 : s; x.lineTo(X + Math.cos(a) * l, Yy + Math.sin(a) * l); } x.fill(); }
      if (y.pa && D.u() < ln / (CM * 1.5)) { const X = cx + D.n(0, rr), Yy = cy + D.n(0, rr), s = CM * .125, a = D.u() * 3.14, f = D.r(.45, 1), hi = D.u(), c = (k, p) => `rgb(${y.rgb.map(v => Math.min(255, v * k + 255 * p) | 0)})`;
        x.save(); x.translate(X, Yy); x.rotate(a); x.scale(1, f); x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(1.5 * k1, 3 * k1, s * 1.04, 0, 6.3); x.fill();
        const G = x.createLinearGradient(-s, -s, s, s); G.addColorStop(0, c(1.1, .12 + .5 * hi)); G.addColorStop(.45, c(1, .08)); G.addColorStop(.55, c(1.2, .3 + .45 * hi)); G.addColorStop(1, c(.7, 0)); x.fillStyle = G; x.beginPath(); x.arc(0, 0, s, 0, 6.3); x.fill();
        x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = k1; x.stroke(); x.fillStyle = c(.35, 0); x.beginPath(); x.arc(0, 0, s * .17, 0, 6.3); x.fill(); x.restore(); }
    }
    const J = x.getImageData(0, 0, W, H), fo = noise(D, W, H, 230 * k1); for (let o = 0; o < W * H; o++) { const f = (1 + fo[o] * .045) * 1.08, gr = D.n(0, 2.2); for (let i = 0; i < 3; i++) J.data[o * 4 + i] = J.data[o * 4 + i] * f + gr; } x.putImageData(J, 0, 0);
    return C;
  }
  return (spec, W = 920) => {
    const H = Math.round(W * 14 / 23), y = spec.y, seed = 7; if (!y.length) return cv(W, H);
    const M = y.filter(q => q.to == null), wear = (q, i) => [q, ...y.filter(e => e.to === i || e.to === 'all')];
    if (spec.mode === 'teile' && M.length > 1) { const C = cv(W, H), x = C.getContext('2d'); M.forEach((q, i) => { const a = Math.round(W * i / M.length), b = Math.round(W * (i + 1) / M.length); x.drawImage(cloth(wear(q, i), spec.kind, spec.g[i], W, H, seed + i, 0, spec.th), a, 0, b - a, H, a, 0, b - a, H); }); return C; }
    return cloth(y, spec.kind, spec.g[0], W, H, seed, spec.mode === 'streifen' && M.length > 1, spec.th);
  };
})();
