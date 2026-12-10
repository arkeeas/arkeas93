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
