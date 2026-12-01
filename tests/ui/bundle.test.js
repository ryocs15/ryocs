// bundle: shipped
// The shipped page: first-paint scripts stay inline and in place, the main script is one bundle, the server placeholders survive, no test hook
const {esit,dogru}=RT,s=RT.SHIPPED;
const scripts=[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>({i:m.index,k:m[1]}));
const find=re=>scripts.find(b=>re.test(b.k));
const early=find(/\bconst DIL\s*=/),opening=find(/\bfunction selamYazi\(/),main=find(/\bfunction pencereDurum\(/);
dogru('three scripts found',early&&opening&&main);
dogru('early script before </head>',early.i<s.indexOf('</head>'));
dogru('opening script before the main bundle',opening.i<main.i);
dogru('main script is one IIFE bundle',/^\s*("use strict";\s*)?\(\(\) => \{/.test(main.k)&&main.k.trimEnd().endsWith('})();'));
esit('__BOLGE__ once',s.split('__BOLGE__').length-1,1);
esit('__SOZ__ once',s.split('__SOZ__').length-1,1);
dogru('no test hook in the shipped page',!/window\.R\b|\blastMenu\b|\bsetters\b/.test(s));
