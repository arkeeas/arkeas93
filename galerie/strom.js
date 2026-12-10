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
