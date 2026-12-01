// Builds src/ui.gen.html from src/ui/ (LF, deterministic). --test writes target/ui.test.html instead, which keeps the TEST: block (window.R).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const kok = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const test = process.argv.includes('--test');
const yol = (...p) => path.join(kok, 'src', 'ui', ...p);
const oku = (...p) => fs.readFileSync(yol(...p), 'utf8').replace(/\r\n/g, '\n');
const ORTAK = { target: 'es2022', legalComments: 'none', charset: 'utf8' };
// fixed order: later rules win on equal specificity
const STIL = ['temel', 'yerlesim', 'kartlar', 'surukleme', 'menu_takvim', 'pencereler', 'animasyon', 'arkaplan', 'arama_ekran'];
// the file ends with \n and index.html supplies the newline before the closing tag
const sonsuz = s => s.replace(/\n$/, '');
// first-paint scripts stay classic inline scripts: their top-level names are globals the main bundle reads
const betik = async ad => sonsuz((await esbuild.transform(oku('ts', ad + '.ts'), { ...ORTAK, loader: 'ts' })).code);
const ana = (await esbuild.build({
  ...ORTAK, entryPoints: [yol('ts', 'main.ts')], bundle: true, write: false, format: 'iife',
  dropLabels: test ? [] : ['TEST'], absWorkingDir: kok,
})).outputFiles[0].text;

let html = oku('index.html');
const yer = (iz, icerik) => { html = html.replace(iz, () => icerik); };
yer('<!--STIL-->', sonsuz(STIL.map(a => oku('stil', a + '.css')).join('')));
yer('<!--ERKEN-->', await betik('erken'));
yer('<!--ACILIS-->', await betik('acilis'));
yer('<!--ANA-->', sonsuz(ana));
if (test) fs.mkdirSync(path.join(kok, 'target'), { recursive: true });
fs.writeFileSync(test ? path.join(kok, 'target', 'ui.test.html') : path.join(kok, 'src', 'ui.gen.html'),
  '<!-- ÜRETİLDİ: tools/paketle.mjs — düzenleme src/ui/ altında -->\n' + html);
