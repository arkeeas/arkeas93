/* Mikado (MK): na každém konci stolu shluk „rozházených“ jeklů cfg.size × cfg.size × cfg.t, jako vysypané hrací tyčky.
   Tyčky leží ve třech vrstvách (svislé roviny x = konst., rozteč vrstev = šířka jeklu, sousední vrstvy se dotýkají plochou).
   Každá jde z podlahy (vodorovný řez z = 0) ke spodku nosiče (řez z = Ht − s) šikmo v rovině YZ a kříží se aspoň s jednou tyčkou
   sousední vrstvy – tam je svar. Nahoře leží napříč jeden široký jekl (3 s × s), který tyčky nese a nese i desku (otvory v horní stěně).
   Konce stolu spojí podélná spojka pod deskou. Druhý konec je první otočený o 180°, takže shodné kusy jsou jedna pozice.
   cfg.mkV varianta rozmístění 1–6 (seedovaný náhodný výběr), cfg.mkN počet tyček na konec (5 / 7 / 9). */
(function (root) {
  'use strict';
  const V = root.Vyvoj, A = V && V.ext && V.ext.art;
  if (!A) throw new Error('galerie: chybí Vyvoj.ext.art (vyvoj.js)');
  const RAD = Math.PI / 180;
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const COUNTS = { 5: [2, 1, 2], 7: [2, 3, 2], 9: [3, 3, 3] };
  // největší |y|, které je při daném x ještě na desce (konvexní obrys)
  function yReach(P, shape, DL, DW, x) {
    const poly = P.deskOutline(shape, DL, DW);
    let area = 0; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; area += a[0] * b[1] - b[0] * a[1]; }
    const sg = area > 0 ? 1 : -1;
    const ins = (py) => poly.every((a, i) => { const b = poly[(i + 1) % poly.length]; return sg * ((b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (x - a[0])) >= -1e-6; });
    if (!ins(0)) return 0;
    let lo = 0, hi = DW / 2 + 1;
    for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (ins(m)) lo = m; else hi = m; }
    return lo;
  }
  // rozmístění tyček jednoho konce: [{ l: vrstva 0–2, yf, yt, th (rad), sg }]
  function layout(s, Hb, Ymax, n, seed) {
    const cnt = COUNTS[n], R = rng(seed), gapH = 14;
    const thMax = Math.min(40 * RAD, Math.atan(2 * Ymax * 0.92 / Hb)), thMin = Math.min(15 * RAD, thMax);
    const wOf = (th) => s / Math.cos(th);
    const cross = (a, b) => { const d0 = a.yf - b.yf, d1 = a.yt - b.yt; if (d0 * d1 >= 0) return false; const z = Hb * d0 / (d0 - d1); return z > 0.1 * Hb && z < 0.9 * Hb; };
    const check = (bars) => {
      for (const b of bars) if (!bars.some((c) => Math.abs(c.l - b.l) === 1 && cross(b, c))) return false;
      if (!(bars.some((b) => b.sg > 0) && bars.some((b) => b.sg < 0))) return false;
      const fy = bars.map((b) => b.yf);
      if (Math.min(...fy) > -0.75 * Ymax || Math.max(...fy) < 0.75 * Ymax) return false;
      return true;
    };
    for (let att = 0; att < 400; att++) {
      const bars = []; let fail = false;
      for (let l = 0; l < 3 && !fail; l++) {
        for (let i = 0; i < cnt[l] && !fail; i++) {
          let ok = false;
          for (let tr = 0; tr < 60 && !ok; tr++) {
            const th = thMin + (thMax - thMin) * R(), sg = R() < 0.5 ? -1 : 1, yf = (2 * R() - 1) * Ymax, yt = yf + sg * Hb * Math.tan(th);
            if (Math.abs(yt) > Ymax) continue;
            const b = { l, yf, yt, th, sg };
            if (bars.some((c) => c.l === l && ((Math.abs(c.yf - yf) < (wOf(c.th) + wOf(th)) / 2 + gapH) || (Math.abs(c.yt - yt) < (wOf(c.th) + wOf(th)) / 2 + gapH) || (c.yf - yf) * (c.yt - yt) <= 0))) continue;
            bars.push(b); ok = true;
          }
          if (!ok) fail = true;
        }
      }
      if (!fail && check(bars)) return bars;
    }
    // záloha: v každé vrstvě rovnoběžné tyčky ve stejné rozteči, sklon se střídá po vrstvách (tyčky sousedních vrstev se křižují)
    const bars = [], w1 = wOf(25 * RAD) + gapH + 4;
    let span = 0; cnt.forEach((c) => { span = Math.max(span, (c - 1) * w1); });
    const shift = Math.max(Hb * Math.tan(6 * RAD), Math.min(Hb * Math.tan(24 * RAD), 2 * Ymax - span - 2, 1.6 * w1)), th = Math.atan(shift / Hb);
    for (let l = 0; l < 3; l++) for (let i = 0; i < cnt[l]; i++) {
      const sg = l === 1 ? 1 : -1, base = (i - (cnt[l] - 1) / 2) * w1 + (l === 1 ? 0 : 0);
      bars.push({ l, yf: base - sg * shift / 2, yt: base + sg * shift / 2, th, sg });
    }
    return bars;
  }
  A.register({
    id: 'MK', lab: 'Mikado', desc: 'Na každém konci shluk šikmých jeklů jako rozsypané hrací tyčky – každá jinak nakloněná, všechny se křižují a drží pohromadě',
    icon: 'M6 6 H58 M10 42 L22 8 M18 42 L12 8 M26 42 L40 8 M34 42 L28 8 M44 42 L54 8 M52 42 L46 8',
    keys: ['mkV', 'mkN'],
    normalize(c, o, H) {
      o.mkV = H.pick(Number(c.mkV), [1, 2, 3, 4, 5, 6], 1);
      o.mkN = H.pick(Number(c.mkN), [5, 7, 9], 7);
    },
    opts: () => [
      { key: 'mkN', lab: 'Tyček na konec', items: [[5, '5 (vzdušné)'], [7, '7'], [9, '9 (hustší)']] },
      { key: 'mkV', lab: 'Rozmístění', items: [1, 2, 3, 4, 5, 6].map((v) => [v, 'Varianta ' + v]) }
    ],
    sub: (cfg) => 'jekl ' + cfg.size + '×' + cfg.size + '×' + cfg.t + ', ' + cfg.mkN + ' tyček na konec',
    describe: (cfg, H) => 'Mikado (umělecká, jekl ' + cfg.size + '×' + cfg.size + '×' + cfg.t + ', ' + cfg.mkN + ' šikmých tyček na každém konci, varianta ' + cfg.mkV + '), ' + H.descTail(cfg),
    build(cfg, H) {
      const s = cfg.size, t = cfg.t, Ht = cfg.H - cfg.td, Hb = Ht - s, [DL, DW] = H.deskDims(cfg), acc = H.newAcc();
      const prof = 'jekl ' + s + '×' + s + '×' + t, profC = 'jekl ' + 3 * s + '×' + s + '×' + t;
      let xS = H.xEnd(cfg, 3 * s);
      const reach = (x) => Math.min(yReach(H.P, cfg.shape, DL, DW, x - 0.001), yReach(H.P, cfg.shape, DL, DW, x + 0.001));
      const marg = 25 + 0.7 * s;
      if (cfg.shape !== 'rect') while (xS > 250 && reach(xS + 1.5 * s) - marg < 0.5 * DW / 2) xS -= 20;
      const Ymax = Math.max(60, Math.min(reach(xS + 1.5 * s), reach(xS - 1.5 * s)) - marg);
      if (Hb < 150) acc.notes.push('Stůl je nízký – tyčky jsou krátké a skoro svislé.');
      const bars = layout(s, Hb, Ymax, cfg.mkN, cfg.mkV * 7919 + cfg.mkN * 104729 + s);
      const ext = Math.max(...bars.map((b) => Math.max(Math.abs(b.yf), Math.abs(b.yt)) + s / (2 * Math.cos(b.th))));
      const Lc = Math.round(Math.max(2 * ext, Math.min(1.2 * Ymax, DW - 100)) / 2) * 2;
      const tops = [];
      [1, -1].forEach((sd) => {
        const xc = sd * xS;
        bars.forEach((b) => {
          const x = xc + sd * (b.l - 1) * s, yf = sd * b.yf, yt = sd * b.yt;
          const r = H.rtube([x, yf, 0], [x, yt, Hb], s, s, t, [H.zCut(0, true), H.zCut(Hb, false)], [1, 0, 0]);
          acc.parts.push(H.tubePart('Tyčka', prof, r, 'vrstva ' + (b.l + 1) + ', sklon ' + (b.th / RAD).toFixed(1) + '°'));
          if (sd > 0) tops.push(b.yt);
        });
        const c = H.rtube([xc, -Lc / 2, Ht - s / 2], [xc, Lc / 2, Ht - s / 2], 3 * s, s, t, null, [1, 0, 0]);
        c.sol = H.railMount(acc, cfg, c.sol, [xc, 0], [0, 1], Lc, 3 * s, t, s, 'Nosič desky na konci (přes všechny vrstvy)');
        acc.parts.push(H.tubePart('Nosič desky na konci', profC, c, 'otvory nahoře, montážní dole'));
      });
      const sp = H.rtube([-xS, 0, Ht - s / 2], [xS, 0, Ht - s / 2], s, s, t, [{ p: [-xS + 1.5 * s, 0, 0], n: [-1, 0, 0] }, { p: [xS - 1.5 * s, 0, 0], n: [1, 0, 0] }], [0, 1, 0]);
      acc.parts.push(H.tubePart('Podélná spojka', prof, sp));
      let nx = 0;
      bars.forEach((a, i) => bars.forEach((b, j) => { if (j > i && Math.abs(a.l - b.l) === 1 && (a.yf - b.yf) * (a.yt - b.yt) < 0) nx++; }));
      acc.weldJoints += 2 * (2 * bars.length + 2 * nx) + 2;
      const feet = [];
      [1, -1].forEach((sd) => bars.forEach((b) => { const hw = s / (2 * Math.cos(b.th)); [-1, 1].forEach((q) => feet.push([sd * (xS + (b.l - 1) * s) + q * s / 2, sd * b.yf + q * hw])); }));
      return H.finish(cfg, acc, { xS, Ymax, Lc, bars, tops, feet, Hb, nx });
    },
    audit(cfg, B, H) {
      const G = B.G, s = cfg.size, t = cfg.t, Ht = cfg.H - cfg.td, bars = G.bars, nb = 2 * bars.length;
      const sec = H.secRect(s, s, t), secC = H.secRect(3 * s, s, t);
      const ys = Array.from(new Set(bars.map((b) => Math.round(b.yt)))).sort((a, b) => a - b);
      let span = 0; for (let i = 1; i < ys.length; i++) span = Math.max(span, ys[i] - ys[i - 1]);
      span = Math.max(span, 150);
      const sP = (1000 * span / 4) / secC.W, capC = 2 * 8 * H.SIG_ALLOW * secC.W / span;
      const Pcr = Math.min(...bars.map((b) => { const Lb = G.Hb / Math.cos(b.th); return Math.min(Math.PI * Math.PI * H.E * sec.I / (Lb * Lb), sec.A * 235) * Math.cos(b.th); }));
      const capB = nb * 0.5 * Pcr;
      const kx = 2 * bars.reduce((a, b) => { const Lb = G.Hb / Math.cos(b.th); return a + 3 * H.E * sec.I / Math.pow(Lb, 3); }, 0);
      const ky = 2 * bars.reduce((a, b) => { const Lb = G.Hb / Math.cos(b.th); return a + H.E * sec.A / Lb * Math.pow(Math.sin(b.th), 2); }, 0);
      const swayX = 400 / kx, swayY = 400 / (0.5 * ky);
      return H.artAudit(cfg, B, {
        feet: G.feet,
        pt: [sP, 'nosič 3s×s jako nosník mezi horními konci tyček, rozpětí ' + Math.round(span) + ' mm'],
        weld: [1000 / (0.7 * t * 4 * s), 'koutový svar a = 0,7 t po obvodu tyčky'],
        cap: [Math.min(capC, capB) / 9.81 / 1.5, 'ohyb nosiče a vzpěr tyček, rezerva 1,5'],
        sway: [Math.max(swayX, swayY), nb + ' šikmých tyček, ve vrstvách ztužení v ose Y, z roviny vrstev jen ohyb tyček', 400]
      });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
