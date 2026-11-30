// dil: en
// Every menu: sections as in the spec, no action lost
const {esit,dogru}=RT;let son=null;const m0=menu;menu=(x,y,og)=>{son=og};
const duz=og=>og.filter(o=>o&&typeof o!=='string').flatMap(o=>Array.isArray(o[1])?duz(o[1]):[o[0]]);
const bas=og=>og.filter(o=>typeof o==='string');
saatMenu(10,10);
esit('clock: headers',bas(son),[L('Görünüm','View'),L('Araçlar','Tools'),L('Kart','Card')]);
const mod=son.find(o=>o?.[0]===L('Model','Style'))[1];
dogru('clock: 17 models in the Model submenu',mod.filter(o=>o&&typeof o!=='string').length===17);
esit('clock: model headers',bas(mod),[L('Sade modeller','Plain styles'),L('Win7 kadranları','Win7 dials')]);
esit('clock: one model selected',mod.filter(o=>o?.[2]==='sec').length,1);
dogru('clock: no check prefix',!duz(mod).some(t=>t.startsWith('✓')));
dogru('clock: nothing lost',['Alarms…','Countdowns…','Clock settings…','Close card','Hide second hand'].every(t=>duz(son).includes(t)));
// empty space of a card
const bos=k=>{son=null;document.querySelector(`main [data-kart=${k}]`).dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,clientX:5,clientY:5}));return son};
let o=bos('haber');
esit('news empty: headers',bas(o),[L('Kart','Card'),L('Haberler','News')]);
dogru('news empty: 2 actions kept',[L('Tümünü okundu say','Mark all as read')].every(t=>duz(o).includes(t))&&duz(o).some(t=>t.startsWith('Saved for later')));
o=bos('ekran');
esit('screen empty: headers',bas(o),[L('Kart','Card'),L('Ekran süresi','Screen time')]);
dogru('screen empty: delete data kept',duz(o).includes('Delete measured data…'));
S.ayar.ekranGizli=['a.exe'];o=bos('ekran');delete S.ayar.ekranGizli;
dogru('screen empty: hidden programs submenu',o.some(t=>Array.isArray(t?.[1])&&t[0].startsWith('Hidden programs')));
dogru('card section items',kartMenuOgeleri('saat').length>=4&&kartAltMenu('saat')[0]===L('Kart','Card'));
menu=m0;
