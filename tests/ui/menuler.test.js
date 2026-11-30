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
dogru('hidden programs submenu label has no ellipsis',o.some(t=>Array.isArray(t?.[1])&&t[0]==='Hidden programs (1)'));
dogru('card section items',kartMenuOgeleri('saat').length>=4&&kartAltMenu('saat')[0]===L('Kart','Card'));

// Item menus: the old actions are all still there (content), then sections and the card submenu (structure)
const hep=(ad,og,eski)=>dogru(ad+': no action lost',eski.every(t=>duz(og).includes(t)));
const sonKart=(ad,og,k)=>{const z=og[og.length-1];dogru(ad+': ends with the Card submenu',z?.[0]===L('Kart','Card')&&Array.isArray(z[1])&&z[1].length>=4&&duz(z[1]).includes(kartMenuOgeleri(k)[0][0]))};
// task
const t0=S.todos;
S.todos=[{t:'a',d:false},{t:'b',d:false,due:'2099-01-01T10:00',p:2},{t:'c',d:true,due:'2099-01-01T10:00'}];
gorevMenu(1,1,1);o=son;
hep('task with due',o,['Complete','Edit…','Add subtask…','Normal','Important','Urgent','Move up','Move down','Snooze 1 hour','Snooze until tomorrow','Remove reminder','Delete']);
dogru('task: Reminder header with due',bas(o).includes(L('Hatırlatıcı','Reminder')));
dogru('task: Order header',bas(o).includes(L('Sıra','Order')));
const pr=o.find(x=>x?.[0]===L('Öncelik','Priority'))?.[1];
esit('task: priority submenu',[pr?.length,pr?.map(x=>x[2])],[3,['','','sec']]);
sonKart('task',o,'gorevler');
gorevMenu(1,1,0);o=son;
hep('task without due',o,['Complete','Edit…','Add subtask…','Normal','Important','Urgent','Move down','Delete']);
dogru('task: no Reminder header without due',!bas(o).includes(L('Hatırlatıcı','Reminder')));
gorevMenu(1,1,2);dogru('task: done with due, lone Remove has no header',!bas(son).includes(L('Hatırlatıcı','Reminder'))&&duz(son).includes('Remove reminder'));
S.todos=t0;
// habit
S.aliskanlik=[{ad:'h',g:{}}];aliskanlikMenu(1,1,0);o=son;
hep('habit',o,['Rename…','Delete']);sonKart('habit',o,'gorevler');
// note
const n0=S.notlar;S.notlar=[{ad:'1',metin:'- [x] a'},{ad:'2',metin:'b'},{ad:'3',metin:'c'}];
notMenu(1,1,1);o=son;
hep('note',o,['Rename…','Copy to clipboard','Move left','Move right','Delete']);
dogru('note: Order header',bas(o).includes(L('Sıra','Order')));sonKart('note',o,'notlar');
notMenu(1,1,0);hep('note with checked',son,['Clear checked items']);
S.notlar=n0;
// app
const u0=S.uygulamalar;S.uygulamalar=[{ad:'a',yol:'C:\a.exe'},{ad:'b',yol:'C:\b.exe'},{ad:'c',yol:'C:\c.exe'}];
uygMenu(1,1,1);o=son;
hep('app',o,['Open','Open as administrator','Rename…','Move left','Move right','Remove']);
dogru('app: separator before Rename',o[o.findIndex(x=>x?.[0]==='Rename…')-1]===null);
dogru('app: Order header',bas(o).includes(L('Sıra','Order')));sonKart('app',o,'uygulamalar');
S.uygulamalar=u0;
// news: 2 sources flat, 3 as a submenu
const kay=S.haberKayit;S.haberKayit=[{b:'x',l:'https://x.com',k:'K',t:1}];
const hh=n=>({b:'H',l:'https://ornek.com/1',k:'Src',d:[...Array(n)].map((_,i)=>({k:'S'+i,l:'https://ornek.com/s'+i}))});
haberMenu(1,1,hh(2));o=son;
hep('news 2 sources',o,['Save for later','Copy link','Open at S0','Open at S1',L('Sonra okunacaklar','Saved for later')+' (1)…']);
dogru('news: hide source kept',duz(o).some(t=>t.startsWith('Src')));
dogru('news 2 sources: flat under the header',bas(o).includes(L('Kaynakta aç','Open at source'))&&o.some(x=>x?.[0]==='Open at S1'&&typeof x[1]==='function'));
sonKart('news',o,'haber');
haberMenu(1,1,hh(3));o=son;
dogru('news 3 sources: submenu',o.find(x=>x?.[0]===L('Kaynakta aç','Open at source'))?.[1]?.length===3&&!bas(o).includes(L('Kaynakta aç','Open at source')));
hep('news 3 sources',o,['S0','S1','S2']);
esit('news 3 sources: submenu items show only the source',o.find(x=>x?.[0]===L('Kaynakta aç','Open at source'))[1].map(x=>x[0]),['S0','S1','S2']);
S.haberKayit=kay;
// clipboard
const pl0=panoL;panoL=[{m:'metin',t:1,s:false},{m:'pinli',t:2,s:true}];
panoMenu(1,1,'metin');o=son;
hep('clipboard',o,['Pin','Delete','Add as task','Add to note']);
dogru('clipboard: Send header',bas(o).includes(L('Gönder','Send to')));sonKart('clipboard',o,'pano');
panoMenu(1,1,'pinli');hep('clipboard pinned',son,['Unpin']);
panoL=pl0;
// mail
mailMenu(1,1,{yeni:true,id:'1',e:'a'});o=son;
hep('mail',o,[L('Gmail’de aç','Open in Gmail'),'Mark as read','Archive']);sonKart('mail',o,'mail');
mailMenu(1,1,{yeni:false,id:'1',e:'a'});hep('mail read',son,['Mark as unread']);
// screen time
const es=S.ayar.ekranSinir,ea=S.ayar.ekranAd;
ekranMenu(1,1,'a.exe');o=son;
hep('screen no limit',o,['Set a daily limit…','Rename…','Hide from the list']);
dogru('screen no limit: List header, no Limit header',bas(o).includes(L('Liste','List'))&&!bas(o).includes(L('Sınır','Limit')));
S.ayar.ekranSinir={'a.exe':30};S.ayar.ekranAd={'A':'a.exe'};ekranMenu(1,1,'a.exe');o=son;
hep('screen with limit and renamed',o,['Change daily limit…','Remove limit','Rename…','Back to its own name','Hide from the list']);
dogru('screen: Limit and List headers',bas(o).includes(L('Sınır','Limit'))&&bas(o).includes(L('Liste','List')));sonKart('screen',o,'ekran');
S.ayar.ekranSinir=es;S.ayar.ekranAd=ea;
// plus menu
document.querySelector('#linkler [data-l="+"]')?.click();o=son;
hep('plus menu',o,['Add task','Add event','Add important date','New note','Add quick link…']);
esit('plus menu: Add header',bas(o),[L('Ekle','Add')]);
// spotify (devices answered by a stub)
const f0=window.fetch;let cihaz=[];window.fetch=async(p,a)=>p==='/api/spotify/devices'?{json:async()=>({durum:'ok',veri:{devices:cihaz}})}:f0(p,a);
const sp0=spDurum;spDurum={shuffle:false,repeat:'off',url:'https://open.spotify.com/x'};
await spMenu(1,1);o=son;
hep('spotify no devices',o,['Shuffle','Repeat the list','Open in Spotify']);
dogru('spotify: Playback header, no Device header',bas(o).includes(L('Çalma','Playback'))&&!bas(o).includes(L('Cihaz','Device')));sonKart('spotify',o,'spotify');
cihaz=[{id:'d2',name:'Phone',is_active:false}];await spMenu(1,1);o=son;
hep('spotify 1 device',o,['Play on Phone']);
dogru('spotify: no Device header over a single device',!bas(o).includes(L('Cihaz','Device')));
cihaz=[...cihaz,{id:'d3',name:'Tablet',is_active:false}];await spMenu(1,1);o=son;
hep('spotify 2 devices',o,['Play on Phone','Play on Tablet']);
dogru('spotify: Device header with 2 devices',bas(o).includes(L('Cihaz','Device')));
window.fetch=f0;spDurum=sp0;
menu=m0;
