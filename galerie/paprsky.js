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
