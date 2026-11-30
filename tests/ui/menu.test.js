// Menu engine: headers, submenus, empty sections, keyboard
const {esit,dogru,q,bek}=RT;
for(const x of document.querySelectorAll('dialog[open]'))x.close();
const m=q('#menu'),tus=k=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));
let vurulan='';
menu(20,20,['Başlık A',['Bir',()=>vurulan='bir'],0,'Boş başlık',0,0,null,['Alt',[['X',()=>vurulan='x'],['Y',()=>vurulan='y','sec']]],null]);
esit('headers drawn only with items under them',[...m.querySelectorAll('.mBas')].map(b=>b.textContent),['Başlık A']);
esit('no trailing or double separators',m.querySelectorAll(':scope>hr').length,1);
esit('focus skips the header',document.activeElement.textContent,'Bir');
tus('ArrowDown');const alt=document.activeElement;
esit('submenu button',[alt.getAttribute('aria-haspopup'),alt.getAttribute('aria-expanded')],['menu','false']);
tus('ArrowRight');
dogru('ArrowRight opens the submenu inside #menu',m.querySelector('.altMenu')&&m.matches(':popover-open'));
esit('focus moves into it',document.activeElement.textContent,'X');
tus('ArrowDown');esit('checked item',document.activeElement.getAttribute('aria-checked'),'true');
tus('ArrowLeft');
dogru('ArrowLeft closes only the submenu',!m.querySelector('.altMenu')&&m.matches(':popover-open')&&document.activeElement===alt);
tus('ArrowRight');tus('Escape');
dogru('Escape closes only the submenu',!m.querySelector('.altMenu')&&m.matches(':popover-open')&&document.activeElement===alt);
alt.click();
esit('click on the submenu button opens it and focuses inside',[!!m.querySelector('.altMenu'),document.activeElement.textContent],[true,'X']);
// opened by hover, focus still on the main button: Escape must still close only the submenu
alt.focus();alt.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));await bek(400);
dogru('hover opened it',!!m.querySelector('.altMenu')&&document.activeElement===alt);
tus('Escape');
dogru('Escape closes only the hover-opened submenu',!m.querySelector('.altMenu')&&m.matches(':popover-open'));
tus('ArrowRight');q('.altMenu button').click();
esit('submenu item runs and both close',[vurulan,m.matches(':popover-open')],['x',false]);
// edge: opened at the bottom-right corner, the submenu stays inside the window
menu(innerWidth-5,innerHeight-5,[['Alt',[...Array(12)].map((_,i)=>['Öğe '+i,()=>{}])]]);
m.querySelector('button').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
const r=q('.altMenu').getBoundingClientRect();
dogru('submenu fits the window',r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight);
// hover: passing over another submenu button for less than the delay does not switch
menu(20,20,[['A',[['a1',()=>{}]]],['B',[['b1',()=>{}]]]]);
const [ba,bb]=m.querySelectorAll(':scope>button');
ba.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));await bek(400);
bb.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));await bek(80);
q('.altMenu').dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));await bek(400);
esit('crossing B briefly keeps A open',q('.altMenu button').textContent,'a1');
dogru('submenu lives inside #menu, so one dismiss closes both',m.contains(q('.altMenu')));
document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));m.hidePopover();
dogru('closed together',!m.matches(':popover-open'));
// long labels do not wrap
menu(20,20,[['Alt',[['Kısa',()=>{}],['Çok uzun bir etiket '.repeat(5),()=>{}]]]]);
m.querySelector('button').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
const [k1,k2]=q('.altMenu').querySelectorAll('button');
esit('long submenu label does not wrap',k2.offsetHeight,k1.offsetHeight);
