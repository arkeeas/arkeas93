/*
 * Kontrola modelů z galerie (galerie.js): každá volba každého modelu a několik velikostí stolu.
 * STEP dílů platný, tělesa uzavřená, shodné kusy shodné, deska přesahuje, stabilita, čas sestavení,
 * a překryvy těles (průnik sousedních dílů ve výchozí konfiguraci).
 *   node tests/kontrola-galerie.js [id modelu]
 */
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
require(path.join(ROOT, 'core.js')); require(path.join(ROOT, 'vyvoj.js')); require(path.join(ROOT, 'galerie.js')); require(path.join(ROOT, 'gen.js'));
const { validate } = require('./validate-step.js');
const K = globalThis.Podnoze, V = globalThis.Vyvoj, G = globalThis.Generator, ART = V.ext.art.ART, H = V.ext.art.H;
const only = process.argv[2];
let bad = 0;
const SIZES = [{}, { L: 2200, W: 1000, H: 760 }, { L: 1000, W: 650, H: 720 }, { shape: 'circle', L: 1200 }];
function check(id, extra, overlaps) {
  const t0 = Date.now();
  const cfg = K.normalize(Object.assign({ model: id }, extra));
  const A = K.analyze(cfg, K.DEFAULT_RATES), ms = Date.now() - t0, errs = [];
  A.rows.filter((r) => r.kind === 'tube').forEach((r) => validate(G.stepFile(r.poz, [K.toLocal(r.part)]), r.poz).errs.forEach((e) => errs.push(r.poz + ' ' + r.name + ': ' + e)));
  A.problems.forEach((e) => errs.push(e));
  const B = A.build, bodies = B.parts.map((p) => p.solid).concat(B.plateBoxes);
  bodies.forEach((b, i) => { if (!G.checkClosed(b.verts, b.faces)) errs.push('těleso ' + (i + 1) + ' není uzavřené'); });
  if (!(A.ohEnd >= 0 && A.ohSide >= 0)) errs.push('podnož vyčnívá zpod desky (' + A.ohEnd + ' / ' + A.ohSide + ' mm)');
  if (ms > 6000) errs.push('sestavení trvá ' + ms + ' ms');
  if (!A.rows.some((r) => r.kind !== 'hw')) errs.push('prázdný kusovník');
  if (!B.bars || !B.bars.length) errs.push('chybí uchycení desky');
  const warn = [];
  const st = A.audit && A.audit.checks.find((c) => c.id === 'stab');
  if (Object.keys(extra).length === 0 && st && st.lvl !== 'ok') warn.push('stabilita ' + st.val.toFixed(2));
  if (overlaps) {   // průnik dvojic těles, která se v půdorysu i výšce blíží (dotyk je v pořádku, objem průniku ne)
    const sol = B.parts.map((p) => ({ n: p.name, c: p.csg })).filter((x) => x.c);
    const bb = (s) => { const v = s.polys.flatMap((q) => q.v); return [0, 1, 2].map((k) => [Math.min(...v.map((p) => p[k])), Math.max(...v.map((p) => p[k]))]); };
    const boxes = sol.map((x) => bb(x.c));
    let n = 0;
    for (let i = 0; i < sol.length && n < 400; i++) for (let j = i + 1; j < sol.length && n < 400; j++) {
      if (boxes[i].some((r, k) => r[1] < boxes[j][k][0] - 0.5 || boxes[j][k][1] < r[0] - 0.5)) continue;
      n++;
      const v = sol[i].c.intersect(sol[j].c).volume();
      if (v > 50) errs.push('překryv ' + sol[i].n + ' × ' + sol[j].n + ': ' + Math.round(v) + ' mm³');
    }
  }
  const lab = id + ' ' + JSON.stringify(extra);
  console.log((errs.length ? 'CHYBA ' : 'OK    ') + lab + ' – ' + ms + ' ms, ' + K.nf(A.total) + ' Kč, ' + A.kg.toFixed(1) + ' kg, nosnost ' + A.load + ' kg' + (warn.length ? ' (pozor: ' + warn.join(', ') + ')' : ''));
  [...new Set(errs)].slice(0, 6).forEach((e) => console.log('   - ' + e));
  if (errs.length) bad++;
}
Object.keys(ART).filter((id) => !only || id === only).forEach((id) => {
  const def = ART[id], base = K.normalize({ model: id });
  check(id, {}, true);
  def.opts(base, H).forEach((o) => o.items.forEach(([v]) => { if (String(base[o.key]) !== String(v)) check(id, { [o.key]: v }); }));
  SIZES.slice(1).forEach((sz) => check(id, sz));
});
console.log('\n' + (bad ? bad + ' konfigurací s chybou' : 'vše v pořádku'));
process.exit(bad ? 1 : 0);
