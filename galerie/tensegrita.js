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
