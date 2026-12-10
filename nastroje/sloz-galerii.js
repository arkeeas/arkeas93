/* Složí modely z galerie/*.js do jednoho souboru galerie.js (ten načítají stránky).
   Spuštění: node nastroje/sloz-galerii.js */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'galerie');
const ORDER = ['harfa', 'mikado', 'vrstevnice', 'tensegrita', 'strom', 'sroubovice', 'krystal', 'paprsky', 'origami'];
const files = ORDER.filter((n) => fs.existsSync(path.join(DIR, n + '.js')));
const out = ['/* Galerie uměleckých podnoží – VYGENEROVÁNO z galerie/*.js (node nastroje/sloz-galerii.js), needitovat přímo.',
  '   Rámec a pomocné funkce: vyvoj.js (Vyvoj.ext.art). Zadání modelů: galerie/ZADANI.md. */'];
files.forEach((n) => out.push('\n/* ===== galerie/' + n + '.js ===== */\n' + fs.readFileSync(path.join(DIR, n + '.js'), 'utf8').trim()));
fs.writeFileSync(path.join(ROOT, 'galerie.js'), out.join('\n') + '\n');
console.log('galerie.js: ' + files.join(', '));
