// Builds src/ui.gen.html from src/ui/ (LF, deterministic). --test writes target/ui.test.html instead, which keeps the TEST: blocks (window.R).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const kok = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const yol = (...p) => path.join(kok, 'src', 'ui', ...p);
const oku = (...p) => fs.readFileSync(yol(...p), 'utf8').replace(/\r\n/g, '\n');
const ORTAK = { target: 'es2022', legalComments: 'none', charset: 'utf8' };
// fixed order: later rules win on equal specificity
const STIL = ['base', 'layout', 'cards', 'drag', 'menu-calendar', 'dialogs', 'animation', 'background', 'search-responsive'];
// the file ends with \n and index.html supplies the newline before the closing tag
const sonsuz = s => s.replace(/\n$/, '');
// first-paint scripts stay classic inline scripts: their top-level names are globals the main bundle reads
const betik = async ad => sonsuz((await esbuild.transform(oku('ts', ad + '.ts'), { ...ORTAK, loader: 'ts' })).code);

// window.R (test build) is the union of every module's exports, so a name may be exported by one module only.
// Returns "name: fileA, fileB" for each name exported more than once.
export async function exportClashes(files) {
  const r = await esbuild.build({ ...ORTAK, entryPoints: files, bundle: false, write: false, format: 'esm', metafile: true, outdir: 'x', absWorkingDir: kok, logLevel: 'silent' });
  const by = {};
  for (const o of Object.values(r.metafile.outputs)) for (const e of o.exports) (by[e] ??= []).push(o.entryPoint);
  return Object.entries(by).filter(([, f]) => f.length > 1).map(([n, f]) => `${n}: ${f.join(', ')}`);
}

// The main script: one IIFE from entry and its imports; fails if two modules export the same name.
export async function bundleMain(entry, test) {
  const r = await esbuild.build({
    ...ORTAK, entryPoints: [entry], bundle: true, write: false, format: 'iife', metafile: true,
    dropLabels: test ? [] : ['TEST'], absWorkingDir: kok,
  });
  const clash = await exportClashes(Object.keys(r.metafile.inputs).filter(f => f.endsWith('.ts')).map(f => path.resolve(kok, f)));
  if (clash.length) throw new Error('exported by more than one module (window.R needs unique names): ' + clash.join('; '));
  return r.outputFiles[0].text;
}

async function main() {
  const test = process.argv.includes('--test');
  let html = oku('index.html');
  const yer = (iz, icerik) => { html = html.replace(iz, () => icerik); };
  yer('<!--STYLES-->', sonsuz(STIL.map(a => oku('styles', a + '.css')).join('')));
  yer('<!--BOOT-->', await betik('boot'));
  yer('<!--SPLASH-->', await betik('splash'));
  yer('<!--MAIN-->', sonsuz(await bundleMain(yol('ts', 'main.ts'), test)));
  if (test) fs.mkdirSync(path.join(kok, 'target'), { recursive: true });
  fs.writeFileSync(test ? path.join(kok, 'target', 'ui.test.html') : path.join(kok, 'src', 'ui.gen.html'),
    '<!-- ÜRETİLDİ: tools/bundle.mjs — düzenleme src/ui/ altında -->\n' + html);
}
// run as a script (npm run build); tests import exportClashes / bundleMain
if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) await main();
