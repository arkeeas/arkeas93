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
