// Joins src/ui/ into src/ui.gen.html. No transform yet: parts are embedded verbatim (LF, deterministic).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const oku = (...p) => fs.readFileSync(path.join(kok, 'src', 'ui', ...p), 'utf8').replace(/\r\n/g, '\n');
// fixed order: later rules win on equal specificity
const STIL = ['temel', 'yerlesim', 'kartlar', 'surukleme', 'menu_takvim', 'pencereler', 'animasyon', 'arkaplan', 'arama_ekran'];
// the file ends with \n and index.html supplies the newline before the closing tag
const sonsuz = s => s.replace(/\n$/, '');
const ts = ad => sonsuz(oku('ts', ad + '.ts').replace(/^\/\/ @ts-nocheck\n/, ''));

let html = oku('index.html');
const yer = (iz, icerik) => { html = html.replace(iz, () => icerik); };
yer('<!--STIL-->', sonsuz(STIL.map(a => oku('stil', a + '.css')).join('')));
yer('<!--ERKEN-->', ts('erken'));
yer('<!--ACILIS-->', ts('acilis'));
yer('<!--ANA-->', ts('main'));
fs.writeFileSync(path.join(kok, 'src', 'ui.gen.html'),
  '<!-- ÜRETİLDİ: tools/paketle.mjs — düzenleme src/ui/ altında -->\n' + html);
