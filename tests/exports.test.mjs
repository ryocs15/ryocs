// The bundler refuses a name exported by two modules: window.R in the test build is the union of every module's exports.
// Run: node tests/exports.test.mjs
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { bundleMain } from '../tools/bundle.mjs';

const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ryocs-exports-'));
try {
  const write = (name, t) => fs.writeFileSync(path.join(d, name), t);
  write('a.ts', 'export const x = 1, y = 2;\n');
  write('b.ts', 'export function x() {}\n');
  write('c.ts', 'export let z = 3;\n');
  write('clash.ts', "import { y } from './a';\nimport { x } from './b';\nconsole.log(x, y);\n");
  write('single.ts', "import { x } from './a';\nimport { z } from './c';\nconsole.log(x, z);\n");
  await assert.rejects(bundleMain(path.join(d, 'clash.ts'), false), e => /exported by more than one module/.test(e.message) && /\bx: \S*a\.ts, \S*b\.ts/.test(e.message));
  assert.match(await bundleMain(path.join(d, 'single.ts'), false), /console\.log/);
  console.log('exports: all checks passed');
} finally {
  fs.rmSync(d, { recursive: true, force: true });
}
