// Win7-style dials: each draws its own body, hands take the dial's colours, old values still work
const {esit,dogru,q}=RT;
const W7=['krom','gece','ahsap','cicek','istasyon','cam','gumus'];
for(const k of W7){S.ayar.saatModel=k;saatYuz();tick();
  const d=q('.dial'),y=q('#yuz');
  dogru(k+': body drawn',y.querySelectorAll('circle,path,ellipse').length>=2);
  esit(k+': model + w7 class',[d.dataset.m,d.classList.contains('w7')],[k,true]);
  dogru(k+': no theme shadow',getComputedStyle(d).boxShadow==='none');
  dogru(k+': hand colour from the dial',getComputedStyle(q('#hh')).stroke!==getComputedStyle(q('#sh')).stroke);
  const ids=[...document.querySelectorAll('[id^=saatG-]')].map(e=>e.id);esit(k+': unique gradient ids',ids.length,new Set(ids).size)}
S.ayar.saatModel='cam';S.ayar.saniye=false;saatYuz();dogru('second hand hides on a W7 dial',getComputedStyle(q('#sh')).display==='none');
S.ayar.saniye=true;S.ayar.saatModel='olmayan';saatYuz();esit('unknown value falls back to plain',[q('.dial').dataset.m,q('.dial').classList.contains('w7')],['sade',false]);
K.dataset.theme='dark';S.ayar.saatModel='krom';saatYuz();const a=getComputedStyle(q('#hh')).stroke;delete K.dataset.theme;saatYuz();
esit('theme does not change a W7 dial',getComputedStyle(q('#hh')).stroke,a);
esit('in the settings list',W7.every(k=>k in SAAT_MOD),true);
