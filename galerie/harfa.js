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
