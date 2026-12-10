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
