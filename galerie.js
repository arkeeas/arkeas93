/* Galerie uměleckých podnoží – VYGENEROVÁNO z galerie/*.js (node nastroje/sloz-galerii.js), needitovat přímo.
   Rámec a pomocné funkce: vyvoj.js (Vyvoj.ext.art). Zadání modelů: galerie/ZADANI.md. */

/* ===== galerie/harfa.js ===== */
/* Harfa (HF): na koncích stolu boky jako lichoběžníkové rámy z jeklu (sloupky se k desce sbíhají), uvnitř šikmá tyč
   a řada svislých strun z kulatiny nebo trubky, které končí na spodní hraně šikmé tyče – každá je jinak dlouhá.
   Horní příčka boku nese desku (otvory podle uchycení), boky spojuje podélná spojka pod deskou.
   cfg.hfR rozteč strun, cfg.hfS profil strun, cfg.hfD průběh šikmé tyče (stoupá / klesá / do V). */
(function (root) {
  'use strict';
  const V = root.Vyvoj, A = V && V.ext && V.ext.art;
  if (!A) throw new Error('galerie: chybí Vyvoj.ext.art (vyvoj.js)');
  const STRUNY = { k12: { d: 12, t: 0, lab: 'kulatina Ø12' }, k16: { d: 16, t: 0, lab: 'kulatina Ø16' }, t20: { d: 20, t: 2, lab: 'trubka Ø20×2' } };
  A.register({
    id: 'HF', lab: 'Harfa', desc: 'Boky jako šikmé rámy z jeklu, uvnitř řada strun z kulatiny – každá jinak dlouhá, konce sleduje šikmá tyč',
    icon: 'M6 6 H58 M10 42 L14 6 M54 42 L50 6 M12 40 H52 M14 30 L50 10 M20 40 V27 M26 40 V24 M32 40 V20 M38 40 V17 M44 40 V14',
    keys: ['hfR', 'hfS', 'hfD'],
    normalize(c, o, H) {
      o.hfR = H.pick(Number(c.hfR), [30, 40, 50, 60], 40);
      o.hfS = H.pick(c.hfS, Object.keys(STRUNY), 'k12');
      o.hfD = H.pick(c.hfD, ['up', 'down', 'v'], 'up');
    },
    opts: () => [
      { key: 'hfD', lab: 'Šikmá tyč', items: [['up', 'Stoupá'], ['down', 'Klesá'], ['v', 'Do V']] },
      { key: 'hfS', lab: 'Struny', items: Object.keys(STRUNY).map((k) => [k, STRUNY[k].lab]) },
      { key: 'hfR', lab: 'Rozteč strun', items: [30, 40, 50, 60].map((v) => [v, v + ' mm']) }
    ],
    sub: (cfg) => 'jekl ' + cfg.size + '×' + cfg.size + '×' + cfg.t + ', struny ' + STRUNY[cfg.hfS].lab,
    describe: (cfg, H) => 'Harfa (umělecká, jekl ' + cfg.size + '×' + cfg.size + '×' + cfg.t + ', struny ' + STRUNY[cfg.hfS].lab + ' po ' + cfg.hfR + ' mm, šikmá tyč ' + { up: 'stoupá', down: 'klesá', v: 'do V' }[cfg.hfD] + '), ' + H.descTail(cfg),
    build(cfg, H) {
      const { vadd, vmul, vunit } = H.V, s = cfg.size, t = cfg.t, Ht = cfg.H - cfg.td, [, DW] = H.deskDims(cfg);
      const acc = H.newAcc(), S = STRUNY[cfg.hfS], d2 = s <= 30 ? 20 : 30, prof = 'jekl ' + s + '×' + s + '×' + t, prof2 = 'jekl ' + d2 + '×' + d2 + '×2';
      const a0 = Math.round(H.clamp(DW * 0.42, 200, DW / 2 - 20 - s / 2)), a1 = a0 - Math.round(Ht * 0.12), xS = H.xEnd(cfg, s);
      const yAt = (z) => a0 + (a1 - a0) * z / Ht;                      // osa pravého sloupku ve výšce z
      const nInR = vunit([0, -Ht, a1 - a0]), nInL = [0, -nInR[1], nInR[2]];
      const face = (sg) => { const nIn = sg > 0 ? nInR : nInL, Pp = [0, sg * a0, 0]; return { p: vadd(Pp, vmul(nIn, s / 2)), n: vmul(nIn, -1), nIn, Pp }; };
      const yFace = (sg, z) => { const f = face(sg); return f.p[1] - f.nIn[2] * (z - f.p[2]) / f.nIn[1]; };   // y vnitřní stěny sloupku ve výšce z
      const zLo = Math.round(Ht * 0.3), zHi = Ht - s - d2 / 2 - 15;
      if (zHi - zLo < 150) acc.notes.push('Stůl je nízký – šikmá tyč má malý sklon.');
      [-xS, xS].forEach((xc) => {
        const X = (p) => [xc + p[0], p[1], p[2]], cut = (c) => ({ p: X(c.p), n: c.n });
        const fL = cut(face(-1)), fR = cut(face(1));
        [-1, 1].forEach((sg) => {
          const r = H.rtube(X([0, sg * a0, 0]), X([0, sg * a1, Ht]), s, s, t, [H.zCut(0, true), H.zCut(Ht, false)], [1, 0, 0]);
          acc.parts.push(H.tubePart('Sloupek boku', prof, r));
        });
        const rail = (z) => H.rtube(X([0, -a0, z]), X([0, a0, z]), s, s, t, [fL, fR], [1, 0, 0]);
        acc.parts.push(H.tubePart('Spodní příčka boku', prof, rail(s / 2)));
        const top = rail(Ht - s / 2), Lr = 2 * yFace(1, Ht - s / 2);
        top.sol = H.railMount(acc, cfg, top.sol, [xc, 0], [0, 1], Lr, s, t, s, 'Horní příčka boku (nese desku)');
        acc.parts.push(H.tubePart('Horní příčka boku (nese desku)', prof, top, 'otvory nahoře, montážní dole'));
        // šikmá tyč (jedna nebo dvě do V) – pro každou spodní líc, na kterém končí struny
        const diag = [];
        const addDiag = (F, T, cuts) => {
          const r = H.rtube(X(F), X(T), d2, d2, 2, cuts, [1, 0, 0]);
          acc.parts.push(H.tubePart('Šikmá tyč', prof2, r));
          const e = vunit([0, T[1] - F[1], T[2] - F[2]]);
          let nD = [0, e[2], -e[1]]; if (nD[2] > 0) nD = vmul(nD, -1);
          diag.push({ y0: Math.min(F[1], T[1]), y1: Math.max(F[1], T[1]), p: vadd(F, vmul(nD, d2 / 2)), nD });
        };
        if (cfg.hfD === 'v') {
          addDiag([0, -yAt(zHi), zHi], [0, 0, zLo], [fL, { p: [xc, 0, 0], n: [0, 1, 0] }]);
          addDiag([0, 0, zLo], [0, yAt(zHi), zHi], [{ p: [xc, 0, 0], n: [0, -1, 0] }, fR]);
        } else {
          const up = cfg.hfD === 'up';
          addDiag([0, -yAt(up ? zLo : zHi), up ? zLo : zHi], [0, yAt(up ? zHi : zLo), up ? zHi : zLo], [fL, fR]);
        }
        // struny: svisle od spodní příčky ke spodnímu líci šikmé tyče, mimo sloupky (vůle 8 mm)
        let n = 0;
        for (let k = -40; k <= 40; k++) {
          const y = cfg.hfD === 'v' ? k * cfg.hfR : (k + 0.5) * cfg.hfR;
          const D = diag.find((q) => y >= q.y0 && y <= q.y1);
          if (!D) continue;
          const zTop = D.p[2] - D.nD[1] * (y - D.p[1]) / D.nD[2];
          if (zTop - s < 60) continue;
          if (Math.abs(y) + S.d / 2 + 8 > Math.min(yFace(1, zTop), yFace(1, s))) continue;
          const r = H.rbar(X([0, y, s]), X([0, y, zTop + 60]), S.d, S.t, [H.zCut(s, true), { p: X(D.p), n: vmul(D.nD, -1) }], 12);
          acc.parts.push(H.tubePart('Struna', S.lab, r));
          n++;
        }
        acc.weldJoints += 4 + 2 * diag.length + 2 * n;
      });
      // podélná spojka pod deskou mezi horními příčkami
      const sp = H.rtube([-xS, 0, Ht - s / 2], [xS, 0, Ht - s / 2], s, s, t, [{ p: [-xS + s / 2, 0, 0], n: [-1, 0, 0] }, { p: [xS - s / 2, 0, 0], n: [1, 0, 0] }], [0, 1, 0]);
      acc.parts.push(H.tubePart('Podélná spojka', prof, sp));
      acc.weldJoints += 2;
      return H.finish(cfg, acc, { a0, a1, xS, s });
    },
    audit(cfg, B, H) {
      const G = B.G, s = cfg.size, t = cfg.t, Ht = cfg.H - cfg.td, sec = H.secRect(s, s, t), Lr = 2 * G.a1 - s;
      const sP = (1000 * Lr / 4) / sec.W, capN = 2 * 8 * H.SIG_ALLOW * sec.W / Lr;
      const sway = 400 * Math.pow(Ht, 3) / (3 * H.E * sec.I * 4);
      const e = s / 2;
      return H.artAudit(cfg, B, {
        feet: [[-G.xS - e, -G.a0 - e], [G.xS + e, -G.a0 - e], [G.xS + e, G.a0 + e], [-G.xS - e, G.a0 + e]],
        pt: [sP, 'horní příčka jako nosník mezi sloupky, rozpětí ' + Math.round(Lr) + ' mm'],
        weld: [1000 / (0.7 * t * 4 * s), 'koutový svar a = 0,7 t po obvodu sloupku'],
        cap: [capN / 9.81 / 1.5, 'ohyb horních příček, rezerva 1,5'],
        sway: [sway, '4 sloupky, spojka pod deskou', 400]
      });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== galerie/mikado.js ===== */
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

/* ===== galerie/vrstevnice.js ===== */
/* Vrstevnice (VR): na každém konci stolu sloup z vodorovných plechů (C2) jako vrstevnicový model terénu. Pláty se skládají
   na 4 závitových tyčích, mezi pláty jsou distanční trubky (nakupované, řezané na míru). Tyče jsou nahoře přivařené do horního
   plátu (ten nese desku), dole je drží matice, které slouží jako stavěcí patky (spodní plát je proto o výšku matice nad zemí).
   cfg.vrT tloušťka plátů (8 / 10 / 12), cfg.vrG mezera mezi pláty (10 / 20 / 30), cfg.vrD hloubka plátů v ose stolu (200 / 250 / 300),
   cfg.vrP profil šířky: 'hodiny' (široké dole a nahoře), 'vlna' (sinus), 'kuzel' (rozšiřuje se k desce), 'sloup' (stejné).
   Tyče M12 (do výšky podnože 850 mm), jinak M16. Otvory pro tyče jsou ve všech plátech na stejném místě, uvnitř nejužšího plátu. */
(function (root) {
  'use strict';
  const V = root.Vyvoj, A = V && V.ext && V.ext.art;
  if (!A) throw new Error('galerie: chybí Vyvoj.ext.art (vyvoj.js)');
  const PROF = { hodiny: 'Přesýpací hodiny', vlna: 'Vlna', kuzel: 'Kužel', sloup: 'Sloup' };
  // tyč: d, výška matice h, klíč sw, otvor v plátu, distanční trubka [Ø, stěna], jádro (mm²), cena tyče Kč/m a matice Kč
  const ROD = { M12: { n: 'M12', d: 12, h: 10, sw: 19, hole: 14, tube: [20, 2.5], As: 84.3, cm: 55, cn: 6 }, M16: { n: 'M16', d: 16, h: 13, sw: 24, hole: 18, tube: [26, 3], As: 157, cm: 100, cn: 10 } };
  const nfc = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
  const inPoly = (pt, Q) => { let c = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const [x1, y1] = Q[i], [x2, y2] = Q[j]; if ((y1 > pt[1]) !== (y2 > pt[1]) && pt[0] < (x2 - x1) * (pt[1] - y1) / (y2 - y1) + x1) c = !c; } return c; };
  A.register({
    id: 'VR', lab: 'Vrstevnice', desc: 'Sloupy z vodorovných plechů s mezerou, stažené závitovými tyčemi – jako vrstevnice terénu',
    icon: 'M6 6 H58 M16 41 H48 M12 36 H52 M10 31 H54 M13 26 H51 M18 21 H46 M22 16 H42 M18 11 H46',
    noSize: true, keys: ['vrT', 'vrG', 'vrD', 'vrP', 'vrV'],
    normalize(c, o, H) {
      o.vrT = H.pick(Number(c.vrT), [8, 10, 12], 8);
      o.vrG = H.pick(Number(c.vrG), [10, 20, 30], 30);
      o.vrD = H.pick(Number(c.vrD), [200, 250, 300], 200);
      o.vrV = H.pick(c.vrV, ['odlehcene', 'plne'], 'odlehcene');
      o.vrP = H.pick(c.vrP, Object.keys(PROF), 'hodiny');
      o.barT = o.vrT;   // horní plát je zároveň nosná pásovina (délka vrutů se počítá podle něj)
    },
    opts: () => [
      { key: 'vrP', lab: 'Profil sloupu', items: Object.keys(PROF).map((k) => [k, PROF[k]]) },
      { key: 'vrV', lab: 'Pláty', items: [['odlehcene', 'Odlehčené (výřez)'], ['plne', 'Plné']] },
      { key: 'vrT', lab: 'Tloušťka plátů', items: [8, 10, 12].map((v) => [v, v + ' mm']) },
      { key: 'vrG', lab: 'Mezera mezi pláty', items: [10, 20, 30].map((v) => [v, v + ' mm']) },
      { key: 'vrD', lab: 'Hloubka plátů', items: [200, 250, 300].map((v) => [v, v + ' mm']) }
    ],
    sub: (cfg) => 'plechy ' + cfg.vrT + ' mm, mezera ' + cfg.vrG + ' mm, ' + PROF[cfg.vrP].toLowerCase(),
    describe: (cfg, H) => 'Vrstevnice (umělecká, plechy ' + cfg.vrT + ' mm s mezerou ' + cfg.vrG + ' mm, hloubka ' + cfg.vrD + ' mm, profil ' + PROF[cfg.vrP].toLowerCase() + (cfg.vrV === 'plne' ? ', plné pláty' : ', odlehčené pláty') + ', závitové tyče ' + (cfg.H - cfg.td >= 850 ? 'M16' : 'M12') + '), ' + H.descTail(cfg),
    build(cfg, H) {
      const T = cfg.vrT, G = cfg.vrG, D = cfg.vrD, Ht = cfg.H - cfg.td, [DL, DW] = H.deskDims(cfg), acc = H.newAcc();
      const R = Ht >= 850 ? ROD.M16 : ROD.M12, hr = R.hole / 2;
      const desk = H.P.deskOutline(cfg.shape, DL - 40, DW - 40);
      const tr = (sol, d) => new H.Solid(sol.polys.map((p) => new H.Poly(p.v.map((v) => [v[0] + d[0], v[1] + d[1], v[2] + d[2]]))));
      // B-rep šablony se jen posouvají (toBrep je pomalé); při ladění (root.__GAL_DEBUG) se zaznamená i posunuté těleso pro kontrolu překryvů
      const tpl = (sol, br) => ({ sol, br: br || H.toBrep(sol) });
      const put = (t, d, name) => { if (root.__GAL_DEBUG) root.__GAL_DEBUG.push({ name, sol: tr(t.sol, d) }); return { verts: t.br.verts.map((v) => [v[0] + d[0], v[1] + d[1], v[2] + d[2]]), faces: t.br.faces, tabFoot: {} }; };
      // šířky a poloha sloupů: vnější rohy plátů musí být na desce s okrajem 20 mm
      let Wmax = H.clamp(Math.round(DW * 0.5 / 10) * 10, 240, Math.max(240, DW - 80)), xS = H.xEnd(cfg, D);
      const fits = () => [-1, 1].every((s) => [-1, 1].every((q) => inPoly([s * (xS + D / 2), q * Wmax / 2], desk)));
      while (!fits()) { if (Wmax > 240) Wmax -= 10; else if (xS - D / 2 > 50) xS -= 10; else { acc.notes.push('Sloupy přečuhují přes desku – zvětšete desku nebo zmenšete hloubku plátů.'); break; } }
      const Wmin = Math.max(160, Math.round(Wmax * 0.5 / 10) * 10);
      const prof = (s) => ({ sloup: 1, kuzel: s, hodiny: Math.pow(2 * s - 1, 2), vlna: (1 + Math.cos(4 * Math.PI * s)) / 2 }[cfg.vrP]);
      const nutH = R.h, avail = Ht - nutH, n = Math.max(2, Math.floor((avail + G) / (T + G))), Gact = (avail - n * T) / (n - 1);
      const ws = [];
      for (let i = 0; i < n; i++) ws.push(H.clamp(Math.round((Wmin + (Wmax - Wmin) * prof(i / (n - 1))) / 10) * 10, Wmin, Wmax));
      ws[n - 1] = Wmax;
      const Wlo = Math.min(...ws), a = D / 2 - 25, b = Wlo / 2 - 25;
      const rods = [[-a, -b], [a, -b], [a, b], [-a, b]];
      const z0 = (i) => nutH + i * (T + Gact);
      // pláty (jedno těleso na šířku, pak posun)
      // odlehčení: obdélníkový výřez, pás ≥ 40 mm kolem obrysu, v X jen do ±(D/2 − 55) (mimo otvory tyčí)
      const cutOf = (w) => { const hx = D / 2 - 55, hy = w / 2 - 40; return cfg.vrV === 'odlehcene' && hx >= 20 && hy >= 30 ? [[-hx, -hy], [hx, -hy], [hx, hy], [-hx, hy]] : undefined; };
      const base = {};
      const plateOf = (w) => base[w] || (base[w] = H.plateXY('Plát vrstevnice š ' + w, [[-D / 2, -w / 2], [D / 2, -w / 2], [D / 2, w / 2], [-D / 2, w / 2]], 0, T, { holes: rods.map(([x, y]) => [x, y, hr]), inner: cutOf(w) }));
      [-xS, xS].forEach((xc) => {
        for (let i = 0; i < n - 1; i++) {
          const p = plateOf(ws[i]), br = put(tpl(p.solid, p.box), [xc, 0, z0(i)], 'plat' + i); br.paint = 'fin';
          acc.plateBoxes.push(br); acc.plates.push(p.plate);
        }
        // horní plát: nese desku, otvory pro uchycení podle volby uchycení
        const name = 'Horní plát vrstevnice (nese desku) š ' + Wmax, plan = H.barPlan([xc, 0], [0, 1], Wmax, D, [], cfg.mount);
        plan.t = T; plan.kind = 'plech';
        let sol = H.barSolid(plan, Ht - T, Ht);
        rods.forEach(([x, y]) => { sol = sol.subtract(H.extrude(H.circle(xc + x, y, hr, 20), Ht - T - 1, Ht + 1)); });
        if (root.__GAL_DEBUG) root.__GAL_DEBUG.push({ name: 'horni plat', sol });
        const br = H.toBrep(sol); br.paint = 'fin'; acc.plateBoxes.push(br);
        const pl = H.barPlate(plan, null, name);
        rods.forEach(([x, y]) => pl.holes.push([y + plan.L / 2, -x + plan.w / 2, hr]));
        acc.plates.push(pl); acc.bars.push({ id: 'P' + (acc.bars.length + 1), name, plan });
      });
      // nakupované díly: tyče, matice, distanční trubky
      const rodS = tpl(H.cylAlong([0, 0, 0], [0, 0, 1], R.d / 2, Ht, 12));
      const nutS = tpl(H.cylAlong([0, 0, 0], [0, 0, 1], R.sw / Math.sqrt(3), R.h, 6).subtract(H.cylAlong([0, 0, -1], [0, 0, 1], R.d / 2, R.h + 2, 12)));
      const spS = tpl(H.cylAlong([0, 0, 0], [0, 0, 1], R.tube[0] / 2, Gact, 12).subtract(H.cylAlong([0, 0, -1], [0, 0, 1], R.tube[0] / 2 - R.tube[1], Gact + 2, 12)));
      [-xS, xS].forEach((xc) => rods.forEach(([x, y]) => {
        acc.hwBodies.push(put(rodS, [xc + x, y, 0], 'tyc'), put(nutS, [xc + x, y, 0], 'matice'));
        for (let i = 0; i < n - 1; i++) acc.hwBodies.push(put(spS, [xc + x, y, z0(i) + T], 'trubka'));
      }));
      const nSp = 8 * (n - 1);
      acc.hw.push({ name: 'Závitová tyč ' + R.n + ' (DIN 975), délka ' + Ht + ' mm', q: 8 },
        { name: 'Matice ' + R.n + ' DIN 934 (dole, slouží jako stavěcí patky)', q: 8 },
        { name: 'Distanční trubka Ø' + R.tube[0] + '×' + nfc(R.tube[1]) + ', délka ' + nfc(Gact) + ' mm (řezat)', q: nSp });
      acc.extraCost += 8 * Ht / 1000 * R.cm + 8 * R.cn + nSp * 5 + 80;
      acc.weldJoints += 8;
      acc.notes.push('Tyče ' + R.n + ' jsou nahoře přivařené do horního plátu, dole je drží matice. Pod matice dejte plastové patky, aby nepoškrábaly podlahu.');
      acc.notes.push('Pláty se při montáži nasouvají s distančními trubkami ' + nfc(Gact) + ' mm, tyče utáhněte maticemi zespodu.');
      return H.finish(cfg, acc, { xS, D, n, Gact, Wmax, Wbot: ws[0], a, b, R, Ht, T });
    },
    audit(cfg, B, H) {
      const G = B.G, R = G.R, T = G.T, E = H.E, b = G.b, a = G.a;
      const At = Math.PI / 4 * (R.tube[0] * R.tube[0] - Math.pow(R.tube[0] - 2 * R.tube[1], 2));
      const Imin = 4 * R.As * Math.min(a, b) * Math.min(a, b);
      const sway = 3 * (400 / 2) * Math.pow(G.Ht, 3) / (3 * E * Imin);   // 3× rezerva na prokluz mezi pláty
      const Ls = 2 * b, W = G.D * T * T / 6, ov = G.Wmax / 2 - b;
      const sP = Math.max(1000 * Ls / 4, 1000 * ov) / W;
      const capCol = Math.min(4 * At * H.SIG_ALLOW, 4 * H.SIG_ALLOW * W / Ls);
      const e = G.D / 2, yb = G.Wbot / 2;
      return H.artAudit(cfg, B, {
        feet: [[-G.xS - e, -yb], [-G.xS + e, -yb], [-G.xS + e, yb], [-G.xS - e, yb], [G.xS - e, -yb], [G.xS + e, -yb], [G.xS + e, yb], [G.xS - e, yb]],
        pt: [sP, 'horní plát jako nosník mezi tyčemi, rozpětí ' + Math.round(Ls) + ' mm'],
        weld: [1000 / (Math.PI * R.d * 2.8), 'svar tyče do horního plátu, a = 2,8 mm'],
        cap: [2 * capCol / 9.81 / 1.5, 'tlak v distančních trubkách a ohyb horního plátu, rezerva 1,5'],
        sway: [sway, '4 tyče ' + R.n + ' jako konzola, 3× rezerva na prokluz plátů', 400]
      });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== galerie/tensegrita.js ===== */
/* Tensegrita (TG): konferenční / odkládací stolek ze dvou ocelových částí, které se nikde nedotýkají.
   SPODNÍ část = obdélníkový rám na zemi z jeklu s×s (pokosy 45°) + sloupek u konce −X + vodorovné rameno ke středu.
   HORNÍ část = obdélníkový rám pod deskou (nese desku přes railMount) + sloupek dolů u konce +X + rameno ke středu.
   Rameno spodní části je výš než rameno horní o cfg.tgG, konce ramen jsou nad sebou ve středu stolu. Horní část visí
   na středovém lanku (nerez Ø4) mezi konci ramen, 4 krajní lanka v rozích mezi rámy ji napínají a drží ze stran.
   cfg.tgG = rozdíl výšky ramen 120 / 160 / 200 mm, cfg.tgJ profil sloupků a ramen (výška × šířka × stěna, 'na výšku'), cfg.tgC střední lanko Ø5 / Ø6. Výška stolu 380–600, délka 700–1400, hloubka 400–800. */
(function (root) {
  'use strict';
  const V = root.Vyvoj, A = V && V.ext && V.ext.art;
  if (!A) throw new Error('galerie: chybí Vyvoj.ext.art (vyvoj.js)');
  const GAPS = [120, 160, 200], PRELOAD = 300;   // předpětí krajního lanka [N]
  const ARM = { '80x40x3': { h: 80, w: 40, t: 3 }, '100x50x4': { h: 100, w: 50, t: 4 } };   // slabší profily (50×50, 60×40) stolek neunesly
  const CAB = { 4: { mbl: 9, thr: 'M5' }, 5: { mbl: 14, thr: 'M6' }, 6: { mbl: 20, thr: 'M8' } };   // MBL [kN], rezerva 5
  const cl = (v, a, b) => Math.min(b, Math.max(a, v));
  A.register({
    id: 'TG', lab: 'Tensegrita', desc: 'Konferenční stolek, kde horní a spodní ocelová část visí na lanku a nikde se nedotýkají',
    icon: 'M6 40 H58 M6 8 H58 M6 8 V40 M58 8 V40 M12 8 V14 H30 M52 40 V34 H34 M32 18 V30',
    keys: ['tgG', 'tgJ', 'tgC'],
    normalize(c, o, H) {
      const circ = o.shape === 'circle';
      o.L = Math.round(circ ? cl(Number(c.L) || 700, 500, 900) : cl(Number(c.L) || 1000, 700, 1400));
      o.W = circ ? o.L : Math.round(cl(Number(c.W) || 600, 400, 800));
      if (o.dmode === 'own') { o.dL = Math.round(circ ? cl(Number(c.dL) || 700, 500, 900) : cl(Number(c.dL) || 1000, 700, 1400)); o.dW = circ ? o.dL : Math.round(cl(Number(c.dW) || 600, 400, 800)); }
      o.tgJ = H.pick(c.tgJ, Object.keys(ARM), '80x40x3');
      o.tgC = H.pick(Number(c.tgC), [5, 6], 5);   // Ø4 nestačí na tíhu desky s předpětím
      const bh = ARM[o.tgJ].h, Hmin = Math.max(380, o.td + 2 * o.size + 40 + bh + 120);   // dost místa pro obě ramena
      o.H = Math.round(cl(Number(c.H) || 450, Hmin, Math.max(600, Hmin)));
      const Ht = o.H - o.td, lim = Ht - 2 * o.size - 40 - bh;
      let g = H.pick(Number(c.tgG), GAPS, 120);
      if (g < bh + 20) g = GAPS.find((x) => x >= bh + 20) || 200;
      o.tgG = g <= lim ? g : GAPS.filter((x) => x <= lim && x >= bh + 20).pop() || g;
    },
    opts: () => [
      { key: 'tgJ', lab: 'Sloupky a ramena', items: Object.keys(ARM).map((k) => [k, k.replace(/x/g, '×') + (ARM[k].h !== ARM[k].w ? ' na výšku' : '')]) },
      { key: 'tgC', lab: 'Středové lanko', items: [5, 6].map((d) => [d, 'nerez Ø' + d + ' (MBL ' + CAB[d].mbl + ' kN)']) },
      { key: 'tgG', lab: 'Mezera pro lanko', items: GAPS.map((g) => [g, g + ' mm']) }
    ],
    sub: (cfg) => 'rámy jekl ' + cfg.size + '×' + cfg.size + '×' + cfg.t + ', ramena ' + cfg.tgJ.replace(/x/g, '×') + ', lanko Ø' + cfg.tgC + ' nerez',
    describe: (cfg, H) => 'Tensegrita (umělecká, rámy jekl ' + cfg.size + '×' + cfg.size + '×' + cfg.t + ', sloupky a ramena ' + cfg.tgJ.replace(/x/g, '×') + ', dvě nedotýkající se části na nerezových lancích, středové lanko Ø' + cfg.tgC + ', mezera ' + cfg.tgG + ' mm), ' + H.descTail(cfg),
    build(cfg, H) {
      const s = cfg.size, t = cfg.t, Ht = cfg.H - cfg.td, G = cfg.tgG, [DL, DW] = H.deskDims(cfg);
      const acc = H.newAcc(), prof = 'jekl ' + s + '×' + s + '×' + t, J = ARM[cfg.tgJ], bh = J.h, bw = J.w, ta = J.t, profA = 'jekl ' + bh + '×' + bw + '×' + ta + ' na výšku', dc = cfg.tgC;
      // půdorys rámu: vnější hrana 40 mm uvnitř desky (u kulaté / oválné desky se zmenšuje, až rohy leží uvnitř okraje o 20 mm)
      const out = H.P.deskOutline(cfg.shape, DL - 40, DW - 40);
      const inside = (q) => { let c = false; for (let i = 0, j = out.length - 1; i < out.length; j = i++) { const [x1, y1] = out[i], [x2, y2] = out[j]; if ((y1 > q[1]) !== (y2 > q[1]) && q[0] < (x2 - x1) * (q[1] - y1) / (y2 - y1) + x1) c = !c; } return c; };
      let ax = DL / 2 - 40 - Math.max(s, bh) / 2, ay = DW / 2 - 40 - s / 2;
      const kx = ax, ky = ay;
      for (let k = 1; k > 0.3 && !inside([ax + s / 2, ay + s / 2]); k -= 0.01) { ax = kx * k; ay = ky * k; }
      ax = Math.round(ax); ay = Math.round(ay);
      // výšky ramen: obě mezi rámy s vůlí ≥ 20 mm, spodní rameno (z2) o G níž než horní... viz níže: horní část má rameno NÍŽ
      const zMin = s + 20 + bh / 2, zMax = Ht - s - 20 - bh / 2 - G, z2 = Math.round((zMin + zMax) / 2), z1 = z2 + G;   // z2 = rameno horní části, z1 = rameno spodní části
      if (zMax < zMin) acc.notes.push('Stolek je příliš nízký pro zvolenou mezeru – zvětšete výšku.');
      const zr = s / 2, zrt = Ht - s / 2, xc = ax - Math.round(1.5 * s);   // osy rámů, x krajních lanek
      const cutC = (sx, sy, sg) => ({ p: [sx * ax, sy * ay, 0], n: [sg * sx, -sg * sy, 0] });
      // ---- rám: 4 pokosené jekly (sg = +1 pro rameno podél X, −1 pro podél Y)
      const frame = (z, upper) => {
        const nm = upper ? 'Horní' : 'Spodní';
        [-1, 1].forEach((sy) => {          // dlouhé strany podél X
          const F = [-ax, sy * ay, z], T = [ax, sy * ay, z];
          const r = H.rtube(F, T, s, s, t, [cutC(-1, sy, 1), cutC(1, sy, 1)], [0, 0, 1]);
          const holes = [[-xc, sy * ay], [xc, sy * ay]];
          holes.forEach(([x, y]) => {
            const z0 = upper ? Ht - s - 1 : s - t - 1;
            r.sol = r.sol.subtract(H.cylAlong([x, y, z0], [0, 0, 1], 3, t + 2, 12));
          });
          if (upper) {
            const forbid = [[-xc - 25, -xc + 25], [xc - 25, xc + 25]];
            r.sol = H.railMount(acc, cfg, r.sol, [0, sy * ay], [1, 0], 2 * ax - s, s, t, s, 'Horní rám dlouhá strana (nese desku)', forbid);
          }
          acc.parts.push(H.tubePart(nm + ' rám dlouhá strana' + (upper ? ' (nese desku)' : ''), prof, r, upper ? 'otvory nahoře, Ø6 pro lanko dole' : 'Ø6 pro lanko nahoře'));
        });
        [-1, 1].forEach((sx) => {          // krátké strany podél Y
          const F = [sx * ax, -ay, z], T = [sx * ax, ay, z];
          const r = H.rtube(F, T, s, s, t, [cutC(sx, -1, -1), cutC(sx, 1, -1)], [0, 0, 1]);
          acc.parts.push(H.tubePart(nm + ' rám krátká strana', prof, r));
        });
        acc.weldJoints += 4;
      };
      frame(zr, false);
      frame(zrt, true);
      // ---- sloupek + rameno s pokosem v koleně
      // spodní část: sloupek u −X (nad rámem), rameno k +X, konec ramena x = +bw/2
      const cH = (face, up) => H.cylAlong([0, 0, up ? face - 1 : face - ta - 1], [0, 0, 1], dc / 2 + 1.5, ta + 2, 12);
      {
        const P0 = [-ax, 0, z1], nPost = [1, 0, 1], nArm = [-1, 0, -1];
        const post = H.rtube([-ax, 0, s], [-ax, 0, z1], bh, bw, ta, [H.zCut(s, true), { p: P0, n: nPost }], [1, 0, 0]);
        acc.parts.push(H.tubePart('Spodní sloupek', profA, post));
        const arm = H.rtube([-ax, 0, z1], [bw / 2, 0, z1], bh, bw, ta, [{ p: P0, n: nArm }, { p: [bw / 2, 0, 0], n: [1, 0, 0] }], [0, 0, 1]);
        arm.sol = arm.sol.subtract(cH(z1 - bh / 2, true));
        acc.parts.push(H.tubePart('Spodní rameno', profA, arm, 'otvor pro lanko dole, konec nad ramenem horní části'));
      }
      // horní část: sloupek u +X (pod rámem), rameno k −X, konec ramena x = −bw/2
      {
        const P0 = [ax, 0, z2], nPost = [-1, 0, -1], nArm = [1, 0, 1];
        const post = H.rtube([ax, 0, Ht - s], [ax, 0, z2], bh, bw, ta, [H.zCut(Ht - s, false), { p: P0, n: nPost }], [1, 0, 0]);
        acc.parts.push(H.tubePart('Horní sloupek', profA, post));
        const arm = H.rtube([ax, 0, z2], [-bw / 2, 0, z2], bh, bw, ta, [{ p: P0, n: nArm }, { p: [-bw / 2, 0, 0], n: [-1, 0, 0] }], [0, 0, 1]);
        arm.sol = arm.sol.subtract(cH(z2 + bh / 2, false));
        acc.parts.push(H.tubePart('Horní rameno', profA, arm, 'otvor pro lanko nahoře, konec pod ramenem spodní části'));
      }
      acc.weldJoints += 4;
      // ---- lanka (nerez Ø4): středové mezi rameny, 4 krajní v rozích mezi rámy
      const cab = (x, y, za, zb, d) => acc.hwBodies.push(H.toBrep(H.cylAlong([x, y, za], [0, 0, 1], d / 2, zb - za, 8)));
      const zc0 = z2 + bh / 2, zc1 = z1 - bh / 2;
      cab(0, 0, zc0, zc1, dc);
      const lenC = zc1 - zc0, lenK = (Ht - s) - s;
      [-1, 1].forEach((sx) => [-1, 1].forEach((sy) => cab(sx * xc, sy * ay, s, Ht - s, 4)));
      const mC = (lenC + 120) / 1000, mK = (4 * lenK + 4 * 120) / 1000;
      acc.hw.push({ name: 'Lanko nerez Ø' + dc + ' (7×7), střední', q: Math.round(mC * 100) / 100 + ' m' });
      acc.hw.push({ name: 'Lanko nerez Ø4 (7×7), krajní', q: Math.round(mK * 100) / 100 + ' m' });
      acc.hw.push({ name: 'Napínák nerez M5 (vidlice–matice), krajní lanka', q: 4 }, { name: 'Napínák nerez ' + CAB[dc].thr + ', střední lanko', q: 1 });
      acc.hw.push({ name: 'Koncovka lanka se závitem (lisovaná) M5 / ' + CAB[dc].thr, q: 10 }, { name: 'Matice + podložka nerez', q: 10 });
      acc.extraCost += Math.round(mC * 70 * dc / 4 + mK * 70 + 4 * 120 + 150 + 10 * 45 + 10 * 6);
      acc.notes.push('Lanka se musí po montáži napnout napínáky (předpětí asi ' + PRELOAD + ' N na krajní lanko), jinak se horní část viklá; napnout je třeba hlavně středové. Stolek je konferenční / odkládací, ne jídelní.');
      acc.notes.push('Horní a spodní část se nikde nedotýkají – mezi sloupky, rameny a rámy je vůle aspoň 20 mm.');
      return H.finish(cfg, acc, { ax, ay, s, t, z1, z2, G, lenC, lenK, xc, Ht, bh, bw, ta, dc });
    },
    audit(cfg, B, H) {
      const g = B.G, s = cfg.size, e = s / 2, [DL, DW] = H.deskDims(cfg), bh = g.bh, bw = g.bw, ta = g.ta;
      const sec = H.secRect(bw, bh, ta), arm = g.ax;                       // rameno od kolena ke středu
      const deskN = 15 * DL * DW / 1e6 * 9.81, T = deskN + 4 * PRELOAD + 1000;   // střední lanko: deska + předpětí krajních + 1000 N
      const a = 0.7 * ta, Ww = a * (bw * bh * bh / 2 + bh * bh * bh / 6) / (bh / 2), sh = 2 * a * bh;
      const sP = T * arm / sec.W + T / sec.A, sW = T * arm / Ww + T / sh;
      const wll = CAB[g.dc].mbl * 1000 / 5;
      const Tstr = Math.min(H.SIG_ALLOW / (arm / sec.W + 1 / sec.A), H.WELD_ALLOW / (arm / Ww + 1 / sh));
      const capKg = Math.max(0, Math.min(Tstr / 1.5, wll) - deskN - 4 * PRELOAD) / 9.81;
      // vyklonění: vratná síla ΣT/l, střední lanko nese desku + předpětí, krajní předpětí
      const kC = (deskN + 4 * PRELOAD) / Math.max(30, g.lenC), kK = 4 * PRELOAD / g.lenK, F = 100, sway = F / (kC + kK);
      const cableChk = { id: 'cable', lab: 'Síla ve středovém lanku Ø' + g.dc, val: T, unit: 'N', lvl: H.lvOf(T, wll, wll * 1.5), hint: 'deska + předpětí + 1000 N, MBL ' + CAB[g.dc].mbl + ' kN / 5 = ' + wll + ' N' };
      return H.artAudit(cfg, B, {
        feet: [[-g.ax - e, -g.ay - e], [g.ax + e, -g.ay - e], [g.ax + e, g.ay + e], [-g.ax - e, g.ay + e]],
        pt: [sP, 'sloupek jako konzola, rameno ' + Math.round(arm) + ' mm, síla ' + Math.round(T) + ' N'],
        weld: [sW, 'koutový svar a = 0,7 t sloupku, moment ramene'],
        cap: [capKg, 'rameno + sloupek + lanko Ø' + g.dc + ', rezerva 1,5'],
        sway: [sway, 'horní část na lancích (předpětí ' + PRELOAD + ' N), síla 100 N', F],
        extra: [cableChk]
      });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== galerie/strom.js ===== */
/* Strom (ST): jeden kmen z jeklu (cfg.stK) uprostřed, ze kterého se větví jekly k desce.
   Základna = kříž ze dvou jeklů na zemi (podélný dlouhý, příčné dva kusy dosedají na jeho boky) + základový plech 10 mm, na něm stojí kmen.
   Uzly jsou vodorovné plechy 10 mm, na které větve dosedají vodorovným řezem: kmen končí pod uzlem 1, větve začínají na uzlu 1.
   V 1. patře větve (jekl cfg.size) vedou až pod desku, ve 2. patře (cfg.stP = 2) každá končí pod uzlem 2 a z něj vyrostou dvě tenčí větve
   (size − 10, nejméně 20). Konce větví nesou pásoviny pod deskou (deskBar) s otvory vedle stopy jeklu.
   cfg.stK profil kmene 60 / 80 / 100, cfg.stP počet pater 1 / 2, cfg.stL rozvětvení: 'rovina' (větve v rovině XZ podél stolu)
   nebo 'kriz' (4 větve do kříže, pro kulatý / čtvercový stůl). */
(function (root) {
  'use strict';
  const V = root.Vyvoj, A = V && V.ext && V.ext.art;
  if (!A) throw new Error('galerie: chybí Vyvoj.ext.art (vyvoj.js)');
  const TRUNK = { 60: 3, 80: 3, 100: 4 }, TL = 0.85, NODE_T = 10;
  A.register({
    id: 'SV', lab: 'Strom z větví', desc: 'Kmen z jeklu uprostřed, ze kterého se větve rozbíhají k desce a ve druhém patře se dělí na tenčí',
    icon: 'M32 44 V24 M24 44 H40 M32 24 L16 8 M32 24 L48 8 M16 8 V4 M48 8 V4 M32 24 V6 M22 16 L16 12 M42 16 L48 12',
    keys: ['stK', 'stP', 'stL'],
    normalize(c, o, H) {
      o.stK = H.pick(Number(c.stK), [60, 80, 100], 80);
      o.stP = H.pick(Number(c.stP), [1, 2], 2);
      o.stL = H.pick(c.stL, ['rovina', 'kriz'], o.shape === 'circle' ? 'kriz' : 'rovina');
    },
    opts: () => [
      { key: 'stL', lab: 'Rozvětvení', items: [['rovina', 'V rovině podél stolu'], ['kriz', 'Do kříže (4 větve)']] },
      { key: 'stP', lab: 'Patra', items: [[1, 'Jedno patro'], [2, 'Dvě patra']] },
      { key: 'stK', lab: 'Kmen', items: [[60, '60×60×3'], [80, '80×80×3'], [100, '100×100×4']] }
    ],
    sub: (cfg) => 'kmen ' + cfg.stK + '×' + cfg.stK + '×' + TRUNK[cfg.stK] + ', větve jekl ' + cfg.size + '×' + cfg.size + '×' + cfg.t,
    describe: (cfg, H) => 'Strom (umělecká, kmen ' + cfg.stK + '×' + cfg.stK + '×' + TRUNK[cfg.stK] + ', větve jekl ' + cfg.size + '×' + cfg.size + '×' + cfg.t + ', ' + cfg.stP + (cfg.stP === 1 ? ' patro, ' : ' patra, ') + (cfg.stL === 'kriz' ? 'větve do kříže' : 'větve v rovině podél stolu') + '), ' + H.descTail(cfg),
    build(cfg, H) {
      const s1 = cfg.size, t1 = cfg.t, s2 = Math.max(20, s1 - 10), t2 = s2 >= 40 ? t1 : 2, K = cfg.stK, tk = TRUNK[K], kriz = cfg.stL === 'kriz';
      const Ht = cfg.H - cfg.td, ztop = Ht - cfg.barT, [DL, DW] = H.deskDims(cfg), Bs = s1, zB = Bs + NODE_T;
      const acc = H.newAcc(), P = H.P;
      const prof1 = 'jekl ' + s1 + '×' + s1 + '×' + t1, prof2 = 'jekl ' + s2 + '×' + s2 + '×' + t2, profK = 'jekl ' + K + '×' + K + '×' + tk;
      const out = P.deskOutline(cfg.shape, DL - 40, DW - 40);
      const inside = (q) => { let c = false; for (let i = 0, j = out.length - 1; i < out.length; j = i++) { const [x1, y1] = out[i], [x2, y2] = out[j]; if ((y1 > q[1]) !== (y2 > q[1]) && q[0] < (x2 - x1) * (q[1] - y1) / (y2 - y1) + x1) c = !c; } return c; };
      // patra
      let P2 = cfg.stP === 2, zN1 = Math.max(Math.round(Ht * (P2 ? 0.27 : 0.34)), zB + 80), zN2 = Math.round(Ht * 0.60);
      if (P2 && (zN2 - zN1 - NODE_T < 100 || ztop - zN2 - NODE_T < 100)) { P2 = false; zN1 = Math.max(Math.round(Ht * 0.34), zB + 80); acc.notes.push('Stůl je nízký – strom má jen jedno patro.'); }
      const z10 = zN1 + NODE_T, z1e = P2 ? zN2 : ztop, z20 = zN2 + NODE_T;
      if (ztop - z10 < 120) acc.notes.push('Stůl je nízký – větve jsou velmi ploché.');
      // ---- pomocné (půdorys)
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
      const br = (F2, zF, T2, zT, size) => {
        const dx = T2[0] - F2[0], dy = T2[1] - F2[1], hz = Math.hypot(dx, dy), v = zT - zF, len = Math.hypot(hz, v);
        return { F2, zF, T2, zT, size, h: hz > 1e-6 ? [dx / hz, dy / hz] : [1, 0], cs: v / len, hz };
      };
      const fp = (C, h, size, cs) => { const a = size / (2 * cs), w = [-h[1], h[0]], b = size / 2; return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => [C[0] + h[0] * a * i + w[0] * b * j, C[1] + h[1] * a * i + w[1] * b * j]); };
      const dirs = kriz ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 0], [-1, 0]];
      const mul = (e, k) => [e[0] * k, e[1] * k], add = (a, b) => [a[0] + b[0], a[1] + b[1]];
      const makePlan = (sc) => {
        const arms = dirs.map((e) => {
          const r = (e[0] ? DL : DW) / 2 * sc, tg = [-e[1], e[0]], v1 = z1e - z10;
          const target = r * (P2 ? 0.30 : 0.58);
          let d = 1.5 * s1, rho = Math.max(d + 25, Math.min(target, d + TL * v1));
          for (let i = 0; i < 4; i++) {
            const tn = (rho - d) / v1, cs = 1 / Math.sqrt(1 + tn * tn), a = s1 / (2 * cs);
            d = (kriz ? s1 / 2 : 0) + a + 5; rho = Math.max(d + 25, Math.min(target, d + TL * v1));
          }
          const b1 = br(mul(e, d), z10, mul(e, rho), z1e, s1), arm = { e, tg, b1, subs: [], rho };
          if (!P2) return arm;
          const v2 = ztop - z20, C2 = mul(e, rho);
          let q = s2 + 4;
          for (let it = 0; it < 3; it++) {
            let f, ti;
            if (!kriz) {
              const eo = Math.min(0.26 * r, TL * v2 * 0.9), ei = Math.min(0.12 * r, TL * v2 * 0.6);
              f = [mul(e, rho + q), mul(e, rho - q)];
              ti = [mul(e, rho + q + eo), mul(e, Math.max(rho - q - ei, 95))];
            } else {
              const er = Math.min(0.16 * r, TL * v2 * 0.6), sp = Math.min(0.20 * r, TL * v2 * 0.7);
              f = [add(C2, mul(tg, q)), add(C2, mul(tg, -q))];
              ti = [add(mul(e, rho + er), mul(tg, q + sp)), add(mul(e, rho + er), mul(tg, -(q + sp)))];
            }
            arm.subs = f.map((F2, i) => br(F2, z20, ti[i], ztop, s2));
            const A2 = Math.max(...arm.subs.map((b) => b.size / (2 * b.cs)));
            q = Math.ceil(Math.sqrt(A2 * A2 + (s2 / 2) * (s2 / 2))) + 3;
          }
          return arm;
        });
        // pásoviny pod deskou na koncích větví
        const bars = [];
        arms.forEach((arm) => (P2 ? arm.subs : [arm.b1]).forEach((b) => {
          const d = kriz ? arm.e : [0, 1], n = [-d[1], d[0]], C = b.T2, f = fp(C, b.h, b.size, b.cs);
          const ed = Math.max(...f.map((p) => Math.abs(dot([p[0] - C[0], p[1] - C[1]], d)))), en = Math.max(...f.map((p) => Math.abs(dot([p[0] - C[0], p[1] - C[1]], n))));
          const Lmin = Math.ceil(2 * (ed + 6 + 50) / 10) * 10;
          const L = kriz ? Lmin : Math.max(Lmin, H.clamp(Math.round(0.55 * DW / 10) * 10, 240, 560)), w = Math.max(40, Math.ceil((2 * en + 20) / 5) * 5);
          bars.push({ C, d, n, L, w, forbid: [[-ed - 6, ed + 6]], b });
        }));
        const ok = bars.every((q) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].every(([i, j]) => inside([q.C[0] + q.d[0] * i * q.L / 2 + q.n[0] * j * q.w / 2, q.C[1] + q.d[1] * i * q.L / 2 + q.n[1] * j * q.w / 2])));
        return { arms, bars, ok };
      };
      let plan = makePlan(1);
      for (let sc = 0.92; !plan.ok && sc > 0.4; sc -= 0.08) plan = makePlan(sc);
      if (!plan.ok) acc.notes.push('Konce větví se na tak malou desku nevejdou – zvětšete desku.');
      // ---- základna: dlouhý jekl podél X, příčné kusy podél Y, na koncích ramen patky napříč (jinak by kříž převrhl okraj desky)
      const hp = Math.max(K, Bs) / 2 + 10, rb = (F, T, a, b, tt) => H.rtube(F, T, a, b, tt, null, [0, 0, 1]);
      let kf = 1, xf, lxf, yf = 0, lyf = 0, ay;
      const baseGeo = () => {
        if (!kriz) { xf = Math.round(0.45 * DL * kf); lxf = Math.round((DW / 2 - 80) * kf); ay = Math.max(hp + 40, Math.round(0.28 * DW * kf)); }
        else { xf = Math.round(0.42 * DL * kf); lxf = Math.round(0.34 * DW / 2 * kf); yf = Math.round(0.42 * DW * kf); lyf = Math.round(0.34 * DL / 2 * kf); ay = yf - Bs / 2; }
      };
      const footPts = () => {
        const r = [];
        [-1, 1].forEach((sg) => [-1, 1].forEach((sh) => { r.push([sg * (xf + sh * Bs / 2), lxf], [sg * (xf + sh * Bs / 2), -lxf]); if (kriz) r.push([lyf, sg * (yf + sh * Bs / 2)], [-lyf, sg * (yf + sh * Bs / 2)]); }));
        return r;
      };
      baseGeo();
      for (let k = 0; k < 30 && !footPts().every(inside); k++) { kf *= 0.94; baseGeo(); }
      acc.parts.push(H.tubePart('Základna podélná', prof1, rb([-(xf - Bs / 2), 0, Bs / 2], [xf - Bs / 2, 0, Bs / 2], Bs, Bs, t1), 'mezi patkami'));
      [-1, 1].forEach((sg) => acc.parts.push(H.tubePart('Základna patka', prof1, rb([sg * xf, -lxf, Bs / 2], [sg * xf, lxf, Bs / 2], Bs, Bs, t1), 'napříč na konci ramene')));
      [-1, 1].forEach((sg) => acc.parts.push(H.tubePart('Základna příčná', prof1, rb([0, sg * Bs / 2, Bs / 2], [0, sg * ay, Bs / 2], Bs, Bs, t1), 'dosedá na bok podélné')));
      if (kriz) [-1, 1].forEach((sg) => acc.parts.push(H.tubePart('Základna patka příčná', prof1, rb([-lyf, sg * yf, Bs / 2], [lyf, sg * yf, Bs / 2], Bs, Bs, t1), 'napříč na konci ramene')));
      const feet = footPts();
      acc.weldJoints += kriz ? 4 : 2;
      const bp = H.plateXY('Základový plech 10', [[-hp, -hp], [hp, -hp], [hp, hp], [-hp, hp]], Bs, NODE_T);
      acc.plateBoxes.push(bp.box); acc.plates.push(bp.plate);
      // kmen
      acc.parts.push(H.tubePart('Kmen', profK, H.rtube([0, 0, zB], [0, 0, zN1], K, K, tk, [H.zCut(zB, true), H.zCut(zN1, false)], [1, 0, 0])));
      // uzly: konvexní obálka stop + 10 mm
      const ccw = (pts) => { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return a < 0 ? pts.slice().reverse() : pts; };
      const nodePoly = (pts) => ccw(P.convexHull(pts.reduce((r, p) => r.concat([[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([i, j]) => [p[0] + 10 * i, p[1] + 10 * j])), []))).map((p) => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]);
      const trunkC = [[K / 2, K / 2], [K / 2, -K / 2], [-K / 2, K / 2], [-K / 2, -K / 2]];
      const n1pts = trunkC.slice();
      plan.arms.forEach((a) => n1pts.push(...fp(a.b1.F2, a.b1.h, s1, a.b1.cs)));
      const nd1 = H.plateXY('Uzel 1 (plech 10)', nodePoly(n1pts), zN1, NODE_T);
      acc.plateBoxes.push(nd1.box); acc.plates.push(nd1.plate);
      // větve
      const bpart = (b, name, prof, tt) => acc.parts.push(H.tubePart(name, prof, H.rtube([b.F2[0], b.F2[1], b.zF], [b.T2[0], b.T2[1], b.zT], b.size, b.size, tt, [H.zCut(b.zF, true), H.zCut(b.zT, false)])));
      plan.arms.forEach((a) => {
        bpart(a.b1, 'Větev 1. patra', prof1, t1);
        if (P2) {
          const pts = fp(a.b1.T2, a.b1.h, s1, a.b1.cs);
          a.subs.forEach((b) => pts.push(...fp(b.F2, b.h, s2, b.cs)));
          const nd2 = H.plateXY('Uzel 2 (plech 10)', nodePoly(pts), zN2, NODE_T);
          acc.plateBoxes.push(nd2.box); acc.plates.push(nd2.plate);
          a.subs.forEach((b) => bpart(b, 'Větev 2. patra', prof2, t2));
        }
      });
      // pásoviny pod deskou
      plan.bars.forEach((q) => H.deskBar(acc, cfg, q.C, q.d, q.L, q.w, 'Pásovina pod deskou', q.forbid));
      const nBr = plan.arms.length, nTip = plan.bars.length;
      acc.weldJoints += 4 + 2 + 2 * nBr + (P2 ? 4 * nBr : 0) + nTip + (P2 ? nBr : 0);
      // údaje pro audit
      const rhoMax = Math.max(...plan.bars.map((q) => Math.hypot(q.C[0], q.C[1])));
      const arm1 = Math.max(...plan.arms.map((a) => (P2 ? a.subs : [a.b1]).reduce((m, b) => Math.max(m, Math.hypot(b.T2[0] - a.b1.F2[0], b.T2[1] - a.b1.F2[1])), 0)));
      const sum1 = Math.max(...plan.arms.map((a) => (P2 ? a.subs : [a.b1]).reduce((m, b) => m + Math.hypot(b.T2[0] - a.b1.F2[0], b.T2[1] - a.b1.F2[1]), 0)));
      const arm2 = P2 ? Math.max(...plan.arms.map((a) => a.subs.reduce((m, b) => Math.max(m, b.hz), 0))) : 0;
      const hv1 = ztop - z10, hv2 = P2 ? ztop - z20 : 0;
      return H.finish(cfg, acc, { feet, Bs, s1, t1, s2, t2, K, tk, P2, nBr, nTip, rhoMax, arm1, sum1, arm2, zN1, hv1, hv2, Ht, perBr: P2 ? 2 : 1 });
    },
    audit(cfg, B, H) {
      const g = B.G, F = 1000;
      const sec1 = H.secRect(g.s1, g.s1, g.t1), sec2 = H.secRect(g.s2, g.s2, g.t2), secK = H.secRect(g.K, g.K, g.tk);
      const sB1 = F * g.arm1 / sec1.W + F / sec1.A, sB2 = g.P2 ? F * g.arm2 / sec2.W + F / sec2.A : 0, sT = F * g.rhoMax / secK.W + F / secK.A;
      const pt = Math.max(sB1, sB2, sT);
      const what = pt === sT ? 'kmen jako konzola, rameno ' + Math.round(g.rhoMax) + ' mm' : pt === sB1 ? 'větev 1. patra v ohybu, rameno ' + Math.round(g.arm1) + ' mm' : 'větev 2. patra v ohybu, rameno ' + Math.round(g.arm2) + ' mm';
      const aW = 0.7 * g.tk, WwT = 4 / 3 * aW * g.K * g.K, a1 = 0.7 * g.t1, Ww1 = 4 / 3 * a1 * g.s1 * g.s1;
      const wT = F * g.rhoMax / WwT + F / (4 * aW * g.K), w1 = F * g.arm1 / Ww1 + F / (4 * a1 * g.s1), weld = Math.max(wT, w1);
      // nosnost rovnoměrně: nejslabší větev, všechny konce zatíženy stejně
      const f1 = H.SIG_ALLOW / (g.sum1 / sec1.W + g.perBr / sec1.A), f2 = g.P2 ? H.SIG_ALLOW / (g.arm2 / sec2.W + 1 / sec2.A) : 1e9;
      const fw = H.WELD_ALLOW / (g.sum1 / Ww1 + g.perBr / (4 * a1 * g.s1));
      const capKg = g.nTip * Math.min(f1, f2, fw) / 9.81 / 1.5;
      const E = H.E, vh = (L, I, n) => 400 * Math.pow(L, 3) / (3 * E * I * n);
      const sway = vh(g.Ht, secK.I, 1) + vh(g.Ht - g.zN1, sec1.I, g.nBr * 1.5) + (g.P2 ? vh(g.hv2, sec2.I, g.nTip * 1.5) : 0);
      const feet = g.feet;
      const fab = g.rhoMax > 0 && cfg.stL === 'rovina' && cfg.W > 900 ? [{ lvl: 'warn', t: 'Větve jsou jen v rovině podél stolu – široká deska se u okrajů může prohýbat, zvolte rozvětvení do kříže.' }] : [];
      return H.artAudit(cfg, B, {
        feet,
        pt: [pt, what + ', síla 1000 N'],
        weld: [weld, 'koutový svar a = 0,7 t, kmen k plechu a větev k uzlu'],
        cap: [capKg, g.nTip + ' konců větví, rezerva 1,5'],
        sway: [sway, 'kmen jako konzola + větve', 400],
        fab
      });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== galerie/sroubovice.js ===== */
/* Šroubovice (SR): středový sloup pro kulatý nebo čtvercový stůl. Středová trubka Ø48,3×4 (K2) stojí na kruhové základové desce
   (C2, 15 mm) a nese kříž z pásovin pod deskou. Na trubce je navlečená řada plátů (C2, 10 mm) s otvorem Ø49, přivařených na trubku
   s mezerou; každý plát je pootočený o stejný úhel proti předchozímu, takže sloup vypadá jako zkroucená šroubovice.
   cfg.srT tvar plátu ('ctverec', 'sestiuhelnik', 'trojuhelnik'), cfg.srA velikost plátu = průměr opsané kružnice (140 / 180 / 220 mm),
   cfg.srG mezera mezi pláty (10 / 20 mm), cfg.srR pootočení každého plátu proti předchozímu (2 / 3 / 4 / 5°).
   Všechny pláty jsou jedna pozice v kusovníku, otočení se dělá jen při svařování (uvedeno v názvu plátu a u trubky). */
(function (root) {
  'use strict';
  const V = root.Vyvoj, A = V && V.ext && V.ext.art;
  if (!A) throw new Error('galerie: chybí Vyvoj.ext.art (vyvoj.js)');
  const TVAR = { ctverec: { lab: 'Čtverec', n: 4 }, sestiuhelnik: { lab: 'Šestiúhelník', n: 6 }, trojuhelnik: { lab: 'Trojúhelník', n: 3 } };
  const TUBE_D = 48.3, TUBE_T = 4, HOLE_R = 24.5, PL_T = 10, BASE_T = 15, ARM_W = 100;
  const inPoly = (pt, Q) => { let c = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const [x1, y1] = Q[i], [x2, y2] = Q[j]; if ((y1 > pt[1]) !== (y2 > pt[1]) && pt[0] < (x2 - x1) * (pt[1] - y1) / (y2 - y1) + x1) c = !c; } return c; };
  A.register({
    id: 'SR', lab: 'Šroubovice', desc: 'Středový sloup z pootočených plátů na trubce – zkroucená šroubovice pod kulatou nebo čtvercovou deskou',
    icon: 'M6 6 H58 M22 42 H42 M32 8 V42 M24 36 H40 M22 31 L42 31 M25 26 H39 M23 21 L41 21 M26 16 H38 M24 11 L40 11',
    noSize: true, keys: ['srT', 'srA', 'srG', 'srR'],
    normalize(c, o, H) {
      o.srT = H.pick(c.srT, Object.keys(TVAR), 'sestiuhelnik');
      o.srA = H.pick(Number(c.srA), [140, 180, 220], 180);
      o.srG = H.pick(Number(c.srG), [10, 20], 20);
      o.srR = H.pick(Number(c.srR), [2, 3, 4, 5], 3);
      o.barT = 10;   // kříž pod deskou nese ohyb z okraje desky, pásovina 10 mm
    },
    opts: () => [
      { key: 'srT', lab: 'Tvar plátů', items: Object.keys(TVAR).map((k) => [k, TVAR[k].lab]) },
      { key: 'srA', lab: 'Velikost plátů', items: [140, 180, 220].map((v) => [v, v + ' mm']) },
      { key: 'srG', lab: 'Mezera mezi pláty', items: [10, 20].map((v) => [v, v + ' mm']) },
      { key: 'srR', lab: 'Pootočení plátů', items: [2, 3, 4, 5].map((v) => [v, v + '°']) }
    ],
    sub: (cfg) => 'trubka Ø48,3×4, pláty ' + TVAR[cfg.srT].lab.toLowerCase() + ' ' + cfg.srA + ' mm, ' + cfg.srR + '°',
    describe: (cfg, H) => 'Šroubovice (umělecká, středová trubka Ø48,3×4, pláty ' + TVAR[cfg.srT].lab.toLowerCase() + ' ' + cfg.srA + ' mm s mezerou ' + cfg.srG + ' mm, pootočení ' + cfg.srR + '° na plát), ' + H.descTail(cfg),
    build(cfg, H) {
      const G = cfg.srG, Ht = cfg.H - cfg.td, [DL, DW] = H.deskDims(cfg), acc = H.newAcc(), tv = TVAR[cfg.srT], Rp = cfg.srA / 2;
      const mn = Math.min(DL, DW), mx = Math.max(DL, DW), desk = H.P.deskOutline(cfg.shape, DL - 40, DW - 40);
      // základová deska
      const Rb = Math.round(H.clamp(Math.max(0.55 * mn, 0.45 * mx), 2 * Rp + 60, Math.max(2 * Rp + 60, Math.min(800, mn - 60))) / 20) * 10;
      if (mx > 1200 && cfg.shape !== 'circle' && DL !== DW) acc.notes.push('Obdélníková deska delší než 1200 mm na jednom sloupu hrozí převržením a prohnutím okrajů – Šroubovice je určená hlavně pro kulatý nebo čtvercový stůl.');
      const base = H.plateXY('Základová deska Ø' + 2 * Rb, H.circle(0, 0, Rb, 48), 0, BASE_T, {});
      acc.plateBoxes.push(base.box); acc.plates.push(base.plate);
      // středová trubka
      const zT = Ht - cfg.barT, tube = H.rbar([0, 0, BASE_T], [0, 0, zT], TUBE_D, TUBE_T, [H.zCut(BASE_T, true), H.zCut(zT, false)], 20);
      // pláty
      const N = Math.max(2, Math.floor((zT - BASE_T - G) / (PL_T + G))), Gact = Math.round((zT - BASE_T - N * PL_T) / (N + 1) * 10) / 10, twist = (N - 1) * cfg.srR;
      acc.parts.push(H.tubePart('Středová trubka', 'trubka Ø48,3×4', tube, N + ' plátů na trubce, každý o ' + cfg.srR + '° dál (celkem ' + twist + '°)'));
      let plRec = null;
      for (let i = 0; i < N; i++) {
        const ph = Math.PI / 2 + i * cfg.srR * Math.PI / 180, z0 = BASE_T + Gact + i * (PL_T + Gact);
        const poly = []; for (let k = 0; k < tv.n; k++) { const a = ph + 2 * Math.PI * k / tv.n; poly.push([Rp * Math.cos(a), Rp * Math.sin(a)]); }
        const p = H.plateXY('Plát šroubovice ' + tv.lab.toLowerCase() + ' ' + cfg.srA + ' (při svařování natočit o ' + cfg.srR + '° proti předchozímu)', poly, z0, PL_T, { holes: [[0, 0, HOLE_R]] });
        if (!plRec) plRec = p.plate;
        acc.plateBoxes.push(p.box); acc.plates.push(plRec);   // shodné pláty = jedna pozice (otočení jen při svařování)
      }
      // kříž z pásovin pod deskou (dlouhé rameno + 2 krátké po stranách)
      const La = H.clamp(Math.round(0.7 * mn / 10) * 10, 360, 900);
      let L1 = DL === DW ? La : H.clamp(Math.round(0.6 * DL / 10) * 10, La, 1000), L2 = La;
      const armOk = (l1, l2) => [[l1 / 2, ARM_W / 2], [l1 / 2, -ARM_W / 2], [-l1 / 2, ARM_W / 2], [-l1 / 2, -ARM_W / 2], [ARM_W / 2, l2 / 2], [-ARM_W / 2, l2 / 2], [ARM_W / 2, -l2 / 2], [-ARM_W / 2, -l2 / 2]].every((q) => inPoly(q, desk));
      while (!armOk(L1, L2) && L1 > 300) { L1 -= 10; L2 = Math.min(L2, L1 > L2 ? L2 : L1); L2 -= 10; }
      const Ls = Math.round((L2 - ARM_W) / 2);
      H.deskBar(acc, cfg, [0, 0], [1, 0], L1, ARM_W, 'Kříž pod deskou – dlouhé rameno');
      [-1, 1].forEach((sg) => H.deskBar(acc, cfg, [0, sg * (ARM_W / 2 + Ls / 2)], [0, 1], Ls, ARM_W, 'Kříž pod deskou – krátké rameno'));
      acc.weldJoints += 2 * N + 2 + 2 + 2;
      return H.finish(cfg, acc, { Rb, Ht, N, L1, L2, Rp, Gact });
    },
    audit(cfg, B, H) {
      const G = B.G, E = H.E, sec = H.secRound(48.3, 4), Ht = G.Ht, [DL, DW] = H.deskDims(cfg);
      const Re = Math.max(...H.P.deskOutline(cfg.shape, DL, DW).map((q) => Math.hypot(q[0], q[1]))) - 50;   // 1000 N 50 mm od okraje desky
      const sway = 400 * Math.pow(Ht, 3) / (3 * E * sec.I);
      const sSway = 400 * Ht / sec.W, sTube = (1000 * Re) / sec.W;
      const Warm = ARM_W * cfg.barT * cfg.barT / 6, l = Math.max(G.L1, G.L2) / 2, sArm = (500 * l) / Warm;
      const aw = 0.7 * TUBE_T, wTube = 1000 * Re / (Math.PI * Math.pow((TUBE_D - TUBE_T) / 2, 2) * aw);
      const capArm = 4 * H.SIG_ALLOW * Warm / (0.7 * l) / 9.81 / 1.5;
      const pts = []; for (let k = 0; k < 24; k++) pts.push([G.Rb * Math.cos(2 * Math.PI * k / 24), G.Rb * Math.sin(2 * Math.PI * k / 24)]);
      return H.artAudit(cfg, B, {
        feet: pts,
        pt: [Math.max(sTube, sArm), 'trubka Ø48,3×4 v ohybu od 1000 N na okraji desky (' + Math.round(sTube) + ' MPa), rameno kříže (' + Math.round(sArm) + ' MPa)'],
        weld: [wTube, 'koutový svar trubky na základ a na kříž, a = ' + aw.toFixed(1) + ' mm'],
        cap: [capArm, 'ohyb ramen kříže pod deskou, rezerva 1,5'],
        sway: [sway, 'trubka jako konzola (napětí ' + Math.round(sSway) + ' MPa), pláty bez započtení tuhosti', 400]
      });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== galerie/krystal.js ===== */
/* Krystal (KR): na každém konci stolu prostorová příhradová „krystalová“ noha. Uzly jsou ocelové koule (nakupované, Ø cfg.krK),
   hrany jsou jekly cfg.krJ × cfg.krJ × 2, které končí kolmým řezem tečným ke kouli. Uzly: 3 dole (koule na zemi), 3–4 uprostřed
   (vyosené ven, aby tvar připomínal krystal), 3 nahoře pod deskou. Hrany jsou hrany konvexního obalu uzlů (koplanární stěny jen po obvodu).
   Kde by se jekly u koule překrývaly, mají šikmý řez v půlicí rovině (jedna šikmá hrana přijde na druhou). Pod deskou leží na třech
   horních koulích každé nohy plotna s otvory pro uchycení, horní koule u středu stolu spojuje podélná tyč. Druhá noha je první otočená o 180°.
   cfg.krK Ø koulí 40 / 50 / 60, cfg.krJ jekl 20 / 25 / 30, cfg.krV varianta tvaru 1–4 (seedované posuny uzlů, 1–2 tři střední uzly, 3–4 čtyři). */
(function (root) {
  'use strict';
  const V = root.Vyvoj, A = V && V.ext && V.ext.art;
  if (!A) throw new Error('galerie: chybí Vyvoj.ext.art (vyvoj.js)');
  const JT = 2, BALL_PRICE = { 40: 55, 50: 90, 60: 150 };
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / len(a));
  const rot = (p) => [-p[0], -p[1], p[2]];
  // konvexní obal hrubou silou: stěny (skupiny koplanárních bodů) a z nich hrany jen po obvodu stěn
  function hull(P) {
    const eps = 0.3, faces = [], seen = new Set();
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (let k = j + 1; k < P.length; k++) {
      let n = cr(sub(P[j], P[i]), sub(P[k], P[i])); const l = len(n); if (l < 1e-6) continue; n = mul(n, 1 / l);
      const d = dot(n, P[i]); let pos = 0, neg = 0;
      for (let q = 0; q < P.length; q++) { const e = dot(n, P[q]) - d; if (e > eps) pos++; else if (e < -eps) neg++; }
      if (pos && neg) continue;
      const sg = pos ? -1 : 1, nn = mul(n, sg), dd = d * sg, key = [nn[0], nn[1], nn[2], dd / 10].map((x) => Math.round(x * 100)).join(',');
      if (seen.has(key)) continue; seen.add(key);
      const on = []; for (let q = 0; q < P.length; q++) if (Math.abs(dot(nn, P[q]) - dd) <= eps) on.push(q);
      // obvodové rohy: seřadit podle úhlu kolem těžiště a vyloučit body ležící na úsečce mezi sousedy
      const c = on.reduce((a, q) => add(a, P[q]), [0, 0, 0]).map((x) => x / on.length), e1 = unit(sub(P[on[0]], c)), e2 = cr(nn, e1);
      on.sort((a, b) => Math.atan2(dot(sub(P[a], c), e2), dot(sub(P[a], c), e1)) - Math.atan2(dot(sub(P[b], c), e2), dot(sub(P[b], c), e1)));
      const corner = on.filter((q, idx) => { const a = P[on[(idx + on.length - 1) % on.length]], b = P[on[(idx + 1) % on.length]]; return len(cr(sub(P[q], a), sub(b, P[q]))) > 1; });
      faces.push({ n: nn, d: dd, loop: corner });
    }
    const edges = new Map();
    faces.forEach((f) => f.loop.forEach((a, i) => { const b = f.loop[(i + 1) % f.loop.length], k = Math.min(a, b) + ',' + Math.max(a, b); edges.set(k, [Math.min(a, b), Math.max(a, b)]); }));
    return { faces, edges: Array.from(edges.values()) };
  }
  // kolik mm je bod p venku z obalu (kladné = venku)
  const outside = (faces, p) => Math.max(...faces.map((f) => dot(f.n, p) - f.d));
  function obbOverlap(a, b, tol) {
    const ax = [a.ax[0], a.ax[1], a.ax[2]], bx = [b.ax[0], b.ax[1], b.ax[2]], axes = [];
    ax.forEach((x) => axes.push(x)); bx.forEach((x) => axes.push(x));
    ax.forEach((x) => bx.forEach((y) => { const c = cr(x, y); if (len(c) > 1e-6) axes.push(unit(c)); }));
    const dc = sub(b.c, a.c);
    for (const L of axes) {
      const rA = a.h.reduce((s, h, i) => s + h * Math.abs(dot(ax[i], L)), 0), rB = b.h.reduce((s, h, i) => s + h * Math.abs(dot(bx[i], L)), 0);
      if (Math.abs(dot(dc, L)) > rA + rB - tol) return false;
    }
    return true;
  }
  const icoSphere = (H, c, R) => {
    const g = (1 + Math.sqrt(5)) / 2;
    let vs = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(unit);
    let fs = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    const mid = new Map(), nf = [];
    const m = (a, b) => { const k = Math.min(a, b) + '_' + Math.max(a, b); if (!mid.has(k)) { vs.push(unit(add(vs[a], vs[b]))); mid.set(k, vs.length - 1); } return mid.get(k); };
    fs.forEach(([a, b, d]) => { const ab = m(a, b), bd = m(b, d), da = m(d, a); nf.push([a, ab, da], [b, bd, ab], [d, da, bd], [ab, bd, da]); });
    const pts = vs.map((v) => add(c, mul(v, R)));
    const s = new H.Solid(nf.map((f) => new H.Poly(f.map((i) => pts[i].slice()))));
    if (s.volume() < 0) s.polys.forEach((p) => p.flip());
    return s;
  };
  // plotna pod deskem: obrys = obal kruhů kolem horních koulí, otvory mimo koule (uchycení podle cfg.mount)
  function topPlate(H, cfg, acc, nodesXY, R, name) {
    const outl = []; nodesXY.forEach(([x, y]) => { for (let k = 0; k < 16; k++) { const a = 2 * Math.PI * k / 16; outl.push([x + (R + 14) * Math.cos(a), y + (R + 14) * Math.sin(a)]); } });
    const hl = H.P.convexHull(outl), xs = hl.map((p) => p[0]), ys = hl.map((p) => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const toUV = ([x, y]) => [y - cy, cx - x];
    const cand = []; for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) cand.push([(nodesXY[i][0] + nodesXY[j][0]) / 2, (nodesXY[i][1] + nodesXY[j][1]) / 2]);
    cand.push([(nodesXY[0][0] + nodesXY[1][0] + nodesXY[2][0]) / 3, (nodesXY[0][1] + nodesXY[1][1] + nodesXY[2][1]) / 3]);
    const pos = [];
    cand.forEach((q) => { if (nodesXY.every((n) => Math.hypot(n[0] - q[0], n[1] - q[1]) >= R + 14) && pos.every((p) => Math.hypot(p[0] - q[0], p[1] - q[1]) >= 50)) pos.push(q); });
    const dm = H.barPlan([0, 0], [0, 1], 600, 50, [], cfg.mount), none = !dm.holes.length;
    const uv = pos.map(toUV);
    let holes = [], spots = [];
    if (!none) {
      const kd = dm.holes[0][0], rr = dm.holes[0][2];
      if (dm.mount === 'spony') { holes = [[kd, uv[0][0], rr, 0, uv[0][1]]]; spots = uv.slice(1).map((q) => q[0]); } else holes = uv.map((q) => [kd, q[0], rr, 0, q[1]]);
    }
    const Ht = cfg.H - cfg.td;
    const plan = { c: [cx, cy], d: [0, 1], L: Math.max(...ys) - Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), t: cfg.barT, holes, spots, pts: uv, mount: dm.mount, poly: hl.map(toUV), kind: 'plotna' };
    const plan2 = Object.assign({}, plan, { c: [-cx, -cy], d: [0, -1] });
    [plan, plan2].forEach((pl, i) => {
      const br = H.toBrep(H.barSolid(pl, Ht - cfg.barT, Ht)); br.paint = 'fin';
      acc.plateBoxes.push(br); acc.plates.push(H.barPlate(pl, null, name));
      acc.bars.push({ id: 'P' + (acc.bars.length + 1), name: name + (i ? ' (druhý konec)' : ''), plan: pl });
    });
    return plan;
  }
  A.register({
    id: 'KY', lab: 'Krystal', desc: 'Na koncích příhradové nohy jako krystal: ocelové koule spojené tenkými jekly, pod deskou plotna',
    icon: 'M6 6 H58 M12 42 L20 6 M30 42 L20 6 M12 42 L30 42 M12 42 L24 24 M30 42 L24 24 M20 6 L24 24 M46 42 L50 6 M60 42 L50 6 M46 42 L60 42 M46 42 L54 24 M60 42 L54 24 M50 6 L54 24',
    keys: ['krK', 'krJ', 'krV'],
    noSize: true,
    normalize(c, o, H) {
      o.krK = H.pick(Number(c.krK), [40, 50, 60], 50);
      o.krJ = H.pick(Number(c.krJ), [20, 25, 30], 25);
      o.krV = H.pick(Number(c.krV), [1, 2, 3, 4], 1);
    },
    opts: () => [
      { key: 'krK', lab: 'Ocelové koule', items: [[40, 'Ø 40'], [50, 'Ø 50'], [60, 'Ø 60']] },
      { key: 'krJ', lab: 'Jekl hran', items: [[20, '20×20×2'], [25, '25×25×2'], [30, '30×30×2']] },
      { key: 'krV', lab: 'Tvar krystalu', items: [[1, 'Tvar 1 (3 uzly uprostřed)'], [2, 'Tvar 2 (3 uzly)'], [3, 'Tvar 3 (4 uzly)'], [4, 'Tvar 4 (4 uzly)']] }
    ],
    sub: (cfg) => 'jekl ' + cfg.krJ + '×' + cfg.krJ + '×' + JT + ', koule Ø' + cfg.krK,
    describe: (cfg, H) => 'Krystal (umělecká, příhradové nohy z jeklu ' + cfg.krJ + '×' + cfg.krJ + '×' + JT + ' a ocelových koulí Ø' + cfg.krK + ', tvar ' + cfg.krV + '), ' + H.descTail(cfg),
    build(cfg, H) {
      const K = cfg.krK, R = K / 2, J = cfg.krJ, Ht = cfg.H - cfg.td, [DL, DW] = H.deskDims(cfg), acc = H.newAcc();
      const ztop = Ht - cfg.barT - R, zbot = R, prof = 'jekl ' + J + '×' + J + '×' + JT;
      const poly = H.P.deskOutline(cfg.shape, DL, DW);
      let area = 0; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; area += a[0] * b[1] - b[0] * a[1]; });
      const sgn = area > 0 ? 1 : -1;
      const yReach = (x) => { const ins = (py) => poly.every((a, i) => { const b = poly[(i + 1) % poly.length]; return sgn * ((b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (x - a[0])) >= -1e-6; }); if (!ins(0)) return 0; let lo = 0, hi = DW / 2 + 1; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (ins(m)) lo = m; else hi = m; } return lo; };
      // 1) uzly jedné nohy v místních souřadnicích (u ven od středu stolu, v do boku, z); f = měřítko půdorysu
      const makeLeg = (f) => {
        const ya = H.clamp(0.2 * DW, 70, 260) * f, yb = Math.min(H.clamp(0.42 * DW, 110, 380), DW / 2 - R - 35) * f, dd = Math.max(90, 0.9 * ya), db = 0.8 * ya + 40;
        const N = [[0, -ya, ztop], [0, ya, ztop], [-dd, 0, ztop], [db * 0.7, -yb, zbot], [db * 0.7, yb, zbot], [-0.45 * dd, 0, zbot]];
        const r = rng(cfg.krV * 1337 + K + J * 7), m = cfg.krV <= 2 ? 3 : 4, h0 = hull(N), ph = r() * 2 * Math.PI;
        const cu = N.reduce((a, p) => a + p[0], 0) / 6, mids = [];
        for (let i = 0; i < m; i++) {
          const a = ph + i * 2 * Math.PI / m + (r() - 0.5) * 0.5, zf = 0.35 + 0.25 * r(), z = H.clamp(zf * Ht, zbot + 0.25 * (ztop - zbot), ztop - 0.25 * (ztop - zbot)), need = 22 + 30 * r();
          let rho = 0; while (rho < 900 && outside(h0.faces, [cu + rho * Math.cos(a), rho * Math.sin(a), z]) < need) rho += 4;
          mids.push({ a, z, rho });
        }
        const pos = () => N.concat(mids.map((q) => [cu + q.rho * Math.cos(q.a), q.rho * Math.sin(q.a), q.z]));
        let P = pos(), hh = hull(P);
        const boxOf = (a, b) => { const mm = H.frameAx(P[a], P[b]), l = (mm.L - 2 * R) / 2; return { c: mul(add(P[a], P[b]), 0.5), ax: [mm.u, mm.w, mm.v], h: [Math.max(l, 1), J / 2, J / 2] }; };
        for (let it = 0; it < 90; it++) {
          const used = new Set(); hh.edges.forEach(([a, b]) => { used.add(a); used.add(b); });
          const boxes = hh.edges.map(([a, b]) => boxOf(a, b)), bump = new Set();
          mids.forEach((q, i) => {
            const idx = 6 + i;
            if (!used.has(idx) || Math.min(...hh.edges.filter(([a, b]) => a === idx || b === idx).map(([a, b]) => len(sub(P[a], P[b])))) < 2 * R + 90) bump.add(idx);
            for (let c = 0; c < P.length; c++) if (c !== idx && len(sub(P[c], P[idx])) < 2 * R + 70) bump.add(idx);
          });
          // koule uzlu proti cizím tyčím a tyč proti cizí tyči (přesně, kvádry)
          hh.edges.forEach(([a, b], ei) => {
            const bx = boxes[ei];
            P.forEach((pc, c) => {
              if (c === a || c === b) return;
              const d = sub(pc, bx.c); let dd = 0; for (let k = 0; k < 3; k++) { const x = Math.abs(dot(d, bx.ax[k])), o = Math.max(0, x - bx.h[k]); dd += o * o; }
              if (Math.sqrt(dd) < R + 2) [a, b, c].forEach((q) => { if (q >= 6) bump.add(q); });
            });
            hh.edges.forEach(([a2, b2], ej) => {
              if (ej <= ei || a2 === a || a2 === b || b2 === a || b2 === b) return;
              if (obbOverlap(bx, boxes[ej], -2)) [a, b, a2, b2].forEach((q) => { if (q >= 6) bump.add(q); });
            });
          });
          if (!bump.size) break;
          bump.forEach((idx) => { mids[idx - 6].rho += 10; });
          P = pos(); hh = hull(P);
        }
        return { P, edges: hh.edges, m };
      };
      let f = 1, leg = makeLeg(f), xS = 0;
      for (let it = 0; it < 10; it++) {
        const us = leg.P.map((p) => p[0]), uMax = Math.max(...us) + R, uMin = Math.min(...us);
        xS = Math.round(DL / 2 - Math.max(100, 0.1 * DL) - uMax);
        const need = R + 30 - uMin;
        let ok = true; if (xS < need) { xS = Math.round(need); if (xS + uMax > DL / 2 - 25) ok = false; }
        if (!leg.P.every((p) => Math.abs(p[1]) + R <= yReach(xS + p[0] + (p[0] > 0 ? R : -R)) - 25)) ok = false;
        if (ok || f < 0.5) break;
        f *= 0.9; leg = makeLeg(f);
      }
      if (f < 1) acc.notes.push('Krystal je pro tento stůl zmenšený, aby noha zůstala pod deskou.');
      const P1 = leg.P.map((p) => [xS + p[0], p[1], p[2]]), nN = P1.length;
      // 2) sousedé u každého uzlu (hrany obalu + podélná tyč u uzlu 2)
      const nb = P1.map(() => []);
      leg.edges.forEach(([a, b]) => { nb[a].push(b); nb[b].push(a); });
      const dirTo = (A0, B0) => unit(sub(B0, A0)), conn = [-1, 0, 0];
      const boxFor = (u) => { const m = H.frameAx([0, 0, 0], u); return { ax: [u, m.w, m.v], h: [0, J / 2, J / 2], u }; };
      const overlap = (u1, u2, Lh) => { const a = boxFor(u1), b = boxFor(u2); a.h[0] = b.h[0] = Lh / 2; a.c = mul(u1, R + Lh / 2); b.c = mul(u2, R + Lh / 2); return obbOverlap(a, b, 0.3); };
      const dirsAt = (i) => nb[i].map((j) => ({ u: dirTo(P1[i], P1[j]), j })).concat(i === 2 ? [{ u: conn, j: -1 }] : []);
      let nBevel = 0;
      // rovinnost stěn po CSG (STEP vyžaduje body stěny v rovině na 1e-4): když stěna lehce uhýbá, zkusí se nepatrný posun řezů
      const planarOK = (r) => {
        const b = H.toBrep(r.sol);
        return b.faces.every((f) => { const loops = [f.outer].concat(Array.isArray(f.inner) && Array.isArray(f.inner[0]) ? f.inner : []); const v = [].concat(...loops).map((k) => dot(f.n, b.verts[k])); return Math.max(...v) - Math.min(...v) < 5e-5; });
      };
      const tube = (Pa, Pb, dA, dB, selfA, selfB, Lh, mapP) => {
        const u = unit(sub(Pb, Pa)), bev = [];
        dA.forEach((q) => { if (q.u !== selfA && overlap(u, q.u, Lh)) { bev.push({ p: Pa, n: sub(q.u, u) }); nBevel++; } });
        dB.forEach((q) => { if (q.u !== selfB && overlap(mul(u, -1), q.u, Lh)) { bev.push({ p: Pb, n: sub(q.u, mul(u, -1)) }); nBevel++; } });
        const mp = mapP || ((p) => p), mn = mapP ? ((n) => [-n[0], -n[1], n[2]]) : ((n) => n);
        let r = null;
        for (let k = 0; k < 8; k++) {
          const F = add(Pa, mul(u, R + 0.017 * k)), T = sub(Pb, mul(u, R + 0.017 * k)), cuts = H.cutsOf(F, T).concat(bev.map((c) => ({ p: sub(c.p, mul(unit(c.n), 0.021 * k)), n: c.n })));
          r = H.rtube(mp(F), mp(T), J, J, JT, cuts.map((c) => ({ p: mp(c.p), n: mn(c.n) })));
          if (planarOK(r)) break;
        }
        return r;
      };
      const feet = [], balls = [], ballSolids = [];
      const sigs = [];
      const addParts = (name, r, feat) => {
        const m = r.m, sg = name + '|' + Math.round(m.L * 4) + '|' + Math.round(H.P.volume(H.toBrep(r.sol)) / 5); let i = sigs.indexOf(sg); if (i < 0) { sigs.push(sg); i = sigs.length - 1; }
        acc.parts.push(H.tubePart(name + ' ' + (i + 1), prof, r, feat));
      };
      leg.edges.forEach(([a, b]) => {
        const Lh = Math.min(80, len(sub(P1[a], P1[b])) / 2 - R), selfA = dirTo(P1[a], P1[b]), selfB = dirTo(P1[b], P1[a]);
        const dA = dirsAt(a), dB = dirsAt(b), ua = dA.find((q) => q.j === b), ub = dB.find((q) => q.j === a);
        const kind = (a < 3 && b < 3) ? 'horní hrana' : (a >= 3 && a < 6 && b >= 3 && b < 6) ? 'spodní hrana' : 'hrana';
        [null, rot].forEach((mp) => addParts('Hrana krystalu', tube(P1[a], P1[b], dA, dB, ua ? ua.u : selfA, ub ? ub.u : selfB, Lh, mp), kind));
      });
      // podélná tyč mezi horními koulemi u středu stolu (uzel 2 obou noh)
      const C1 = P1[2], C2 = rot(C1), Lc = len(sub(C1, C2));
      const dC = dirsAt(2), cc = conn;
      {
        const Lh = Math.min(80, Lc / 2 - R), u = [-1, 0, 0], F = add(C1, mul(u, R)), T = sub(C2, mul(u, R)), cuts = H.cutsOf(F, T);
        dC.forEach((q) => { if (q.u !== cc && overlap(u, q.u, Lh)) { cuts.push({ p: C1, n: sub(q.u, u) }); cuts.push({ p: C2, n: [-(q.u[0] - u[0]), -(q.u[1] - u[1]), q.u[2] - u[2]] }); nBevel += 2; } });
        const r = H.rtube(F, T, J, J, JT, cuts);
        addParts('Podélná tyč', r, 'mezi horními koulemi');
      }
      P1.forEach((p, i) => { [p, rot(p)].forEach((q) => { balls.push(q); const s = icoSphere(H, q, R); ballSolids.push({ n: 'koule', s }); acc.hwBodies.push(H.toBrep(s)); if (i >= 3 && i < 6) feet.push([q[0], q[1]]); }); });
      const topXY = [0, 1, 2].map((i) => [P1[i][0], P1[i][1]]);
      topPlate(H, cfg, acc, topXY, R, 'Plotna pod deskou');
      acc.hw.push({ name: 'Ocelová koule Ø' + K + ' mm (plná, hladká)', q: balls.length });
      acc.extraCost += balls.length * BALL_PRICE[K];
      acc.notes.push('Koule se svařují s jekly po obvodu. Spodní koule podložte nivelačními podložkami nebo je k podlaze lehce přivařte plechovou pod patkou.');
      if (nBevel) acc.notes.push('Konce některých jeklů u koulí jsou šikmé (půlicí rovina), řez dělá K2 se sklopenou hlavou.');
      acc.weldJoints += 2 * leg.edges.length * 2 + 4 + 6;
      const edges = []; leg.edges.forEach(([a, b]) => edges.push({ a: P1[a], b: P1[b], ia: a, ib: b }));
      return H.finish(cfg, acc, { P1, edges, K, R, J, xS, feet, balls, nN, extraSolids: ballSolids, ztop, zbot, Lc });
    },
    audit(cfg, B, H) {
      const G = B.G, J = G.J, sec = H.secRect(J, J, JT), Ht = cfg.H - cfg.td;
      let Lmax = 0; G.edges.forEach((e) => { Lmax = Math.max(Lmax, len(sub(e.a, e.b))); });
      Lmax = Math.max(Lmax, G.Lc);
      const Pcr = Math.PI * Math.PI * H.E * sec.I / (Lmax * Lmax);
      // síla v tyči od 1000 N do horního uzlu: svislice se rozdělí mezi tyče vedoucí od uzlu dolů
      let kMax = 1;
      [0, 1, 2].forEach((i) => { let ss = 0; G.edges.forEach((e) => { if (e.ia !== i && e.ib !== i) return; const o = e.ia === i ? e.b : e.a, p = e.ia === i ? e.a : e.b, d = sub(o, p); if (d[2] < -1) ss += -d[2] / len(d); }); if (ss > 0.05) kMax = Math.max(kMax, 1 / ss); });
      const Fm = 1000 * kMax;
      const sP = Fm / sec.A, margin = Pcr / Fm, nTop = 6;
      const ky = 2 * G.edges.reduce((s, e) => { const d = sub(e.a, e.b), L = len(d); return s + H.E * sec.A / L * Math.pow(d[1] / L, 2); }, 0);
      const kx = 2 * G.edges.reduce((s, e) => { const d = sub(e.a, e.b), L = len(d); return s + H.E * sec.A / L * Math.pow(d[0] / L, 2); }, 0);
      const kmin = Math.min(kx, ky) * 0.25;
      const sway = 400 / kmin;
      const capN = nTop * Math.min(Pcr / 1.5, sec.A * H.SIG_ALLOW) / kMax;
      const lv = H.lvOf(margin, 2.5, 1.5, true);
      return H.artAudit(cfg, B, {
        feet: G.feet,
        pt: [sP, 'tyč v tlaku od 1000 N do horního uzlu, síla v tyči ' + Math.round(Fm) + ' N'],
        weld: [Fm / (0.7 * JT * 4 * J), 'koutový svar a = 0,7 t po obvodu jeklu u koule'],
        cap: [capN / 9.81, 'tlak v tyčích horních uzlů a vzpěr, 6 horních koulí'],
        sway: [sway, 'tuhá příhrada, ' + G.edges.length * 2 + ' tyčí', 400],
        extra: [{ id: 'buckle', lab: 'Vzpěr nejdelší tyče', val: Math.min(99, margin), unit: '× rezerva', lvl: lv, hint: 'Euler, tyč ' + Math.round(Lmax) + ' mm, kritická síla ' + Math.round(Pcr) + ' N' }]
      });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== galerie/paprsky.js ===== */
/* Paprsky (PR): kulatý stůl jako paprskové kolo. Uprostřed náboj z trubky (K2), 160 mm vysoký, přibližně ve 35 % výšky stolu.
   Z jeho pláště jdou kulatinové paprsky šikmo nahoru k prstenci pod deskou (plech 8 mm, šířka 50 mm) a šikmo dolů k prstenci
   na zemi (plech 10 mm, šířka 60 mm). Dolních paprsků je polovina a leží mezi horními. Konce paprsků u náboje jsou řezané
   tečnou svislou rovinou, u prstenců vodorovně na plochu prstence. Prstence jsou 48úhelníkové mezikruží (C2). U obdélníkové
   nebo oválné desky jsou prstence elipsy podle desky. Horní prstenec nese desku: otvory pro uchycení jsou mezi paprsky po obvodu.
   cfg.prH náboj Ø 114,3 / 139,7 / 168,3 mm, cfg.prD kulatina Ø 16 / 20 mm, cfg.prN počet horních paprsků 8 / 12 / 16. */
(function (root) {
  'use strict';
  const V = root.Vyvoj, A = V && V.ext && V.ext.art;
  if (!A) throw new Error('galerie: chybí Vyvoj.ext.art (vyvoj.js)');
  const HUBS = { 114.3: { t: 5, lab: 'trubka Ø114,3×5' }, 139.7: { t: 5, lab: 'trubka Ø139,7×5' }, 168.3: { t: 6, lab: 'trubka Ø168,3×6' } };
  const TU = 8, TL = 10, HUB_H = 160, NP = 48, MARG = 60;
  const ell = (a, b, n) => { const o = []; for (let k = 0; k < n; k++) { const t = 2 * Math.PI * k / n; o.push([a * Math.cos(t), b * Math.sin(t)]); } return o; };
  A.register({
    id: 'PR', lab: 'Paprsky', desc: 'Kulatý stůl jako paprskové kolo: uprostřed náboj z trubky, kulatinové paprsky k prstenci pod deskou a k prstenci na zemi',
    icon: 'M6 6 H58 M32 24 L8 6 M32 24 L20 6 M32 24 L44 6 M32 24 L56 6 M32 24 L8 42 M32 24 L32 42 M32 24 L56 42 M26 20 H38 V28 H26 Z',
    keys: ['prH', 'prD', 'prN'],
    noSize: true,
    normalize(c, o, H) {
      o.prH = H.pick(Number(c.prH), [114.3, 139.7, 168.3], 114.3);
      o.prD = H.pick(Number(c.prD), [16, 20], 20);
      o.prN = H.pick(Number(c.prN), [8, 12, 16], 12);
    },
    opts: () => [
      { key: 'prN', lab: 'Horních paprsků', items: [[8, '8 (dole 4)'], [12, '12 (dole 6)'], [16, '16 (dole 8)']] },
      { key: 'prD', lab: 'Paprsky', items: [[16, 'kulatina Ø16'], [20, 'kulatina Ø20']] },
      { key: 'prH', lab: 'Náboj', items: [[114.3, 'trubka Ø114,3×5'], [139.7, 'trubka Ø139,7×5'], [168.3, 'trubka Ø168,3×6']] }
    ],
    sub: (cfg) => 'náboj ' + HUBS[cfg.prH].lab + ', paprsky Ø' + cfg.prD,
    describe: (cfg, H) => 'Paprsky (umělecká, náboj ' + HUBS[cfg.prH].lab + ', ' + cfg.prN + ' horních a ' + cfg.prN / 2 + ' dolních paprsků z kulatiny Ø' + cfg.prD + '), ' + H.descTail(cfg),
    build(cfg, H) {
      const Ht = cfg.H - cfg.td, [DL, DW] = H.deskDims(cfg), acc = H.newAcc(), D = cfg.prD, N = cfg.prN, hub = HUBS[cfg.prH], rh = cfg.prH / 2;
      const zh = H.clamp(0.35 * Ht, 110, 0.5 * Ht), zU = zh + 52, zL = zh - 52, zRu = Ht - TU, zRl = TL;
      const a0 = DL / 2 - MARG, b0 = DW / 2 - MARG;
      // šířky prstenců: úhel paprsků k vodorovné určuje délku otisku řezu (D / sin)
      const rhoOf = (a, b, th) => a * b / Math.hypot(b * Math.cos(th), a * Math.sin(th));
      let alU = 90, alL = 90;
      for (let k = 0; k < 24; k++) { const th = k * Math.PI / 12, rU = rhoOf(a0 - 25, b0 - 25, th) - rh, rL = rhoOf(a0 - 30, b0 - 30, th) - rh; alU = Math.min(alU, Math.atan2(zRu - zU, rU) * 180 / Math.PI); alL = Math.min(alL, Math.atan2(zL - zRl, rL) * 180 / Math.PI); }
      const wU = Math.min(110, Math.max(50, Math.ceil(D / Math.sin(Math.max(alU, 5) * Math.PI / 180) + 12))), wL = Math.min(120, Math.max(60, Math.ceil(D / Math.sin(Math.max(alL, 5) * Math.PI / 180) + 12)));
      if (wU > 50 || wL > 60) acc.notes.push('Paprsky jsou ploché, prstence jsou proto širší (nahoře ' + wU + ' mm, dole ' + wL + ' mm), aby se otisk paprsku vešel na plech.');
      const aU = a0 - wU / 2, bU = b0 - wU / 2, aL = a0 - wL / 2, bL = b0 - wL / 2;
      if (Math.min(aU, bU, aL, bL) < rh + 90) acc.notes.push('Stůl je na tento náboj malý – paprsky jsou velmi krátké.');
      // náboj
      const hubR = H.rbar([0, 0, zh - HUB_H / 2], [0, 0, zh + HUB_H / 2], cfg.prH, hub.t, null, 36);
      acc.parts.push(H.tubePart('Náboj', hub.lab, hubR, 'výška ' + HUB_H + ' mm'));
      // paprsky
      const dStep = 2 * Math.PI / N, spokes = [], profD = 'kulatina Ø' + D;
      const cache = new Map();
      const rotZ = (q, th) => { const c = Math.cos(th), sn = Math.sin(th); return [q[0] * c - q[1] * sn, q[0] * sn + q[1] * c, q[2]]; };
      const addSpoke = (th, up) => {
        const rho = up ? rhoOf(aU, bU, th) : rhoOf(aL, bL, th), za = up ? zU : zL, zr = up ? zRu : zRl;
        // paprsek se postaví v rovině XZ a otočí kolem osy; shodné paprsky tak mají shodné i příčné řezy
        const F0 = [rh, 0, za], T0 = [rho, 0, zr], key = [up, rho.toFixed(3), za, zr].join('|');
        if (!cache.has(key)) cache.set(key, H.rbar(F0, T0, D, 0, [{ p: F0, n: [-1, 0, 0] }, up ? H.zCut(zr, false) : H.zCut(zr, true)], 12));
        const r0 = cache.get(key), F = rotZ(F0, th), T = rotZ(T0, th);
        const r = { m: H.frameAx(F, T), sol: new H.Solid(r0.sol.polys.map((pl) => new H.Poly(pl.v.map((q) => rotZ(q, th))))), cutTxt: r0.cutTxt };
        acc.parts.push(H.tubePart(up ? 'Paprsek horní' : 'Paprsek dolní', profD, r, up ? 'k prstenci pod deskou' : 'k prstenci na zemi'));
        const d = [T[0] - F[0], T[1] - F[1], T[2] - F[2]], L = Math.hypot(d[0], d[1], d[2]);
        spokes.push({ up, L, al: Math.asin(Math.abs(d[2]) / L), th });
      };
      for (let i = 0; i < N; i++) addSpoke(i * dStep, true);
      for (let i = 0; i < N / 2; i++) addSpoke((2 * i + 0.5) * dStep, false);
      // prstence
      const ring = (a, b, w, z0, t, holes, name) => {
        const outer = ell(a + w / 2, b + w / 2, NP), inner = ell(a - w / 2, b - w / 2, NP);
        return H.plateXY(name, outer, z0, t, { inner, holes });
      };
      // otvory pro desku mezi paprsky po obvodu
      const dm = H.barPlan([0, 0], [0, 1], 600, 50, [], cfg.mount), none = !dm.holes.length;
      const step = N >= 16 ? 2 : 1, pos = [];
      for (let i = 0; i < N; i += step) { const th = (i + 0.5) * dStep, rr = rhoOf(aU, bU, th); pos.push([rr * Math.cos(th), rr * Math.sin(th)]); }
      let hl = [], holes = [], spots = [];
      if (!none) {
        const kd = dm.holes[0][0], rr = dm.holes[0][2];
        if (dm.mount === 'spony') { hl = [pos[0]]; spots = pos.slice(1).map((q) => q[0]); } else hl = pos;
        holes = hl.map((q) => [kd, q[0], rr, 0, q[1]]);
      }
      const holeR = none ? 0 : dm.holes[0][2];
      const ru = ring(aU, bU, wU, zRu, TU, hl.map((q) => [q[0], q[1], holeR]), 'Horní prstenec (nese desku)');
      const rl = ring(aL, bL, wL, 0, TL, [], 'Spodní prstenec');
      [ru, rl].forEach((r) => { acc.plateBoxes.push(r.box); acc.plates.push(r.plate); });
      acc.bars.push({ id: 'R1', name: 'Horní prstenec (nese desku)', plan: { c: [0, 0], d: [1, 0], L: 2 * (aU + wU / 2), w: 2 * (bU + wU / 2), t: TU, holes, spots, pts: pos, mount: dm.mount, kind: 'prstenec' } });
      if (dm.holes.some((h) => h[0] === 'oval')) acc.notes.push('Prstenec má kulaté otvory bez dilatace – pro masivní desku zvolte stolové spony.');
      acc.weldJoints += 2 * spokes.length + 2 * 1;
      const feet = ell(aL + wL / 2, bL + wL / 2, NP);
      return H.finish(cfg, acc, { aU, bU, wU, aL, bL, wL, rh, zh, spokes, N, feet, extraSolids: [{ n: 'prstenec horní', s: ru.solid }, { n: 'prstenec dolní', s: rl.solid }] });
    },
    audit(cfg, B, H) {
      const G = B.G, D = cfg.prD, N = G.N, sec = H.secRound(D, 0), up = G.spokes.filter((s) => s.up), lo = G.spokes.filter((s) => !s.up);
      const alU = Math.min(...up.map((s) => s.al)), alL = Math.min(...lo.map((s) => s.al));
      const LU = Math.max(...up.map((s) => s.L)), LL = Math.max(...lo.map((s) => s.L));
      const pcr = (L) => Math.PI * Math.PI * H.E * sec.I / (L * L);
      const Fu = 500 / Math.sin(alU), mU = pcr(LU) / Fu;
      const a = (G.aU + G.bU) / 2, b = Math.min(G.aU, G.bU), perim = Math.PI * (3 * (G.aU + G.bU) - Math.sqrt((3 * G.aU + G.bU) * (G.aU + 3 * G.bU)));
      void a; void b;
      const arc = perim / N, Wr = G.wU * 8 * 8 / 6;
      const sP = (1000 * arc / 4) / Wr;
      const capRing = N * 8 * H.SIG_ALLOW * Wr / arc;
      const capU = N * Math.min(pcr(LU) / 1.5, sec.A * H.SIG_ALLOW) * Math.sin(alU);
      const capL = (N / 2) * Math.min(pcr(LL) / 1.5, sec.A * H.SIG_ALLOW) * Math.sin(alL);
      const kU = 0.5 * N / 2 * H.E * sec.A / (up.reduce((s, q) => s + q.L, 0) / up.length) * Math.pow(Math.cos(up.reduce((s, q) => s + q.al, 0) / up.length), 2);
      const kL = 0.5 * N / 4 * H.E * sec.A / (lo.reduce((s, q) => s + q.L, 0) / lo.length) * Math.pow(Math.cos(lo.reduce((s, q) => s + q.al, 0) / lo.length), 2);
      const sway = 2 * 400 * (1 / kU + 1 / kL);
      return H.artAudit(cfg, B, {
        feet: G.feet,
        pt: [sP, 'prstenec 8 mm jako nosník mezi paprsky, rozpětí ' + Math.round(arc) + ' mm'],
        weld: [Fu / (Math.PI * D * 0.7 * 3), 'koutový svar a = 3 mm po obvodu paprsku u náboje'],
        cap: [Math.min(capRing, capU, capL) / 9.81 / 1.5, 'ohyb prstence, vzpěr horních a dolních paprsků, rezerva 1,5'],
        sway: [sway, 'paprskové kolo, osové tuhosti paprsků (horní a dolní v sérii)', 400],
        extra: [{ id: 'buckle', lab: 'Vzpěr horního paprsku', val: Math.min(99, mU), unit: '× rezerva', lvl: H.lvOf(mU, 2.5, 1.5, true), hint: 'Euler, paprsek ' + Math.round(LU) + ' mm, síla ' + Math.round(Fu) + ' N při 1000 N na prstenec' }]
      });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== galerie/origami.js ===== */
/* Origami (OG): na každém konci stolu noha jako lomená skořepina ze samých trojúhelníkových plechů (C2), jako složený papír.
   Tři vodorovné „prstence“ po 4 bodech: spodní (z = 0, zavřený plechem na zemi), pás (z ≈ 45 % výšky, pootočený o 45°)
   a horní (největší, pod deskou). Mezi prstenci jsou pásy trojúhelníků (antihranol, 16 plechů na nohu). Plechy tloušťky cfg.ogT
   jsou uvnitř plochy mnohostěnu a každá společná hrana je rozříznutá rovinou půlící úhel mezi stěnami, takže plechy na sebe
   dosedají a nepřekrývají se. Horní prstenec zavírá čtvercová plotna pod deskou (H.deskBar, otvory pro uchycení).
   cfg.ogT tloušťka plechu (3 / 4 / 5), cfg.ogW štíhlost pásu ('stihla' / 'stredni' / 'plna'), cfg.ogV varianta natočení prstenců (1–3). */
(function (root) {
  'use strict';
  const V = root.Vyvoj, A = V && V.ext && V.ext.art;
  if (!A) throw new Error('galerie: chybí Vyvoj.ext.art (vyvoj.js)');
  const WAIST = { stihla: { k: 0.3, lab: 'Štíhlá' }, stredni: { k: 0.5, lab: 'Střední' }, plna: { k: 0.7, lab: 'Plná' } };
  const inPoly = (pt, Q) => { let c = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const [x1, y1] = Q[i], [x2, y2] = Q[j]; if ((y1 > pt[1]) !== (y2 > pt[1]) && pt[0] < (x2 - x1) * (pt[1] - y1) / (y2 - y1) + x1) c = !c; } return c; };
  A.register({
    id: 'OG', lab: 'Origami', desc: 'Nohy jako lomená skořepina z trojúhelníkových plechů – skládaný papír z oceli',
    icon: 'M6 6 H58 M10 42 L20 24 L12 6 M20 24 L28 6 M10 42 L28 6 M54 42 L44 24 L52 6 M44 24 L36 6 M54 42 L36 6 M10 42 H54',
    noSize: true, keys: ['ogT', 'ogW', 'ogV'],
    normalize(c, o, H) {
      o.ogT = H.pick(Number(c.ogT), [3, 4, 5], 4);
      o.ogW = H.pick(c.ogW, Object.keys(WAIST), 'stredni');
      o.ogV = H.pick(Number(c.ogV), [1, 2, 3], 1);
    },
    opts: () => [
      { key: 'ogW', lab: 'Štíhlost pásu', items: Object.keys(WAIST).map((k) => [k, WAIST[k].lab]) },
      { key: 'ogT', lab: 'Tloušťka plechu', items: [3, 4, 5].map((v) => [v, v + ' mm']) },
      { key: 'ogV', lab: 'Natočení prstenců', items: [[1, 'Přímé'], [2, 'Lehce zkroucené'], [3, 'Zkroucené']] }
    ],
    sub: (cfg) => 'trojúhelníkové plechy ' + cfg.ogT + ' mm, ' + WAIST[cfg.ogW].lab.toLowerCase() + ' pás',
    describe: (cfg, H) => 'Origami (umělecká, trojúhelníkové plechy ' + cfg.ogT + ' mm, ' + WAIST[cfg.ogW].lab.toLowerCase() + ' pás, natočení ' + cfg.ogV + '), ' + H.descTail(cfg),
    build(cfg, H) {
      const { vsub, vadd, vmul, vdot, vcross, vlen, vunit } = H.V, t = cfg.ogT, tp = t < 5 ? 8 : 10, Ht = cfg.H - cfg.td, [DL, DW] = H.deskDims(cfg), acc = H.newAcc();
      const zT = Ht - cfg.barT, zW = Math.round(0.45 * Ht), tau = (cfg.ogV - 1) * 10 * Math.PI / 180, th0 = 0;
      const desk = H.P.deskOutline(cfg.shape, DL - 40, DW - 40), RAD = Math.PI / 180;
      // velikost nohy: horní prstenec RT, spodní 0,8 RT, pás podle štíhlosti; zmenšuje se, dokud noha nesedí pod desku
      const angB = (k) => th0 + k * Math.PI / 2, angW = (k) => th0 + Math.PI / 4 + tau / 2 + k * Math.PI / 2, angT = (k) => th0 + Math.PI / 2 + tau + k * Math.PI / 2;
      const ring = (R, ang, z, xc) => [0, 1, 2, 3].map((k) => [xc + R * Math.cos(ang(k)), R * Math.sin(ang(k)), z]);
      let RT = H.clamp(Math.round(0.34 * DW), 150, Math.min(420, 0.24 * DL)), xS = 0, ok = false;
      const ringsOf = (xc) => ({ B: ring(0.5 * RT, angB, 0, xc), W: ring(WAIST[cfg.ogW].k * RT, angW, zW, xc), T: ring(RT, angT, zT, xc) });
      for (let it = 0; it < 12 && !ok; it++) {
        const r0 = ringsOf(0), ex = Math.max(...[].concat(r0.B, r0.W, r0.T).map((p) => Math.abs(p[0])));
        xS = Math.max(H.xEnd(cfg, 2 * ex), Math.round(ex + 40));
        ok = [-1, 1].every((s) => { const r = ringsOf(s * xS); return [].concat(r.B, r.W, r.T).every((p) => inPoly([p[0], p[1]], desk)); });
        if (!ok) RT = Math.round(RT * 0.94);
      }
      if (!ok) acc.notes.push('Nohy přečuhují přes desku – zvětšete desku nebo zmenšte stůl.');
      const cache = {}, extraCuts = {};   // shodné trojúhelníky sdílejí jeden záznam pro DXF; extraCuts = dělicí roviny ve vrcholech (relativně k ose nohy)
      const NAME = 'Plech pláště (trojúhelník, hrany zkosené do půlicí roviny)';
      const sides = (q) => [vlen(vsub(q[0], q[1])), vlen(vsub(q[1], q[2])), vlen(vsub(q[2], q[0]))].map((x) => Math.round(x * 10)).sort().join('_');
      const legTris = (xc) => {
        const r = ringsOf(xc), nm = (z) => [xc, 0, z];
        const P = (c, k) => r[c][((k % 4) + 4) % 4];
        const tris = [];
        for (let i = 0; i < 4; i++) {
          tris.push({ band: 1, v: [['B', i], ['B', i + 1], ['W', i]] }, { band: 1, v: [['W', i], ['W', i + 1], ['B', i + 1]] });
          tris.push({ band: 2, v: [['W', i], ['W', i + 1], ['T', i]] }, { band: 2, v: [['T', i], ['T', i + 1], ['W', i + 1]] });
        }
        const key = (q) => q[0] + (((q[1] % 4) + 4) % 4);
        tris.forEach((tr) => {
          tr.ids = tr.v.map(key); tr.pts = tr.v.map((q) => P(q[0], q[1]));
          tr.c = vmul(vadd(vadd(tr.pts[0], tr.pts[1]), tr.pts[2]), 1 / 3);
          let n = vunit(vcross(vsub(tr.pts[1], tr.pts[0]), vsub(tr.pts[2], tr.pts[0])));
          if (vdot(n, vsub(tr.c, nm(tr.c[2]))) < 0) { tr.pts = [tr.pts[0], tr.pts[2], tr.pts[1]]; tr.ids = [tr.ids[0], tr.ids[2], tr.ids[1]]; n = vmul(n, -1); }
          tr.n = n;
        });
        const edges = new Map();
        tris.forEach((tr, ti) => [0, 1, 2].forEach((e) => { const a = tr.ids[e], b = tr.ids[(e + 1) % 3], k = a < b ? a + b : b + a; if (!edges.has(k)) edges.set(k, []); edges.get(k).push({ ti, a: tr.pts[e] }); }));
        tris.forEach((tr, ti) => {
          const cuts = [];
          edges.forEach((lst) => {
            const me = lst.find((q) => q.ti === ti);
            if (!me || lst.length < 2) return;
            const other = tris[lst.find((q) => q.ti !== ti).ti];
            let N = vsub(tr.n, other.n); const l = vlen(N);
            if (l < 1e-9) return;
            N = vmul(N, 1 / l);
            if (vdot(N, vsub(tr.c, me.a)) > 0) N = vmul(N, -1);
            cuts.push({ p: me.a, n: N });
          });
          cuts.push(tr.band === 1 ? { p: [0, 0, tp], n: [0, 0, -1] } : H.zCut(zT, false));
          (extraCuts[ti] || []).forEach((c) => cuts.push({ p: [c.p[0] + xc, c.p[1], c.p[2]], n: c.n }));
          tr.cuts = cuts;
        });
        return tris;
      };
      const mk = (tr) => H.plate3(NAME, tr.pts, t, { dirSign: -1, cuts: tr.cuts });
      // jednou (pro nohu u +xS): dvojice plechů, které se dotýkají jen vrcholem a přesto se vnitřkem překrývají, se oddělí rovinou
      const lg0 = legTris(xS), sol0 = lg0.map(mk), bbx = (so) => { const m = [1e9, 1e9, 1e9], M = [-1e9, -1e9, -1e9]; so.polys.forEach((q) => q.v.forEach((v) => { for (let k = 0; k < 3; k++) { m[k] = Math.min(m[k], v[k]); M[k] = Math.max(M[k], v[k]); } })); return [m, M]; };
      const bb0 = sol0.map((q) => bbx(q.solid)), redo = new Set();
      for (let i = 0; i < lg0.length; i++) for (let j = i + 1; j < lg0.length; j++) {
        const sh = lg0[i].ids.filter((q) => lg0[j].ids.indexOf(q) >= 0);
        if (sh.length !== 1 || [0, 1, 2].some((k) => bb0[i][1][k] <= bb0[j][0][k] + 0.01 || bb0[j][1][k] <= bb0[i][0][k] + 0.01)) continue;
        if (sol0[i].solid.intersect(sol0[j].solid).volume() < 0.5) continue;
        const Pv = lg0[i].pts[lg0[i].ids.indexOf(sh[0])];
        let N = vsub(lg0[i].n, lg0[j].n); if (vlen(N) < 1e-9) continue;
        N = vunit(N); if (vdot(N, vsub(lg0[i].c, Pv)) > 0) N = vmul(N, -1);
        const side = (tr, sg) => tr.pts.every((q) => sg * vdot(N, vsub(q, Pv)) <= 1e-6);
        if (!side(lg0[i], 1) || !side(lg0[j], -1)) continue;
        (extraCuts[i] = extraCuts[i] || []).push({ p: [Pv[0] - xS, Pv[1], Pv[2]], n: N });
        (extraCuts[j] = extraCuts[j] || []).push({ p: [Pv[0] - xS, Pv[1], Pv[2]], n: vmul(N, -1) });
        redo.add(i); redo.add(j);
      }
      const done = {};
      [xS, -xS].forEach((xc) => {
        const tris = xc === xS ? lg0 : legTris(xc);
        if (xc === xS) redo.forEach((i) => { tris[i].cuts = legTris(xc)[i].cuts; });
        tris.forEach((tr, ti) => {
          const p = xc === xS && !redo.has(ti) ? sol0[ti] : mk(tr), k = sides(tr.pts);
          if (root.__GAL_DEBUG) root.__GAL_DEBUG.push({ name: 'plech ' + ti, sol: p.solid });
          if (!cache[k]) cache[k] = p.plate;
          acc.plateBoxes.push(p.box); acc.plates.push(cache[k]);
        });
        void done;
        const r = ringsOf(xc);
        // spodní plech na zemi, horní plotna pod deskou
        const b = H.plateXY('Podstavná plotna nohy', ring(0.85 * RT, angT, 0, xc).map((q) => [q[0], q[1]]), 0, tp, {});
        if (root.__GAL_DEBUG) root.__GAL_DEBUG.push({ name: 'zem', sol: b.solid });
        acc.plateBoxes.push(b.box); acc.plates.push(b.plate);
        const side = Math.round(RT * Math.SQRT2 * 10) / 10;
        H.deskBar(acc, cfg, [xc, 0], [Math.cos(angT(0) - Math.PI / 4), Math.sin(angT(0) - Math.PI / 4)], side, side, 'Plotna pod deskou (čtverec nohy)');
        acc.weldJoints += 36;
      });
      return H.finish(cfg, acc, { xS, RT, RB: 0.85 * RT, RW: WAIST[cfg.ogW].k * RT, zW, Ht, tau, t, side: RT * Math.SQRT2 });
    },
    audit(cfg, B, H) {
      const G = B.G, E = H.E, t = G.t, sw = G.RW * Math.SQRT2, sec = H.secRect(sw, sw, t), Ht = G.Ht;
      const sway = 4 * (400 / 2) * Math.pow(Ht, 3) / (3 * E * sec.I);   // 4× rezerva na ochabnutí skořepiny
      const Wp = G.side / 2 * cfg.barT * cfg.barT / 6, sP = (1000 * G.side / 4) / Wp;
      const capN = 2 * 8 * H.SIG_ALLOW * Wp / G.side;
      const feet = []; [-G.xS, G.xS].forEach((xc) => [0, 1, 2, 3].forEach((k) => { const a = Math.PI / 2 + G.tau + k * Math.PI / 2; feet.push([xc + G.RB * Math.cos(a), G.RB * Math.sin(a)]); }));
      return H.artAudit(cfg, B, {
        feet,
        pt: [sP, 'plotna pod deskou jako deska na obvodu nohy, strana ' + Math.round(G.side) + ' mm'],
        weld: [1000 / (0.7 * t * 2 * G.side), 'koutové svary hran plechů, a = 0,7 t'],
        cap: [capN / 9.81 / 1.5, 'ohyb plotny pod deskou, rezerva 1,5'],
        sway: [sway, 'uzavřený průřez v pase ' + Math.round(sw) + '×' + Math.round(sw) + '×' + t + ' mm, 2 nohy, 4× rezerva', 400]
      });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
