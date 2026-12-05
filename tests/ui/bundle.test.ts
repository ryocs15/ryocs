// bundle: shipped
// The shipped page: first-paint scripts stay inline and in place, the main script is one bundle, the server placeholders survive, no test hook
const { equal, truthy } = RT,
  s = RT.SHIPPED;
const scripts = [...s.matchAll(/<script nonce="__NONCE__">([\s\S]*?)<\/script>/g)].map((m) => ({
  i: m.index,
  k: m[1],
}));
truthy('every script carries the nonce placeholder', !/<script(?! nonce="__NONCE__">)/.test(s));
const find = (re: any) => scripts.find((b) => re.test(b.k));
const early = find(/\bconst LANG\s*=/),
  opening = find(/\bfunction greeting\(/),
  main = find(/\bfunction windowState\(/);
truthy('three scripts found', early && opening && main);
if (!early || !opening || !main) throw new Error('scripts missing');
truthy('early script before </head>', early.i < s.indexOf('</head>'));
truthy('opening script before the main bundle', opening.i < main.i);
truthy(
  'main script is one IIFE bundle',
  /^\s*("use strict";\s*)?\(\(\) => \{/.test(main.k) && main.k.trimEnd().endsWith('})();'),
);
// Rust calls windowClosed()/saveNow() on close: they must reach window even if a startup step throws (the first one is the static text translation)
const pub = main.k.indexOf('publish({'),
  start = main.k.search(/\n {2}if \(LANG !== "en"\)/);
truthy('publish runs before the first startup statement', pub > 0 && start > 0 && pub < start);
truthy(
  'title bar translated before the frame exists',
  opening.k.includes('translateStatic(document.getElementById("titlebar"))') &&
    opening.i < s.indexOf('<div class="frame">'),
);
equal('__REGION__ once', s.split('__REGION__').length - 1, 1);
equal('__DICT__ once', s.split('__DICT__').length - 1, 1);
truthy('no test hook in the shipped page', !/window\.R\b|\blastMenu\b|\bsetters\b/.test(s));
