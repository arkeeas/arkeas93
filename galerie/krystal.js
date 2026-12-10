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
