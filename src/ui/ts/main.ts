// @ts-nocheck
import { publish } from './publish';
import * as mod from './main';
// set by the inline scripts that run first (erken.ts in <head>, acilis.ts at the top of <body>)
declare const DIL, BOLGE, SOZ, PLR, L, Ln, Lf, yz, LOC, TEMALAR, selamAd, selamYazi, gunesO: any;
// Called by Rust (evaluate_script) and by inline on…="f(…)" handlers in generated HTML. Published first, so a failing
// startup step cannot keep kapandi/kaydetSimdi off window (data would not be saved on close); the arrow defers the const.
publish({ gizlendi, kapandi, pencereDurum, bagla, hepsi, kurulum, kaydetSimdi: () => kaydetSimdi() });
// Static HTML text is written in Turkish; in English it is replaced once at startup (exact text and title/aria-label/placeholder/alt). Dynamic text uses L().
if(DIL!=='tr'){const T={"Alarmlar":"Alarms","Çevirici":"Converter","Dil ve bölge":"Language and region","Kişisel":"Personal","Özellikler":"Features","Kartlar ve yerleşim":"Cards and layout","Bildirimler":"Notifications","Gizlilik ve güvenlik":"Privacy and security","Veri ve yedekler":"Data and backups","Hatırlatmalar":"Reminders","Hava uyarısı":"Weather alert","sabah, bugün yağış, don, fırtına, kar, kuvvetli rüzgâr, aşırı sıcak ya da kötü hava kalitesi bekleniyorsa":"in the morning, if rain, frost, thunderstorms, snow, strong wind, extreme heat or poor air is expected today","Yarının havası":"Tomorrow's weather","akşam 18:00'den sonra bir kez, ana şehir için":"once after 6 pm, for the main city","Rahatsız etme":"Do not disturb","Odaklanırken sessiz":"Quiet while focusing","çalışma turunda bildirimler bekletilir, tur bitince tek bildirim olarak gelir":"notifications are held during a work round and arrive as one when it ends","Görev hatırlatıcıları görevin kendi zamanıyla, kur alarmları döviz kartında bir kura tıklanarak kurulur.":"Task reminders use the task's own time; rate alerts are set by clicking a rate on the currency card.","Klavye":"Keyboard","Geliştirici":"Developer","Geliştirici seçenekleri":"Developer options","tanı ve test araçlarını gösterir; Ctrl+F aramasında da çıkarlar":"shows the diagnostic and test tools; they also appear in Ctrl+F search","Kare hızı":"Frame rate","animasyonlar takılıyorsa: 3 sn olduğu gibi, 3 sn arka plan gizli ölçer":"if animations stutter: measures 3 s as is, 3 s with the background hidden","Ölç":"Measure","kartlar üst üste biniyorsa: sütunlardaki kartları ve çakışmaları listeler":"if cards overlap: lists the cards in each column and the overlaps","Denetle":"Check","Hakkında":"About","Pano geçmişi bellekte tutulur ve RYOCS kapanınca silinir; yalnız sabitlediklerin şifreli olarak saklanır. Dışa aktarılan dosya ve parolasız OneDrive kopyası şifresizdir.":"Clipboard history is kept in memory and cleared when RYOCS closes; only what you pin is stored, encrypted. The exported file and an OneDrive copy without a password are not encrypted.","Uygulama":"App","Efektler":"Effects","Yerleşim":"Layout","Başlangıç ve pencere":"Startup and window","Bildirimler ve güncellemeler":"Notifications and updates","Lav lambası":"Lava lamp","Kar":"Snow","Ateş böceği":"Fireflies","Rastgele":"Random","Saat biçimi, haftanın ilk günü, hava birimleri ve resmî tatiller ilgili kartın ayarlarındadır.":"Time format, first day of the week, weather units and public holidays are in the settings of each card.","Hata kaydı":"Error log","bir sorunu bildirirken işe yarar":"useful when reporting a problem","Aç":"Open","Ayarlarda ara":"Search settings","Göster / gizle kısayolu":"Show / hide shortcut","Güncellemeler":"Updates","Şimdi denetle":"Check now","Ay":"Month","Hafta":"Week","Bugün":"Today","Uygulamalar ve oyunlar":"Apps and games","Görevler":"Tasks","Alışkanlıklar":"Habits","Ekle":"Add","Haberler":"News","Hava durumu yükleniyor…":"Loading weather…","Odak":"Focus","Döviz ve altın":"Currency and gold","Sistem":"System","Ekran süresi":"Screen time","Pano":"Clipboard","Temizle":"Clear","Ayarlar":"Settings","Görünüm":"Appearance","Kartlar":"Cards","Takvim":"Calendar","Genel ve bildirimler":"General and notifications","Hesaplar":"Accounts","Veri":"Data","Temel temalar":"Basic themes","Diğer temalar":"Other themes","Otomatik geçiş":"Automatic switch","gündüz ve gece için iki tema arasında kendiliğinden geçer":"switches between two themes for day and night","Kapalı":"Off","Gün ışığı":"Daylight","Gündüz / gece":"Day / night","otomatik geçişte kullanılan temalar":"themes used by the automatic switch","Cam görünüm":"Glass look","yalnızca açık temada: saydam, parlak yüzeyler":"light themes only: translucent, glossy surfaces","Vurgu rengi":"Accent color","düğmeler, çubuklar, anahtarlar ve odak çerçevesi":"buttons, bars, switches and the focus ring","Arka plan":"Background","kartların arkasında hareketli desen":"animated pattern behind the cards","Yok":"None","Işık":"Light","Kabarcık":"Bubbles","Şerit":"Ribbon","Geometri":"Geometry","Dalga":"Wave","Yıldız":"Stars","Animasyonlar":"Animations","Anahtarla kartı aç ya da kapat; kapatılan kart açılınca eski yerine döner. “Ayarlar” kartın kendi ayarlarını açar (kartta boş bir yere sağ tıklayarak da açılır).":"Turn a card on or off with the switch; a closed card returns to its old place when reopened. “Settings” opens the card's own settings (also by right-clicking an empty spot on the card)","Genel":"General","Uygulama simgeleri":"App icons","Küçük":"Small","Orta":"Medium","Büyük":"Large","Kart yerleşimi":"Card layout","kartları başlıklarından sürükleyerek yerlerini, aralarındaki boşluktan sürükleyerek boyutlarını değiştirebilirsin":"drag cards by their titles to move them, and the gaps between them to resize","Varsayılana dön":"Reset to default","Yerleşim yedekleri":"Layout backups","kartların yeri, boyutu ve açık/kapalı durumu; uygulamadan önceki hâl \"Önceki yerleşim\" olarak saklanır":"card places, sizes and open/closed state; the state before applying is kept as \"Previous layout\"","Kaydet":"Save","Uygula":"Apply","Sil":"Delete","Hava durumu şehri":"Weather city","Yer listeleri: GeoNames (CC BY 4.0)":"Place lists: GeoNames (CC BY 4.0)","Listeden seç":"Pick from list","İkinci saat":"Second clock","saat kartında; aynı saat dilimindeysen Türkiye gösterilir":"on the clock card; if you are in the same time zone, Turkey is shown","Çalışma süresi (dk)":"Work time (min)","Mola süresi (dk)":"Break time (min)","Günlük hedef (tur)":"Daily goal (rounds)","kart büyükken ilerlemesi görünür":"progress shows when the card is large","Etkinlik bildirimi":"Event notification","takvim etkinliğinden önce (süre: takvim kartının ayarlarında)":"before a calendar event (how long: in the calendar card settings)","Etkinlik görünümü":"Event look","Türe göre renk ve simge. Tek bir etkinliği değiştirmek için etkinliğe tıklayıp “Renk ve simge”yi seç.":"Color and icon by type. To change a single event, click it and choose “Color and icon”.","Gösterilen takvimler":"Calendars shown","Adın":"Your name","selamlarda sana adınla hitap edilir":"greetings use your name","Profil fotoğrafı":"Profile picture","yoksa adının baş harfi gösterilir":"your initial is shown if empty","Seç":"Choose","Kaldır":"Remove","PIN kilidi":"PIN lock","Windows açılınca başlat":"Start with Windows","tepside, pencere açılmadan başlar":"starts in the tray without opening the window","Göster / gizle":"Show / hide","her yerden":"from anywhere","Kapat düğmesi":"Close button","RYOCS tepside çalışmaya devam eder; çıkmak için simgeye sağ tıklayın":"RYOCS keeps running in the tray; right-click the icon to exit","Sabah özeti":"Morning summary","Ek Gmail hesapları":"Extra Gmail accounts","yalnızca mail; takvim ana Google hesabında kalır":"mail only; the calendar stays with the main Google account","Outlook kimliği":"Outlook ID","Gmail ekle":"Add Gmail","Outlook ekle":"Add Outlook","Outlook uygulama kaydı ve kurulum adımları":"Outlook app registration and setup steps","Kart yüksekliği":"Card height","kartlar boşluğu doldursun ya da içerikleri kadar olsun":"cards fill the free space or are as tall as their content","Boşluğu doldur":"Fill the space","İçeriği kadar":"Fit content","Haftalık özet":"Weekly summary","pazar 20:00'de bir kez; istediğin zaman Ctrl+F → özet":"once on Sunday at 20:00; any time with Ctrl+F → summary","günün ilk açılışında görevler, etkinlikler ve hava":"tasks, events and weather on the first open of the day","Kısayollar":"Shortcuts","Ctrl+F ara · Ctrl+N yeni öğe · Ctrl+, ayarlar · F5 yenile":"Ctrl+F search · Ctrl+N new item · Ctrl+, settings · F5 refresh","Göreve çift tık: düzenle · Sağ tık: menü · Alt+↑/↓: görevi taşı":"Task double-click: edit · Right-click: menu · Alt+↑/↓: move task","Notlarda Ctrl+Enter: yapılacak kutusu ekle / işaretle":"In notes Ctrl+Enter: add / tick a checkbox","Google Takvim":"Google Calendar","Kimlikler":"Credentials","Bağla":"Connect","Gelişmiş":"Advanced","kimlikleri config.json dosyasında elle düzenle":"edit the credentials in config.json by hand","Dosyayı aç":"Open file","Yedekten geri yükle":"Restore from backup","her gün otomatik, son 14 gün":"automatic every day, last 14 days","Yükle":"Load","OneDrive ile eşitle":"Sync with OneDrive","kapalı":"off","Çöz…":"Resolve…","Yedek klasörü":"Backup folder","Klasörü aç":"Open folder","Dışa / içe aktar":"Export / import","tüm veriler tek bir JSON dosyasında, şifresiz: güvenli bir yerde sakla":"all data in a single JSON file, not encrypted: keep it somewhere safe","Şifreleme":"Encryption","veriler bu Windows hesabına kilitli; Windows yeniden kurulursa yalnız dışa aktarılan dosya açılır":"the data is locked to this Windows account; after a Windows reinstall only an exported file opens","Parola…":"Password…","Dışa aktar":"Export","İçe aktar":"Import","Simge durumuna küçült":"Minimize","Önceki boyutuna getir":"Restore down","Kapat (tepside çalışmaya devam eder)":"Close (keeps running in the tray)","Yenile":"Refresh","Yenile (F5)":"Refresh (F5)","Profil":"Profile","Hızlı bağlantılar":"Quick links","Ara ya da komut yaz (Ctrl+F)":"Search or type a command (Ctrl+F)","Uygulamalar, görevler, notlar, etkinlikler, bağlantılar ve komutlar":"Apps, tasks, notes, events, links and commands","Ara":"Search","Ayarlar (Ctrl+,)":"Settings (Ctrl+,)","Saat":"Clock","Takvim görünümü":"Calendar view","Bugüne dön":"Back to today","Önceki":"Previous","Sonraki":"Next","Uygulama ekle":"Add app","Uygulama ya da oyun ekle":"Add an app or game","Uygulama ara…  Enter: ilkini aç":"Search apps…  Enter: open the first","Uygulama ara":"Search apps","Yapılacaklar ve alışkanlıklar":"Tasks and habits","Liste":"List","Süzgeci kaldır":"Remove filter","Liste seçenekleri":"List options","Yeni görev (Ctrl+N)":"New task (Ctrl+N)","Yeni görev":"New task","Hatırlatma zamanı ekle":"Add a reminder time","Hatırlatma zamanı":"Reminder time","Notlar":"Notes","Not listesi":"Note list","Aklındakini yaz…  Ctrl+Enter: yapılacak kutusu":"Write what's on your mind…  Ctrl+Enter: checkbox","Not":"Note","Haberleri yenile":"Refresh news","Haber kategorisi":"News category","Hava durumu":"Weather","Ses düzeyi":"Volume","Başlat":"Start","Sıfırla":"Reset","Mailleri yenile":"Refresh mail","Pano geçmişi":"Clipboard history","Geçmişi temizle":"Clear history","Ayar kategorileri":"Settings categories","Kapat":"Close","Kapat (Esc)":"Close (Esc)","Otomatik tema geçişi":"Automatic theme switch","Gündüz teması":"Day theme","Gece teması":"Night theme","Arka plan animasyonu":"Background animation","Uygulama simgelerinin boyutu":"App icon size","Kayıtlı yerleşim":"Saved layout","Etkinlikten önce bildir":"Notify before events","Ad":"Name","Kurulum adımları ve istemci kimliği":"Setup steps and client ID"},c=v=>{const t=v.trim();return T[t]?v.replace(t,SOZ[T[t]]??T[t]):v};
  for(const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),_=0;w.nextNode();)if(w.currentNode.nodeValue.trim())w.currentNode.nodeValue=c(w.currentNode.nodeValue);
  for(const e of document.querySelectorAll('[title],[aria-label],[placeholder],[alt]'))for(const k of ['title','aria-label','placeholder','alt'])if(e.hasAttribute(k))e.setAttribute(k,c(e.getAttribute(k)));}
// the window is shown at once (on hidden start Rust does not show it): the user sees the splash screen in the first frame
// title bar: background and text colour match the top edge of the theme
export function baslikRengi(){window.ipc?.postMessage(document.documentElement.dataset.theme==='dark'?'koyu':'acik')} // Windows menus and scrollbars follow the theme
export const acilisT=performance.now();baslikRengi();window.ipc?.postMessage('hazir');
// Title bar: drag on empty space, double-click to maximize; buttons minimize / maximize / close to tray
export const pencereKomut=k=>window.ipc?.postMessage(k);
// An open dialog (settings, details) makes the rest of the page unclickable; so the title bar keeps working,
// events are caught at window level, from the mouse position
export const basEl=document.getElementById('baslik'),icinde=(el,e)=>{const r=el.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<r.right&&e.clientY>=r.top&&e.clientY<r.bottom};
export const basDugme=e=>[...basEl.querySelectorAll('[data-p]')].find(b=>icinde(b,e));
export let basBasilan=null;
addEventListener('mousedown',e=>{
  if(e.button||!icinde(basEl,e)||kenarYon(e))return;
  e.preventDefault();e.stopPropagation(); // and the open dialog's "close on outside click" is not triggered either
  basBasilan=basDugme(e)||null;
  if(!basBasilan)pencereKomut(e.detail===2?'buyut':'surukle');
},true);
addEventListener('mouseup',e=>{const b=basBasilan;basBasilan=null;if(b&&basDugme(e)===b){e.stopPropagation();pencereKomut(b.dataset.p)}},true);
basEl.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b&&!e.detail)pencereKomut(b.dataset.p)}); // by keyboard (Enter/Space)
// Resizing from the edge (when not maximized): within 6 px of an edge the cursor changes and pressing lets Windows resize
export let pencereBuyuk=true;
export function pencereDurum(b){
  pencereBuyuk=b;const d=document.getElementById('pBuyut'),t=b?L('Önceki boyutuna getir','Restore down'):L('Ekranı kapla','Maximize');
  d.title=d.ariaLabel=t;d.querySelector('path').setAttribute('d',b?'M3.5 4.5h5v5h-5zM5 3h4.5v4.5':'M3 3h6v6H3z');
}
export const kenarYon=e=>{if(pencereBuyuk)return'';const k=8,y=(e.clientY<k?'n':e.clientY>=innerHeight-k?'s':'')+(e.clientX<k?'w':e.clientX>=innerWidth-k?'e':'');return y};
export const IMLEC={n:'ns-resize',s:'ns-resize',e:'ew-resize',w:'ew-resize',ne:'nesw-resize',sw:'nesw-resize',nw:'nwse-resize',se:'nwse-resize'};
addEventListener('mousemove',e=>{const y=kenarYon(e),h=document.documentElement;h.classList.toggle('kenar',!!y);if(y)h.style.setProperty('--imlec',IMLEC[y])},{passive:true});
addEventListener('mousedown',e=>{const y=!e.button&&kenarYon(e);if(y){e.preventDefault();e.stopPropagation();pencereKomut('boyut:'+y)}},true);
export const $=s=>document.querySelector(s), K=document.documentElement, C=['#8fb996','#e9a25b','#e8b4b8','#e6c35c'], iki=n=>String(n).padStart(2,'0');
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export async function api(p,b){
  // keepalive (finishes while the page closes) only for small bodies: Chromium rejects keepalive bodies over 64 KB
  const headers={'X-Ryocs':window.RYOCS_ANAHTAR||''}; // key from the app window (Rust); without it the server answers 403
  try{const s=b===undefined?null:JSON.stringify(b);return await (await fetch(p,s===null?{headers}:{method:'POST',headers,body:s,keepalive:s.length<30000})).json()}
  catch(e){return{durum:L('Sunucuya ulaşılamadı','Could not reach the server')}}
}
// Do not disturb: while a focus work round runs, notifications are held and arrive as one notification when the round ends or stops (kept in the cache: if the app closes, they arrive at the next start)
export let bekleyen=[];
export const bekSakla=()=>onbSakla();
// Calendar events and held notifications are cached for a fast start in RYOCS's DPAPI-encrypted onbellek.json, not in localStorage (plain text on disk)
// Weather (with the place and its coordinates), the last Spotify track and the user's name are kept there too.
export let onbT=0,havaO=null,spO=null,adO='';
export const onbSakla=()=>{onbT||=setTimeout(()=>{onbT=0;api('/api/onbellek',{ileri,tCache:[...tCache].slice(-6).map(([k,v])=>[k,v.r]),bekleyen:bekleyen.slice(-50),hava:havaO,sp:spO,ad:adO})},500)}; // at most one write per 0.5 s, with the state at that moment
export async function onbYukle(){
  const r=await api('/api/onbellek');const o=r.durum==='ok'&&r.veri||{};
  try{ // older versions kept these in localStorage (plain text on disk): moved once, then removed from there
    for(const k of ['ileri','tCache','bekleyen','hava','sp','ad'])if(localStorage[k]!==undefined){if(o[k]==null)o[k]=k==='ad'?localStorage[k]:JSON.parse(localStorage[k]);localStorage.removeItem(k)}
  }catch{}
  if(o.hava?.v)havaO=o.hava;
  if(o.sp?.veri){spO=o.sp;if(!spSon){const s=structuredClone(o.sp);s.veri.is_playing=false;spCiz(s)}} // the last track shows without waiting
  if(typeof o.ad==='string'&&!adO){adO=o.ad;const e=$('#acSelam');if(e&&adO)e.textContent=selamAd(selamYazi(new Date(),gunesO()),adO)} // splash greeting with the name
  if(Array.isArray(o.ileri))ileri=o.ileri;
  if(Array.isArray(o.tCache))for(const [k,v] of o.tCache)if(!tCache.has(k))tCache.set(k,{t:0,r:v});
  if(Array.isArray(o.bekleyen))bekleyen=[...o.bekleyen.filter(x=>typeof x==='string'),...bekleyen];
  if(r.durum==='ok')onbSakla();
}
export const bildir=(baslik,metin,metin2)=>odakSessiz()?(bekleyen.push(baslik+': '+metin),bekSakla(),Promise.resolve({durum:'ok'})):api('/api/notify',{baslik,metin,metin2});
export const bekleyenYazi=()=>{const b=bekleyen;bekleyen=[];bekSakla();return b.length>2?b.slice(0,2).join(' · ')+`${L(' ve ',' and ')}${b.length-2}${Ln(' bildirim daha',' more notifications',b.length-2,' more notification')}`:b.join(' · ')};
// UI errors are written to %APPDATA%\RYOCS\hata.log (at most 20 per session)
export let hataSay=0;
export const hataGonder=m=>{if(hataSay++<20)api('/api/log',{mesaj:String(m).slice(0,2000)})};
// the browser's harmless ResizeObserver notice is not an error: it filled most of hata.log and pushed real errors out
addEventListener('error',e=>/ResizeObserver loop/.test(e.message)||hataGonder(`${e.message} @ ${e.lineno}:${e.colno}`));
addEventListener('unhandledrejection',e=>hataGonder('promise: '+(e.reason?.stack||e.reason)));
export const animMs=ms=>K.dataset.anim==='off'?0:ms;
export const gunStr=d=>d.getFullYear()+'-'+iki(d.getMonth()+1)+'-'+iki(d.getDate());
export const saat24=d=>iki(d.getHours())+':'+iki(d.getMinutes()); // machine format (datetime-local, API times)
export const yerel=d=>gunStr(d)+'T'+saat24(d); // datetime-local format
export const offTarih=d=>{const o=-d.getTimezoneOffset(),a=Math.abs(o);return gunStr(d)+'T'+saat24(d)+':00'+(o<0?'-':'+')+iki(a/60|0)+':'+iki(a%60)}; // RFC 3339 with the local offset
// Shown times: 24 or 12 hours (S.ayar.saatBicim 'h24' | 'h12'; missing: the locale's habit, e.g. 12 h for en-US)
export const OTO12=(()=>{try{return/^h1[12]$/.test(new Intl.DateTimeFormat(LOC,{hour:'numeric'}).resolvedOptions().hourCycle)}catch{return false}})();
export const SAAT12=()=>{const b=A('saatBicim');return b==='h12'||(!b&&OTO12)};
export const ampm=h=>h<12?L('ÖÖ','AM'):L('ÖS','PM');
export const saatHM=(h,m)=>SAAT12()?`${h%12||12}:${iki(m)} ${ampm(h)}`:iki(h)+':'+iki(m);
export const saat=d=>saatHM(d.getHours(),d.getMinutes());
export const saatS=s=>saatHM(+s.slice(0,2),+s.slice(3,5)); // "HH:MM" text (weather times are in the city's own zone)
export const kisaTarih=d=>d.toLocaleDateString(LOC,{day:'numeric',month:'short'})+' '+saat(d);
// UI icons (all on the same 24-unit grid, not text characters)
export const SVG=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const IKON={kapat:'M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6z',arti:'M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z',
  tekrar:'M17 3.5 21 7.5l-4 4V8.5H8.5A3.5 3.5 0 0 0 5 12H3a5.5 5.5 0 0 1 5.5-5.5H17zM7 20.5l-4-4 4-4v3h8.5A3.5 3.5 0 0 0 19 12h2a5.5 5.5 0 0 1-5.5 5.5H7z'};
export const P=[{ad:'Normal',c:'#8fb996'},{ad:L('Önemli','Important'),c:'#e6c35c'},{ad:L('Acil','Urgent'),c:'#e9a25b'}];
export const TEK={'':L('Tekrar yok','No repeat'),gun:L('Her gün','Every day'),isgunu:L('Hafta içi her gün','Every weekday'),hafta:L('Her hafta','Every week'),ay:L('Her ay','Every month')};
export const GUNK=[L('Paz','Sun'),L('Pzt','Mon'),L('Sal','Tue'),L('Çar','Wed'),L('Per','Thu'),L('Cum','Fri'),L('Cmt','Sat')]; // getDay order
export const tekGun=tek=>/^g:[0-6](,[0-6])*$/.test(tek||'')?tek.slice(2).split(',').map(Number):null;
export const tekAd=tek=>{const g=tekGun(tek);return g?L('Her ','Every ')+[1,2,3,4,5,6,0].filter(x=>g.includes(x)).map(x=>GUNK[x]).join(', '):TEK[tek]||''};
// "Mon, wed fri" → 'g:1,3,5'; unknown words are ignored, '' if no day
export const tekCoz=m=>{const g=[...new Set(String(m).toLocaleLowerCase(LOC).split(/[\s,;]+/).map(w=>w.startsWith('pazart')?1:w.startsWith('cumart')?6:GUNK.findIndex(k=>w.length>=3&&w.startsWith(k.toLocaleLowerCase(LOC)))).filter(x=>x>=0))].sort();return g.length?'g:'+g.join(','):''};
// Shared "connect" state of service cards; if the status is not ok, fills the card and returns true.
// Offline: a plain message; cards marked .ag refresh by themselves when the connection is back (polling below)
export const AG_YOK='No internet connection';
export const tekrarB=()=>L('<button class="btn k" onclick="hepsi()">Tekrar dene</button>','<button class="btn k" onclick="hepsi()">Try again</button>');
export const agYok=()=>L('<p class="m ag">İnternet bağlantısı yok. Bağlantı gelince kendiliğinden yenilenecek.</p>','<p class="m ag">No internet connection. It will refresh automatically when the connection is back.</p>');
export function baglan(el,r,ad,p){
  if(r.durum==='ok')return false;
  el.innerHTML=r.durum==='kimlik_yok'
    ?`<div><p class="m">${ad}${L(' henüz bağlanmadı. Bir kerelik kurulum birkaç dakika sürer.</p><button class="btn ana" onclick="kurulum(\'',' is not connected yet. The one-time setup takes a few minutes.</p><button class="btn ana" onclick="kurulum(\'')}${p}${L('\')">Bağla</button></div>','\')">Connect</button></div>')}`
    :r.durum==='bagli_degil'
    ?`<div><p class="m">${ad}${L(' bağlantısı yok ya da süresi doldu.</p><button class="btn ana" onclick="bagla(\'',' connection is missing or has expired.</p><button class="btn ana" onclick="bagla(\'')}${p}${L('\')">Yeniden bağla</button></div>','\')">Reconnect</button></div>')}`
    :r.durum===AG_YOK?agYok():`<div><p class="m">${esc(String(r.durum).slice(0,300))}</p>${tekrarB()}</div>`;
  return true;
}

// Toast bar (with one optional action: "Undo")
export let tostT;
export function tost(metin,eylem,fn){
  const t=$('#tost');clearTimeout(tostT);
  t.innerHTML=`<span>${esc(metin)}</span>`+(eylem?`<button>${eylem}</button>`:'');
  if(eylem)t.lastChild.onclick=()=>{t.hidePopover();fn()};
  t.hidePopover();t.showPopover(); // show again: stay above an open dialog too
  tostT=setTimeout(()=>t.hidePopover(),6000);
}

// Popup menu: og = [name, function, class] | [name, [items]] (one-level submenu) | 'Header' | null (separator) | 0 (skip)
// When the button that opened the menu is pressed again, light dismiss closes the menu; the following click must not reopen it
export let basilan=null;
addEventListener('pointerdown',e=>{
  basilan=e.target.closest('button');const m=$('#menu');
  if(basilan&&basilan===m.sahip&&m.matches(':popover-open')){m.kapanan=basilan;m.kapanT=performance.now()} // the toggle event comes after the click, it is marked here
},true);
export const menuHtml=l=>l.map(o=>o===null?'<hr>':typeof o==='string'?`<div class="mBas" role="presentation">${esc(o)}</div>`
  :Array.isArray(o[1])?`<button role="menuitem" aria-haspopup="menu" aria-expanded="false">${esc(o[0])}</button>`
  :`<button role="${o[2]==='sec'?'menuitemradio" aria-checked="true':'menuitem'}" class="${o[2]||''}">${esc(o[0])}</button>`).join('');
// buttons come in the same order as the item entries; headers and separators have no button
export const menuBagla=(k,l)=>{const it=l.filter(Array.isArray);k.querySelectorAll(':scope>button').forEach((b,i)=>b._o=it[i])};
export function altKapat(){const m=$('#menu');clearTimeout(m.hT);const a=m.querySelector('.altMenu');
  if(a?.contains(document.activeElement))m.querySelector('[aria-expanded=true]')?.focus(); // else focus falls to body
  a?.remove();for(const b of m.querySelectorAll('[aria-expanded]'))b.setAttribute('aria-expanded','false')}
export function altAc(b,odak){
  const m=$('#menu');altKapat();b.setAttribute('aria-expanded','true');
  const a=document.createElement('div');a.className='altMenu';a.setAttribute('role','menu');a.innerHTML=menuHtml(b._o[1]);
  menuBagla(a,b._o[1]);m.append(a);
  // absolute inside #menu (a fixed child would be offset by the skin's backdrop-filter); measured after insert
  const mr=m.getBoundingClientRect(),br=b.getBoundingClientRect(),w=a.offsetWidth,h=a.offsetHeight;
  let x=br.right;if(x+w>innerWidth-8)x=Math.max(8,br.left-w);
  a.style.left=x-mr.left+'px';a.style.top=Math.max(8,Math.min(br.top-6,innerHeight-8-h))-mr.top+'px';
  if(odak)a.querySelector('button')?.focus();
}
export function menu(x,y,og){
  const m=$('#menu');
  if(basilan&&basilan===m.kapanan&&performance.now()-m.kapanT<500){m.kapanan=null;return}
  m.sahip=basilan;
  // drop headers with nothing under them, then leading/trailing/double separators
  og=og.filter(o=>o!==0);og=og.filter((o,i)=>typeof o!=='string'||Array.isArray(og[i+1]));
  og=og.filter((o,i)=>o!==null||(i>0&&og[i-1]!==null));while(og.at(-1)===null)og.pop();
  m.og=og; // the menu last shown (tests read it)
  clearTimeout(m.hT);m.innerHTML=menuHtml(og);menuBagla(m,og);
  m.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(Array.isArray(b._o[1]))return altAc(b,1);m.hidePopover();b._o[1]()};
  m.hidePopover();m.showPopover();
  m.style.left=Math.max(8,Math.min(x,innerWidth-m.offsetWidth-8))+'px';
  m.style.top=Math.max(8,Math.min(y,innerHeight-m.offsetHeight-8))+'px';
  m.querySelector('button')?.focus();
}
// hover opens/switches a submenu after a delay, so the pointer can cross other buttons on the way to it
$('#menu').addEventListener('mouseover',e=>{
  const m=$('#menu');clearTimeout(m.hT);
  const b=e.target.closest('button');if(!b||b.closest('.altMenu')||e.target.closest('.altMenu'))return;
  if(b.getAttribute('aria-expanded')==='true')return;
  m.hT=setTimeout(()=>Array.isArray(b._o[1])?altAc(b):altKapat(),250);
});
$('#menu').onkeydown=e=>{
  const m=$('#menu'),f=document.activeElement,a=f.closest('.altMenu');
  if(e.key==='ArrowRight'&&Array.isArray(f._o?.[1])){e.preventDefault();return altAc(f,1)}
  // Escape closes only the submenu whenever one is open (it may have been opened by hover)
  if(m.querySelector('.altMenu')&&(e.key==='Escape'||(a&&e.key==='ArrowLeft'))){e.preventDefault();const s=m.querySelector('[aria-expanded=true]');altKapat();return s.focus()}
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;e.preventDefault();
  const b=[...(a||m).querySelectorAll(':scope>button')],i=b.indexOf(f);
  b[(i+(e.key==='ArrowUp'?-1:1)+b.length)%b.length].focus();
};

// Dialogs: animated close; Esc and outside click close them
export let kilitli=false;
export const ac=d=>{if(kilitli)return;if(!d.open){d.classList.remove('kapan');d.showModal()}};
export function kapat(d,v=''){
  if(!d.open||d.classList.contains('kapan')||d.id==='kilit')return;
  // the browser's 'close' event waits for the next frame; the result is reported directly from here
  d.classList.add('kapan');setTimeout(()=>{d.classList.remove('kapan');d.close();d.bitti?.(v)},animMs(150));
}
for(const d of document.querySelectorAll('dialog')){
  d.addEventListener('cancel',e=>{e.preventDefault();kapat(d)});
  d.addEventListener('mousedown',e=>{if(e.target===d)kapat(d)}); // mousedown: a drag that leaves the dialog while selecting text must not close it
  d.addEventListener('click',e=>{if(e.target.closest('[data-kapat]'))kapat(d)});
}
export function pencere(html,genis,d=$('#sor')){d.bitti=null;clearInterval(d.yokla);d.classList.toggle('genis',!!genis);d.innerHTML=html;ac(d);return d}
// Small form dialog; returns an array of values or (if cancelled) null. With no fields it is a confirm dialog.
export function sor(baslik,alanlar,tamam=L('Kaydet','Save'),metin='',tehlike=false,dlg){
  const d=pencere(`<form class="ic"><h1>${baslik}</h1>${metin?`<p class="m">${esc(metin)}</p>`:''}`
    +alanlar.map((a,i)=>`<label>${a.ad}${a.secenek
      ?`<select class="in" name="a${i}">${Object.entries(a.secenek).map(([k,v])=>`<option value="${k}"${k===String(a.v??'')?' selected':''}>${esc(v)}</option>`).join('')}</select>`
      :`<input class="in" name="a${i}" type="${a.tip==='pin'?'password':a.tip||'text'}" value="${esc(a.v)}" placeholder="${a.ipucu||''}"${a.zorunlu?' required':''}${a.tip==='pin'?' inputmode="numeric" maxlength="8" autocomplete="off"':' maxlength="300"'}>`}</label>`).join('')
    +`${L('<div class="db"><button class="btn" type="button" data-kapat>Vazgeç</button><button class="btn ','<div class="db"><button class="btn" type="button" data-kapat>Cancel</button><button class="btn ')}${tehlike?'tehb':'ana'}">${tamam}</button></div></form>`,false,dlg);
  d.firstChild.onsubmit=e=>{e.preventDefault();kapat(d,'ok')};
  const ilk=d.querySelector('input,select');if(ilk){ilk.focus();ilk.select?.()}else d.querySelector('.db button:last-child').focus();
  return new Promise(c=>d.bitti=v=>c(v==='ok'?alanlar.map((_,i)=>d.querySelector(`[name=a${i}]`).value.trim()):null));
}

// Saat
export let ilkTik=true,sonGun=gunStr(new Date()),sonDk=-1;
// Hidden window (in the tray, set by Rust through gizlendi(), or minimized): reminders, timers and the focus round keep running,
// but nothing is redrawn every second and Spotify / news / mail / system / clipboard are not polled.
export let gorunmez=false;
export const gizliMi=()=>gorunmez||document.hidden;
// Idle: no mouse or keyboard input for 5 minutes also pauses the moving background and the Spotify bars (the next input resumes them)
export const BOSTA_MS=3e5;export let sonGirdi=Date.now(),bosta=false;
export const uykuYaz=()=>K.classList.toggle('uyku',gorunmez||bosta||!document.hasFocus());
export const girdi=()=>{sonGirdi=Date.now();if(bosta){bosta=false;uykuYaz()}};
export const bostaDenetle=()=>{const b=!gorunmez&&Date.now()-sonGirdi>=BOSTA_MS;if(b!==bosta){bosta=b;uykuYaz()}};
for(const o of ['pointermove','pointerdown','keydown','wheel'])addEventListener(o,girdi,{passive:true,capture:true});
setInterval(bostaDenetle,3e4);
addEventListener('blur',uykuYaz);addEventListener('focus',girdi);addEventListener('focus',uykuYaz);
export function gizlendi(g){gorunmez=g;if(g)arkaYenile();if(!g){sonGirdi=Date.now();bosta=false}uykuYaz();if(!g&&S){ustSon='';sonDk=-1;tick();saatEk();takvimEk();notBilgi();hbIsle(haberK());haberCiz();spotify();haber();mail();sistem();pano()}}
export function tick(){
  const d=new Date(),sn=d.getHours()*3600+d.getMinutes()*60+d.getSeconds();
  if(gunStr(d)!==sonGun){sonGun=gunStr(d);if(S){ciz();odakIstat()}takvim()} // midnight: refresh everything tied to "today"
  odakCiz();serbestCiz();alarmBak(d); // these also finish rounds, timers and alarms (in the tray too)
  if(gizliMi())return;
  // angles always increase during the day: the hand does not wind back at 59→0 (first draw and midnight without animation)
  $('.dial').classList.toggle('canli',!ilkTik&&sn>0);ilkTik=false;
  $('#hh').style.transform=`rotate(${sn/120}deg)`;
  $('#mh').style.transform=`rotate(${sn/10}deg)`;
  $('#sh').style.transform=`rotate(${sn*6}deg)`;
  // text is written only when it changes: rewriting the same text every second still costs a style and layout pass
  metinYaz('#gun',d.toLocaleDateString(LOC,{weekday:'long'}));
  metinYaz('#tarih',d.toLocaleDateString(LOC,{day:'2-digit',month:'2-digit'})); // 21.11 / 21/11 / 11/21: the locale's order
  metinYaz('#saat',saat(d));
  if($('.dial').dataset.m==='dijital')$('#dijital').innerHTML=(SAAT12()?(d.getHours()%12||12)+':'+iki(d.getMinutes()):saat24(d))+'<small>'+iki(d.getSeconds())+(SAAT12()?' '+ampm(d.getHours()):'')+'</small>';
  metinYaz('#selam',selamAd(selamYazi(d,havaV?.daily),A('ad')));
  spIlerle();ustCiz();
  // a new minute, not second 0: the 1 s timer drifts and is slowed down behind other windows, so second 0 is often skipped
  const yeniDk=Math.floor(d/6e4)!==sonDk;sonDk=Math.floor(d/6e4);
  if(yeniDk||!$('#saatEk')._h){saatEk();takvimEk();alarmBilgi();if(S){notBilgi();haberCiz()}} // once a minute: card extras, news times
  if(yeniDk&&S?.tema==='gunes'&&temaHedef()!==K.dataset.palet)temaGecis(); // theme switch at sunrise/sunset (applied on showing too, through tick)
}
export const metinYaz=(sec,t)=>{const e=$(sec);if(e&&e.textContent!==t)e.textContent=t};
// Alarms: S.alarmlar = [{s:'HH:MM', ad, tekrar (every day), acik}]. Checked once per minute from tick, also in the tray;
// a one-time alarm turns itself off after it rings. Comes through do-not-disturb (the user set it, like the free timer).
export const alarmGecerli=x=>x&&typeof x.ad==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x.s);
export const alarmlar=()=>(Array.isArray(S?.alarmlar)?S.alarmlar:[]).filter(alarmGecerli);
// Every minute since the last check is looked at: after the PC slept through 07:30, the alarm rings on waking, marked as missed.
// A gap over 3 hours (a night off) rings nothing late. The clock moving back (time change) rings nothing twice.
export let alarmSon=0;
export function alarmBak(d){
  if(!S)return;const su=Math.floor(+d/6e4)*6e4;if(su<=alarmSon)return;
  const once=alarmSon;alarmSon=su;
  if(!once)return; // the minute RYOCS starts in does not ring (an alarm for "now" would ring at every start)
  let degisti=false;
  for(let t=su-once>3*36e5?su:once+6e4;t<=su;t+=6e4){const hm=saat24(new Date(t)),gec=t<su;
    for(const a of alarmlar())if(a.acik!==false&&a.s===hm){const ad=a.ad||L('Alarm','Alarm');
      api('/api/notify',{baslik:L('Alarm','Alarm')+' · '+saatS(hm),metin:ad+(gec?L(' (kaçırıldı: bilgisayar uykudaydı)',' (missed: the PC was asleep)'):'')});tost('⏰ '+ad);
      if(!a.tekrar){a.acik=false;degisti=true}}}
  if(degisti){kaydet();alarmBilgi()}
}
// next active alarm under the time, e.g. "⏰ 07:30"
export function alarmBilgi(){
  const n=saat24(new Date()),l=alarmlar().filter(a=>a.acik!==false).map(a=>a.s).sort(),s=l.find(x=>x>n)||l[0],e=$('#sAlarm');
  e.hidden=!s;e.textContent=s?'⏰ '+saatS(s):'';e.title=L('Sonraki alarm · tıkla: alarmlar','Next alarm · click: alarms');e.ariaLabel=s?L('Sonraki alarm ','Next alarm ')+saatS(s):L('Alarmlar','Alarms');
}
export function alarmPencere(){
  const l=alarmlar().sort((a,b)=>a.s<b.s?-1:1);
  const sat=a=>{const i=S.alarmlar.indexOf(a);return `<div class="ar"><span>${saatS(a.s)} · ${esc(a.ad||L('Alarm','Alarm'))}<small>${a.tekrar?L('her gün','every day'):L('bir kez','once')}</small></span><div class="grp"><button class="sw" role="switch" data-aa="${i}" aria-checked="${a.acik!==false}" aria-label="${saatS(a.s)} ${esc(a.ad||L('Alarm','Alarm'))}"></button><button class="btn k" data-ad="${i}">${L('Düzenle','Edit')}</button><button class="btn k tehb" data-as="${i}">${L('Sil','Delete')}</button></div></div>`};
  const d=pencere(`<div class="ic"><div class="dh"><h1>${L('Alarmlar','Alarms')}</h1><button class="rb" data-kapat aria-label="${L('Kapat','Close')}" title="${L('Kapat (Esc)','Close (Esc)')}">${SVG(IKON.kapat)}</button></div>`
    +(l.map(sat).join('')||`<p class="m">${L('Henüz alarm yok. RYOCS açıkken (tepside de) çalar.','No alarms yet. They ring while RYOCS is running (in the tray too).')}</p>`)
    +`<div class="db"><button class="btn ana" data-ae>${SVG(IKON.arti)}${L('Alarm ekle','Add alarm')}</button></div></div>`);
  d.onclick=async e=>{
    const b=e.target.closest('[data-aa],[data-ad],[data-as],[data-ae]');if(!b)return;
    if(b.dataset.aa!==undefined){const a=S.alarmlar[+b.dataset.aa];a.acik=a.acik===false;kaydet();alarmBilgi();return alarmPencere()}
    if(b.dataset.as!==undefined){const [x]=S.alarmlar.splice(+b.dataset.as,1);kaydet();alarmBilgi();alarmPencere();
      return tost(L('Alarm silindi','Alarm deleted'),L('Geri al','Undo'),()=>{S.alarmlar.push(x);kaydet();alarmBilgi()})}
    const x=b.dataset.ad!==undefined?S.alarmlar[+b.dataset.ad]:null;
    const v=await sor(x?L('Alarmı düzenle','Edit alarm'):L('Alarm ekle','Add alarm'),[{ad:L('Saat','Time'),tip:'time',v:x?.s||'',zorunlu:1},{ad:L('Ad','Name'),v:x?.ad||'',ipucu:L('ör. Kalk','e.g. Wake up')},{ad:L('Tekrar','Repeat'),secenek:{'':L('Bir kez','Once'),her:L('Her gün','Every day')},v:x?.tekrar?'her':''}]);
    if(v&&alarmGecerli({ad:'',s:v[0]})){const y={s:v[0],ad:String(v[1]||'').slice(0,60),tekrar:v[2]==='her',acik:true};if(!Array.isArray(S.alarmlar))S.alarmlar=[];x?Object.assign(x,y):S.alarmlar.push(y);kaydet();alarmBilgi()}
    alarmPencere();
  };
}
// Clock styles: dial marks are drawn by setting; chosen by right-clicking the clock card
export const ROMEN=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
export const SAAT_MOD={sade:L('Sade','Plain'),cizgi:L('Dakika çizgili','Minute ticks'),nokta:L('Noktalı','Dots'),rakam:L('Rakamlı','Numbers'),klasik:L('Klasik (rakam + çizgi)','Classic (numbers + ticks)'),dort:L('Dört rakam','Four numbers'),romen:L('Romen rakamlı','Roman numerals'),romenDort:L('Dört Romen rakamı','Four Roman numerals'),minimal:'Minimal',dijital:L('Dijital','Digital'),
  krom:L('Krom','Chrome'),gece:L('Gece','Night'),ahsap:L('Ahşap','Wood'),cicek:L('Çiçek','Flower'),istasyon:L('İstasyon','Station'),cam:L('Cam','Glass'),gumus:L('Gümüş','Silver')};
export const SAAT_W7=new Set(['krom','gece','ahsap','cicek','istasyon','cam','gumus']);
// Win7-style dial bodies; gradient ids are prefixed per model so redraws never clash
export function saatW7(m){
  const P=(dk,r)=>[50+r*Math.sin(dk*Math.PI/30),50-r*Math.cos(dk*Math.PI/30)],g=n=>`saatG-${m}-${n}`;
  const ln=(dk,r1,r2,w,c)=>{const[a,b]=P(dk,r1),[x,y]=P(dk,r2);return `<line x1="${a}" y1="${b}" x2="${x}" y2="${y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`};
  const T=(i,t,r,c,fs,ff)=>{const[x,y]=P(i*5,r);return `<text x="${x}" y="${y}" fill="${c}" font-size="${fs}" font-family="${ff}" text-anchor="middle" dominant-baseline="central">${t}</text>`};
  const on2=[...Array(12).keys()],alt=[...Array(60).keys()];
  return {
krom:`<defs><linearGradient id="${g(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f4f4"/><stop offset=".5" stop-color="#9a9a9a"/><stop offset="1" stop-color="#e2e2e2"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="url(#${g(1)})"/><circle cx="50" cy="50" r="42" fill="#fff" stroke="#777" stroke-width=".6"/>`+alt.map(i=>ln(i,i%5?39:36,40.5,i%5?.4:1.4,'#333')).join('')+on2.map(i=>T(i,i||12,30,'#222',7,'Segoe UI')).join(''),
gece:`<circle cx="50" cy="50" r="48" fill="#2b2b2b"/><circle cx="50" cy="50" r="44" fill="#0d0d0d"/>`+on2.map(i=>T(i,i||12,35,'#eee',8,'Segoe UI')).join('')+alt.filter(i=>i%5).map(i=>ln(i,41,42.5,.5,'#777')).join(''),
ahsap:`<defs><radialGradient id="${g(1)}"><stop offset=".7" stop-color="#7a4a26"/><stop offset="1" stop-color="#4a2a12"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#${g(1)})"/><circle cx="50" cy="50" r="38" fill="#f3e6c8" stroke="#c9a15a" stroke-width="1.5"/>`+on2.map(i=>T(i,ROMEN[i],30,'#5a3a1a',6,'Georgia')).join(''),
cicek:`<circle cx="50" cy="50" r="48" fill="#fff6ea" stroke="#e7c9a0" stroke-width="1.5"/>`+[...Array(14).keys()].map(i=>`<ellipse cx="50" cy="31" rx="5" ry="13" fill="#fff" stroke="#f1d8b5" stroke-width=".6" transform="rotate(${i*360/14} 50 50)"/>`).join('')+`<circle cx="50" cy="50" r="7" fill="#f6c343"/>`+on2.map(i=>T(i,i||12,41.5,'#9a6a3a',6.5,'Segoe UI')).join(''),
istasyon:`<circle cx="50" cy="50" r="48" fill="#1c1c1c"/><circle cx="50" cy="50" r="44" fill="#fafafa"/>`+alt.map(i=>ln(i,i%5?40:36,42,i%5?.6:2.2,'#000')).join('')+on2.map(i=>T(i,i||12,28,'#000',9,'Arial Black')).join(''),
cam:`<circle cx="50" cy="50" r="47" fill="#b9dcf7" stroke="#fff" stroke-width="2"/><circle cx="50" cy="50" r="44" fill="none" stroke="#6fa9d8" stroke-width=".8"/>`+on2.map(i=>ln(i*5,36,41,i%3?1:2.2,'#1f4e75')).join('')+`<path d="M8 50 A42 42 0 0 1 92 50 Q50 34 8 50Z" fill="#fff" opacity=".45"/>`,
gumus:`<defs><linearGradient id="${g(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdfdfd"/><stop offset=".45" stop-color="#b9bec2"/><stop offset=".55" stop-color="#9aa0a5"/><stop offset="1" stop-color="#e9ecee"/></linearGradient><radialGradient id="${g(2)}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#e8ecef"/><stop offset="1" stop-color="#cfd5da"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#${g(1)})"/><circle cx="50" cy="50" r="43" fill="url(#${g(2)})" stroke="#8f979d" stroke-width=".5"/>`+alt.filter(i=>i%5).map(i=>{const[x,y]=P(i,40);return `<circle cx="${x}" cy="${y}" r=".55" fill="#7c8a93"/>`}).join('')+on2.map(i=>ln(i*5,33,40,1.6,'#3f5664')).join('')+`<path d="M12 44 A39 39 0 0 1 88 30 L 20 68 Z" fill="#fff" opacity=".35"/>`}[m];
}
export function saatYuz(){
  const m=SAAT_MOD[A('saatModel')]?A('saatModel'):'sade',nok=(dk,r)=>[50+r*Math.sin(dk*Math.PI/30),50-r*Math.cos(dk*Math.PI/30)].map(v=>v.toFixed(2)); // dk: 0-59
  const yazi=(i,t,r=37)=>{const[x,y]=nok(i*5,r);return `<text x="${x}" y="${y}">${t}</text>`};
  const cizgi=(i,r1,r2,k)=>{const[a,b]=nok(i,r1),[c,d]=nok(i,r2);return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke-width="${k}"/>`};
  const on2=[...Array(12).keys()],dort=[0,3,6,9];let h='';
  if(m==='sade')h='<path d="M50 9v5M50 86v5M9 50h5M86 50h5" stroke-width="1"/>';
  else if(m==='cizgi')for(let i=0;i<60;i++)h+=i%5?cizgi(i,42,44.5,.5):cizgi(i,38,44.5,1.6);
  else if(m==='nokta')h=on2.map(i=>{const[x,y]=nok(i*5,41);return `<circle cx="${x}" cy="${y}" r="${i%3?1:2}"/>`}).join('');
  else if(m==='rakam')h=on2.map(i=>yazi(i,i||12)).join('');
  else if(m==='klasik'){for(let i=0;i<60;i++)h+=cizgi(i,i%5?43:41,45,i%5?.4:1.2);h+=on2.map(i=>yazi(i,i||12,34)).join('')}
  else if(m==='dort')h=on2.map(i=>dort.includes(i)?yazi(i,i||12):cizgi(i*5,40,43,1)).join('');
  else if(m==='romen')h=on2.map(i=>yazi(i,ROMEN[i])).join('');
  else if(m==='romenDort')h=on2.map(i=>dort.includes(i)?yazi(i,ROMEN[i]):`<circle cx="${nok(i*5,39)[0]}" cy="${nok(i*5,39)[1]}" r=".9"/>`).join('');
  const w7=SAAT_W7.has(m),y=$('#yuz');y.innerHTML=w7?saatW7(m):h;y.setAttribute('class',w7?'':'tk'+(m.startsWith('romen')?' romen':''));
  const d=$('.dial');d.dataset.m=m;d.classList.toggle('w7',w7);d.classList.toggle('saniyesiz',A('saniye')===false);
}
// Shared "Card" section: settings, resize, close (empty-space menu inline, item menus as a submenu)
export const kartMenuOgeleri=k=>[[KART_AD[k]+L(' ayarları…',' settings…'),()=>kartAyar(k)],[L('Kartı büyüt','Enlarge card'),()=>kartBoyDeg(k,1.25)],[L('Kartı küçült','Shrink card'),()=>kartBoyDeg(k,.8)],
  A('kartBoy')?.[k]||A('kartMin')?.[k]?[L('Boyutu sıfırla','Reset size'),()=>kartBoyDeg(k,0)]:0,[L('Kartı kapat','Close card'),()=>kartAc(k,false)]];
export const kartAltMenu=k=>[L('Kart','Card'),kartMenuOgeleri(k)];
// A titled group of items: 2+ get a header, a lone item only a separator, none nothing (falsy entries are dropped)
export const grup=(b,...o)=>{o=o.filter(Boolean);return o.length>1?[null,b,...o]:o.length?[null,...o]:[]};
export function saatMenu(x,y){
  const m=SAAT_MOD[A('saatModel')]?A('saatModel'):'sade',sec=(k,v)=>()=>{S.ayar[k]=v;saatYuz();tick();kaydet()},
    mod=([k,ad])=>[ad,sec('saatModel',k),k===m?'sec':''],ml=Object.entries(SAAT_MOD);
  menu(x,y,[L('Görünüm','View'),[L('Model','Style'),[L('Sade modeller','Plain styles'),...ml.filter(e=>!SAAT_W7.has(e[0])).map(mod),L('Win7 kadranları','Win7 dials'),...ml.filter(e=>SAAT_W7.has(e[0])).map(mod)]],
    [A('saniye')===false?L('Saniye kolunu göster','Show second hand'):L('Saniye kolunu gizle','Hide second hand'),sec('saniye',A('saniye')===false)],
    L('Araçlar','Tools'),[L('Alarmlar…','Alarms…'),alarmPencere],[L('Geri sayımlar…','Countdowns…'),sayimPencere],
    SY?[L('Sayacı iptal et','Cancel timer'),()=>{SY=null;sySakla();serbestCiz()}]:[L('Sayaç başlat…','Start a timer…'),sayacBaslat],
    KR?[L('Kronometreyi durdur','Stop the stopwatch'),krDurdur]:[L('Kronometre başlat','Start the stopwatch'),krBaslat],
    L('Kart','Card'),...kartMenuOgeleri('saat')]);
}
// Countdown list: local dates in data.json (S.sayimlar); special days from the calendar appear next to them read-only.
export let sayimTk=[];
export const sayimGecerli=x=>x&&typeof x.ad==='string'&&/^\d{4}-\d\d-\d\d$/.test(x.t);
export const sayimSirali=()=>(Array.isArray(S?.sayimlar)?S.sayimlar:[]).filter(sayimGecerli).sort((a,b)=>a.t<b.t?-1:a.t>b.t?1:0);
export const sayimYazi=(t,bugun)=>{const f=Math.round((new Date(t+'T00:00')-new Date(bugun+'T00:00'))/864e5);return f===0?L('Bugün','Today'):f===1?L('Yarın','Tomorrow'):f>0?f+Ln(' gün',' days',f,' day'):f===-1?L('Dün','Yesterday'):-f+Ln(' gün önce',' days ago',-f,' day ago')};
export function sayimPencere(){
  const bugun=gunStr(new Date()),l=sayimSirali(),uz=t=>new Date(t+'T00:00').toLocaleDateString(LOC,{day:'numeric',month:'long',year:'numeric'});
  const sat=(x,i)=>`<div class="ar"${x.t<bugun?' style="opacity:.55"':''}><span>${esc(x.ad)}<small>${uz(x.t)}${i<0?L(' · takvimden',' · from calendar'):''}</small></span><div class="grp"><b>${sayimYazi(x.t,bugun)}</b>`
    +(i<0?'':`<button class="btn k" data-sd="${i}${L('">Düzenle</button><button class="btn k tehb" data-ss="','">Edit</button><button class="btn k tehb" data-ss="')}${i}${L('">Sil</button>','">Delete</button>')}`)+'</div></div>';
  // upcoming ones nearest first, past ones dimmed at the bottom; a past date stays until deleted
  const sirali=[...l.map(x=>[x,S.sayimlar.indexOf(x)]),...sayimTk.map(x=>[x,-1])].sort((a,b)=>(a[0].t<bugun)-(b[0].t<bugun)||(a[0].t<bugun?(a[0].t<b[0].t?1:-1):(a[0].t<b[0].t?-1:1)));
  const d=pencere(`${L('<div class="ic"><div class="dh"><h1>Geri sayımlar</h1><button class="rb" data-kapat aria-label="Kapat" title="Kapat (Esc)">','<div class="ic"><div class="dh"><h1>Countdowns</h1><button class="rb" data-kapat aria-label="Close" title="Close (Esc)">')}${SVG(IKON.kapat)}</button></div>`
    +(sirali.map(([x,i])=>sat(x,i)).join('')||L('<p class="m">Henüz geri sayım yok. Sınav, tatil ya da teslim tarihi ekleyebilirsin.</p>','<p class="m">No countdowns yet. Add an exam, a holiday or a deadline.</p>'))
    +`<div class="db"><button class="btn ana" data-se>${SVG(IKON.arti)}${L('Tarih ekle</button></div></div>','Add date</button></div></div>')}`);
  d.onclick=async e=>{
    const b=e.target.closest('[data-sd],[data-ss],[data-se]');if(!b)return;
    if(b.dataset.ss!==undefined){const [x]=S.sayimlar.splice(+b.dataset.ss,1);kaydet();ustSon='';ustCiz();sayimPencere();
      return tost(L('Geri sayım silindi','Countdown deleted'),L('Geri al','Undo'),()=>{S.sayimlar.push(x);kaydet();ustSon='';ustCiz()})}
    const x=b.dataset.sd!==undefined?S.sayimlar[+b.dataset.sd]:null;
    const v=await sor(x?L('Geri sayımı düzenle','Edit countdown'):L('Geri sayım ekle','Add countdown'),[{ad:L('Ad','Name'),v:x?.ad||'',zorunlu:1},{ad:L('Tarih','Date'),tip:'date',v:x?.t||'',zorunlu:1}]);
    if(v&&v[0]&&sayimGecerli({ad:v[0],t:v[1]})){const y={ad:v[0].slice(0,60),t:v[1]};if(!Array.isArray(S.sayimlar))S.sayimlar=[];x?Object.assign(x,y):S.sayimlar.push(y);kaydet();ustSon='';ustCiz()}
    sayimPencere();
  };
}// Card extras (.ek): when a card's size changes (move, window), blocks appear in order as far as they fit.
// If none fits the extra does not grow; the space stays with the card's own list. The card size does not change: no ResizeObserver loop.
export function ekSig(k){
  // if turned off in the card settings, the wide note list / large cover layout is not used
  k.classList.toggle('genis',k.clientWidth>=600&&!(k.dataset.kart==='notlar'&&kartGizli(k,'liste')));
  k.classList.toggle('uzun',k.clientHeight>=400&&!(k.dataset.kart==='spotify'&&kartGizli(k,'kapak')));
  if(k.dataset.kart==='uygulamalar'&&!k.classList.contains('buyur')&&$('#uygAra').value){$('#uygAra').value='';uygSuz()} // when search is hidden, no filter should remain
  const ek=k.querySelector(':scope>.ek');if(!ek)return;
  // the extra only uses truly empty space: while measuring, the scrolling list/form takes as much as its content, the extra gets the rest
  const ls=[...k.children].filter(c=>c!==ek&&/auto|scroll/.test(getComputedStyle(c).overflowY));
  const st=ls.map(c=>c.scrollTop); // measuring with flex:none removes the overflow and would reset a scrolled list to the top
  ls.forEach(c=>c.style.flex='none');ek.style.flex='';for(const c of ek.querySelectorAll(':scope>*,.kirp>*'))c.hidden=false;
  const ust=ek.getBoundingClientRect().top,alt=ek.getBoundingClientRect().bottom+.5;let n=0,son=ust;
  // a block that does not fit is hidden and the next (maybe smaller) one is tried, so no large empty space is left;
  // a .kirp block (7-day forecast) first drops rows from its end; with fewer than 3 rows left it is hidden as a whole
  for(const c of ek.children){if(!c.offsetHeight)continue;let b=c.getBoundingClientRect().bottom;
    if(b>alt&&c.classList.contains('kirp')){const sat=[...c.children].filter(x=>x.tagName==='DIV');while(sat.length>3&&b>alt){sat.pop().hidden=true;b=c.getBoundingClientRect().bottom}
      if(b>alt)for(const x of c.children)x.hidden=false}
    if(b>alt)c.hidden=true;else{n++;son=b}}
  const lsH=ls.reduce((t,c)=>t+c.offsetHeight,0);ls.forEach((c,i)=>{c.style.flex='';c.scrollTop=st[i]});
  // newly shown blocks appear in turn; their bars fill (does not replay when the same number of blocks is rewritten)
  const gor=[...ek.children].filter(c=>!c.hidden&&c.offsetHeight);
  if(K.dataset.anim!=='off')gor.slice(ek._n||0).forEach((c,i)=>{const o={duration:420,delay:i*90,easing:'cubic-bezier(.2,.7,.3,1)',fill:'backwards'};
    c.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],o);
    for(const b of c.querySelectorAll('.bar7 i'))b.animate([{transform:'scaleY(0)'},{transform:'none'}],{...o,duration:600,delay:o.delay+120});
    for(const b of c.querySelectorAll('.cizgi>i'))if(!b.closest('.gIsik'))b.animate([{transform:'scaleX(0)'},{transform:'none'}],{...o,duration:700,delay:o.delay+120})});
  ek._n=gor.length;
  // on a card with a list the extra takes only as much as the fitting blocks (+5: focus ring of the button below). Grow ratio instead of fixed px:
  // with a basis of 0 the card's minimum size does not grow; when the card shrinks later (another card opened) it is measured again
  if(!n)ek.style.flex='0 0 0px';
  else if(ls.length){const ger=Math.ceil(Math.min(son-ust+5,alt-ust)),bos=(alt-ust)+lsH;ek.style.flex=`${ger} 1 0px`;ls.forEach(c=>c.style.flex=`${Math.max(0,bos-ger)/ls.length} 1 0px`)}
}
export function ekTazele(sec){const k=$(sec)?.closest('[data-kart]');if(k)ekSig(k)}
export function ekYaz(sec,h){const e=$(sec);if(e&&e._h!==h){e._h=h;e.innerHTML=h;ekTazele(sec)}}
export const haftaNo=d=>{const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())),g=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-g);return Math.ceil(((t-Date.UTC(t.getUTCFullYear(),0,1))/864e5+1)/7)};
export const sureYaz=ms=>{const m=Math.round(ms/6e4);return m<60?m+L(' dk',' min'):Math.floor(m/60)+L(' sa',' h')+(m%60?' '+m%60+L(' dk',' min'):'')};
// Bar chart of the last 7 days; o: {day: count}
export function bar7(o,ad){
  const g=[...Array(7)].map((_,k)=>{const d=new Date();d.setDate(d.getDate()-6+k);return[d,o[gunStr(d)]||0]}),en=Math.max(1,...g.map(x=>x[1]));
  return `${L('<div class="bar7" role="img" aria-label="Son 7 gün: ','<div class="bar7" role="img" aria-label="Last 7 days: ')}${g.map(([d,n])=>d.toLocaleDateString(LOC,{weekday:'short'})+' '+n).join(', ')} ${ad}">`
    +g.map(([d,n])=>`<span title="${d.toLocaleDateString(LOC,{weekday:'long'})}: ${n} ${ad}"><b>${n||''}</b><i style="height:${Math.max(3,n/en*52)}px"></i>${d.toLocaleDateString(LOC,{weekday:'narrow'})}</span>`).join('')+'</div>';
}
// Clock extra: daylight bar and long date
// Forecast times ("2026-11-21T07:12") are on the place's own clock: with the offset they become real moments, so another
// city's daylight is right too. An older cache without the offset: our own clock, as before.
export const yerAn=(w,t)=>w.utc_offset_seconds!=null?new Date(Date.parse(t+'Z')-w.utc_offset_seconds*1e3):new Date(t);
export const yerSaat=w=>{const n=new Date();return w.utc_offset_seconds!=null?new Date(+n+w.utc_offset_seconds*1e3).toISOString().slice(0,13):gunStr(n)+'T'+iki(n.getHours())}; // "2026-11-21T14" on the place's clock
export const yerBugun=w=>yerSaat(w).slice(0,10);
// the city the weather card shows, with its name (the main city's too, so every city looks the same)
export const ustYer=()=>{const w=havaGoster();return{w,ad:String(w?.sehir||'')}};
export function saatEk(){
  const n=new Date(),{w,ad}=ustYer(),d=w?.daily;let h='';
  const gd=d?.sunrise?.[0]&&yerAn(w,d.sunrise[0]),gb=d?.sunset?.[0]&&yerAn(w,d.sunset[0]);
  if(gd&&d.sunrise[0].slice(0,10)===yerBugun(w)){
    const p=Math.min(1,Math.max(0,(n-gd)/(gb-gd))),ys=d.sunrise[1]&&yerAn(w,d.sunrise[1]);
    const yazi=n<gd?L('Gün doğumuna ','Sunrise in ')+sureYaz(gd-n):n<gb?L('Gün batımına ','Sunset in ')+sureYaz(gb-n):ys>n?L('Gün doğumuna ','Sunrise in ')+sureYaz(ys-n):L('Gün battı','The sun has set');
    h+=`${L('<div class="gIsik"><h3>Gün ışığı · ','<div class="gIsik"><h3>Daylight · ')}${ad?esc(ad)+' · ':''}${sureYaz(gb-gd)}</h3><div class="cizgi" style="--p:${p*100}%"><i></i></div><div class="ekSat"><span>${saatS(d.sunrise[0].slice(11,16))}</span><span>${yazi}</span><span>${saatS(d.sunset[0].slice(11,16))}</span></div></div>`;
  }
  const y0=new Date(n.getFullYear(),0,1),yg=Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-y0)/864e5)+1,yt=Math.round((new Date(n.getFullYear()+1,0,1)-y0)/864e5),yp=Math.floor((n-y0)/(yt*864e5)*100);
  h+=`<div class="gTarih"><b>${n.toLocaleDateString(LOC,{day:'numeric',month:'long',year:'numeric',weekday:'long'})}</b><small>${Lf('{0}. hafta · yılın {1}. günü · ','Week {0} · day {1} of the year · ',haftaNo(n),yg)}${yt-yg}${Ln(' gün kaldı</small><div class="cizgi"><i style="width:',' days left</small><div class="cizgi"><i style="width:',yt-yg,' day left</small><div class="cizgi"><i style="width:')}${yp}${L('%"></i></div><div class="ekSat"><span>Yıl</span><span>%','%"></i></div><div class="ekSat"><span>Year</span><span>')}${yp}${L(' tamamlandı</span></div></div>','% complete</span></div></div>')}`;
  ekYaz('#saatEk',h);
}
// Calendar extra: next 7 days (from the 6-month data of the top panel)
export function takvimEk(){
  let h='';
  if(ileri.length){
    const gizli=gizliT(),b=new Date();b.setHours(0,0,0,0);
    const g=[...Array(7)].map((_,k)=>{
      const d=new Date(b);d.setDate(d.getDate()+k);const t=gunStr(d),ev=ileri.filter(e=>e.start&&!gizli.includes(e._t)&&evGunde(e,t)).sort((x,y)=>zaman(x)-zaman(y));
      const y=ev.map(e=>(e.start.dateTime?saat(zaman(e))+' ':'')+etkAd(e)).join(' · ');
      return ev.length?`<div><b>${k?d.toLocaleDateString(LOC,{weekday:'short',day:'numeric'}):L('Bugün','Today')}</b><span title="${esc(y)}">${esc(y)}</span></div>`:'';
    }).join(''); // empty days are left out: a column of dashes takes space and says nothing
    if(g)h=L('<div class="yedi"><h3>Önümüzdeki 7 gün</h3>','<div class="yedi"><h3>Next 7 days</h3>')+g+'</div>';
  }
  ekYaz('#takvimEk',h);
}

// Top panel and clock card: events of the next 6 months (independent of the month shown)
export let ileri=[],ileriT=0,sonGuncel=0,ustSon='';
export async function ileriAl(zorla){
  if(!zorla&&Date.now()-ileriT<6e5)return;
  const b=new Date();b.setHours(0,0,0,0);const s=new Date(b);s.setDate(s.getDate()+183);
  const r=await api('/api/calendar',{min:b.toISOString(),max:s.toISOString(),tatil:tatilId()});
  takvimDenendi=true;
  if(r.durum!=='ok'){if(r.durum==='kimlik_yok'||r.durum==='bagli_degil'){ileri=[];ileriT=0}return}
  ileriT=Date.now();ileri=r.veri.items||[];
  onbSakla();
  takvimEk();
}
export const SAAT2={'':L('Kapalı','Off'),'America/Los_Angeles':'Los Angeles','America/Denver':'Denver','America/Chicago':L('Şikago','Chicago'),'America/Mexico_City':L('Meksiko','Mexico City'),'America/New_York':'New York','America/Toronto':'Toronto','America/Sao_Paulo':'São Paulo','America/Argentina/Buenos_Aires':'Buenos Aires','UTC':'UTC','Europe/London':L('Londra','London'),'Africa/Lagos':'Lagos','Europe/Paris':'Paris','Europe/Berlin':'Berlin','Europe/Amsterdam':'Amsterdam','Europe/Rome':L('Roma','Rome'),'Europe/Madrid':'Madrid','Europe/Warsaw':L('Varşova','Warsaw'),'Europe/Athens':L('Atina','Athens'),'Africa/Cairo':L('Kahire','Cairo'),'Africa/Johannesburg':'Johannesburg','Europe/Kiev':L('Kiev','Kyiv'),'Europe/Istanbul':L('Türkiye','Turkey'),'Europe/Moscow':L('Moskova','Moscow'),'Asia/Tehran':L('Tahran','Tehran'),'Asia/Dubai':'Dubai','Asia/Baku':L('Bakü','Baku'),'Asia/Karachi':L('Karaçi','Karachi'),'Asia/Kolkata':L('Hindistan','India'),'Asia/Bangkok':'Bangkok','Asia/Singapore':L('Singapur','Singapore'),'Asia/Shanghai':L('Pekin','Beijing'),'Asia/Hong_Kong':'Hong Kong','Asia/Seoul':L('Seul','Seoul'),'Asia/Tokyo':'Tokyo','Australia/Sydney':L('Sidney','Sydney'),'Pacific/Auckland':'Auckland'};
export const dilimSaat=(tz,d,mak)=>d.toLocaleTimeString(mak?'en-GB':LOC,{timeZone:tz,hour:'2-digit',minute:'2-digit',hourCycle:mak||!SAAT12()?'h23':'h12'}); // mak: 24 h for comparing
export const kalanYazi=dk=>dk<60?dk+L(' dk sonra',' min from now'):dk<180?Math.floor(dk/60)+L(' sa ',' h ')+(dk%60?dk%60+L(' dk ',' min '):'')+L('sonra','from now'):null;
export function ustCiz(){
  const n=new Date(),bugun=gunStr(n),yarin=gunStr(new Date(n.getFullYear(),n.getMonth(),n.getDate()+1)),gizli=gizliT();
  const ev=ileri.filter(e=>e.start&&!gizli.includes(e._t)).sort((a,b)=>zaman(a)-zaman(b));
  // next: a timed event starting within 24 hours; otherwise tomorrow's special day
  const s=ev.find(e=>e.start.dateTime&&zaman(e)>n&&zaman(e)-n<864e5);
  let cip=null,cipE=null;
  if(s){const dk=Math.ceil((zaman(s)-n)/6e4);cip=etkAd(s)+' · '+(kalanYazi(dk)||(evGun(s)===bugun?saat(zaman(s)):L('yarın ','tomorrow ')+saat(zaman(s))));cipE=s}
  else{const y=ev.find(e=>tur(e)&&evGun(e)===yarin);if(y){cip=L('Yarın: ','Tomorrow: ')+etkAd(y);cipE=y}}
  // summary of the day: today's timed events and special days, tasks due today, current weather
  const hy=ustYer(),bugunE=ev.filter(e=>evGunde(e,bugun)&&(e.start.dateTime||tur(e))),gb=S?S.todos.filter(t=>!t.d&&t.due&&t.due.slice(0,10)<=bugun).length:0;
  const oz=[bugunE.length?bugunE.length+(bugunE.length>1?Ln(' etkinlik',' events',bugunE.length,' event'):L(' etkinlik',' event')):'',gb?gb+(gb>1?Ln(' görev',' tasks',gb,' task'):L(' görev',' task')):'',hy.w?(hy.ad&&hy.ad+' ')+Math.round(hy.w.current.temperature_2m)+'° '+(WMO[hy.w.current.weather_code]||'').toLocaleLowerCase(LOC):''].filter(Boolean).join(' · ');
  // countdown: the nearest ⭐ important date (otherwise another special day); for an ongoing period, which day it is
  const g=ev.find(e=>tur(e)==='onemli'&&gunleri(e).at(-1)>=bugun)||ev.find(e=>tur(e)&&evGun(e)>bugun);
  let gs='',gsB=g?etkAd(g)+' · '+aralikYazi(g):'';
  sayimTk=ev.filter(e=>tur(e)&&gunleri(e).at(-1)>=bugun).slice(0,6).map(e=>({ad:etkAd(e),t:gunleri(e)[0]}));
  if(g){const gl=gunleri(g),i=gl.indexOf(bugun),fark=Math.round((new Date(gl[0]+'T00:00')-new Date(bugun+'T00:00'))/864e5);
    gs=(i>=0?(gl.length>1?`<b>${i+1}${L('. gün / ',' · day ')}${gl.length}</b>`:L('<b>Bugün</b>','<b>Today</b>')):fark===1?L('<b>Yarın</b>','<b>Tomorrow</b>'):`<b>${fark}${Ln(' gün</b>',' days</b>',fark,' day</b>')}`)+' · '+esc(etkAd(g))}
  // a local countdown is shown if it is nearer than the calendar one (an ongoing calendar period comes first)
  const yl=sayimSirali().find(x=>x.t>=bugun);
  if(yl&&(!g||yl.t<(gunleri(g)[0]>bugun?gunleri(g)[0]:bugun))){gs=`<b>${sayimYazi(yl.t,bugun)}</b> · ${esc(yl.ad)}`;gsB=yl.ad+' · '+new Date(yl.t+'T00:00').toLocaleDateString(LOC,{day:'numeric',month:'long',year:'numeric'})}
  // second clock in our own zone is hidden; in Turkish it shows Turkey instead (for those living abroad)
  let tz=A('saat2')??'',ad=SAAT2[tz];
  if(tz&&dilimSaat(tz,n,1)===saat24(n)){tz=DIL==='tr'&&tz!=='Europe/Istanbul'?'Europe/Istanbul':'';ad=L('Türkiye','Turkey')}
  const d=hy.w?.daily,yt=hy.ad?' · '+esc(hy.ad):'',gunes=d?.sunrise?.[0]?`<span title="${L('Gün doğumu','Sunrise')}${yt}"><svg viewBox="0 0 24 24"><path d="M3 19h18M6.5 19a5.5 5.5 0 0 1 11 0M12 3.5v6M9 6.5l3-3 3 3"/></svg>${saatS(d.sunrise[0].slice(11,16))}</span><span title="${L('Gün batımı','Sunset')}${yt}"><svg viewBox="0 0 24 24"><path d="M3 19h18M6.5 19a5.5 5.5 0 0 1 11 0M12 3.5v6M9 6.5l3 3 3-3"/></svg>${saatS(d.sunset[0].slice(11,16))}</span>`:'';
  const cevrim=!navigator.onLine||takvimUyarildi||!!document.querySelector('#hava .ag,#olay .ag');
  if(sonGuncel){const dk=Math.floor((Date.now()-sonGuncel)/6e4);$('#yenile').title=(cevrim?L('Çevrimdışı: son bilinen veriler gösteriliyor. ','Offline: showing the last known data. '):'')+L('Son güncelleme: ','Last updated: ')+(dk<1?L('az önce','just now'):Lf('{0} dk önce','{0} min ago',dk))+L(' · Yenile (F5)',' · Refresh (F5)')}
  const yeni=JSON.stringify([cip,oz,gs,tz&&ad+' '+dilimSaat(tz,n),gunes,cevrim]);
  if(yeni===ustSon)return;ustSon=yeni;
  const c=$('#siradaki');c.hidden=!cip;c.textContent=cip||'';c.title=cip?cip+L(' · ayrıntılar için tıkla',' · click for details'):'';c.onclick=()=>cipE&&etkinlikAc(cipE);
  $('#gunOzet').textContent=oz;$('#geriSay').innerHTML=gs;$('#geriSay').tabIndex=gs?0:-1;$('#geriSay').title=gsB&&gsB+L(' · tüm geri sayımlar için tıkla',' · click for all countdowns');
  $('#saat2').hidden=!tz;$('#saat2').textContent=tz?ad+' '+dilimSaat(tz,n):'';
  $('#gunes').innerHTML=gunes;$('#yenile').classList.toggle('cevrim',cevrim);
}
// Opens the event's month in the calendar and shows its details
export async function etkinlikAc(e){
  ref=zaman(e);ref.setHours(0,0,0,0);secili=null;await takvim();
  const i=evler.findIndex(x=>x.id===e.id&&x._t===e._t);if(i>=0)detay(i);
}

// Weather (Open-Meteo WMO codes)
export const WMO={0:L('Açık','Clear'),1:L('Az bulutlu','Mostly clear'),2:L('Parçalı bulutlu','Partly cloudy'),3:L('Kapalı','Overcast'),45:L('Sisli','Fog'),48:L('Kırağılı sis','Rime fog'),51:L('Hafif çisenti','Light drizzle'),53:L('Çisenti','Drizzle'),55:L('Yoğun çisenti','Dense drizzle'),56:L('Dondurucu çisenti','Freezing drizzle'),57:L('Dondurucu çisenti','Freezing drizzle'),61:L('Hafif yağmur','Light rain'),63:L('Yağmurlu','Rain'),65:L('Kuvvetli yağmur','Heavy rain'),66:L('Dondurucu yağmur','Freezing rain'),67:L('Dondurucu yağmur','Freezing rain'),71:L('Hafif kar','Light snow'),73:L('Karlı','Snow'),75:L('Yoğun kar','Heavy snow'),77:L('Kar taneleri','Snow grains'),80:L('Sağanak','Showers'),81:L('Sağanak','Showers'),82:L('Kuvvetli sağanak','Heavy showers'),85:L('Kar sağanağı','Snow showers'),86:L('Kar sağanağı','Snow showers'),95:L('Gök gürültülü fırtına','Thunderstorm'),96:L('Dolu','Hail'),99:L('Dolu','Hail')};
// Weather icons (line): WMO code → kind
export const HS={ay:'<path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/>',
  ayBulut:'<path d="M10.6 3.6a4 4 0 0 0 .9 6.9 4 4 0 0 1-5.6-3.6 4 4 0 0 1 4.7-3.3z"/><path d="M8 19.5h9.5a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1A3 3 0 0 0 8 19.5z"/>',
  gunes:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  parcali:'<path d="M8 3.5v1.5M3.5 8H5M4.8 4.8l1 1M11.2 4.8l-1 1"/><path d="M5.6 10.6A3 3 0 1 1 10.9 7.6"/><path d="M8 19.5h9.5a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1A3 3 0 0 0 8 19.5z"/>',
  bulut:'<path d="M7 19h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.6A3.3 3.3 0 0 0 7 19z"/>',
  yagmur:'<path d="M7 15.5h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.6A3.3 3.3 0 0 0 7 15.5z"/><path d="M9 18l-1 2.5M13 18l-1 2.5M17 18l-1 2.5"/>',
  kar:'<path d="M7 15.5h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.6A3.3 3.3 0 0 0 7 15.5z"/><path d="M8.5 19h.01M12 20.5h.01M15.5 19h.01"/>',
  firtina:'<path d="M7 15.5h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.6A3.3 3.3 0 0 0 7 15.5z"/><path d="M12.5 15.5l-2 3.5h3l-2 3"/>',
  sis:'<path d="M4 9h16M6 13h12M4 17h16"/>'};
// gece: night (is_day 0): clear and partly cloudy get a moon. Older caches have no is_day: day icons as before.
export const havaTur=(k,gece)=>gece&&k<=2?(k===2?'ayBulut':'ay'):k===0?'gunes':k<=2?'parcali':k===3?'bulut':k<=48?'sis':k>=95?'firtina':(k>=71&&k<=77)||k===85||k===86?'kar':'yagmur';
export const havaIkon=(k,gece)=>`<svg class="hi-${havaTur(k,gece)}" viewBox="0 0 24 24" aria-hidden="true">${HS[havaTur(k,gece)]}</svg>`; // class: animates by kind on hover
export let havaSon='',havaV=null,havaDenendi=false;
// Extra weather cities (S.ayar.sehirler, at most 4: {ad,bolge,lat,lon}; older saves: a name string). The card switches between them;
// alerts and the greeting use the main city (havaV); the clock card and the top line follow the shown city (ustYer). havaSehir / havaC are keyed by yerAnahtar.
export let havaSehir='',havaC={},havaYuk=false;
// Units: S.ayar.birim 'c' | 'f'; missing: °F for the US. The labels follow the data's own unit (w.birim from the server).
export const FAH=()=>{const b=A('birim');return b==='f'||(!b&&/-(US|LR|MM)$/i.test(LOC))};
export const birimQ=ilk=>FAH()?(ilk?'?':'&')+'birim=f':'';
export const hizB=w=>w.birim==='f'?' mph':L(' km/sa',' km/h'),yagisB=w=>w.birim==='f'?' in':' mm';
export const sehirler=()=>(Array.isArray(A('sehirler'))?A('sehirler'):[]).map(s=>typeof s==='string'?{ad:s}:s).filter(y=>y&&typeof y.ad==='string'&&y.ad.trim()).slice(0,4);
export const yerAnahtar=y=>y.lat!=null?y.lat+','+y.lon:y.ad;
export const yerSorgu=y=>y.lat!=null?`lat=${y.lat}&lon=${y.lon}&ad=${encodeURIComponent(y.ad)}&bolge=${encodeURIComponent(y.bolge||'')}`:'sehir='+encodeURIComponent(y.ad);
export const yerEtiket=y=>y.ad+(y.bolge?` (${y.bolge.replaceAll(', ',' / ')})`:''); // "Yeşilova (Tufanbeyli / Adana)": no comma, the city list is comma separated
export const havaGoster=()=>havaSehir&&havaC[havaSehir]?.v||havaV;
export async function havaDiger(zorla){
  for(const y of sehirler()){
    const k=yerAnahtar(y);if(!zorla&&havaC[k]&&Date.now()-havaC[k].t<9e5)continue;
    const r=await api('/api/weather?'+yerSorgu(y)+birimQ());if(r.durum==='ok')havaC[k]={t:Date.now(),v:r.veri};
  }
  if(!sehirler().some(y=>yerAnahtar(y)===havaSehir))havaSehir='';
  havaCiz();
}
// Place picker: several towns share a name (Köyceğiz, Yeşilova…). One result is taken as is; with more the user chooses.
// "Name (region)" narrows the search. Returns {ad,bolge,lat,lon} | {hata} | null (cancelled).
export async function yerSec(metin){
  const m=String(metin).trim().match(/^(.*?)\s*(?:\((.*)\))?$/),ad=m[1].trim(),ip=(m[2]||'').split('/').map(x=>katla(x.trim())).filter(Boolean);
  if(!ad)return null;
  const r=await api('/api/sehir_ara?q='+encodeURIComponent(ad));
  if(r.durum!=='ok')return{hata:String(r.durum)};
  let l=Array.isArray(r.veri)?r.veri:[];if(!l.length)return{hata:L('Bulunamadı: ','Not found: ')+ad};
  if(ip.length){const f=l.filter(y=>ip.every(i=>katla(y.bolge+', '+y.ulke).includes(i)));if(f.length)l=f}
  if(l.length===1)return l[0];
  const v=await sor(`${esc(ad)}${L(': hangisi?',': which one?')}`,[{ad:L('Yer','Place'),secenek:Object.fromEntries(l.map((y,i)=>[i,[y.ad,y.bolge,y.ulke].filter(Boolean).join(', ')])),v:'0'}],L('Seç','Choose'),L('Bu adla birden fazla yer var. Doğru olanı seç.','There is more than one place with this name. Choose the right one.'),false,$('#sor2'));
  return v?l[+v[0]]:null;
}
// Country → province → district picker: the lists are in the app (GeoNames), the chosen place's coordinates come from the
// weather service by its public id. Returns {ad,bolge,lat,lon} | {hata} | null (cancelled).
export async function konumListe(){
  if($('#sor2').open)return null; // a "which one?" question is open (typed into the box, then clicked): answer that first
  const ul=await api('/api/yerler');if(ul.durum!=='ok')return{hata:String(ul.durum)};
  const dn=(()=>{try{return new Intl.DisplayNames([LOC],{type:'region'})}catch{return null}})(),uAd=k=>{try{return dn?.of(k)||k}catch{return k}};
  const sira=l=>l.sort((a,b)=>a.ad.localeCompare(b.ad,LOC)),u0=A('yerUlke')||'TR';
  const d=pencere(`<form class="ic"><h1>${L('Listeden seç','Pick from list')}</h1>`
    +[['u',L('Ülke','Country')],['i',L('İl','Province')],['c',L('İlçe','District')]].map(([n,ad])=>`<label>${ad}<select class="in" name="${n}"></select></label>`).join('')
    +`<div class="db"><button class="btn" type="button" data-kapat>${L('Vazgeç','Cancel')}</button><button class="btn ana">${L('Seç','Choose')}</button></div></form>`,false,$('#sor2'));
  const [su,si,sc]=['u','i','c'].map(n=>d.querySelector(`[name=${n}]`)),doldur=(s,l,bos)=>{s.innerHTML=(bos?`<option value="">${bos}</option>`:'')+l.map(y=>`<option value="${esc(y.id??y.kod)}" data-kod="${esc(y.kod)}">${esc(y.ad)}</option>`).join('')};
  doldur(su,sira(ul.veri.map(k=>({kod:k,id:k,ad:uAd(k)}))));su.value=u0;if(!su.value)su.selectedIndex=0;
  let ni=0,nc=0; // only the newest list of each kind is drawn (a slow answer for an earlier choice is dropped)
  const ilceler=async()=>{const k=++nc,kod=si.selectedOptions[0]?.dataset.kod,r=kod?await api(`/api/yerler?ulke=${encodeURIComponent(su.value)}&il=${encodeURIComponent(kod)}`):{veri:[]};
    if(k!==nc)return;const l=Array.isArray(r.veri)?r.veri:[];doldur(sc,sira(l),'—');sc.closest('label').hidden=!l.length};
  const iller=async()=>{const k=++ni,r=await api('/api/yerler?ulke='+encodeURIComponent(su.value));if(k!==ni)return;doldur(si,sira(Array.isArray(r.veri)?r.veri:[]));await ilceler()};
  su.onchange=iller;si.onchange=ilceler;iller();
  d.firstChild.onsubmit=e=>{e.preventDefault();if(si.value)kapat(d,'ok')};
  const id=await new Promise(c=>d.bitti=v=>c(v==='ok'?sc.value||si.value:null));if(!id)return null;
  S.ayar.yerUlke=su.value;kaydet();
  const r=await api('/api/yerler?id='+encodeURIComponent(id));return r.durum==='ok'?r.veri:{hata:String(r.durum)};
}
// "Pick from list" for the main city (ek: false) or an extra city
export async function listedenSec(ek){const y=await konumListe();if(!y)return;if(y.hata)return tost(y.hata.slice(0,120));return ek?ekSehirEkle(y):konumKaydet(y)}
export async function ekSehirEkle(y){
  const k=x=>katla(x.ad+'|'+(x.bolge||'')),l=sehirler();
  if(k(y)===k({ad:havaV?.sehir||'',bolge:havaV?.bolge})||l.some(x=>k(x)===k(y)))return tost(L('Zaten listede: ','Already in the list: ')+yerEtiket(y));
  if(l.length>=4)return tost(L('En fazla 4 şehir eklenebilir','Up to 4 cities can be added'));
  S.ayar.sehirler=[...(Array.isArray(A('sehirler'))?A('sehirler'):[]),{ad:y.ad,bolge:y.bolge||'',lat:y.lat,lon:y.lon}];kaydet();await havaDiger(true);
}
// An older save keeps only the city name, and the weather took the first town with it (Köyceğiz → the one in Şırnak, not Muğla):
// ask once which place it is. Offline or cancelled: asked again at the next start.
// Each step goes to hata.log (names only, no coordinates): the question did not show in the real app, these lines say where it stops.
export const konumLog=m=>api('/api/log',{mesaj:'konum: '+String(m).slice(0,200)});
export async function konumDenetle(){
  if(kilitli)return; // asked after the PIN instead: a dialog opened later would sit on top of the lock screen
  if(S&&A('ad')===undefined)return; // first run: the welcome dialog comes; the default city is picked by the sort, asked at the next start
  const c=await api('/api/config');
  if(c.durum!=='ok')return konumLog('config hata: '+c.durum);
  if(c.veri.konum!==false)return;
  konumLog('yalnız ad kayıtlı');
  const y=await yerSec(c.veri.sehir);
  if(!y)return konumLog('iptal (pencere kapandı)');
  if(y.hata)return konumLog('hata: '+y.hata);
  konumLog('seçildi '+[y.ad,y.bolge].filter(Boolean).join(', '));
  const r=await api('/api/config',{konum:y});konumLog('kaydedildi '+r.durum);
  if(r.durum==='ok')await hava();
}
export async function sehirlerKaydet(v){
  const eski=sehirler(),ok=[],yok=[],g=new Set([katla(havaV?.sehir+'|'+(havaV?.bolge||''))]); // the main city and duplicates are skipped
  for(const t of String(v).split(',').map(x=>x.trim().slice(0,120)).filter(Boolean)){
    if(ok.length>=4)break;
    const y=eski.find(y=>katla(yerEtiket(y))===katla(t))||await yerSec(t); // an unchanged entry is kept without asking again
    if(!y)continue;if(y.hata){yok.push(t);continue}
    const k=katla(y.ad+'|'+(y.bolge||''));if(g.has(k))continue;g.add(k);
    const r=await api('/api/weather?'+yerSorgu(y)+birimQ());
    if(r.durum==='ok'){const s=y.lat!=null?{ad:y.ad,bolge:y.bolge||'',lat:y.lat,lon:y.lon}:y.ad;ok.push(s);havaC[yerAnahtar(y)]={t:Date.now(),v:r.veri}}else yok.push(t);
  }
  if(ok.length)S.ayar.sehirler=ok;else delete S.ayar.sehirler;kaydet();havaDiger();
  if(yok.length)tost(L('Eklenemedi: ','Could not add: ')+yok.join(', '));
}
export function havaCiz(){
  if(!havaV)return;
  const w=havaGoster(),c=w.current,d=w.daily,s=w.hourly,T=x=>Math.round(x)+'°',gun=A('havaGun');
  const yagis=d.precipitation_probability_max?.[0]??0;
  // a day picked in the 7-day list or the 3-day strip (havaSec): its hours replace the strip; it is dropped by itself
  // when another city is shown or the day leaves the forecast. Index 0 (today) is the normal hourly strip.
  const sec=havaSec?.k===havaSehir?d.time.indexOf(havaSec.g):-1;
  const hucre=(k,et)=>{const y=s.precipitation_probability[k]??0;
    return `<div title="${esc(WMO[s.weather_code[k]]||'')}${y?L(' · yağış ',' · rain ')+yz(y):''}"><small>${et}</small>${havaIkon(s.weather_code[k],s.is_day?.[k]===0)}<b>${T(s.temperature_2m[k])}</b><small class="${y>=50?'yag':''}">${y>=20?yz(y):' '}</small></div>`};
  const saatEt=k=>SAAT12()?(+s.time[k].slice(11,13)%12||12)+ampm(+s.time[k].slice(11,13)):s.time[k].slice(11,13);
  let serit='';
  const j=sec>0&&s?s.time.findIndex(t=>t.startsWith(d.time[sec])):-1;
  if(j>=0)serit='<div class="saatlik gunSaat">'+[0,4,8,12,16,20].filter(k=>s.time[j+k]).map(k=>hucre(j+k,k?saatEt(j+k):new Date(d.time[sec]+'T00:00').toLocaleDateString(LOC,{weekday:'short'}))).join('')+'</div>';
  else if(gun)serit='<div class="saatlik gunluk">'+[1,2,3].map(i=>`<div data-g7="${i}" role="button" tabindex="0" aria-pressed="false" title="${esc(WMO[d.weather_code[i]]||'')}${L(' · saatlik için tıkla',' · click for hours')}"><small>${new Date(d.time[i]+'T00:00').toLocaleDateString(LOC,{weekday:'short'})}</small>${havaIkon(d.weather_code[i])}<b>${T(d.temperature_2m_max[i])}</b> <small style="display:inline">${T(d.temperature_2m_min[i])}</small></div>`).join('')+'</div>';
  else{
    const su=yerSaat(w),bas=c.time.slice(0,13)>su?c.time.slice(0,13):su; // past hours are skipped when drawing from the cache
    const i=s?s.time.findIndex(t=>t.slice(0,13)>=bas):-1;
    if(i>=0)serit='<div class="saatlik">'+[0,2,4,6,8,10].filter(k=>s.time[i+k]).map(k=>hucre(i+k,k?saatEt(i+k):L('Şimdi','Now'))).join('')+'</div>';
  }
  // the title and the Hourly/3 days buttons stay in place (the sliding indicator flickered when redrawn); only the body changes
  const sl=sehirler(),anaY={ad:havaV.sehir,bolge:havaV.bolge},cip=sl.length?`<div class="hvSehir" role="group" aria-label="${L('Şehir','City')}">${[null,...sl].map(y=>{const k=y?yerAnahtar(y):'';return `<button data-hs="${esc(k)}" title="${esc(yerEtiket(y||anaY))}">${esc(y?havaC[k]?.v?.sehir||y.ad:havaV.sehir)}</button>`}).join('')}</div>`:'';
  const bas=`<h2><span class="hvAd"></span>${L('<div class="seg k" role="group" aria-label="Tahmin"><button data-hg="">Saatlik</button><button data-hg="1">3 gün</button></div></h2>','<div class="seg k" role="group" aria-label="Forecast"><button data-hg="">Hourly</button><button data-hg="1">3 days</button></div></h2>')}${cip}<div class="havaGovde"></div><div class="ek" id="havaEk"></div>`;
  const not=havaNot(w);
  const govde=`<div class="now">${havaIkon(c.weather_code,c.is_day===0)}<b>${T(c.temperature_2m)}</b><span class="m">${esc(WMO[c.weather_code]||'')}${L(' · hissedilen ',' · feels like ')}${T(c.apparent_temperature)}${L('<br>rüzgâr ','<br>wind ')}${Math.round(c.wind_speed_10m)}${hizB(w)}${yagis>=30?L(' · bugün yağış ',' · rain today ')+yz(yagis):''}${not?`<br><span class="hvNot">${esc(not)}</span>`:''}</span></div>`;
  const el=$('#hava');
  if(havaSon!==bas||!el.querySelector('.havaGovde')){el.innerHTML=havaSon=bas;havaSerit=''}
  for(const b of el.querySelectorAll('[data-hg]'))b.setAttribute('aria-pressed',j<0&&!!b.dataset.hg===!!gun);
  for(const b of el.querySelectorAll('.hvSehir [data-hs]'))b.setAttribute('aria-pressed',b.dataset.hs===havaSehir);
  // another city: the whole body slides in once (no number pop, no separate strip fade on top of it)
  const sira=['',...sl.map(yerAnahtar)],gecis=havaCiz.k!==undefined&&havaCiz.k!==havaSehir,yon=Math.sign(sira.indexOf(havaSehir)-sira.indexOf(havaCiz.k))||1;havaCiz.k=havaSehir;
  // the region next to the name: a wrong town with the same name shows at a glance (Köyceğiz · Muğla, not Şırnak)
  const ad=el.querySelector('.hvAd'),adY=String(w.sehir||''),bY=String(w.bolge||''),adT=[adY,bY].filter(Boolean).join(', ');
  if(ad.title!==adT||ad.textContent!==adY+bY){ad.title=adT;ad.innerHTML=esc(adY)+(bY?`<small>${esc(bY)}</small>`:'')}
  const g=el.querySelector('.havaGovde');
  if(g.dataset.now!==govde){g.dataset.now=govde;g.querySelector('.now')?.remove();g.insertAdjacentHTML('afterbegin',govde)
    const t=Math.round(c.temperature_2m);if(!gecis&&havaCiz.t!==undefined&&havaCiz.t!==t)sayiPop(g.querySelector('.now b'));havaCiz.t=t}
  if(serit!==havaSerit){ // fade in softly when the strip changes
    const eski=havaSerit;havaSerit=serit;g.querySelector('.saatlik')?.remove();g.insertAdjacentHTML('beforeend',serit);
    if(eski&&!gecis)g.querySelector('.saatlik')?.classList.add('degisti');
  }
  // the clock card and the top line follow the shown city at once, fading in with the card (opacity only: nothing moves or jumps)
  const ust=[$('#gunOzet'),$('#gunes'),$('#saatEk')],once=ust.map(x=>x?.innerHTML);
  ekYaz('#havaEk',havaEk(w));saatEk();if(gecis){ustSon='';ustCiz()}
  if(gecis&&K.dataset.anim!=='off'){
    for(const x of [ad,g,el.querySelector('#havaEk')])x?.animate([{opacity:0,transform:`translateX(${yon*14}px)`},{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.7,.3,1)'});
    ust.forEach((x,i)=>x&&x.innerHTML!==once[i]&&x.animate([{opacity:0},{opacity:1}],{duration:280,easing:'ease-out'}));
  }
}
// One line under the current weather: when rain starts or stops (next 12 hours) and the difference from yesterday at this hour.
export function havaNot(w){
  const c=w.current,s=w.hourly,p=[],yag=k=>(s.precipitation_probability[k]??0)>=50&&/yagmur|kar|firtina/.test(havaTur(s.weather_code[k]));
  const i=s?.time?s.time.findIndex(t=>t.slice(0,13)>=yerSaat(w)):-1;
  if(i>=0){const simdi=c.precipitation>0;
    // not raining yet but likely within this hour: "soon"; a stop is looked for from the next hour on
    for(let k=simdi?i+1:i;k<Math.min(s.time.length,i+13);k++){
      if(simdi?(s.precipitation_probability[k]??0)<30:yag(k)){const sa=k===i?null:saatS(s.time[k].slice(11,16)),kar=havaTur(s.weather_code[k])==='kar';
        p.push(simdi?Lf('Yağış {0} civarı diniyor','Rain stops around {0}',sa)
          :!sa?(kar?L('Kar yakında başlıyor','Snow starting soon'):L('Yağmur yakında başlıyor','Rain starting soon'))
          :kar?Lf('Kar {0} civarı başlıyor','Snow starts around {0}',sa):Lf('Yağmur {0} civarı başlıyor','Rain starts around {0}',sa));break}}}
  if(typeof w.dun==='number'){const f=Math.round(c.temperature_2m-w.dun),a=Math.abs(f);
    p.push(!f?L('Dünle aynı','Same as yesterday'):(f>0?Lf('Dünden {0}° daha sıcak','{0}° warmer than yesterday',a):Lf('Dünden {0}° daha soğuk','{0}° colder than yesterday',a)))}
  return p.join(' · ');
}
// European air quality index: 0–20 good … over 100 extremely poor
export const aqiAd=v=>v<=20?L('İyi','Good'):v<=40?L('Makul','Fair'):v<=60?L('Orta','Moderate'):v<=80?L('Kötü','Poor'):v<=100?L('Çok kötü','Very poor'):L('Aşırı kötü','Extremely poor');
export const POLEN={alder_pollen:L('kızılağaç','alder'),birch_pollen:L('huş','birch'),grass_pollen:L('çimen','grass'),mugwort_pollen:L('pelin','mugwort'),olive_pollen:L('zeytin','olive'),ragweed_pollen:L('ambrozya','ragweed')};
// the strongest pollen (grains/m³); null outside Europe or the season
// shortcut: one rough scale for every plant (<10 low, <50 moderate, high); per-plant limits if users ask for more precision
export function polen(k){const [a,v]=Object.keys(POLEN).map(x=>[x,k?.[x]]).filter(([,v])=>v>=1).sort((x,y)=>y[1]-x[1])[0]||[];
  return a?{ad:POLEN[a],sev:v<10?L('düşük','low'):v<50?L('orta','moderate'):L('yüksek','high'),v}:null}
export function havaKalite(k){
  if(k?.european_aqi==null)return '';
  const p=polen(k),t=`PM2.5 ${Math.round(k.pm2_5??0)} µg/m³`+(p?L(' · polen: ',' · pollen: ')+p.ad+` (${p.sev})`:'');
  const ad=aqiAd(k.european_aqi); // a long word (Polish "Umiarkowana") does not fit a 78 px tile: that tile takes two columns
  return `<span title="${esc(t)}"${ad.length>9?' style="grid-column:span 2"':''}><small>${L('Hava kalitesi','Air quality')}</small><b>${ad}</b></span>`+(p&&p.v>=10?`<span title="${esc(p.ad)}"><small>${L('Polen','Pollen')}</small><b>${esc(p.sev)}</b></span>`:'');
}
// Weather extra (when the card is large): details, 24-hour curve, 7-day forecast. A block is skipped if an old cache lacks its fields.
export function havaEk(w){
  const c=w.current,d=w.daily,s=w.hourly,T=x=>Math.round(x)+'°';let h='';
  if(c.relative_humidity_2m!=null){
    const yon=({tr:['K','KD','D','GD','G','GB','B','KB'],pl:['Pn','PnW','W','PdW','Pd','PdZ','Z','PnZ'],es:['N','NE','E','SE','S','SO','O','NO']}[DIL]||['N','NE','E','SE','S','SW','W','NW'])[Math.round(c.wind_direction_10m/45)%8],uv=d.uv_index_max?.[0];
    h+=`<div class="hvDet"><span><small>${L('Nem','Humidity')}</small><b>${yz(Math.round(c.relative_humidity_2m))}</b></span>${c.pressure_msl!=null?`${L('<span title="Deniz seviyesine göre"><small>Basınç</small><b>','<span title="Relative to sea level"><small>Pressure</small><b>')}${Math.round(c.pressure_msl)} hPa</b></span>`:''}`
      +(uv!=null?`${L('<span title="Bugünkü en yüksek UV: ','<span title="Today\'s maximum UV: ')}${uv<3?L('düşük','low'):uv<6?L('orta','moderate'):uv<8?L('yüksek','high'):L('çok yüksek','very high')}"><small>UV</small><b>${Math.round(uv*10)/10}</b></span>`:'')
      +`${L('<span title="Rüzgâr ','<span title="Wind from the ')}${yon}${L(' yönünden esiyor"><small>Rüzgâr</small><b><svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(','"><small>Wind</small><b><svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(')}${c.wind_direction_10m+180}deg)"><path d="M12 20V4M6 10l6-6 6 6"/></svg>${yon} ${Math.round(c.wind_speed_10m)}${L('</b></span><span><small>Yağış</small><b>','</b></span><span><small>Rain</small><b>')}${c.precipitation}${yagisB(w)}</b></span>${havaKalite(w.kalite)}</div>`;
  }
  const su=yerSaat(w),i=s?s.time.findIndex(t=>t.slice(0,13)>=su):-1;
  if(i>=0&&s.time.length>=i+24){
    const t=s.temperature_2m.slice(i,i+24),p=s.precipitation_probability.slice(i,i+24),mx=Math.max(...t),mn=Math.min(...t),x=k=>k*240/23,y=v=>6+(mx-v)/((mx-mn)||1)*36;
    h+=`<div class="hvEgri"><h3>${L('24 saat','24 hours')} · ${T(mn)} – ${T(mx)}</h3><svg viewBox="0 0 240 60" preserveAspectRatio="none" aria-hidden="true">`
      +p.map((v,k)=>v?`<rect x="${(x(k)-2.5).toFixed(1)}" y="${60-v*.16}" width="5" height="${v*.16}" rx="1.5" fill="var(--ma)" opacity=".55"><title>${yz(v)}</title></rect>`:'').join('')
      +`<polyline points="${t.map((v,k)=>x(k).toFixed(1)+','+y(v).toFixed(1)).join(' ')}" fill="none" stroke="var(--tu)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`
      +`${L('<div class="ekSat"><span>şimdi</span><span>+6 sa</span><span>+12 sa</span><span>+18 sa</span><span>+24 sa</span></div></div>','<div class="ekSat"><span>now</span><span>+6 h</span><span>+12 h</span><span>+18 h</span><span>+24 h</span></div></div>')}`;
  }
  if(d.time.length>=7){
    const mn=Math.min(...d.temperature_2m_min.slice(0,7)),mx=Math.max(...d.temperature_2m_max.slice(0,7)),r=(mx-mn)||1;
    const hRenk=f=>`color-mix(in oklab,var(--tu) ${Math.round(f*100)}%,var(--ma))`; // colour from the week's coldest (blue) to its warmest (orange)
    h+=L('<div class="hv7 kirp"><h3>7 gün</h3>','<div class="hv7 kirp"><h3>7 days</h3>')+d.time.slice(0,7).map((g,k)=>{const ac=havaSec?.k===havaSehir&&havaSec.g===g&&k>0;return `<div data-g7="${k}" role="button" tabindex="0" aria-pressed="${ac}"${ac?' class="sec"':''} title="${esc(WMO[d.weather_code[k]]||'')}${d.precipitation_probability_max?.[k]?L(' · yağış ',' · rain ')+yz(d.precipitation_probability_max[k]):''}"><span>${k?new Date(g+'T00:00').toLocaleDateString(LOC,{weekday:'short',day:'numeric'}):L('Bugün','Today')}</span>${havaIkon(d.weather_code[k])}<em>${T(d.temperature_2m_min[k])}</em><span class="cizgi"><i style="left:${(d.temperature_2m_min[k]-mn)/r*100}%;right:${(mx-d.temperature_2m_max[k])/r*100}%;background:linear-gradient(90deg,${hRenk((d.temperature_2m_min[k]-mn)/r)},${hRenk((d.temperature_2m_max[k]-mn)/r)})"></i></span><em>${T(d.temperature_2m_max[k])}</em></div>`}).join('')+'</div>';
  }
  // other cities (when the card is large): click to switch
  const l=['',...sehirler().map(yerAnahtar)].map(s=>[s,s?havaC[s]?.v:havaV]).filter(([,v])=>v&&v!==w);
  if(l.length>0&&sehirler().length)h+=L('<div class="hvDiger"><h3>Diğer şehirler</h3>','<div class="hvDiger"><h3>Other cities</h3>')+l.map(([s,v])=>`<button data-hs="${esc(s)}">${havaIkon(v.current.weather_code,v.current.is_day===0)}<span>${esc(v.sehir)}</span><small>${esc(WMO[v.current.weather_code]||'')}</small><b>${T(v.current.temperature_2m)}</b></button>`).join('')+'</div>';
  return h;
}
export let havaSerit='',havaSec=null;
$('#hava').onclick=async e=>{
  const g7=e.target.closest('[data-g7]'),w=havaGoster();
  if(g7&&w){const g=w.daily.time[+g7.dataset.g7],yer=g7.closest('.hv7')?'.hv7':'.saatlik';
    havaSec=+g7.dataset.g7&&!(havaSec?.k===havaSehir&&havaSec.g===g)?{k:havaSehir,g}:null;havaCiz(); // the same day again: back to the normal strip
    // redrawn: keyboard focus stays on the row; the 3-day strip is replaced by the hours, so focus goes to "3 days" (which goes back)
    return ($('#hava').querySelector(`${yer} [data-g7="${g7.dataset.g7}"]`)||$('#hava').querySelector('[data-hg="1"]'))?.focus()}
  const hs=e.target.closest('[data-hs]');
  if(hs){const s=hs.dataset.hs;if(s===havaSehir||havaYuk)return;
    if(s&&!havaC[s]){const y=sehirler().find(y=>yerAnahtar(y)===s);if(!y)return;
      havaYuk=true;hs.classList.add('yuk');const r=await api('/api/weather?'+yerSorgu(y)+birimQ());havaYuk=false;hs.classList.remove('yuk');
      if(r.durum!=='ok')return tost(L('Hava durumu alınamadı: ','Could not load the weather: ')+y.ad);havaC[s]={t:Date.now(),v:r.veri}}
    havaSehir=s;return havaCiz()}
  const v=e.target.dataset.hg;if(v===undefined||!S)return;havaSec=null;S.ayar.havaGun=!!v;kaydet();havaCiz()};
$('#hava').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-g7]')){e.preventDefault();e.target.click()}});
export let havaNo=0;
export async function hava(){
  // at startup the last forecast (if newer than 12 h) is drawn without waiting and updated when the network answers
  if(!havaV){const o=havaO;if(o&&Date.now()-o.t<432e5&&(o.v?.birim==='f')===FAH()){havaV=o.v;havaCiz()}} // a cache in the other unit is not drawn
  const n=++havaNo,r=await api('/api/weather'+birimQ(1));havaDenendi=true;
  if(n!==havaNo)return; // a newer request was sent meanwhile (the city was just chosen): this answer may be for the old place
  if(r.durum==='ok'){havaV=r.veri;havaO={t:Date.now(),v:r.veri};onbSakla();const d=r.veri.daily;try{localStorage.gunes=JSON.stringify({time:d?.time,sunrise:d?.sunrise,sunset:d?.sunset})}catch{}havaCiz();return havaDiger()}
  if(havaV)return; // network error: keep the last known forecast
  const h=`${L('<h2>Hava durumu</h2>','<h2>Weather</h2>')}${r.durum===AG_YOK?agYok():`<p class="m">${esc(String(r.durum).slice(0,200))}</p>`}`;havaSerit='';
  if(h!==havaSon)$('#hava').innerHTML=havaSon=h;
}

// Persistent state (data.json)
export let S=null,kt,yeniGorev=null;
export let kayitSira=Promise.resolve(); // saves are sent one after another, so the server never writes an older state after a newer one
export const kaydetSimdi=()=>{clearTimeout(kt);if(!S)return Promise.resolve();
  const p=kayitSira.then(()=>api('/api/state',S)).then(r=>{if(r.durum!=='ok')tost(L('Kaydedilemedi: ','Could not save: ')+String(r.durum).slice(0,120));return r});
  kayitSira=p.catch(()=>{});return p}; // Rust also calls this when the window closes
export const kaydet=()=>{clearTimeout(kt);kt=setTimeout(kaydetSimdi,300)};
export const A=k=>S?.ayar?.[k];
export const ara=()=>$('#ara').value.trim().toLocaleLowerCase(LOC);
export const eslesir=s=>{const q=katla(ara());return!q||katla(s).includes(q)}; // accent-insensitive (see fold below)
// data.json format version. When the format changes: bump it and add a step to normal() (old saves must keep opening).
export const VERI_SURUM=1;
export function normal(v){
  const o=v&&typeof v==='object'&&!Array.isArray(v)?v:{},dizi=x=>Array.isArray(x)?x:[],nesne=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
  // a damaged entry (hand-edited or cut-off file) must not stop the whole panel from drawing: tasks without text are dropped, notes get text
  const notlar=dizi(o.notlar).filter(x=>x&&typeof x==='object').map(x=>({...x,ad:typeof x.ad==='string'&&x.ad?x.ad:L('Not','Note'),metin:typeof x.metin==='string'?x.metin:''}));
  const n={...o,todos:dizi(o.todos).filter(t=>typeof t?.t==='string').map(t=>{if(t.alt===undefined)return t;const alt=dizi(t.alt).filter(a=>typeof a?.t==='string').map(a=>({t:a.t,d:!!a.d}));const {alt:_,...r}=t;return alt.length?{...r,alt}:r}),links:dizi(o.links),uygulamalar:dizi(o.uygulamalar),aliskanlik:dizi(o.aliskanlik),haberKayit:dizi(o.haberKayit).filter(x=>typeof x?.l==='string'&&typeof x.b==='string'),ayar:nesne(o.ayar),odak:nesne(o.odak),biten:nesne(o.biten),
    notlar:notlar.length?notlar:[{ad:L('Not','Note'),metin:typeof o.notes==='string'?o.notes:''}]}; // the old single-note format is migrated
  delete n.notes;
  // Format steps, oldest first; each runs once for saves older than its number (a save without "surum" is format 0)
  const s=+o.surum||0;
  if(s<1){
    // the second clock used to default to Warsaw: existing saves keep it, new installs start with it off
    if(n.ayar.saat2===undefined&&Object.keys(n.ayar).length)n.ayar.saat2='Europe/Warsaw';
  }
  n.surum=Math.max(s,VERI_SURUM); // a save from a newer RYOCS keeps its number
  // a new card unknown to an old save is marked "closed" once; if the user opens it, it stays open
  const bl=dizi(n.ayar.kartBilinen),yk=['kur','sistem','pano','mail','ekran'].filter(k=>!bl.includes(k));
  if(yk.length){n.ayar.kartKapali=[...new Set([...dizi(n.ayar.kartKapali),...yk])];n.ayar.kartBilinen=[...bl,...yk]}
  n.aktifNot=Math.min(Math.max(0,+o.aktifNot||0),n.notlar.length-1);
  const sinir=gunStr(new Date(Date.now()-90*864e5));for(const o of [n.odak,n.biten])for(const k in o)if(k<sinir)delete o[k];
  n.odakLog=dizi(o.odakLog).filter(x=>x&&typeof x.g==='string'&&x.g>=sinir&&x.dk>0); // finished work rounds {g, dk, ne}, 90 days
  return n;
}

// Tasks and habits
export let sekme='gorev',suz='tumu',surukI=null;
export function gorunur(t){
  if(!eslesir(t.t)&&!(ara()&&t.alt?.some(a=>eslesir(a.t))))return false; // search finds a task by its subtasks too
  if(t.d&&A('bitenGizle')&&!ara())return false; // card setting: completed tasks hidden (still found by search)
  if(suz==='bugun')return!!t.due&&t.due.slice(0,10)===gunStr(new Date());
  if(suz==='geciken')return!t.d&&!!t.due&&new Date(t.due)<new Date();
  return true;
}
export function ciz(){
  for(const b of $('#sekme').children)b.setAttribute('aria-pressed',b.dataset.v===sekme);
  const g=sekme==='gorev';
  $('#suzEt').hidden=!g||suz==='tumu';$('#suzEt').innerHTML=SUZ[suz]+SVG(IKON.kapat);$('#sonBtn').hidden=!g;if(!g)sonAc(false);
  $('#yeni').placeholder=g?L('Yeni görev (Ctrl+N)','New task (Ctrl+N)'):L('Yeni alışkanlık (Ctrl+N)','New habit (Ctrl+N)');
  $('#yeni').setAttribute('aria-label',g?L('Yeni görev','New task'):L('Yeni alışkanlık','New habit'));
  if(g)gorevCiz();else aliskanlikCiz();
  notSay();gorevEk();
}
// Tasks extra (when the card is large): today's progress ring, overdue tasks, completed in the last 7 days
export function gorevEk(){
  let h='';
  if(sekme==='gorev'&&S.todos.length){
    const bg=gunStr(new Date()),bt=S.todos.filter(t=>t.due?.slice(0,10)===bg),l=bt.length?bt:S.todos,tam=l.filter(t=>t.d).length;
    const gec=S.todos.filter(t=>!t.d&&t.due&&new Date(t.due)<new Date()).length;
    h=`<div class="gOzet"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" fill="none" stroke="var(--ln)" stroke-width="4"/><circle cx="18" cy="18" r="15" fill="none" stroke="var(--ye)" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="${tam/l.length*100} 100"/></svg>`
      +`<div><b>${tam}/${l.length}</b><small>${bt.length?L('bugünkü görev tamamlandı','of today\'s tasks done'):L('görev tamamlandı','tasks done')}</small>${gec&&suz!=='geciken'?`<button class="cip" data-gec>${gec}${Ln(' gecikmiş görevi göster</button>',' overdue tasks</button>',gec,' overdue task</button>')}`:''}</div></div>`
      +`${L('<div><h3>Son 7 günde tamamlanan</h3>','<div><h3>Completed in the last 7 days</h3>')}${bar7(S.biten,L('görev','tasks'))}</div>`;
  }
  ekYaz('#gorevEk',h);
}
$('#gorevEk').onclick=e=>{if(e.target.closest('[data-gec]')){suz='geciken';ciz()}};
export function gorevCiz(){
  const simdi=new Date(),tasinir=!ara()&&suz==='tumu';
  const satir=(t,i)=>{
    const z=t.due&&new Date(t.due),p=P[t.p]||P[0];
    const zs=z?`<small class="${!t.d&&z<simdi?'gec':''}">${t.tek?`<span title="${tekAd(t.tek)}">${SVG(IKON.tekrar)}</span>`:''}${kisaTarih(z)}</small>`:'';
    const al=t.alt||[],ab=al.filter(a=>a.d).length;
    return `<div class="row${t.d?' done':''}${t===yeniGorev?' yeni':''}" data-r="${i}" draggable="${tasinir}"><button class="dot" style="--c:${p.c}" data-i="${i}" aria-label="${t.d?L('Geri al','Undo'):L('Tamamla','Complete')}: ${esc(t.t)} (${p.ad})"></button><span title="${esc(t.t)}">${esc(t.t)}</span>${al.length?`<small class="altSay${ab===al.length?' tam':''}">${ab}/${al.length}</small>`:''}${zs}<button class="x" data-x="${i}${L('" aria-label="Sil: ','" aria-label="Delete: ')}${esc(t.t)}${L('" title="Sil">','" title="Delete">')}${SVG(IKON.kapat)}</button></div>`
      +(al.length?`<div class="alt${t.d?' done':''}" data-ar="${i}">${al.map((a,j)=>`<div class="altO${a.d?' bitti':''}" data-ao="${i}:${j}"><button class="altK" data-ai="${i}:${j}" role="checkbox" aria-checked="${!!a.d}" aria-label="${esc(a.t)}"></button><span>${esc(a.t)}</span></div>`).join('')}</div>`:'');
  };
  const html=S.todos.map((t,i)=>gorunur(t)?satir(t,i):'').join('');
  $('#todos').innerHTML=html||`<p class="m">${ara()||suz!=='tumu'?L('Eşleşen görev yok.','No matching tasks.'):L('Liste boş. Aşağıdan ekleyin.','The list is empty. Add one below.')}</p>`;
  if(yeniGorev){$('#todos .yeni')?.scrollIntoView({block:'nearest'});yeniGorev=null}
  sayac();
}
// Short bounce when a number changes (counter, rounds, temperature); not on first write
export function sayiPop(el){if(!el||K.dataset.anim==='off')return;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}
// A tab the user switches to: its content fades in from slightly below (not on refreshes). sec: selector of one or more elements.
export function gecisOynat(sec){if(K.dataset.anim==='off')return;for(const el of document.querySelectorAll(sec)){el.classList.remove('gecis');void el.offsetWidth;el.classList.add('gecis')}}
// Rows that appear on a refresh slide in; rows already on screen stay still. k: list name, l: [[row element, id]].
// The first drawing of a list animates nothing (startup, switching tabs).
export const satirSon=new Map();
export function yeniSatirlar(k,l){
  const o=satirSon.get(k);satirSon.set(k,new Set(l.map(x=>x[1])));
  if(!o||K.dataset.anim==='off')return;
  for(const [el,id] of l)if(!o.has(id))el.classList.add('satirGir');
}
// a row leaving (deleted, hidden) shrinks away, then fn redraws
export function satirCik(els,fn){els=els.filter(Boolean);if(!els.length||K.dataset.anim==='off')return fn();for(const e of els)e.classList.add('cik');setTimeout(fn,animMs(220))}
export function sayac(){
  const e=$('#sayac'),y=sekme==='gorev'
    ?(S.todos.length?S.todos.filter(t=>t.d).length+'/'+S.todos.length:'')
    :(S.aliskanlik.length?L('bugün ','today ')+S.aliskanlik.filter(h=>h.g?.[gunStr(new Date())]).length+'/'+S.aliskanlik.length:'');
  if(e.textContent===y)return;const once=e.textContent;e.textContent=y;if(once&&y&&once.split('/')[1]===y.split('/')[1])sayiPop(e); // on number change, not on tab change
}
// Next time of a repeating task: the first repeat after now (time of day kept). gun: a monthly task's own day of the month
// (t.ayGun), so 31 Jan → 28 Feb → 31 Mar, not 28 Mar: the stored date of a short month is not the task's day.
export function sonraki(due,tek,simdi=new Date(),gun){
  let d=due?new Date(due):new Date(NaN);
  if(isNaN(d)){d=new Date(simdi);d.setHours(9,0,0,0)}
  const g=gun||d.getDate(),gl=tekGun(tek);
  do{
    if(gl)do d.setDate(d.getDate()+1);while(!gl.includes(d.getDay()));
    else if(tek==='ay'){d.setDate(1);d.setMonth(d.getMonth()+1);d.setDate(Math.min(g,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))}
    else{d.setDate(d.getDate()+(tek==='hafta'?7:1));if(tek==='isgunu')while(d.getDay()%6===0)d.setDate(d.getDate()+1)}
  }while(d<=simdi);
  return yerel(d);
}
// Complete/undo: updates the row without redrawing so the transition is visible. A repeating task moves to its next time.
export const bitenSay=d=>{const g=gunStr(new Date());S.biten[g]=Math.max(0,(S.biten[g]||0)+d)}; // number completed per day (tasks extra chart)
export function isaretle(i){
  const t=S.todos[i],r=$(`#todos [data-r="${i}"]`);
  if(t.tek&&!t.d){
    const eski={due:t.due,n:t.n,alt:t.alt&&t.alt.map(a=>({...a}))};if(t.tek==='ay')t.ayGun??=new Date(t.due).getDate();t.due=sonraki(t.due,t.tek,new Date(),t.ayGun);delete t.n;bitenSay(1);
    if(t.alt)for(const a of t.alt)a.d=false; // the next time starts with its subtasks open
    ciz();kaydet();
    return tost(L('Sonraki: ','Next: ')+kisaTarih(new Date(t.due)),L('Geri al','Undo'),()=>{t.due=eski.due;if(eski.n)t.n=eski.n;if(eski.alt)t.alt=eski.alt;bitenSay(-1);ciz();kaydet()});
  }
  t.d=!t.d;bitenSay(t.d?1:-1);gorevEk();
  if(r){
    r.classList.toggle('done',t.d);r.classList.remove('bitti');if(t.d){void r.offsetWidth;r.classList.add('bitti')} // ✓ and dot bounce
    r.firstChild.setAttribute('aria-label',(t.d?L('Geri al','Undo'):L('Tamamla','Complete'))+': '+t.t);
    r.querySelector('small')?.classList.toggle('gec',!t.d&&new Date(t.due)<new Date());
  }
  if(suz!=='tumu')setTimeout(ciz,animMs(400));
  sayac();kaydet();
}
export function sil(i){
  const t=S.todos[i];$(`#todos [data-r="${i}"]`)?.classList.add('cik');
  setTimeout(()=>{
    const k=S.todos.indexOf(t);if(k<0)return;
    S.todos.splice(k,1);ciz();kaydet();
    tost(L('Görev silindi','Task deleted'),L('Geri al','Undo'),()=>{S.todos.splice(Math.min(k,S.todos.length),0,t);yeniGorev=t;ciz();kaydet()});
  },animMs(210));
}
export function tasi(a,b){
  if(a===b||b<0||b>=S.todos.length)return false;
  const [t]=S.todos.splice(a,1);S.todos.splice(b,0,t);ciz();kaydet();return true;
}
export async function duzenle(i){
  const t=S.todos[i],v=await sor(L('Görevi düzenle','Edit task'),[
    {ad:L('Görev','Task'),v:t.t,zorunlu:1},{ad:L('Hatırlatma zamanı (isteğe bağlı)','Reminder time (optional)'),tip:'datetime-local',v:t.due},
    {ad:L('Öncelik','Priority'),secenek:Object.fromEntries(P.map((p,k)=>[k,p.ad])),v:t.p||0},{ad:L('Tekrar','Repeat'),secenek:TEK,v:tekGun(t.tek)?'':t.tek||''},{ad:L('Ya da belirli günler','Or specific days'),v:tekGun(t.tek)?tekAd(t.tek).slice(4):'',ipucu:L('ör. Pzt, Çar, Cum','e.g. Mon, Wed, Fri')}]);
  if(!v||!v[0])return;
  let [ad,due,p,tek,gunler]=v;if(tekCoz(gunler))tek=tekCoz(gunler); // typed days take precedence over the choice
  if(tek&&!due){const b=new Date();b.setHours(9,0,0,0);due=b>new Date()?yerel(b):sonraki(yerel(b),tek)} // a repeat needs a time
  if(due!==(t.due||'')||tek!==(t.tek||'')){delete t.ayGun} // a new date or repeat: the monthly day comes from the new date
  if(due!==(t.due||'')){delete t.n;if(due)t.due=due;else delete t.due} // remind again if the time changed
  t.t=ad.slice(0,200);
  if(+p)t.p=+p;else delete t.p;
  if(tek)t.tek=tek;else delete t.tek;
  ciz();kaydet();
}
export const gorevMenu=(x,y,i)=>{
  const t=S.todos[i],oncelik=k=>()=>{if(k)t.p=k;else delete t.p;ciz();kaydet()};
  menu(x,y,[[t.d?L('Geri al','Undo'):t.tek?L('Tamamla (sonrakine geç)','Complete (move to next)'):L('Tamamla','Complete'),()=>isaretle(i)],[L('Düzenle…','Edit…'),()=>duzenle(i)],[L('Alt görev ekle…','Add subtask…'),()=>altEkle(i)],null,
    [L('Öncelik','Priority'),P.map((p,k)=>[p.ad,oncelik(k),(t.p||0)===k?'sec':''])],
    ...grup(L('Hatırlatıcı','Reminder'),t.due&&!t.d&&[L('1 saat ertele','Snooze 1 hour'),()=>ertele(t,'saat')],t.due&&!t.d&&[L('Yarına ertele','Snooze until tomorrow'),()=>ertele(t,'yarin')],
      t.due&&[L('Hatırlatıcıyı kaldır','Remove reminder'),()=>{delete t.due;delete t.n;delete t.tek;ciz();kaydet()}]),
    ...grup(L('Sıra','Order'),i>0&&[L('Yukarı taşı','Move up'),()=>tasi(i,i-1)],i<S.todos.length-1&&[L('Aşağı taşı','Move down'),()=>tasi(i,i+1)]),
    null,[L('Sil','Delete'),()=>sil(i),'teh'],null,kartAltMenu('gorevler')]);
};
// Snooze: an hour from now, or tomorrow at the same time of day (09:00 if it had none); the reminder comes again
export function ertele(t,ne){
  const d=ne==='saat'?new Date(Date.now()+36e5):(()=>{const z=t.due?new Date(t.due):new Date();const y=new Date();y.setDate(y.getDate()+1);y.setHours(t.due?z.getHours():9,t.due?z.getMinutes():0,0,0);return y})();
  t.due=yerel(d);delete t.n;ciz();kaydet();tost(L('Ertelendi: ','Snoozed: ')+kisaTarih(d));
}
// Quick add with a date at the end of the text: "Dentist tomorrow 15:00", "Rapor cuma", "Call mom saat 18.30". Only the end is read, so
// "Pazartesi raporu" stays a title. Only a day: 09:00; only a time: today, or tomorrow if it has passed; a weekday already past: next week.
// No short forms that are words: "sat", "sun", "sal" are Turkish verbs ("Arabayı sat"), "per", "cum", "paz", "çar" are too close to words.
export const GUN_AD=[['pazar','sunday'],['pazartesi','pzt','monday','mon'],['salı','tuesday','tue'],['çarşamba','wednesday','wed'],['perşembe','thursday','thu'],['cuma','friday','fri'],['cumartesi','cmt','saturday']];
export const GUN_RE=new RegExp(`\\s(bugün|today|yarın|tomorrow|${GUN_AD.flat().join('|')})$`,'i');
export function gorevCoz(metin,simdi=new Date()){
  let t=' '+metin.trim(),gun=null,sa=null,hafta=false;
  for(let k=0;k<2;k++){ // "yarın 15:00" or "15:00 yarın"
    // 18:30 is always a time; 18.30 only after "saat" (else "Fatura öde 12.50" would be a 12:50 reminder)
    const z=!sa&&(t.match(/\s(?:saat\s)?([01]?\d|2[0-3]):([0-5]\d)$/i)||t.match(/\ssaat\s([01]?\d|2[0-3])\.([0-5]\d)$/i));
    if(z){sa=[+z[1],+z[2]];t=t.slice(0,-z[0].length);continue}
    const m=gun===null&&t.match(GUN_RE);
    if(m){const w=m[1].toLocaleLowerCase('tr');t=t.slice(0,-m[0].length);
      if(w==='bugün'||w==='today')gun=0;else if(w==='yarın'||w==='tomorrow')gun=1;
      else{gun=(GUN_AD.findIndex(a=>a.includes(w))-simdi.getDay()+7)%7;hafta=true}}
  }
  t=t.trim();
  if((gun===null&&!sa)||!t)return{t:metin};
  const d=new Date(simdi);d.setSeconds(0,0);d.setHours(...(sa||[9,0]));
  if(gun!==null)d.setDate(d.getDate()+gun);else if(d<=simdi)d.setDate(d.getDate()+1);
  if(hafta&&d<=simdi)d.setDate(d.getDate()+7); // "friday 08:00" said on Friday at 10: next week
  else if(gun===0&&d<=simdi&&!sa)d.setHours(Math.max(simdi.getHours()+1,9)); // "today" alone late in the day: within the next hour
  return{t,due:yerel(d)};
}
// Habits: ticks of the last 7 days and streak length
export function seri(h){
  const d=new Date();let n=0;
  if(!h.g?.[gunStr(d)])d.setDate(d.getDate()-1); // if today is not ticked yet, the streak is not counted as broken
  while(h.g?.[gunStr(d)]){n++;d.setDate(d.getDate()-1)}
  return n;
}
export function aliskanlikCiz(){
  const gunler=[...Array(7)].map((_,k)=>{const d=new Date();d.setDate(d.getDate()-6+k);return d});
  const html=S.aliskanlik.map((h,i)=>!eslesir(h.ad)?'':`<div class="row" data-h="${i}"><span class="dot" style="--c:${C[i%4]}"></span><span title="${esc(h.ad)}">${esc(h.ad)}</span><span class="hafta7">${gunler.map(d=>{
    const g=gunStr(d),on=!!h.g?.[g];
    return `<button class="gn${on?' on':''}" data-h="${i}" data-gun="${g}" aria-pressed="${on}" aria-label="${esc(h.ad)}, ${d.toLocaleDateString(LOC,{weekday:'long',day:'numeric',month:'long'})}" title="${d.toLocaleDateString(LOC,{weekday:'short',day:'numeric',month:'short'})}"></button>`;
  }).join('')}</span><small title="${L('Üst üste gün','Days in a row')}">${seri(h)}${Ln(' gün</small></div>',' days</small></div>',seri(h),' day</small></div>')}`).join('');
  $('#todos').innerHTML=html||`<p class="m">${ara()?L('Eşleşen alışkanlık yok.','No matching habits.'):L('Su içmek, yürüyüş, kitap… Her gün işaretlemek istediğin şeyleri aşağıdan ekle.','Drinking water, a walk, reading… Add the things you want to tick off every day below.')}</p>`;
  sayac();
}
export const aliskanlikMenu=(x,y,i)=>{
  const h=S.aliskanlik[i];
  menu(x,y,[[L('Yeniden adlandır…','Rename…'),async()=>{const v=await sor(L('Alışkanlık','Habit'),[{ad:L('Ad','Name'),v:h.ad,zorunlu:1}]);if(v?.[0]){h.ad=v[0].slice(0,100);ciz();kaydet()}}],null,
    [L('Sil','Delete'),()=>{S.aliskanlik.splice(i,1);ciz();kaydet();tost(`"${h.ad}" ${L('silindi','deleted')}`,L('Geri al','Undo'),()=>{S.aliskanlik.splice(i,0,h);ciz();kaydet()})},'teh'],null,kartAltMenu('gorevler')]);
};
// Subtasks: t.alt = [{t, d}]. Ticking them does not complete the task; a repeating task starts its subtasks over at the next date.
export function altIsaretle(i,j){const a=S.todos[i]?.alt?.[j];if(!a)return;a.d=!a.d;ciz();kaydet()}
export async function altEkle(i){
  const t=S.todos[i],v=await sor(L('Alt görev ekle','Add subtask'),[{ad:L('Alt görev','Subtask'),zorunlu:1,ipucu:L('Birden çok için virgülle ayır','Separate several with commas')}],L('Ekle','Add'));
  const l=(v?.[0]||'').split(',').map(s=>s.trim().slice(0,200)).filter(Boolean);if(!t||!l.length)return;
  t.alt=[...(t.alt||[]),...l.map(s=>({t:s,d:false}))].slice(0,30);ciz();kaydet();
}
export function altMenu(x,y,i,j){
  const t=S.todos[i],a=t?.alt?.[j];if(!a)return;
  menu(x,y,[[a.d?L('Geri al','Undo'):L('Tamamla','Complete'),()=>altIsaretle(i,j)],[L('Düzenle…','Edit…'),async()=>{const v=await sor(L('Alt görevi düzenle','Edit subtask'),[{ad:L('Alt görev','Subtask'),v:a.t,zorunlu:1}]);if(v?.[0]){a.t=v[0].slice(0,200);ciz();kaydet()}}],
    null,[L('Sil','Delete'),()=>{const el=$(`#todos [data-ao="${i}:${j}"]`);const bitir=()=>{t.alt.splice(j,1);if(!t.alt.length)delete t.alt;ciz();kaydet()};if(el&&K.dataset.anim!=='off'){el.classList.add('cik');setTimeout(bitir,animMs(250))}else bitir()},'teh']]);
}
$('#todos').onclick=e=>{
  const ai=e.target.closest('[data-ai]')?.dataset.ai;if(ai){const [i,j]=ai.split(':');return altIsaretle(+i,+j)}
  const {i,x,h,gun}=e.target.dataset;
  if(gun!==undefined){const a=S.aliskanlik[h];a.g=a.g||{};if(a.g[gun])delete a.g[gun];else a.g[gun]=1;ciz();kaydet();return}
  if(i!==undefined)isaretle(+i);else if(x!==undefined)sil(+x);
};
$('#todos').ondblclick=e=>{const r=e.target.closest('[data-r]');if(r&&!e.target.closest('button'))duzenle(+r.dataset.r)};
$('#todos').onkeydown=e=>{
  const i=e.target.dataset.i;if(i===undefined||!e.altKey||!['ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();const j=+i+(e.key==='ArrowUp'?-1:1);
  if(tasi(+i,j))$(`#todos [data-i="${j}"]`)?.focus();
};
$('#todos').ondragstart=e=>{const r=e.target.closest('[data-r]');if(!r)return;surukI=+r.dataset.r;r.classList.add('suruk');e.dataTransfer.effectAllowed='move'};
// the row under the pointer; a task's subtask list counts as the task
export const hedefSatir=e=>e.target.closest('[data-r]')||$(`#todos [data-r="${e.target.closest('[data-ar]')?.dataset.ar}"]`);
$('#todos').ondragover=e=>{
  if(surukI===null)return;e.preventDefault();
  const r=hedefSatir(e);
  for(const x of document.querySelectorAll('.ustu'))if(x!==r)x.classList.remove('ustu');
  r?.classList.add('ustu');
};
$('#todos').ondrop=e=>{e.preventDefault();const r=hedefSatir(e);if(r&&surukI!==null){const a=surukI;surukI=null;tasi(a,+r.dataset.r)}};
$('#todos').ondragend=()=>{surukI=null;ciz()};
$('#sekme').onclick=e=>{const v=e.target.dataset.v;if(v&&S&&v!==sekme){sekme=v;ciz();gecisOynat('#todos')}};
export const SUZ={tumu:L('Tümü','All'),bugun:L('Bugün','Today'),geciken:L('Geciken','Overdue')};
$('#suzEt').onclick=()=>{suz='tumu';ciz()};
$('#tmenu').onclick=e=>{
  if(!S)return;
  const b=e.currentTarget.getBoundingClientRect();
  if(sekme!=='gorev')return menu(b.right-190,b.bottom+6,[[L('Yeni alışkanlık','New habit'),()=>$('#yeni').focus()]]);
  const eski=S.todos,biten=eski.filter(t=>t.d).length;
  menu(b.right-190,b.bottom+6,[
    ...Object.keys(SUZ).map(v=>[L('Göster: ','Show: ')+SUZ[v],()=>{suz=v;ciz()},suz===v?'sec':'']),null,
    [L('Tümünü tamamla','Complete all'),()=>{let n=0;for(const t of S.todos)if(!t.tek&&!t.d){t.d=true;n++}bitenSay(n);ciz();kaydet()}], // counted for the 7-day chart like single ones
    [L('Önceliğe göre sırala','Sort by priority'),()=>{const o=S.todos.slice();S.todos.sort((a,b)=>(b.p||0)-(a.p||0)||(a.d-b.d));ciz();kaydet();tost(L('Sıralandı','Sorted'),L('Geri al','Undo'),()=>{S.todos=o;ciz();kaydet()})}],
    null,
    [`${L('Tamamlananları temizle (','Clear completed (')}${biten})`,()=>{
      if(!biten)return tost(L('Tamamlanmış görev yok','No completed tasks'));
      S.todos=eski.filter(t=>!t.d);ciz();kaydet();
      tost(biten+Ln(' görev silindi',' tasks deleted',biten,' task deleted'),L('Geri al','Undo'),()=>{S.todos=eski;ciz();kaydet()});
    },'teh']]);
};
export function sonAc(ac){
  $('#son').hidden=!ac;$('#sonBtn').setAttribute('aria-expanded',ac);
  if(!ac)$('#son').value='';
  $('#sonBtn').classList.toggle('dolu',ac&&!!$('#son').value);
}
$('#sonBtn').onclick=()=>{const ac=$('#son').hidden;sonAc(ac);if(ac)$('#son').focus()};
$('#son').oninput=()=>$('#sonBtn').classList.toggle('dolu',!!$('#son').value);
$('#tform').onsubmit=e=>{
  e.preventDefault();
  const t=$('#yeni').value.trim(),due=$('#son').value;
  if(!t||!S)return;
  if(sekme==='aliskanlik'){S.aliskanlik.push({ad:t.slice(0,100),g:{}});$('#yeni').value='';ciz();kaydet();return}
  if(suz!=='tumu')suz='tumu'; // yeni görev süzgeçte gizli kalmasın
  const c=due?{t}:gorevCoz(t); // a date typed in the text, unless one was picked
  S.todos.push(yeniGorev=due?{t,d:false,due}:c.due?{t:c.t,d:false,due:c.due}:{t,d:false});
  if(c.due)tost(L('Hatırlatma: ','Reminder: ')+kisaTarih(new Date(c.due)));
  $('#yeni').value='';sonAc(false);ciz();kaydet();
};

// Notlar: sekmeler, yapılacak kutuları
export function notCiz(){
  $('#nsek').innerHTML=S.notlar.map((n,i)=>`<button class="sek" data-n="${i}" aria-pressed="${i===S.aktifNot}" title="${esc(n.ad)}${L(' (çift tık: yeniden adlandır)">',' (double-click: rename)">')}${esc(n.ad)}</button>`).join('')
    +`<button class="sek" data-n="+" aria-label="${L('Yeni not','New note')}" title="${L('Yeni not','New note')}">${SVG(IKON.arti)}</button>`;
  $('#not').value=S.notlar[S.aktifNot].metin;notSay();notListe();
}
// On a wide card a note list on the left (name + first line) instead of tabs
export const notIlk=()=>S.aktifNot+'|'+S.notlar[S.aktifNot].metin.trim().split('\n',1)[0].slice(0,80); // what the list shows of the open note
export const notListe=()=>(notListe.ilk=notIlk(),$('#nliste').innerHTML=S.notlar.map((n,i)=>`<button data-n="${i}" aria-pressed="${i===S.aktifNot}" title="${esc(n.ad)}"><b>${esc(n.ad)}</b><small>${esc(n.metin.trim().split('\n')[0].slice(0,80))||L('Boş not','Empty note')}</small></button>`).join('')
  +`${L('<button data-n="+" title="Yeni not"><b>+ Yeni not</b></button>','<button data-n="+" title="New note"><b>+ New note</b></button>')}`);
// Notes extra: words, characters, last edit
export function notBilgi(){
  const n=S.notlar[S.aktifNot],m=n.metin.trim();
  ekYaz('#notEk',m?`<p>${m.split(/\s+/).length}${Ln(' kelime · ',' words · ',m.split(/\s+/).length,' word · ')}${n.metin.length}${Ln(' karakter',' characters',n.metin.length,' character')}${n.t?' · '+oncesi(n.t)+L(' düzenlendi',' edited'):''}</p>`:'');
}
export function notSay(){
  const q=ara(),m=S.notlar[S.aktifNot].metin;let t='';
  if(q){const n=S.notlar.reduce((a,x)=>a+x.metin.toLocaleLowerCase(LOC).split(q).length-1,0);t=n+Ln(' eşleşme',' matches',n,' match')+(n?L(' · Enter ile git',' · Enter to go'):'')}
  else{const k=(m.match(/^\s*- \[[ xX]\]/gm)||[]).length;if(k)t=(m.match(/^\s*- \[[xX]\]/gm)||[]).length+'/'+k+' ✓'}
  $('#nsay').textContent=t;notBilgi();
}
export const notSec=i=>{const d=i!==S.aktifNot;S.aktifNot=i;araPos=0;notCiz();kaydet();if(d)gecisOynat('#not')};
export async function notAdi(i){const n=S.notlar[i],v=await sor(L('Notun adı','Note name'),[{ad:L('Ad','Name'),v:n.ad,zorunlu:1}]);if(v?.[0]){n.ad=v[0].slice(0,40);notCiz();kaydet()}}
// checked list items ("- [x] …") of a note, with what is nested under them (deeper indented lines)
export function isaretliSil(m){
  const l=m.split('\n'),o=[];let derin=-1;
  for(const s of l){const g=s.match(/^\s*/)[0].length;
    if(derin>=0&&g>derin&&s.trim())continue;derin=-1;
    if(/^\s*- \[[xX]\]/.test(s)){derin=g;continue}
    o.push(s)}
  return o.join('\n');
}
export const notTasi=(i,j)=>{const l=S.notlar,a=l[S.aktifNot];l.splice(j,0,l.splice(i,1)[0]);S.aktifNot=l.indexOf(a);notCiz();kaydet()};
export const notMenu=(x,y,i)=>{const n=S.notlar[i],isaretli=/^\s*- \[[xX]\]/m.test(n.metin);menu(x,y,[[L('Yeniden adlandır…','Rename…'),()=>notAdi(i)],
  [L('Panoya kopyala','Copy to clipboard'),()=>navigator.clipboard.writeText(n.metin).then(()=>tost(L('Not kopyalandı','Note copied')),()=>tost(L('Kopyalanamadı','Could not copy')))],
  isaretli?[L('İşaretlenenleri temizle','Clear checked items'),()=>{const eski=n.metin;n.metin=isaretliSil(eski);n.t=Date.now();notCiz();kaydet();
    tost(L('İşaretlenenler temizlendi','Checked items cleared'),L('Geri al','Undo'),()=>{n.metin=eski;notCiz();kaydet()})}]:0,
  ...grup(L('Sıra','Order'),i>0&&[L('Sola taşı','Move left'),()=>notTasi(i,i-1)],i<S.notlar.length-1&&[L('Sağa taşı','Move right'),()=>notTasi(i,i+1)]),
  S.notlar.length>1?null:0,S.notlar.length>1?[L('Sil','Delete'),()=>{
    const n=S.notlar.splice(i,1)[0];S.aktifNot=i<S.aktifNot?S.aktifNot-1:Math.min(S.aktifNot,S.notlar.length-1);notCiz();kaydet(); // a note on the left gone: the open one moves one place left
    tost(`"${n.ad}" ${L('silindi','deleted')}`,L('Geri al','Undo'),()=>{S.notlar.splice(i,0,n);S.aktifNot=i;notCiz();kaydet()});
  },'teh']:0,null,kartAltMenu('notlar')])};
$('#nsek').onclick=e=>{
  const n=e.target.dataset.n;if(n===undefined||!S)return;
  if(n!=='+')return notSec(+n);
  S.notlar.push({ad:L('Not ','Note ')+(S.notlar.length+1),metin:''});notSec(S.notlar.length-1);$('#not').focus();
};
$('#nsek').ondblclick=e=>{const n=e.target.dataset.n;if(n!==undefined&&n!=='+')notAdi(+n)};
$('#nliste').onclick=e=>$('#nsek').onclick(e);$('#nliste').ondblclick=e=>$('#nsek').ondblclick(e);
// typing: the note list (name + first line) is redrawn only when the first line changes, not on every key
$('#not').oninput=e=>{if(S){const n=S.notlar[S.aktifNot];n.metin=e.target.value;n.t=Date.now();kaydet();notSay();
  if(notIlk()!==notListe.ilk)notListe()}};
// execCommand('insertText') is used so Ctrl+Z can undo it
$('#not').onkeydown=e=>{
  if(e.key!=='Enter'||e.altKey||e.shiftKey)return;
  const ta=e.target,v=ta.value,a=ta.selectionStart,b=v.lastIndexOf('\n',a-1)+1;
  let s=v.indexOf('\n',a);if(s<0)s=v.length;
  const satir=v.slice(b,s);
  if(e.ctrlKey){
    e.preventDefault();
    const m=satir.match(/^(\s*)- \[([ xX])\] /);
    if(m){const k=b+m[1].length+3;ta.setSelectionRange(k,k+1);document.execCommand('insertText',false,m[2]===' '?'x':' ');ta.setSelectionRange(a,a)}
    else{ta.setSelectionRange(b,b);document.execCommand('insertText',false,'- [ ] ');ta.setSelectionRange(a+6,a+6)}
    return;
  }
  const m=satir.match(/^(\s*)(- \[[ xX]\] |- |\* )/);
  if(!m||a!==ta.selectionEnd)return;
  e.preventDefault();
  if(satir===m[0]){ta.setSelectionRange(b,s);document.execCommand('delete')} // empty item: end the list
  else document.execCommand('insertText',false,'\n'+m[1]+m[2].replace(/[xX]/,' '));
};

// Reminders: one Windows notification for due tasks and (if enabled) events starting within 10 minutes
export const bildirilen=new Set();
export const etkDk=()=>[5,10,15,30].includes(+A('etkDk'))?+A('etkDk'):10; // reminder lead time (card setting)
// events of the next 6 months (ileri) without hidden calendars: reminders and the summary use these, whatever month the calendar shows
export const ileriGor=()=>{const g=gizliT();return ileri.filter(e=>e.start&&!g.includes(e._t))};
export function hatirlat(){
  if(!S)return;
  const simdi=new Date();let degisti=false;
  for(const t of S.todos)if(t.due&&!t.d&&!t.n&&new Date(t.due)<=simdi){bildir(t.tek?L('Hatırlatıcı · ','Reminder · ')+tekAd(t.tek):L('Hatırlatıcı','Reminder'),t.t);t.n=true;degisti=true}
  if(degisti){ciz();kaydet()}
  if(A('etk')!==false)for(const e of ileriGor()){
    const b=new Date(e.start.dateTime),k=b-simdi;
    if(k>0&&k<=etkDk()*6e4&&!bildirilen.has(e.id+e.start.dateTime)){bildirilen.add(e.id+e.start.dateTime);bildir(L('Yaklaşan etkinlik','Upcoming event'),`${e.summary||L('(başlıksız)','(untitled)')} · ${saat(b)}`)}
  }
  ozet();havaUyar();havaAksam();haftaBildir();
}
// Weather alert: once a day in the morning (05–12) for today's rain (≥60%), frost, thunderstorm, snow,
// strong gusts (≥60 km/h), extreme heat (≥35°) or poor air (European AQI over 60)
export function havaUyar(){
  const n=new Date(),g=gunStr(n),d=havaV?.daily;
  if(!S||A('havaUyari')===false||S.havaUyari===g||n.getHours()<5||n.getHours()>=12||d?.time?.[0]!==g)return; // wait if the data is not for today (old cache)
  const f=havaV.birim==='f',y=d.precipitation_probability_max?.[0],mn=d.temperature_2m_min?.[0],mx=d.temperature_2m_max?.[0],rz=d.wind_gusts_10m_max?.[0],tr=havaTur(d.weather_code?.[0]),aq=havaV.kalite?.european_aqi,u=[];
  if(tr==='firtina')u.push(L('gök gürültülü fırtına','thunderstorms'));else if(tr==='kar')u.push(L('kar','snow'));
  if(y>=60)u.push(L('yağış olasılığı ','rain chance ')+yz(y));if(typeof mn==='number'&&mn<=(f?32:0))u.push(`${L('don bekleniyor (en düşük ','frost expected (low ')}${Math.round(mn)}°)`);
  if(rz>=(f?37:60))u.push(L('kuvvetli rüzgâr (','strong gusts (')+Math.round(rz)+hizB(havaV)+')');
  if(mx>=(f?95:35))u.push(`${L('aşırı sıcak (en yüksek ','extreme heat (high ')}${Math.round(mx)}°)`);
  if(aq>60)u.push(L('hava kalitesi ','air quality ')+aqiAd(aq).toLocaleLowerCase(LOC));
  S.havaUyari=g;kaydet();if(u.length)bildir(L('Hava uyarısı','Weather alert'),L('Bugün ','Today ')+u.join(', ')+'.');
}
// Evening note: once a day after 18:00, tomorrow's weather in the main city
export function havaAksam(){
  const n=new Date(),g=gunStr(n),d=havaV?.daily;
  if(!S||A('havaAksam')===false||S.havaAksam===g||n.getHours()<18||d?.time?.[0]!==g||!d.time[1])return;
  const y=d.precipitation_probability_max?.[1]??0;
  S.havaAksam=g;kaydet();
  bildir(L('Yarın · ','Tomorrow · ')+havaV.sehir,`${WMO[d.weather_code[1]]||''}, ${Math.round(d.temperature_2m_max[1])}° / ${Math.round(d.temperature_2m_min[1])}°`+(y>=30?L(', yağış ',', rain ')+yz(y):'')+'.');
}
// Weekly summary, Monday to Sunday: focus, tasks, habits, screen time, each compared with the same days of the week before.
// Lines only for cards in use. Sunday 20:00: one notification (if RYOCS was closed then, at the next start until Monday night).
export const pztGun=d=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-(x.getDay()+6)%7);return x};
export const gunListe=(bas,n)=>[...Array(n)].map((_,i)=>{const d=new Date(bas);d.setDate(d.getDate()+i);return gunStr(d)});
export async function haftaVeri(bas,n){
  const bu=gunListe(bas,n),ob=new Date(bas);ob.setDate(ob.getDate()-7);const once=gunListe(ob,n);
  const top=(o,g)=>g.reduce((t,k)=>t+(+o?.[k]||0),0),r={};
  if(kartAcik('odak')){
    const log=S.odakLog||[],dk=g=>log.filter(x=>g.includes(x.g)).reduce((t,x)=>t+x.dk,0),ne={};
    for(const x of log)if(bu.includes(x.g)&&x.ne)ne[x.ne]=(ne[x.ne]||0)+x.dk;
    r.odak={n:top(S.odak,bu),n0:top(S.odak,once),dk:dk(bu),en:Object.entries(ne).sort((a,b)=>b[1]-a[1])[0]};
  }
  if(kartAcik('gorevler')){
    r.gorev={n:top(S.biten,bu),n0:top(S.biten,once)};
    if(S.aliskanlik.length)r.alis=S.aliskanlik.map(h=>({ad:h.ad,n:bu.filter(g=>h.g?.[g]).length}));
  }
  if(kartAcik('ekran')){
    const v=await api('/api/ekran',{}),gz=A('ekranGizli')||[];
    if(v.durum==='ok'&&v.veri?.gunler){
      const topla=g=>{const p={};for(const d of g)for(const [k,s] of Object.entries(v.veri.gunler[d]||{})){const a=ekranAdi(k);if(!gz.includes(a))p[a]=(p[a]||0)+s}return p};
      const p=topla(bu),t=Object.values(p).reduce((a,b)=>a+b,0),t0=Object.values(topla(once)).reduce((a,b)=>a+b,0);
      if(t||t0)r.ekran={t,t0,ort:t/n,ilk:Object.entries(p).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0])};
    }
  }
  return r;
}
// tam: a finished week (from the notification); otherwise this week so far, against the same days of last week
export async function haftaOzet(bas,tam=false){
  // on Monday the new week has one day: the finished week before it is the useful one
  if(!bas){bas=pztGun(new Date());if(new Date().getDay()===1){bas.setDate(bas.getDate()-7);tam=true}}
  const n=tam||pztGun(new Date())-bas!==0?7:(new Date().getDay()+6)%7+1,r=await haftaVeri(bas,n);
  const son=new Date(bas);son.setDate(son.getDate()+6);
  const fark=(a,b,f=x=>x)=>a===b?L('geçen haftayla aynı','same as last week'):(a>b?'↑ ':'↓ ')+f(Math.abs(a-b));
  const sat=(ad,ana,alt,f)=>`<div class="ar haftaS"><span><b>${ad}</b> ${ana}${alt?`<small>${alt}</small>`:''}</span><small class="hfFark">${f}</small></div>`;
  let h='';
  if(r.odak)h+=sat(L('Odak','Focus'),`${r.odak.n}${Ln(' tur',' rounds',r.odak.n,' round')}${r.odak.dk?' · '+sureYaz(r.odak.dk*6e4):''}`,r.odak.en?L('En çok: ','Most: ')+esc(r.odak.en[0])+' ('+sureYaz(r.odak.en[1]*6e4)+')':'',fark(r.odak.n,r.odak.n0,x=>x+Ln(' tur',' rounds',x,' round')));
  if(r.gorev)h+=sat(L('Görevler','Tasks'),`${r.gorev.n}${L(' tamamlandı',' completed')}`,'',fark(r.gorev.n,r.gorev.n0));
  if(r.alis)h+=sat(L('Alışkanlıklar','Habits'),'',r.alis.map(a=>esc(a.ad)+' '+a.n+'/'+n+(a.n===n?' 🔥':'')).join(' · '),'');
  if(r.ekran)h+=sat(L('Ekran süresi','Screen time'),`${ekranSure(r.ekran.t)} · ${L('günde ort. ','daily avg. ')}${ekranSure(r.ekran.ort)}`,r.ekran.ilk.map(esc).join(' · '),fark(Math.round(r.ekran.t/60),Math.round(r.ekran.t0/60),x=>sureYaz(x*6e4)));
  const tarih=d=>d.toLocaleDateString(LOC,{day:'numeric',month:'long'});
  pencere(`<div class="ic"><div class="dh"><h1>${L('Haftalık özet','Weekly summary')}</h1><button class="rb" data-kapat aria-label="${L('Kapat','Close')}" title="${L('Kapat (Esc)','Close (Esc)')}">${SVG(IKON.kapat)}</button></div>`
    +`<p class="m">${tarih(bas)} – ${tarih(son)}${n<7?L(' · şimdiye kadar, geçen haftanın aynı günleriyle',' · so far, against the same days of last week'):''}</p>`
    +(h||`<p class="m">${L('Bu hafta için gösterilecek bir şey yok: odak, görevler ya da ekran süresi kartı açık değil.','Nothing to show: the focus, tasks or screen time card is not open.')}</p>`)+'</div>');
}
// diagnosis for "animations stutter": frames per second as is and with the moving background hidden, and what draws them (GPU or software)
export const kareSay=ms=>new Promise(r=>{let n=0,uz=0;const t0=performance.now();let son=t0;const f=t=>{n++;uz=Math.max(uz,t-son);son=t;t-t0<ms?requestAnimationFrame(f):r({fps:Math.round(n*1e3/(t-t0)),uz:Math.round(uz)})};requestAnimationFrame(f)});
export async function kareOlc(){
  tost(L('Kare hızı ölçülüyor (6 sn), pencereyi önde tutun…','Measuring the frame rate (6 s), keep the window in front…'));
  const a=await kareSay(3000),ar=$('#arka');ar.style.display='none';const b=await kareSay(3000);ar.style.display='';
  let gpu='?';try{const g=document.createElement('canvas').getContext('webgl'),e=g?.getExtension('WEBGL_debug_renderer_info');gpu=g?(e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'webgl'):L('WebGL yok','no WebGL')}catch{}
  let pil='';try{const p=await navigator.getBattery?.();if(p)pil=` · ${L('pil','battery')} ${Math.round(p.level*100)}%${p.charging?L(' (şarjda)',' (charging)'):''}`}catch{}
  const m=`${a.fps} fps (${L('en uzun kare','longest frame')} ${a.uz} ms) · ${L('arka plan gizli','background hidden')}: ${b.fps} fps (${b.uz} ms) · ${L('cam','glass')}: ${A('cam')?L('açık','on'):L('kapalı','off')} · ${L('arka plan','background')}: ${K.dataset.arka||'-'} · ${L('animasyon','animation')}: ${K.dataset.anim||L('açık','on')} · ${innerWidth}×${innerHeight}@${devicePixelRatio}${pil} · GPU: ${gpu}`;
  api('/api/log',{mesaj:'kare: '+m});
  pencere(`<div class="ic"><div class="dh"><h1>${L('Kare hızı','Frame rate')}</h1><button class="rb" data-kapat aria-label="${L('Kapat','Close')}" title="${L('Kapat (Esc)','Close (Esc)')}">${SVG(IKON.kapat)}</button></div><p class="m" style="user-select:text">${esc(m)}</p></div>`);
}
// diagnosis for "cards overlap": each column's cards with their boxes and size rules, and which ones overlap
export function yerOlc(){
  const sat=[],ust=[];
  for(const [k,s] of Object.entries(KOLON)){const c=$(s),l=[...c.children].filter(kartAd);
    sat.push(`${k} (${Math.round(c.clientHeight)}/${c.scrollHeight}${c.style.gridTemplateRows?' rows '+c.style.gridTemplateRows:''})`);
    for(const e of l){const r=e.getBoundingClientRect(),cs=getComputedStyle(e);sat.push(`  ${kartAd(e)} y${Math.round(r.top+c.scrollTop)} h${Math.round(r.height)} içerik${e.scrollHeight} min${cs.minHeight} max${cs.maxHeight} ${e.className} ${cs.transform!=='none'?cs.transform:''}`)}
    for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const r=l[i].getBoundingClientRect(),q=l[j].getBoundingClientRect(),y=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(y>1&&Math.min(r.right,q.right)-Math.max(r.left,q.left)>1)ust.push(`${kartAd(l[i])}/${kartAd(l[j])} ${Math.round(y)}px`)}}
  const m=`${L('çakışan','overlapping')}: ${ust.join(', ')||L('yok','none')} · ${innerWidth}×${innerHeight}\n`+sat.join('\n');
  api('/api/log',{mesaj:'yer: '+m.replace(/\n/g,' | ')});
  pencere(`<div class="ic"><div class="dh"><h1>${L('Yerleşim','Layout')}</h1><button class="rb" data-kapat aria-label="${L('Kapat','Close')}" title="${L('Kapat (Esc)','Close (Esc)')}">${SVG(IKON.kapat)}</button></div><pre class="m" style="user-select:text;white-space:pre-wrap;font-size:11px">${esc(m)}</pre></div>`,true);
}
export function haftaBildir(n=new Date()){
  if(!S||A('haftaOzet')===false)return;
  let son=pztGun(n);son.setDate(son.getDate()+6);son.setHours(20,0,0,0); // this week's Sunday 20:00
  if(son>n)son.setDate(son.getDate()-7); // the last one that has passed
  const k=gunStr(son);if(S.haftaOzet===k)return;
  const ilk=S.haftaOzet===undefined;S.haftaOzet=k;kaydet();
  if(ilk||n-son>28*36e5)return; // first run of this version, or too late: no notification about an old week
  const bas=pztGun(son);
  bildir(L('Haftalık özetin hazır','Your weekly summary is ready'),L('Ctrl+F → "özet" ile de açabilirsin.','You can also open it with Ctrl+F → "summary".'));
  tost(L('Haftalık özetin hazır','Your weekly summary is ready'),L('Aç','Open'),()=>haftaOzet(bas,true));
}
// Morning summary: once on the first open of the day (after 05:00)
export let takvimDenendi=false;
export function ozet(){
  const n=new Date(),g=gunStr(n);
  if(!S||A('ozet')===false||S.ozet===g||n.getHours()<5||!havaDenendi||!takvimDenendi)return;
  const gb=S.todos.filter(t=>!t.d&&t.due&&t.due.slice(0,10)<=g),gec=gb.filter(t=>new Date(t.due)<n).length,p=[],c=[];
  p.push(gb.length?`${gb.length}${Ln(' görev',' tasks',gb.length,' task')}${gec?` (${gec}${Ln(' gecikmiş)',' overdue)',gec)}`:''}`:L('Bugün için görev yok','No tasks for today'));
  if(ileriT){ // the calendar answered in this session
    const l=ileriGor(),yarin=new Date(n);yarin.setDate(yarin.getDate()+1);
    const bugunEv=l.filter(e=>evGunde(e,g)),yarinEv=l.filter(e=>tur(e)&&evGun(e)===gunStr(yarin)); // tomorrow: only those that start
    const ozel=bugunEv.filter(tur),olagan=bugunEv.filter(e=>!tur(e));
    const ilk=olagan.filter(e=>e.start.dateTime&&new Date(e.start.dateTime)>n).sort((a,b)=>new Date(a.start.dateTime)-new Date(b.start.dateTime))[0];
    if(ilk)c.push(`${L('ilk etkinlik','first event')} ${saat(new Date(ilk.start.dateTime))} ${etkAd(ilk)}`);
    if(ozel.length)p.unshift(L('Bugün: ','Today: ')+ozel.map(etkAd).join(', '));
    p.push(olagan.length?`${olagan.length}${Ln(' etkinlik',' events',olagan.length,' event')}${ilk?L(', sıradaki ',', next ')+saat(new Date(ilk.start.dateTime)):''}`:L('etkinlik yok','no events'));
    if(yarinEv.length)p.push(L('Yarın: ','Tomorrow: ')+yarinEv.map(etkAd).join(', '));
  }
  if(havaV){const d=havaV.daily,y=d.precipitation_probability_max?.[0]??0;p.push(`${Math.round(d.temperature_2m_max[0])}° / ${Math.round(d.temperature_2m_min[0])}°${y>=40?L(', yağış ',', rain ')+yz(y):''}`)}
  // one sentence: first event, weather, waiting tasks; missing parts are skipped
  if(havaV?.current)c.push(`${L('hava','weather')} ${trK(WMO[havaV.current.weather_code]||'')} ${Math.round(havaV.current.temperature_2m)}°`.replace('  ',' '));
  const acik=S.todos.filter(t=>!t.d).length;if(acik)c.push(acik+Ln(' görev bekliyor',' tasks waiting',acik,' task waiting'));
  const cumle=c.join(', ');
  bildir(n.getHours()<12?selamAd(L('Günaydın','Good morning'),A('ad')):L('Günün özeti','Today\'s summary'),p.join(' · '),cumle&&cumle[0].toLocaleUpperCase(LOC)+cumle.slice(1)+'.');
  S.ozet=g;kaydet();
}

// Search: searches everywhere as you type (apps, tasks, habits, notes, events, links, commands).
// ↑/↓ select, Enter open, Esc close. The task and habit lists are still filtered as before.
// Turkish- and accent-insensitive: "odev" finds "Ödev", "saglik" finds "Sağlık" (the mapping keeps the length, so the match position is used on the text as is)
export const katla=x=>String(x??'').toLocaleLowerCase(LOC).replace(/[çğıöşüâîûąćęłńóśźżáéíñú]/g,c=>({ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u',â:'a',î:'i',û:'u',ą:'a',ć:'c',ę:'e',ł:'l',ń:'n',ó:'o',ś:'s',ź:'z',ż:'z',á:'a',é:'e',í:'i',ñ:'n',ú:'u'})[c]);
export let araL=[],araSec=0;
export const SIM={komut:'M13 3 4 14h7l-1 7 9-11h-7z',gorev:'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',not:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm-1 7V3.5L18.5 9z',etkinlik:'M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V9h14z',baglanti:'M3.9 12a3.1 3.1 0 0 1 3.1-3.1h4V7H7a5 5 0 0 0 0 10h4v-1.9H7A3.1 3.1 0 0 1 3.9 12zM8 13h8v-2H8zm9-6h-4v1.9h4a3.1 3.1 0 0 1 0 6.2h-4V17h4a5 5 0 0 0 0-10z',aliskanlik:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-2 15-5-5 1.4-1.4L10 14.2l7.6-7.6L19 8z'};
export const simgeSvg=t=>`<i class="si"><svg viewBox="0 0 24 24"><path d="${SIM[t]}"/></svg></i>`;
// highlights the matching part; if it is inside the text, gives a short excerpt around it
export function eslesmeIsaretle(m,q,kes){ // search: the matching part is <mark> (not to be confused with the task's isaretle(i))
  m=String(m??'');const i=katla(m).indexOf(q);if(i<0)return esc(kes?m.slice(0,kes):m);
  let a=0,b=m.length;if(kes&&m.length>kes){a=Math.max(0,i-Math.floor(kes/3));b=Math.min(m.length,a+kes)}
  return (a?'…':'')+esc(m.slice(a,i))+'<mark>'+esc(m.slice(i,i+q.length))+'</mark>'+esc(m.slice(i+q.length,b))+(b<m.length?'…':'');
}
export function komutlar(){
  const koyu=K.dataset.theme==='dark';
  return [
    [L('Yeni görev','New task'),L('görev ekle yapılacak','add task todo'),()=>{if(sekme!=='gorev')$('#sekme [data-v=gorev]').click();$('#yeni').focus()}],
    [L('Yeni not','New note'),L('not ekle','add note'),()=>$('#nsek [data-n="+"]').click()],
    [L('Etkinlik ekle','Add event'),L('takvim etkinlik','calendar event'),()=>gBagli?ayGit(0).then(()=>{secili=new Date();secili.setHours(0,0,0,0);izgara();formCiz();$('#etkAd')?.focus()}):tost(L('Önce Google Takvim’i bağlayın','Connect Google Calendar first'))],
    [L('Önemli tarih ekle','Add important date'),L('doğum günü yıldönümü','birthday anniversary'),()=>gBagli?onemliEkle():tost(L('Önce Google Takvim’i bağlayın','Connect Google Calendar first'))],
    [L('Uygulama ekle','Add app'),L('oyun kısayol','game shortcut'),()=>uygEkle()],
    [L('Bugüne git','Go to today'),L('takvim bugün','calendar today'),()=>ayGit(0)],
    [koyu?L('Açık temaya geç','Switch to light theme'):L('Koyu temaya geç','Switch to dark theme'),L('tema gece gündüz','theme night day'),()=>{S.tema=koyu?'':'dark';const k=$('#ara').getBoundingClientRect();temaGecis(k.left+k.width/2,k.top+k.height/2);kaydet()}],
    [(A('cam')?L('Cam görünümü kapat','Turn off glass look'):L('Cam görünümü aç','Turn on glass look')),L('cam tema skin','glass theme skin'),()=>{S.ayar.cam=!A('cam');temaGecis();kaydet()}],
    [O.bitis?L('Odağı duraklat','Pause focus'):L('Odak başlat','Start focus'),L('pomodoro odak zamanlayıcı','pomodoro focus timer'),()=>$('#obas').click()],
    [L('Haftalık özet','Weekly summary'),L('özet hafta rapor istatistik','summary week report stats'),()=>haftaOzet()],
    ...(A('gelistirici')?[[L('Kare hızını ölç','Measure the frame rate'),L('fps animasyon takılma geliştirici','fps animation stutter developer'),()=>kareOlc()],
    [L('Yerleşimi denetle','Check the layout'),L('kart çakışma üst üste geliştirici','card overlap developer'),()=>yerOlc()]]:[]),
    [L('Ayarlar','Settings'),L('ayar seçenek','settings options'),()=>ayarAc()],
    [L('Yenile','Refresh'),L('güncelle','update reload'),()=>hepsi()],
  ];
}
export function araHesapla(qHam){
  const q=katla(qHam.trim());if(!q)return[];
  const gruplar=[],puan=t=>{const x=katla(t),i=x.indexOf(q);return i<0?-1:i===0?3:/[\s\-·(]/.test(x[i-1])?2:1};
  const grup=(ad,l,en=5)=>{l=l.filter(o=>o.p>=0).sort((a,b)=>b.p-a.p).slice(0,en);if(l.length)gruplar.push([ad,l])};
  grup(L('Uygulamalar','Apps'),S.uygulamalar.map((u,i)=>({p:puan(u.ad),si:u.simge?`<img class="si" src="${esc(u.simge)}" alt="">`:`<i class="si" style="background:${harfRenk(u.ad)};color:#fff">${esc((u.ad[0]||'?').toLocaleUpperCase(LOC))}</i>`,ad:eslesmeIsaretle(u.ad,q),alt:L('Aç','Open'),fn:()=>uygAc(i)})));
  grup(L('Komutlar','Commands'),komutlar().map(([ad,ek,fn])=>({p:Math.max(puan(ad),puan(ek)-1),si:simgeSvg('komut'),ad:eslesmeIsaretle(ad,q),alt:'',fn})),4);
  grup(L('Görevler','Tasks'),S.todos.map((t,i)=>{const a=puan(t.t)<0&&t.alt?.find(a=>katla(a.t).includes(q)); // found by a subtask: shown under the task
    return {p:(a?.5:puan(t.t))-(t.d?.5:0),si:simgeSvg('gorev'),ad:a?esc(t.t):eslesmeIsaretle(t.t,q),alt:a?eslesmeIsaretle(a.t,q):(t.d?L('Tamamlandı','Completed'):'')+(t.due?(t.d?' · ':'')+new Date(t.due).toLocaleDateString(LOC,{day:'numeric',month:'short'}):''),fn:()=>gorevGoster('gorev',i)}}));
  grup(L('Alışkanlıklar','Habits'),S.aliskanlik.map((h,i)=>({p:puan(h.ad),si:simgeSvg('aliskanlik'),ad:eslesmeIsaretle(h.ad,q),alt:'',fn:()=>gorevGoster('aliskanlik',i)})),3);
  grup(L('Notlar','Notes'),S.notlar.map((n,k)=>{const pa=puan(n.ad),pm=katla(n.metin).includes(q)?1:-1;return{p:Math.max(pa,pm),si:simgeSvg('not'),ad:eslesmeIsaretle(n.ad,q),alt:pm>0?eslesmeIsaretle(n.metin.replace(/\s+/g,' '),q,70):'',fn:()=>notBul(k,q)}}));
  const gor=new Set(),ev=[...ileri,...evler].filter(e=>e.start&&!gor.has(e.id+e._t)&&gor.add(e.id+e._t));
  grup(L('Etkinlikler','Events'),ev.map(e=>({p:Math.max(puan(e.summary),e.location&&puan(e.location)>=0?.5:-1),si:simgeSvg('etkinlik'),ad:eslesmeIsaretle(etkAd(e),q),alt:gunleri(e).length>1?aralikYazi(e):zaman(e).toLocaleDateString(LOC,{day:'numeric',month:'short',year:zaman(e).getFullYear()!==new Date().getFullYear()?'numeric':undefined})+(e.start.dateTime?' '+saat(zaman(e)):''),fn:()=>etkinlikAc(e)})));
  grup(L('Bağlantılar','Links'),S.links.map((l,i)=>({p:Math.max(puan(l.a),puan(l.u)-1),si:simgeSvg('baglanti'),ad:eslesmeIsaretle(l.a,q),alt:esc(l.u.replace(/^https?:\/\//,'')),fn:()=>linkAc(i)})),3);
  return gruplar;
}
export function araCiz(){
  const kut=$('#araSonuc'),q=$('#ara').value.trim();
  if(!q||!S||document.activeElement!==$('#ara')){kut.hidden=true;$('#ara').setAttribute('aria-expanded','false');return}
  const g=araHesapla(q);araL=g.flatMap(x=>x[1]);araSec=Math.min(araSec,Math.max(0,araL.length-1));
  let n=0;
  kut.classList.toggle('gelis',q!==araCiz.q||kut.hidden);araCiz.q=q; // results come in one after another on a new search; not while selecting with ↑/↓
  kut.innerHTML=(g.length?g.map(([ad,l])=>`<h6>${ad}</h6>`+l.map(o=>`<button role="option" id="ar${n}" data-ar="${n}" style="--i:${n}" aria-selected="${n++===araSec}">${o.si}<b>${o.ad}</b><small>${o.alt}</small></button>`).join('')).join('')
    :`<p class="m" style="padding:6px 10px">${L('“','No results for “')}${esc(q)}${L('” için sonuç yok.</p>','”.</p>')}`)
    +L('<div class="ipucu"><span><kbd>↑</kbd> <kbd>↓</kbd> seç</span><span><kbd>Enter</kbd> aç</span><span><kbd>Esc</kbd> kapat</span></div>','<div class="ipucu"><span><kbd>↑</kbd> <kbd>↓</kbd> select</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div>');
  const r=$('#ara').getBoundingClientRect();kut.style.top=r.bottom+8+'px';kut.style.left=Math.max(8,Math.min(r.right-420,innerWidth-428))+'px';
  kut.hidden=false;$('#ara').setAttribute('aria-expanded','true');$('#ara').setAttribute('aria-activedescendant','ar'+araSec);
}
export function araCalistir(i){
  const o=araL[i];if(!o)return;
  const q=$('#ara').value;$('#ara').value='';araPos=0;araSec=0;$('#araSonuc').hidden=true;if(S)ciz();
  $('#ara').blur();o.fn(q);
}
// Shows a task/habit in its list: switches tab, removes the filter, scrolls to the row and highlights it
export function gorevGoster(t,i){
  if(sekme!==t)$(`#sekme [data-v=${t}]`).click();if(suz!=='tumu'){suz='tumu';ciz()}
  const r=$(`#todos [data-${t==='gorev'?'r':'h'}="${i}"]`);if(!r)return;
  r.scrollIntoView({block:'center',behavior:'smooth'});r.classList.remove('vurgu');void r.offsetWidth;r.classList.add('vurgu');
}
// Opens the note and selects the searched place
export function notBul(k,q){
  if(k!==S.aktifNot)notSec(k);
  const ta=$('#not'),i=katla(ta.value).indexOf(q);ta.focus();
  if(i>=0){ta.setSelectionRange(i,i+q.length);const satir=ta.value.slice(0,i).split('\n').length-1;ta.scrollTop=Math.max(0,satir*parseFloat(getComputedStyle(ta).lineHeight)-ta.clientHeight/3)}
}
$('#araSonuc').addEventListener('mousedown',e=>e.preventDefault()); // the search box must not lose focus on click
$('#araSonuc').onclick=e=>{const b=e.target.closest('[data-ar]');if(b)araCalistir(+b.dataset.ar)};
$('#ara').addEventListener('focus',araCiz);$('#ara').addEventListener('blur',()=>setTimeout(araCiz,0));
addEventListener('resize',()=>{if(!$('#araSonuc').hidden)araCiz()});
export let araPos=0;
$('#ara').oninput=()=>{araPos=0;araSec=0;if(S){ciz();araCiz()}};
$('#ara').onkeydown=e=>{
  if(!$('#araSonuc').hidden&&araL.length&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();araSec=(araSec+(e.key==='ArrowDown'?1:-1)+araL.length)%araL.length;araCiz();$('#ar'+araSec)&&yaziKaydir({target:$('#ar'+araSec)});$('#ar'+araSec)?.scrollIntoView({block:'nearest'});return}
  if(e.key==='Escape'){if($('#ara').value){e.preventDefault();e.stopPropagation();$('#ara').value='';araPos=0;if(S)ciz();araCiz()}else $('#ara').blur();return}
  if(e.key==='Enter'&&!$('#araSonuc').hidden&&araL.length){e.preventDefault();return araCalistir(araSec)}
  const q=ara();if(e.key!=='Enter'||!q||!S)return;
  const es=[];S.notlar.forEach((n,k)=>{const m=n.metin.toLocaleLowerCase(LOC);for(let i=m.indexOf(q);i>=0;i=m.indexOf(q,i+1))es.push([k,i])});
  if(!es.length)return;
  const [k,i]=es.find(([k,i])=>k>S.aktifNot||(k===S.aktifNot&&i>=araPos))||es[0];
  if(k!==S.aktifNot){S.aktifNot=k;notCiz();kaydet()}
  const ta=$('#not');ta.focus();ta.setSelectionRange(i,i+q.length);araPos=i+q.length;
  $('#ara').focus(); // so typing can continue; the selection stays visible in the note
};

// Apps and games: added from desktop shortcuts or with Browse, opened on click
export const harfRenk=a=>C[[...a].reduce((t,c)=>t+c.charCodeAt(0),0)%C.length];
export const uygSimge=u=>u.simge?`<img src="${esc(u.simge)}" alt="">`:`<i style="--c:${harfRenk(u.ad)}">${esc((u.ad[0]||'?').toLocaleUpperCase(LOC))}</i>`;
export function uygCiz(){
  const l=S.uygulamalar;
  $('#uyglar').innerHTML=l.length
    ?l.map((u,i)=>`<button class="uygB" data-u="${i}" draggable="true" title="${esc(u.ad)}${i<9?` (Alt+${i+1})`:''}${L(' — aç (sağ tık: düzenle, sürükle: sırala)">',' — open (right-click: edit, drag: reorder)">')}${uygSimge(u)}<span>${esc(u.ad)}</span></button>`).join('')
      +`${L('<button class="uygB yeni" data-u="+" title="Uygulama ya da oyun ekle"><i>+</i><span>Ekle</span></button>','<button class="uygB yeni" data-u="+" title="Add an app or game"><i>+</i><span>Add</span></button>')}`
    :`${L('<div class="uygBos"><p class="m">En çok kullandığın uygulamaları ve oyunları buraya ekle; tek tıkla açılsınlar.</p><button class="btn ana" data-u="+">Uygulama ekle</button></div>','<div class="uygBos"><p class="m">Add the apps and games you use most; open them with one click.</p><button class="btn ana" data-u="+">Add app</button></div>')}`;
  // Recently opened: only visible while the card fills empty space (CSS)
  const son=l.map((u,i)=>[u,i]).filter(([u])=>u.son).sort((a,b)=>b[0].son-a[0].son).slice(0,8);
  const cok=l.map((u,i)=>[u,i]).filter(([u])=>u.n).sort((a,b)=>b[0].n-a[0].n).slice(0,6),en=cok[0]?.[0].n||1;
  $('#uygSon').innerHTML=l.length?L('<div class="uygBol"><div><h3>Son açılanlar</h3>','<div class="uygBol"><div><h3>Recently opened</h3>')+(son.length?son.map(([u,i])=>`<button data-u="${i}" title="${esc(u.ad)}${L(' — aç">',' — open">')}${uygSimge(u)}<span>${esc(u.ad)}</span><small>${u.n}${Ln(' kez · ',' times · ',u.n,' time · ')}${oncesi(u.son)}</small></button>`).join(''):L('<p class="m">Açtığın uygulamalar burada görünür.</p>','<p class="m">Apps you open appear here.</p>'))
    +L('</div><div><h3>En çok açılanlar</h3>','</div><div><h3>Most opened</h3>')+(cok.length?cok.map(([u,i])=>`<button data-u="${i}" title="${esc(u.ad)} — ${u.n}${Ln(' kez açıldı" style="background:linear-gradient(90deg,var(--ln) ',' times opened" style="background:linear-gradient(90deg,var(--ln) ',u.n,' time opened" style="background:linear-gradient(90deg,var(--ln) ')}${u.n/en*100}%,transparent 0)">${uygSimge(u)}<span>${esc(u.ad)}</span><small>${u.n}</small></button>`).join(''):L('<p class="m">Henüz yok.</p>','<p class="m">Nothing yet.</p>'))+'</div></div>':'';
  uygSuz();
}
// App search (visible when the card is large): filters icons and lists, Enter opens the first
export function uygSuz(){
  const q=katla($('#uygAra').value.trim());
  for(const b of document.querySelectorAll('#uyglar [data-u],#uygSon [data-u]'))if(b.dataset.u!=='+')b.hidden=!!q&&!katla(S.uygulamalar[+b.dataset.u]?.ad).includes(q);
}
$('#uygAra').oninput=uygSuz;
$('#uygAra').onkeydown=e=>{
  if(e.key==='Enter'){const b=$('#uyglar [data-u]:not([hidden]):not([data-u="+"])');if(b)uygAc(+b.dataset.u)}
  else if(e.key==='Escape'&&e.target.value){e.stopPropagation();e.target.value='';uygSuz()}
};
export const oncesi=t=>{const dk=Math.floor((Date.now()-t)/6e4);return dk<1?L('az önce','just now'):dk<60?Lf('{0} dk önce','{0} min ago',dk):dk<1440?Lf('{0} sa önce','{0} h ago',Math.floor(dk/60)):new Date(t).toLocaleDateString(LOC,{day:'numeric',month:'short'})};
export async function uygAc(i,yonetici){
  const u=S.uygulamalar[i];if(!u)return;
  $(`#uyglar [data-u="${i}"]`)?.classList.remove('acil');void document.body.offsetWidth;$(`#uyglar [data-u="${i}"]`)?.classList.add('acil');
  const r=await api('/api/uygulama',{yol:u.yol,yonetici:!!yonetici});
  // a moved or uninstalled app: removing it is offered right in the message
  if(r.durum==='ok')tost(u.ad+L(' açılıyor…',' opening…'));
  else tost(u.ad+L(' açılamadı: ',' could not be opened: ')+String(r.durum).slice(0,120),L('Kaldır','Remove'),()=>{const k=S.uygulamalar.indexOf(u);if(k>=0){S.uygulamalar.splice(k,1);uygCiz();kaydet()}});
  if(r.durum==='ok'){u.n=(u.n||0)+1;u.son=Date.now();uygCiz();kaydet()}
}
$('#uyglar').onclick=$('#uygSon').onclick=e=>{const b=e.target.closest('[data-u]');if(!b||!S)return;if(b.dataset.u==='+')uygEkle();else uygAc(+b.dataset.u)};
$('#uygEkle').onclick=()=>S&&uygEkle();
// Drag an icon onto another to put it there
export let uygSur=-1;
$('#uyglar').addEventListener('dragstart',e=>{const b=e.target.closest?.('[data-u]');if(!b||b.dataset.u==='+')return e.preventDefault();uygSur=+b.dataset.u;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');b.classList.add('surukle')});
$('#uyglar').addEventListener('dragover',e=>{const b=e.target.closest?.('[data-u]');if(uygSur<0||!b||b.dataset.u==='+')return;e.preventDefault();for(const x of $('#uyglar').querySelectorAll('.hedef'))x.classList.toggle('hedef',x===b);b.classList.add('hedef')});
$('#uyglar').addEventListener('drop',e=>{const b=e.target.closest?.('[data-u]');if(uygSur<0||!b||b.dataset.u==='+')return;e.preventDefault();const k=+b.dataset.u,l=S.uygulamalar;
  if(k!==uygSur){l.splice(k,0,l.splice(uygSur,1)[0]);kaydet()}uygSur=-1;uygCiz()});
$('#uyglar').addEventListener('dragend',()=>{uygSur=-1;for(const x of $('#uyglar').querySelectorAll('.surukle,.hedef'))x.classList.remove('surukle','hedef')});
// Alt+1…9: the first nine apps (while RYOCS has the focus, not while typing or in a dialog)
addEventListener('keydown',e=>{
  if(!S||!e.altKey||e.ctrlKey||e.shiftKey||!/^Digit[1-9]$/.test(e.code)||e.target.closest?.('input,textarea')||document.querySelector('dialog[open]'))return;
  const i=+e.code.slice(5)-1;if(S.uygulamalar[i]){e.preventDefault();uygAc(i)}
});
export const uygMenu=(x,y,i)=>{const l=S.uygulamalar,u=l[i];menu(x,y,[[L('Aç','Open'),()=>uygAc(i)],/\.exe$/i.test(u.yol)?[L('Yönetici olarak aç','Open as administrator'),()=>uygAc(i,true)]:0,null,[L('Yeniden adlandır…','Rename…'),async()=>{const v=await sor(L('Yeniden adlandır','Rename'),[{ad:L('Ad','Name'),v:u.ad,zorunlu:1}]);if(v?.[0]){u.ad=v[0].slice(0,60);uygCiz();kaydet()}}],
  ...grup(L('Sıra','Order'),i>0&&[L('Sola taşı','Move left'),()=>{l.splice(i-1,0,l.splice(i,1)[0]);uygCiz();kaydet()}],i<l.length-1&&[L('Sağa taşı','Move right'),()=>{l.splice(i+1,0,l.splice(i,1)[0]);uygCiz();kaydet()}]),
  null,[L('Kaldır','Remove'),()=>{l.splice(i,1);uygCiz();kaydet();tost(`"${u.ad}${L('" kaldırıldı','" removed')}`,L('Geri al','Undo'),()=>{l.splice(i,0,u);uygCiz();kaydet()})},'teh'],null,kartAltMenu('uygulamalar')])};
// Add dialog: pick a desktop shortcut or find a file with Browse
export async function uygEkle(){
  const d=pencere(`${L('<div class="ic"><div class="dh"><h1>Uygulama ya da oyun ekle</h1><button class="rb" data-kapat aria-label="Kapat" title="Kapat (Esc)">','<div class="ic"><div class="dh"><h1>Add an app or game</h1><button class="rb" data-kapat aria-label="Close" title="Close (Esc)">')}${SVG(IKON.kapat)}${L('</button></div>\n    <p class="m">Masaüstündeki kısayollardan seç ya da bilgisayarında bir uygulama bul (.exe, .lnk, Steam kısayolu).</p>\n    <div class="secList" id="uygSec"><p class="m yuk">Masaüstü kısayolları okunuyor…</p></div>\n    <div class="db"><button class="btn" id="uygGozat">Gözat…</button><button class="btn" data-kapat>Vazgeç</button><button class="btn ana" id="uygTamam" disabled>Ekle</button></div></div>','</button></div>\n    <p class="m">Pick from your desktop shortcuts or find an app on your computer (.exe, .lnk, Steam shortcut).</p>\n    <div class="secList" id="uygSec"><p class="m yuk">Reading desktop shortcuts…</p></div>\n    <div class="db"><button class="btn" id="uygGozat">Browse…</button><button class="btn" data-kapat>Cancel</button><button class="btn ana" id="uygTamam" disabled>Add</button></div></div>')}`,true);
  const var_=new Set(S.uygulamalar.map(u=>u.yol.toLocaleLowerCase(LOC))),secili=new Map();
  const tamam=()=>{const b=d.querySelector('#uygTamam');b.disabled=!secili.size;b.textContent=secili.size>1?secili.size+Ln(' uygulama ekle',' apps to add',secili.size,' app to add'):L('Ekle','Add')};
  const ekle=async l=>{
    const r=await api('/api/simgeler',{yollar:l.map(u=>u.yol)}),sm=r.durum==='ok'?r.veri:{};
    for(const u of l)S.uygulamalar.push({ad:u.ad.slice(0,60),yol:u.yol,simge:sm[u.yol]||''});
    uygCiz();kaydet();tost(l.length>1?l.length+Ln(' uygulama eklendi',' apps added',l.length,' app added'):l[0].ad+L(' eklendi',' added'));
  };
  d.querySelector('#uygGozat').onclick=async()=>{
    const r=await api('/api/dosya-sec',{});
    if(r.durum!=='ok'||!r.veri)return;
    const yol=r.veri,ad=yol.split('\\').pop().replace(/\.(exe|lnk|url|appref-ms)$/i,'');
    if(var_.has(yol.toLocaleLowerCase(LOC)))return tost(ad+L(' zaten ekli',' is already added'));
    kapat(d);ekle([{ad,yol}]);
  };
  d.querySelector('#uygTamam').onclick=()=>{const l=[...secili.values()];kapat(d);ekle(l)};
  const r=await api('/api/kisayollar');if(!d.open)return;
  const l=r.durum==='ok'?r.veri:[],kut=d.querySelector('#uygSec');
  if(!l.length){kut.innerHTML=L('<p class="m">Masaüstünde kısayol bulunamadı. Gözat ile ekleyebilirsin.</p>','<p class="m">No shortcuts found on the desktop. Use Browse to add one.</p>');return}
  kut.innerHTML=l.map((u,i)=>{const ekli=var_.has(u.yol.toLocaleLowerCase(LOC));return `<button data-k="${i}" aria-pressed="false"${ekli?L(' disabled title="Zaten ekli"',' disabled title="Already added"'):''}><i></i><span>${esc(u.ad)}</span></button>`}).join('');
  kut.onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const u=l[+b.dataset.k],on=!secili.has(u.yol);on?secili.set(u.yol,u):secili.delete(u.yol);b.setAttribute('aria-pressed',on);tamam()};
  const sm=await api('/api/simgeler',{yollar:l.map(u=>u.yol)});
  if(sm.durum==='ok'&&d.open)for(const b of kut.querySelectorAll('[data-k]')){const s=sm.veri[l[+b.dataset.k].yol];if(s)b.querySelector('i').outerHTML=`<img src="${esc(s)}" alt="">`}
}

// Quick links
// Site icons: fetched once per host by Rust from the site itself and kept in localStorage; a failed host is tried again after a day.
// The letter stays under the icon and shows if there is no icon or the image cannot be drawn.
export let FAV={};try{FAV=JSON.parse(localStorage.fav||'{}')}catch{}
export const favHost=u=>{try{const x=new URL(u);return /^https?:$/.test(x.protocol)?x.host:''}catch{return''}},favSor=new Set();
export function linkCiz(){
  $('#linkler').innerHTML=S.links.map((l,i)=>{const f=FAV[favHost(l.u)]?.v;return `<button class="rb" data-l="${i}" title="${esc(l.a)} — ${esc(l.u)}" aria-label="${esc(l.a)}${L(' aç">',' open">')}${f?`<img src="${esc(f)}" alt="" onerror="this.remove()">`:''}<span>${esc((l.a[0]||'?').toLocaleUpperCase(LOC))}</span></button>`}).join('')
    +`<button class="rb" data-l="+" title="${L('Hızlı ekle','Quick add')}" aria-label="${L('Hızlı ekle','Quick add')}" aria-haspopup="menu">${SVG(IKON.arti)}</button>`;
  tasma($('#linkler'));
  for(const l of S.links){const h=favHost(l.u),o=FAV[h];if(!h||favSor.has(h)||o&&(o.v||Date.now()-o.t<864e5))continue;favSor.add(h);
    api('/api/favicon?u='+encodeURIComponent(l.u)).then(r=>{const v=r.durum==='ok'&&typeof r.veri==='string'&&r.veri.startsWith('data:image/')&&r.veri.length<2e5?r.veri:'';
      if(r.durum===AG_YOK)return favSor.delete(h); // offline: try again next time
      FAV[h]={v,t:Date.now()};try{localStorage.fav=JSON.stringify(FAV)}catch{}if(v)linkCiz()})}
}
export const tasma=l=>l.classList.toggle('tasar',l.scrollWidth>l.clientWidth+1&&l.scrollLeft+l.clientWidth<l.scrollWidth-2);
// a ResizeObserver also catches a card resized by hand, not only the window
export const tasmaRO=new ResizeObserver(l=>l.forEach(e=>tasma(e.target)));
for(const s of ['#linkler','#hKat']){tasmaRO.observe($(s));$(s).addEventListener('scroll',e=>tasma(e.currentTarget))}
export async function linkDuzenle(i){
  const l=S.links[i]||{},v=await sor(l.a?L('Bağlantıyı düzenle','Edit link'):L('Bağlantı ekle','Add link'),[{ad:L('Ad','Name'),v:l.a,zorunlu:1,ipucu:L('Posta','Mail')},{ad:L('Adres','Address'),v:l.u,zorunlu:1,ipucu:'mail.google.com'}],l.a?L('Kaydet','Save'):L('Ekle','Add'));
  if(!v||!v[0]||!v[1])return;
  const yeni={a:v[0],u:/^https?:\/\//i.test(v[1])?v[1]:'https://'+v[1]};
  if(l.a)S.links[i]=yeni;else S.links.push(yeni);
  linkCiz();kaydet();
}
export const linkAc=i=>api('/api/open',{url:S.links[i].u}).then(r=>{if(r.durum!=='ok')tost(String(r.durum).slice(0,120))});
export const linkMenu=(x,y,i)=>menu(x,y,[[L('Aç','Open'),()=>linkAc(i)],[L('Düzenle…','Edit…'),()=>linkDuzenle(i)],null,[L('Sil','Delete'),()=>{
  const l=S.links.splice(i,1)[0];linkCiz();kaydet();
  tost(`"${l.a}" ${L('silindi','deleted')}`,L('Geri al','Undo'),()=>{S.links.splice(i,0,l);linkCiz();kaydet()});
},'teh']]);
// Smooth scrolling: one mouse wheel step glides over a few frames instead of jumping at once.
// Small touchpad steps and disabled animation (Settings / reduced motion in the system) are left as they are.
export let kay=null;
export function yumusak(el,yatay,px){
  const p=yatay?'scrollLeft':'scrollTop',max=yatay?el.scrollWidth-el.clientWidth:el.scrollHeight-el.clientHeight;
  if(K.dataset.anim==='off'||Math.abs(px)<50){el[p]+=px;return}
  if(kay?.el!==el||kay.p!==p||!kay.raf){if(kay?.raf)cancelAnimationFrame(kay.raf);kay={el,p,h:el[p],raf:0}}
  kay.h=Math.max(0,Math.min(max,kay.h+px)); // consecutive steps are added to the target
  const k=kay,adim=()=>{const d=k.h-el[p],o=el[p];if(Math.abs(d)<1)return k.raf=0;
    el[p]+=Math.sign(d)*Math.max(1,Math.abs(d)*.22);k.raf=el[p]===o?0:requestAnimationFrame(adim)}; // stop if it does not move: no endless loop
  if(!k.raf)k.raf=requestAnimationFrame(adim);
}
for(const s of ['#linkler','#nsek','#hKat'])$(s).addEventListener('wheel',e=>{const el=e.currentTarget;if(el.scrollWidth>el.clientWidth&&e.deltaY){yumusak(el,true,e.deltaY);e.preventDefault()}},{passive:false});
addEventListener('wheel',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.shiftKey||K.dataset.anim==='off'||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  const px=e.deltaMode===1?e.deltaY*40:e.deltaY;if(Math.abs(px)<50)return;
  let el=e.target;for(;el instanceof Element;el=el.parentElement)if(/auto|scroll/.test(getComputedStyle(el).overflowY)&&el.scrollHeight>el.clientHeight+1)break;
  if(!(el instanceof Element))return;
  if(!(kay?.el===el&&kay.raf)&&(px<0?el.scrollTop<=0:el.scrollTop>=el.scrollHeight-el.clientHeight-1))return; // at the edge, leave it to the browser
  e.preventDefault();yumusak(el,false,px);
},{passive:false});
$('#linkler').onclick=e=>{
  const l=e.target.dataset.l;if(l===undefined||!S)return;
  if(l!=='+')return linkAc(+l);
  const k=e.target.closest('button').getBoundingClientRect();
  menu(k.left,k.bottom+6,[L('Ekle','Add'),
    [L('Görev ekle','Add task'),()=>{if(sekme!=='gorev')$('#sekme [data-v=gorev]').click();$('#yeni').focus()}],
    [L('Etkinlik ekle','Add event'),async()=>{if(!gBagli)return tost(L('Etkinlik eklemek için önce Google Takvim’i bağlayın','Connect Google Calendar first to add events'));await ayGit(0);secili=new Date();secili.setHours(0,0,0,0);izgara();formCiz();$('#etkAd')?.focus()}],
    [L('Önemli tarih ekle','Add important date'),()=>gBagli?onemliEkle():tost(L('Önce Google Takvim’i bağlayın','Connect Google Calendar first'))],
    [L('Yeni not','New note'),()=>$('#nsek [data-n="+"]').click()],
    null,[L('Hızlı bağlantı ekle…','Add quick link…'),()=>linkDuzenle(-1)]]);
};
// Right click: Windows' cut/copy/paste menu in text fields, our own menu on items, none elsewhere
addEventListener('contextmenu',e=>{
  if(e.target.closest('input,textarea'))return;
  e.preventDefault();if(!S)return;
  const om=e.target.closest('.odak');if(om){const r=om.getBoundingClientRect();return odakMenu(e.clientX||r.left+12,e.clientY||r.top+12)}
  const sk=e.target.closest('[data-kart=saat]');if(sk){const r=sk.getBoundingClientRect();return saatMenu(e.clientX||r.left+12,e.clientY||r.top+12)}
  const hb=e.target.closest('#haberler [data-h]'),hx=hbSatir(hb);
  if(hx){const r=hb.getBoundingClientRect();return haberMenu(e.clientX||r.left+12,e.clientY||r.bottom,hx)}
  const pb=e.target.closest('#pano [data-p]'),pm=pb&&panoL[+pb.dataset.p]?.m;
  if(pm?.trim()){const r=pb.getBoundingClientRect();return panoMenu(e.clientX||r.left+12,e.clientY||r.bottom,pm)}
  const sp=e.target.closest('#sp');if(sp&&spDurum){const r=sp.getBoundingClientRect();return spMenu(e.clientX||r.left+12,e.clientY||r.top+12)}
  const mh=e.target.closest('#mail [data-mh]');if(mh?.dataset.mh){const r=mh.getBoundingClientRect();return mailHesapMenu(e.clientX||r.left+12,e.clientY||r.bottom,mh.dataset.mh)}
  const mb=e.target.closest('#mail [data-m]'),mm=mb&&mailV?.liste[+mb.dataset.m];if(mm){const r=mb.getBoundingClientRect();return mailMenu(e.clientX||r.left+12,e.clientY||r.bottom,mm)}
  const ao=e.target.closest('#todos [data-ao]');if(ao){const r=ao.getBoundingClientRect(),[i,j]=ao.dataset.ao.split(':');return altMenu(e.clientX||r.left+12,e.clientY||r.bottom,+i,+j)}
  const eb=e.target.closest('#ekran [data-e]');if(eb){const r=eb.getBoundingClientRect();return ekranMenu(e.clientX||r.left+12,e.clientY||r.bottom,eb.dataset.e)}
  const kr=e.target.closest('#kur [data-c]');if(kr){const r=kr.getBoundingClientRect();return kurAlarmMenu(e.clientX||r.left+12,e.clientY||r.bottom,kr.dataset.c)}
  const el=e.target.closest('[data-r],.row[data-h],[data-l],[data-n],[data-u]');
  if(!el){const kk=e.target.closest('main [data-kart]');if(kk){const r=kk.getBoundingClientRect(),k=kk.dataset.kart;menu(e.clientX||r.left+12,e.clientY||r.top+12,[L('Kart','Card'),...kartMenuOgeleri(k),
    ...k==='haber'?[L('Haberler','News'),A('haberGizli')?.length?[L('Gizlenen kaynakları göster (','Show hidden sources (')+A('haberGizli').length+')',()=>{delete S.ayar.haberGizli;kaydet();haberCiz()}]:0,
      [L('Sonra okunacaklar','Saved for later')+(S.haberKayit?.length?` (${S.haberKayit.length})…`:'…'),hbKayitPencere],[L('Tümünü okundu say','Mark all as read'),hbTumOkundu]]:[],
    ...k==='ekran'?[L('Ekran süresi','Screen time'),[+A('ekranToplam')>0?L('Günlük toplam sınırı değiştir…','Change daily total limit…'):L('Günlük toplam sınır…','Daily total limit…'),ekranToplamSor],
      +A('ekranToplam')>0?[L('Toplam sınırı kaldır','Remove total limit'),()=>ekranToplamYaz(0)]:0,A('ekranGizli')?.length?[L('Gizlenen programlar (','Hidden programs (')+A('ekranGizli').length+')',ekranGizliOgeler()]:0,
      [L('Ölçülen verileri sil…','Delete measured data…'),async()=>{if(await sor(L('Ekran süresi verileri silinsin mi?','Delete screen time data?'),[],L('Sil','Delete'),L('Son 30 günün bütün ölçümleri silinir. Geri alınamaz.','Every measurement of the last 30 days is deleted. This cannot be undone.'),true))ekranAyar(true)},'teh']]:[]])}return} // empty space on a card: card settings
  const k=el.getBoundingClientRect(),x=e.clientX||k.left+12,y=e.clientY||k.bottom,d=el.dataset; // opened from the keyboard (Shift+F10) there is no cursor position
  if(d.r!==undefined)gorevMenu(x,y,+d.r);
  else if(d.h!==undefined)aliskanlikMenu(x,y,+d.h);
  else if(d.l!==undefined){if(d.l!=='+')linkMenu(x,y,+d.l)}
  else if(d.u!==undefined){if(d.u!=='+')uygMenu(x,y,+d.u)}
  else if(d.n!=='+')notMenu(x,y,+d.n);
});

// Ayarlar
// S.tema: one of TEMALAR (<head>) or 'auto' (follows Windows) / 'gunes' (follows sunrise–sunset)
export const geceMi=()=>{const n=new Date(),d=havaV?.daily;
  if(d?.sunrise?.[0]&&gunStr(new Date(d.sunrise[0]))===gunStr(n))return n<new Date(d.sunrise[0])||n>=new Date(d.sunset[0]);
  const s=n.getHours();return s<7||s>=19}; // without weather data, day is 07–19
export function temaHedef(){
  const t=S?.tema||'';if(t!=='auto'&&t!=='gunes')return TEMALAR[t]?t:'';
  const gece=t==='auto'?matchMedia('(prefers-color-scheme: dark)').matches:geceMi(),v=gece?A('temaGece')??'dark':A('temaGunduz')??'';
  return TEMALAR[v]?v:gece?'dark':'';
}
// Primary button text: whether white or dark reads better on the accent (custom colours included)
export function yaziRengi(){
  const h=getComputedStyle(K).getPropertyValue('--ye').trim(),m=/^#?([\da-f]{6})$/i.exec(h);if(!m)return K.style.removeProperty('--yeYazi');
  const c=[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4),L=.2126*c[0]+.7152*c[1]+.0722*c[2];
  K.style.setProperty('--yeYazi',1.05/(L+.05)>=4.5?'#fff':`color-mix(in srgb,${h},#000 ${L>.35?72:85}%)`);
}
// "Random" background: a new pattern at start and each time the window goes to the tray (so it never changes in sight),
// never the one shown last (remembered across restarts)
export const ARKALAR=['isik','kabarcik','serit','aurora','geometri','dalga','yildiz','bokeh','lav','kar','ates'];
export let arkaR='';
export function arkaRastgele(){
  if(!arkaR){let son='';try{son=localStorage.arkaSon||''}catch{}
    const l=ARKALAR.filter(x=>x!==son);arkaR=l[Math.floor(Math.random()*l.length)];try{localStorage.arkaSon=arkaR}catch{}}
  return arkaR;
}
export const arkaYenile=()=>{arkaR='';if(S&&A('arka')==='rastgele')K.dataset.arka=arkaRastgele()};
export function ayarUygula(){
  const T=temaHedef(),koyu=!!TEMALAR[T].k;
  K.dataset.theme=koyu?'dark':'';K.dataset.palet=T;
  K.dataset.anim=(A('anim')??!matchMedia('(prefers-reduced-motion: reduce)').matches)?'':'off';
  K.dataset.skin=A('cam')?'cam':'';K.dataset.uyg=A('uygBoyut')||'';K.dataset.arka=A('arka')==='rastgele'?arkaRastgele():A('arka')||'isik';
  if(A('vurgu'))K.style.setProperty('--ye',A('vurgu'));else K.style.removeProperty('--ye');
  yaziRengi();kartAyarUygula();
  try{localStorage.tema=koyu?'dark':'light';localStorage.palet=T;localStorage.anim=K.dataset.anim;localStorage.skin=K.dataset.skin}catch{}
  saatYuz();
  baslikRengi(); // the window's title bar follows the theme too
}
// Applies a theme/glass change with a circular reveal (x,y: centre of the reveal, usually the clicked button)
export function temaGecis(x=innerWidth/2,y=innerHeight/2){
  const gor=()=>K.dataset.theme+'|'+K.dataset.skin+'|'+K.dataset.palet,once=gor();
  if(!document.startViewTransition||K.dataset.anim==='off')return ayarUygula();
  K.classList.add('temaGec');
  const t=document.startViewTransition(ayarUygula);
  t.ready.then(()=>{
    if(once===gor())return; // the look did not change (e.g. System = Light)
    const r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    K.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},{duration:650,easing:'cubic-bezier(.45,0,.2,1)',pseudoElement:'::view-transition-new(root)'});
  }).catch(()=>{});
  t.finished.finally(()=>K.classList.remove('temaGec'));
}
matchMedia('(prefers-color-scheme: dark)').onchange=()=>S&&temaGecis();
export const HESAP={ok:L('Bağlı','Connected'),bagli_degil:L('Bağlı değil','Not connected'),kimlik_yok:L('Kurulmadı','Not set up')};
export const yedekAd=a=>a==='data-geri-alma.json'?L('Geri yüklemeden önceki hâl','State before restore'):a==='data-onedrive.json'?L('Çakışmada OneDrive\'daki hâl','OneDrive version at conflict'):new Date(a.slice(5,15)+'T00:00').toLocaleDateString(LOC,{day:'numeric',month:'long',year:'numeric',weekday:'short'});
export async function ayarCiz(){
  temaCiz();
  $('#aAnim').setAttribute('aria-checked',K.dataset.anim!=='off');
  $('#aCam').setAttribute('aria-checked',!!A('cam'));
  for(const b of $('#aUyg').children)b.setAttribute('aria-pressed',(A('uygBoyut')||'')===b.dataset.v);
  $('#aArka').value=A('arka')||'';vurguCiz();kartYukCiz();kartListeCiz();yerListe();$('#aDil').value=A('dil')||'';
  $('#aEtk').setAttribute('aria-checked',A('etk')!==false);
  $('#aGelis').setAttribute('aria-checked',!!A('gelistirici'));$('#aGelisAlan').hidden=!A('gelistirici');
  $('#aOzet').setAttribute('aria-checked',A('ozet')!==false);$('#aHaftaOzet').setAttribute('aria-checked',A('haftaOzet')!==false);
  $('#aHavaUy').setAttribute('aria-checked',A('havaUyari')!==false);$('#aHavaAksam').setAttribute('aria-checked',A('havaAksam')!==false);$('#aRahatsiz').setAttribute('aria-checked',A('rahatsiz')!==false);
  if(document.activeElement!==$('#aAd'))$('#aAd').value=A('ad')||'';
  profilCiz();
  stilAyarCiz();
  $('#aSaat2').innerHTML=Object.entries(SAAT2).map(([k,v])=>`<option value="${k}"${k===(A('saat2')??'')?' selected':''}>${v}</option>`).join('');
  $('#aCal').value=dk('calisma');$('#aMola').value=dk('mola');$('#aHedef').value=A('hedef')||4;
  const [c,b,y]=await Promise.all([api('/api/config'),api('/api/autostart'),api('/api/backups/list')]);
  if(b.durum==='ok')$('#aBaslat').setAttribute('aria-checked',b.veri);
  if(y.durum==='ok'){
    api('/api/esitle',{}).then(esitleYaz);
    $('#aYedekSec').innerHTML=y.veri.map(a=>`<option value="${esc(a)}">${esc(yedekAd(a))}</option>`).join('')||L('<option value="">Henüz yedek yok</option>','<option value="">No backups yet</option>');
    $('#aGeri').disabled=!y.veri.length;
  }
  if(c.durum!=='ok')return;
  if(document.activeElement!==$('#aSehir'))$('#aSehir').value=c.veri.sehir;
  const ks=c.veri.kisayollar||[];$('#aKbd').innerHTML=ks.map((k,i)=>`<option value="${i}">${k}</option>`).join('')+`<option value="yok">${L('Kapalı','Off')}</option>`;
  $('#aKbd').value=c.veri.kisayol?String(ks.indexOf(c.veri.kisayol)):'yok';
  $('#aKisa').textContent=c.veri.kisayol?L('her yerden','anywhere'):A('kisayol')==='yok'?L('kapalı','off'):L('kullanılamıyor: denenen kısayolların hepsi başka uygulamalarda','unavailable: every shortcut tried is used by other apps');
  $('#surum').textContent='RYOCS '+c.veri.surum;gunYaz();
  const pl=Array.isArray(c.veri.posta)?c.veri.posta:[];
  $('#aPosta').innerHTML=pl.map(h=>{const tur=h.tur==='microsoft'?'microsoft':'gmail';
    return `<div class="ar alt2"><span><button class="renkNokta" data-pr="${esc(h.eposta)}" style="--c:${mailRenk(h.eposta)}" aria-label="${L('Renk: ','Colour: ')}${esc(h.eposta)}" title="${L('Rengini değiştir','Change its colour')}"></button>${esc(h.eposta)}<small>${tur==='microsoft'?'Outlook':'Gmail'} · ${h.durum==='ok'?L('bağlı','connected'):L('bağlantı koptu: yeniden bağla','disconnected: connect again')}</small></span><div class="grp">${h.durum==='ok'?'':`<button class="btn" data-pb="${tur}">${L('Yeniden bağla','Connect again')}</button>`}<button class="btn" data-ps="${esc(h.eposta)}">${L('Kaldır','Remove')}</button></div></div>`}).join('');
  // Outlook is hidden until set up: Microsoft no longer lets a personal account register an app without an Azure directory
  $('#k_microsoft').hidden=$('#b_outlook').hidden=c.veri.microsoft!=='ok';
  for(const p of ['google','spotify']){
    const d=c.veri[p],btn=$('#b_'+p);
    $('#h_'+p).textContent=HESAP[d];
    btn.textContent=d==='ok'?L('Bağlantıyı kes','Disconnect'):d==='kimlik_yok'?L('Kur ve bağla','Set up and connect'):L('Bağla','Connect');btn.dataset.d=d;
    $('#k_'+p).hidden=d==='kimlik_yok';
  }
}
export function takvimAyarCiz(){
  $('#aTkB').hidden=!takvimler.length;
  $('#aTk').innerHTML=takvimler.map(t=>`<div class="ar"><span><span class="dot" style="--c:${esc(t.renk)}"></span>${esc(t.ad)}</span><button class="sw" role="switch" data-tk="${esc(t.id)}" aria-checked="${!gizliT().includes(t.id)}" aria-label="${esc(t.ad)}${L(' göster"></button></div>',' show"></button></div>')}`).join('');
}
$('#aTk').onclick=e=>{
  const id=e.target.dataset.tk;if(!id)return;
  const g=gizliT().filter(x=>x!==id);if(e.target.getAttribute('aria-checked')==='true')g.push(id);
  S.ayar.gizliTakvim=g;e.target.setAttribute('aria-checked',!g.includes(id));kaydet();const a=aralik(),c=tCache.get(tAnahtar(a.bas,a.son));if(c)takvimCiz(c.r,a.bas,a.son);else takvim();
};
// Settings categories: one category at a time; the last one opened is remembered. ↑/↓ moves between categories.
export function ayKat(b){
  if(!$(`.ayNav [data-b="${b}"]`))b='profil';
  $('#ayAra').value='';for(const x of document.querySelectorAll('#ayarlar .araGizli'))x.classList.remove('araGizli');for(const x of document.querySelectorAll('.ayBol.ayBulundu'))x.classList.remove('ayBulundu'); // a category click ends the search
  for(const t of document.querySelectorAll('.ayNav [data-b]')){const s=t.dataset.b===b;t.setAttribute('aria-selected',s);t.tabIndex=s?0:-1}
  for(const s of document.querySelectorAll('.ayBol'))s.hidden=s.dataset.b!==b;
  $('#ayBas').textContent=$(`.ayNav [data-b="${b}"]`).textContent;$('.ayIc').scrollTop=0;
  try{localStorage.ayKat=b}catch{}
}
$('.ayNav').onclick=e=>{const b=e.target.closest('[data-b]');if(b)ayKat(b.dataset.b)};
$('.ayNav').onkeydown=e=>{
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;e.preventDefault();
  const l=[...document.querySelectorAll('.ayNav [data-b]')],i=l.indexOf(document.activeElement),n=l[(i+(e.key==='ArrowDown'?1:l.length-1))%l.length];
  ayKat(n.dataset.b);n.focus();
};
// Search across all categories: rows (.ar) whose text matches stay, sections without a match are hidden
$('#ayAra').oninput=e=>{
  const q=katla(e.target.value.trim());
  if(!q){let k;try{k=localStorage.ayKat}catch{}return ayKat(k||'profil')}
  let n=0;
  for(const s of document.querySelectorAll('.ayBol')){let v=0;for(const r of s.querySelectorAll('.ar')){const ok=katla(r.textContent).includes(q);r.classList.toggle('araGizli',!ok);v+=ok}s.hidden=!v;n+=v;
    s.classList.add('ayBulundu');s.dataset.ad=$(`.ayNav [data-b="${s.dataset.b}"]`)?.textContent.trim()||''} // headings and help texts give way to the category name
  for(const t of document.querySelectorAll('.ayNav [data-b]'))t.setAttribute('aria-selected','false');
  $('#ayBas').textContent=n?L('Arama sonuçları','Search results'):L('Sonuç yok','No results');$('.ayIc').scrollTop=0;
};
export const ayarAc=()=>{if(!S)return tost(L('Veriler yüklenemedi','Could not load data'));let k;try{k=localStorage.ayKat}catch{}ayKat(k||'profil');ayarCiz();takvimAyarCiz();ac($('#ayarlar'))};
$('#ayar').onclick=ayarAc;
// Theme picker: base themes (Light, Dark) in large tiles; the others in small tiles in light/dark groups.
// A tile draws a small neumorphic card in the theme's own colours. The automatic switch is separate: picking a tile while it is on turns it off.
export const TEMEL=['','dark'],temaL=f=>Object.entries(TEMALAR).filter(([v,t])=>f(v,t));
{const sec=f=>temaL(f).map(([v,t])=>`<option value="${v}">${t.ad}</option>`).join('');
  $('#aGunduz').innerHTML=$('#aGece').innerHTML=`<optgroup label="${L('Temel','Basic')}">${sec(v=>TEMEL.includes(v))}</optgroup><optgroup label="${L('Açık','Light')}">${sec((v,t)=>!TEMEL.includes(v)&&!t.k)}</optgroup><optgroup label="${L('Koyu','Dark')}">${sec((v,t)=>!TEMEL.includes(v)&&t.k)}</optgroup>`}
export function temaCiz(){
  const oto=['auto','gunes'].includes(S.tema),simdi=temaHedef();
  const k=([v,t])=>`<button class="temaK" data-t="${v}" aria-pressed="${!oto&&(S.tema||'')===v}" style="--tb:${t.r[0]};--th:${t.r[1]};--tl:${t.r[2]};--ty:${t.r[6]}"><i></i><span>${t.ad}${oto&&simdi===v?L('<small> · şu an</small>','<small> · now</small>'):''}</span></button>`;
  $('#aTemaTemel').innerHTML=temaL(v=>TEMEL.includes(v)).map(k).join('');
  $('#aTemaDiger').innerHTML=L('<small>Açık</small>','<small>Light</small>')+temaL((v,t)=>!TEMEL.includes(v)&&!t.k).map(k).join('')+L('<small>Koyu</small>','<small>Dark</small>')+temaL((v,t)=>!TEMEL.includes(v)&&t.k).map(k).join('');
  for(const b of $('#aOto').children)b.setAttribute('aria-pressed',(oto?S.tema:'')===b.dataset.v);
  $('#aTemaCift').hidden=!oto;$('#aGunduz').value=A('temaGunduz')??'';$('#aGece').value=A('temaGece')??'dark';
}
export const temaMerkez=el=>{const k=el.getBoundingClientRect();return[k.left+k.width/2,k.top+k.height/2]}; // the reveal starts from the chosen tile
$('#aTemaAlan').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;S.tema=b.dataset.t;temaGecis(...temaMerkez(b));kaydet();temaCiz()};
export const kartYukCiz=()=>{for(const b of $('#aKartYuk').children)b.setAttribute('aria-pressed',(A('kartYuk')==='icerik'?'icerik':'')===b.dataset.v)};
$('#aKartYuk').onclick=e=>{const v=e.target.dataset.v;if(v===undefined)return;if(v)S.ayar.kartYuk=v;else delete S.ayar.kartYuk;kaydirarak(boyutla);kartYukCiz();kaydet()};
$('#aOto').onclick=e=>{const v=e.target.dataset.v;if(v===undefined)return;S.tema=v||temaHedef();temaGecis(...temaMerkez(e.target));kaydet();temaCiz()};
$('#aGunduz').onchange=e=>{S.ayar.temaGunduz=e.target.value;temaGecis(...temaMerkez(e.target));kaydet();temaCiz()};
$('#aGece').onchange=e=>{S.ayar.temaGece=e.target.value;temaGecis(...temaMerkez(e.target));kaydet();temaCiz()};
export const dugmeSw=(id,fn)=>$(id).onclick=e=>{const on=e.currentTarget.getAttribute('aria-checked')!=='true';e.currentTarget.setAttribute('aria-checked',on);fn(on)};
$('#aUyg').onclick=e=>{const v=e.target.dataset.v;if(v===undefined)return;S.ayar.uygBoyut=v;ayarUygula();kaydet();for(const b of $('#aUyg').children)b.setAttribute('aria-pressed',v===b.dataset.v)};
// Accent colour: the first option is the theme's own colour (changes with the theme), then preset colours and any custom colour
export function vurguCiz(){
  const v=A('vurgu')||'',ozel=!!v&&!PALET.includes(v);
  $('#aVurgu').innerHTML=`<button class="renkB tema" data-c="" style="--c:var(--yeT)" aria-pressed="${!v}${L('" aria-label="Temanın rengi" title="Temanın rengi (tema değişince uyar)"></button>','" aria-label="Theme color" title="Theme color (follows the theme)"></button>')}`
    +PALET.map(c=>`<button class="renkB" data-c="${c}" style="--c:${c}" aria-pressed="${c===v}${L('" aria-label="Vurgu rengi ','" aria-label="Accent color ')}${c}" title="${c}"></button>`).join('')
    +`<label class="renkB ozel" style="--c:${ozel?v:'conic-gradient(#e58f9a,#e6c35c,#8fb996,#8db5dd,#a99bd6,#e58f9a)'}${L('" title="İstediğin renk" aria-pressed="','" title="Custom color" aria-pressed="')}${ozel}"><input type="color" value="${ozel?v:PALET[0]}${L('" aria-label="İstediğin vurgu rengi"></label>','" aria-label="Custom accent color"></label>')}`;
}
export const vurguSec=c=>{S.ayar.vurgu=c;ayarUygula();kaydet();vurguCiz()};
$('#aVurgu').onclick=e=>{const c=e.target.dataset.c;if(c!==undefined)vurguSec(c)};
$('#aVurgu').onchange=e=>{if(e.target.type==='color')vurguSec(e.target.value)};
$('#aArka').onchange=e=>{S.ayar.arka=e.target.value;ayarUygula();kaydet()};
// Card settings: each card has its own dialog (right-click empty space on the card, or Settings → Cards).
// ayar: [key (S.ayar), name, type, options, default]; gizle: [id, name, selector] — a turned-off part is hidden (S.ayar.kartGizle[card]).
// Those without a selector (note list, large cover) are turned off by ekSig not adding the class.
export const KART_AD={saat:L('Saat','Clock'),takvim:L('Takvim','Calendar'),uygulamalar:L('Uygulamalar','Apps'),gorevler:L('Görevler','Tasks'),notlar:L('Notlar','Notes'),haber:L('Haberler','News'),hava:L('Hava durumu','Weather'),spotify:'Spotify',odak:L('Odak','Focus'),kur:L('Döviz ve altın','Currency and gold'),sistem:L('Sistem','System'),ekran:L('Ekran süresi','Screen time'),pano:L('Pano geçmişi','Clipboard history'),mail:'Mail'};
export const BOYUT={kucuk:L('Küçük','Small'),'':L('Orta','Medium'),buyuk:L('Büyük','Large')};
export const HKAT=DIL==='tr'?{sondakika:'Son dakika',gundem:'Gündem',bilim:'Bilim',finans:'Finans',spor:'Spor',yasam:'Yaşam'}
  :DIL==='es'?{es_top:'Portada',es_world:'Internacional',es_business:'Economía',es_tech:'Tecnología',es_science:'Ciencia',es_sport:'Deportes'} // El País RSS
  :DIL==='pl'?{pl_top:'Najnowsze',pl_world:'Świat',pl_business:'Biznes',pl_tech:'Technologie',pl_science:'Nauka',pl_sport:'Sport'} // Polsat News RSS
  :{en_top:'Top stories',en_world:'World',en_business:'Business',en_tech:'Technology',en_science:'Science',en_sport:'Sport'}; // English: BBC News RSS // sondakika: TRT Haber RSS, the others Bundle (same as the Rust allow list)
// Public holidays: Google's holiday calendar of a country (S.ayar.tatil: a key below or 'yok'; missing: by the system's region)
export const TATIL_YER={turkish:L('Türkiye','Turkey'),usa:L('ABD','United States'),uk:L('Birleşik Krallık','United Kingdom'),canadian:L('Kanada','Canada'),australian:L('Avustralya','Australia'),irish:L('İrlanda','Ireland'),new_zealand:L('Yeni Zelanda','New Zealand'),indian:L('Hindistan','India'),german:L('Almanya','Germany'),french:L('Fransa','France'),spain:L('İspanya','Spain'),italian:L('İtalya','Italy'),dutch:L('Hollanda','Netherlands'),polish:L('Polonya','Poland'),swedish:L('İsveç','Sweden'),japanese:L('Japonya','Japan'),brazilian:L('Brezilya','Brazil')};
export const OTO_TATIL=({TR:'turkish',US:'usa',GB:'uk',CA:'canadian',AU:'australian',IE:'irish',NZ:'new_zealand',IN:'indian',DE:'german',FR:'french',ES:'spain',IT:'italian',NL:'dutch',PL:'polish',SE:'swedish',JP:'japanese',BR:'brazilian'}[BOLGE]||(DIL==='tr'?'turkish':'usa'));
export const tatilId=()=>{const v=TATIL_YER[A('tatil')]?A('tatil'):A('tatil')==='yok'?'yok':OTO_TATIL;return v==='yok'?'yok':({turkish:'tr',polish:'pl',spain:'es'}[v]===DIL?DIL+'.':'en.')+v+'#holiday@group.v.calendar.google.com'};
// Currency card defaults come from the Windows country, not the language. shortcut: countries not listed here default to USD; the user can type any code.
export const EURO='AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK'.split(' ');
export const TABAN0=EURO.includes(BOLGE)?'EUR':{TR:'TRY',US:'USD',GB:'GBP',CA:'CAD',AU:'AUD',NZ:'NZD',IN:'INR',JP:'JPY',CN:'CNY',KR:'KRW',BR:'BRL',MX:'MXN',AR:'ARS',CL:'CLP',CO:'COP',PL:'PLN',SE:'SEK',NO:'NOK',DK:'DKK',CH:'CHF',CZ:'CZK',HU:'HUF',RO:'RON',BG:'BGN',RS:'RSD',UA:'UAH',RU:'RUB',AZ:'AZN',GE:'GEL',KZ:'KZT',IL:'ILS',SA:'SAR',AE:'AED',QA:'QAR',KW:'KWD',EG:'EGP',ZA:'ZAR',NG:'NGN',SG:'SGD',HK:'HKD',ID:'IDR',TH:'THB',MY:'MYR',PH:'PHP',VN:'VND',PK:'PKR'}[BOLGE]||'USD';
export const ONS0=['US','GB','CA','AU'].includes(BOLGE)?'ons':'gram';
export const kurTaban=()=>{const b=String(A('kurTaban')??'').trim().toUpperCase();return /^[A-Z]{3}$/.test(b)?b:TABAN0};
export const kurVarsListe=b=>b==='TRY'?['USD','EUR']:['USD','EUR','GBP'].filter(c=>c!==b).slice(0,2);
export const KART_AYAR={
  saat:{ayar:[['saatModel',L('Saat modeli','Clock style'),'sec',SAAT_MOD,'sade'],['saatBicim',L('Saat biçimi','Time format'),'seg',{'':L('Otomatik','Auto'),h24:L('24 saat','24 h'),h12:L('12 saat','12 h')},''],['saniye',L('Saniye kolu','Second hand'),'sw',0,true],['saat2',L('İkinci saat','Second clock'),'sec',SAAT2,'']],
    gizle:[['alt',L('Geri sayım ve güneş saatleri','Countdown and sun times'),'.saatalt'],['ek',L('Gün ışığı ve uzun tarih (kart büyükken)','Daylight and long date (when the card is large)'),'#saatEk']]},
  takvim:{ayar:[['haftaBasi',L('Hafta başı','Week starts on'),'seg',{'':L('Otomatik','Auto'),pzt:L('Pazartesi','Monday'),paz:L('Pazar','Sunday')},''],['tatil',L('Resmî tatiller','Public holidays'),'sec',{'':L('Otomatik','Auto'),yok:L('Gösterme','Off'),...TATIL_YER},''],['gorunum',L('Açılış görünümü','Opening view'),'seg',{ay:L('Ay','Month'),hafta:L('Hafta','Week')},'ay'],['etk',L('Etkinlikten önce bildir','Notify before events'),'sw',0,true],['etkDk',L('Kaç dakika önce','How many minutes before'),'seg',{5:'5',10:'10',15:'15',30:'30'},'10']],
    gizle:[['yedi',L('Önümüzdeki 7 gün','Next 7 days'),'#takvimEk'],['ad',L('Hücrede etkinlik adı (geniş kartta)','Event names in cells (wide card)'),'.grid em'],['hf',L('Hafta numaraları (geniş kartta)','Week numbers (wide card)'),'.grid button[data-hf]::after']]},
  uygulamalar:{ayar:[['uygBoyut',L('Simge boyutu','Icon size'),'seg',BOYUT,'']],
    gizle:[['ara',L('Arama kutusu (kart büyükken)','Search box (when the card is large)'),'#uygAra'],['son',L('Son açılanlar','Recently opened'),'.uygBol>div:first-child'],['cok',L('En çok açılanlar','Most opened'),'.uygBol>div:nth-child(2)']]},
  gorevler:{ayar:[['bitenGizle',L('Tamamlanan görevleri gizle','Hide completed tasks'),'sw',0,false]],
    gizle:[['ek',L('İlerleme halkası ve 7 gün grafiği (kart büyükken)','Progress ring and 7-day chart (when the card is large)'),'#gorevEk']]},
  notlar:{ayar:[['notYazi',L('Yazı boyutu','Font size'),'seg',BOYUT,'']],
    gizle:[['liste',L('Geniş kartta not listesi','Note list on wide card'),null],['ek',L('Kelime ve karakter sayısı','Word and character count'),'#notEk']]},
  hava:{ayar:[['sehir',L('Ana şehir','Main city'),'metin',0,''],['birim',L('Birimler','Units'),'seg',{'':L('Otomatik','Auto'),c:'°C · km/h',f:'°F · mph'},''],['sehirler',L('Diğer şehirler (virgülle, en fazla 4)','Other cities (comma separated, up to 4)'),'metin',0,''],['havaGun',L('Varsayılan tahmin','Default forecast'),'seg',{'':L('Saatlik','Hourly'),gun:L('3 gün','3 days')},''],['havaUyari',L('Sabah hava uyarısı','Morning weather alert'),'sw',0,true],['havaAksam',L('Akşam yarının havası','Tomorrow\'s weather in the evening'),'sw',0,true]], // no numeric keys: they would move to the front of the object
    gizle:[['det',L('Nem, basınç, UV, rüzgâr (kart büyükken)','Humidity, pressure, UV, wind (when the card is large)'),'.hvDet'],['egri',L('24 saatlik eğri (kart büyükken)','24-hour curve (when the card is large)'),'.hvEgri'],['yedi',L('7 günlük tahmin (kart büyükken)','7-day forecast (when the card is large)'),'.hv7'],['diger',L('Diğer şehirler (kart büyükken)','Other cities (when the card is large)'),'.hvDiger']]},
  haber:{ayar:[['haberKat',L('Kategori','Category'),'seg',HKAT,'gundem'],['haberKelime',L('Gizlenecek kelimeler (virgülle ayır)','Words to hide (comma separated)'),'metin',0,'']],
    gizle:[['kat',L('Kategori düğmeleri','Category buttons'),'#hKat'],['logo',L('Kaynak logoları','Source logos'),'.hbLogo'],['gorsel',L('Haber görselleri (geniş kartta)','News images (wide card)'),'.hbGorsel'],...Object.entries(HKAT).map(([v,ad])=>['k'+v,Lf('{0} sekmesi','{0} tab',ad),`#hKat [data-v=${v}]`])]},
  spotify:{ayar:[],gizle:[['ses',L('Ses kaydırıcısı','Volume slider'),'#ses'],['kapak',L('Büyük kapak (kart uzunken)','Large cover (when the card is tall)'),null],['sira',L('Sıradaki şarkılar (kart büyükken)','Up next (when the card is large)'),'#spEk']]},
  kur:{ayar:[['kurTaban',L('Ana para birimi (ISO kodu, örn. TRY, EUR, PLN)','Home currency (ISO code, e.g. USD, EUR, PLN)'),'metin',0,TABAN0],
      ['kurListe',L('Gösterilecek dövizler (ISO kodları, virgülle; en fazla 10)','Currencies to show (ISO codes, comma separated; up to 10)'),'metin',0,kurVarsListe(TABAN0).join(', ')],
      ['kurTur',L('Kur türü (yalnız TRY, TCMB)','Rate type (TRY only, TCMB)'),'seg',{'':L('Satış','Selling'),al:L('Alış','Buying'),ef:L('Efektif satış','Banknote')},''],
      ['altinBirim',L('Altın ve gümüş birimi','Gold and silver unit'),'seg',{gram:'Gram',ons:L('Ons','Ounce')},ONS0],
      ['gumus',L('Gümüş satırı','Silver row'),'sw',0,false],['kurDegisim',L('Önceki güne göre değişim','Change since the previous day'),'sw',0,true]],
    gizle:[['altin',L('Altın ve gümüş satırları','Gold and silver rows'),'.kurAltin'],['kaynak',L('Kaynak ve güncelleme satırı','Source and update line'),'#kurAlt']]},sistem:{ayar:[],gizle:[]},ekran:{ayar:[],gizle:[['hafta',L('Son 7 gün grafiği','Last 7 days chart'),'.ekHaftaK']]},pano:{ayar:[],gizle:[]},mail:{ayar:[['mailSayi',L('Hesap başına mail sayısı (5–50)','Emails per account (5–50)'),'sayi',[5,50],15],['mailBildir',L('Yeni mail gelince bildir','Notify about new email'),'sw',0,true]],gizle:[]},
  odak:{ayar:[['calisma',L('Çalışma süresi (dk)','Work time (min)'),'sayi',[1,180],25],['mola',L('Mola süresi (dk)','Break time (min)'),'sayi',[1,180],5],['uzunMola',L('Uzun mola (dk, 0: kapalı)','Long break (min, 0: off)'),'sayi',[0,60],15],['uzunAralik',L('Uzun mola kaç turda bir','Long break every … rounds'),'sayi',[2,10],4],['hedef',L('Günlük hedef (tur)','Daily goal (rounds)'),'sayi',[1,20],4],['calismaAd',L('Çalışma adı (boşsa “Çalışma”)','Work label (empty: “Work”)'),'metin',0,''],['molaAd',L('Mola adı (boşsa “Mola”)','Break label (empty: “Break”)'),'metin',0,''],['odakOto',L('Tur bitince sonrakini kendiliğinden başlat','Start the next round automatically'),'sw',0,false],['rahatsiz',L('Çalışırken bildirimleri biriktir, tur bitince tek bildirimle göster','Hold notifications while working, show them in one notification when the round ends'),'sw',0,true]],
    gizle:[['ne',L('Üzerinde çalışılan iş','What you are working on'),'#odakNe'],['hafta',L('Bu hafta neye çalıştın (kart büyükken)','This week by task (when the card is large)'),'.odNe'],['sayac',L('Serbest sayaç','Free timer'),'#serbest'],['spark',L('Başlıkta 7 günlük mini grafik','7-day mini chart in the title'),'#odakIst .spark'],['ek',L('Bugün, seri, hedef ve grafik (kart büyükken)','Today, streak, goal and chart (when the card is large)'),'#odakEk']]}};
document.head.insertAdjacentHTML('beforeend','<style>'+Object.entries(KART_AYAR).flatMap(([k,a])=>a.gizle.filter(g=>g[2]).map(([id,,sel])=>`[data-kart=${k}][data-gizle~=${id}] ${sel}{display:none!important}`)).join('')+'</style>');
$('#aKartlar').onclick=e=>{const b=e.target.closest('[data-ka],[data-kg]');if(!b)return;if(b.dataset.ka)return kartAyar(b.dataset.ka);kartAc(b.dataset.kg,b.getAttribute('aria-checked')!=='true')};
export const kartGizli=(el,id)=>(el.dataset.gizle||'').split(' ').includes(id);
export function kartAyarUygula(){for(const el of document.querySelectorAll('main [data-kart]')){
  el.dataset.gizle=(A('kartGizle')?.[el.dataset.kart]||[]).join(' ');if(el.dataset.kart==='notlar')el.dataset.yazi=A('notYazi')||'';
  el.hidden=(A('kartKapali')||[]).includes(el.dataset.kart)}} // a closed card keeps its place in the layout and returns there when opened
export const kartAcik=k=>!(A('kartKapali')||[]).includes(k);
export function kartAc(k,on){
  const l=new Set(A('kartKapali')||[]);on?l.delete(k):l.add(k);S.ayar.kartKapali=[...l];kaydet();
  kaydirarak(()=>{kartAyarUygula();boyutla()});
  if(on&&k==='haber')haber(true);if(on&&k==='spotify')spotify();if(on&&k==='kur')kur(true);if(on&&k==='sistem')sistem();if(on&&k==='mail')mail(true);if(k==='pano')panoAyar();if(k==='ekran')ekranAyar();
  if($('#ayarlar').open)kartListeCiz();
  if(!on)tost(KART_AD[k]+L(' kartı kapatıldı',' card closed'),L('Geri al','Undo'),()=>kartAc(k,true));
}
// Settings → Cards: an on/off switch and own settings for each card
export function kartListeCiz(){
  $('#aKartlar').innerHTML=Object.entries(KART_AD).map(([k,ad])=>`<div class="ar"><span>${ad}</span><div class="grp"><button class="btn" data-ka="${k}${L('">Ayarlar</button><button class="sw" role="switch" data-kg="','">Settings</button><button class="sw" role="switch" data-kg="')}${k}" aria-checked="${kartAcik(k)}" aria-label="${ad}${L(' kartını göster"></button></div></div>',' card"></button></div></div>')}`).join('');
}
export async function sehirKaydet(sehir){
  if(!sehir)return;const y=await yerSec(sehir);if(!y)return;if(y.hata)return tost(y.hata.slice(0,120));
  return konumKaydet(y);
}
export async function konumKaydet(y){
  const r=await api('/api/config',{konum:y});
  tost(r.durum==='ok'?L('Hava durumu şehri: ','Weather city: ')+yerEtiket(y):String(r.durum).slice(0,120));if(r.durum==='ok')await hava();
}
// the card updates itself when a value changes
export const KART_SONRA={saatBicim:()=>{ustSon='';tick();ciz();havaSerit='';havaCiz();$('#grid').dataset.ay='';takvim()},haftaBasi:()=>{secili=null;$('#grid').dataset.ay='';takvim()},
  birim:()=>{havaC={};havaO=null;onbSakla();hava()},tatil:()=>takvimYenile(),saatModel:()=>{saatYuz();tick()},saniye:()=>saatYuz(),saat2:()=>{ustSon='';ustCiz()},gorunum:v=>{gorunum=v;secili=null;takvim()},
  uygBoyut:()=>ayarUygula(),bitenGizle:()=>ciz(),notYazi:()=>kartAyarUygula(),havaGun:()=>havaCiz(),hedef:()=>odakIstat(),haberKat:()=>{$('#haberler').scrollTop=0;haber()},haberKelime:()=>haberCiz(),mailSayi:()=>mail(true),kurTaban:()=>kur(true),kurListe:()=>{kurCiz();if(kurKodlar().some(c=>kurV&&!kurV.k[c]))kur(true)},kurTur:()=>kurCiz(),altinBirim:()=>kurCiz(),gumus:v=>v?kur(true):kurCiz(),kurDegisim:()=>kurCiz(),
  calisma:()=>{if(!O.bitis)O={mod:'calisma',kalan:sure('calisma'),bitis:0};odakCiz()},mola:()=>{if(!O.bitis)O={mod:'calisma',kalan:sure('calisma'),bitis:0};odakCiz()},
  // a long break waiting to start takes the new length; 0 turns it into a normal break
  uzunMola:()=>{if(!O.bitis&&O.uzun)O=uzunDk()>0?{...O,kalan:uzunDk()*60}:{mod:'mola',kalan:sure('mola'),bitis:0};odakCiz()}};
export function kartAyar(k){
  const a=KART_AYAR[k],gz=A('kartGizle')?.[k]||[],deger=(key,vars)=>key==='sehir'?havaV?yerEtiket({ad:havaV.sehir,bolge:havaV.bolge}):'':key==='sehirler'?sehirler().map(yerEtiket).join(', '):A(key)??vars;
  const sat=([key,ad,tur,sec,vars])=>{const v=deger(key,vars),s=v===true?'gun':v===false?'':String(v); /* single logical seg: havaGun */return `<div class="ar"><span>${ad}</span>`+(
    tur==='sw'?`<button class="sw" role="switch" data-a="${key}" aria-checked="${!!v}" aria-label="${ad}"></button>`
    :tur==='sec'?`<select class="in" data-a="${key}" aria-label="${ad}">${Object.entries(sec).map(([o,t])=>`<option value="${o}"${s===o?' selected':''}>${t}</option>`).join('')}</select>`
    :tur==='seg'?`<div class="seg" role="group" aria-label="${ad}">${Object.entries(sec).map(([o,t])=>`<button data-a="${key}" data-v="${o}" aria-pressed="${s===o}">${t}</button>`).join('')}</div>`
    :tur==='sayi'?`<input class="in" type="number" data-a="${key}" min="${sec[0]}" max="${sec[1]}" value="${v}" aria-label="${ad}">`
    :key==='sehir'||key==='sehirler'?`<div class="arL"><input class="in" data-a="${key}" maxlength="200" value="${esc(v)}" aria-label="${ad}"><button class="btn" type="button" data-liste="${key}">${L('Listeden seç','Pick from list')}</button></div>`
    :`<input class="in" data-a="${key}" maxlength="200" value="${esc(v)}" aria-label="${ad}">`)+'</div>'};
  const d=pencere(`<div class="ic"><div class="dh"><h1>${KART_AD[k]}${L(' ayarları</h1><button class="rb" data-kapat aria-label="Kapat" title="Kapat (Esc)">',' settings</h1><button class="rb" data-kapat aria-label="Close" title="Close (Esc)">')}${SVG(IKON.kapat)}</button></div>`
    +`${L('<div class="ar"><span>Kartı göster<small>kapatılan kart Ayarlar → Kartlar ve yerleşim\'den yeniden açılır</small></span><button class="sw" role="switch" data-kg="','<div class="ar"><span>Show card<small>a closed card can be reopened from Settings → Cards and layout</small></span><button class="sw" role="switch" data-kg="')}${k}" aria-checked="${kartAcik(k)}" aria-label="${KART_AD[k]}${L(' kartını göster"></button></div>',' card"></button></div>')}`
    +a.ayar.map(sat).join('')+(a.gizle.length?L('<h3>Kartta göster</h3>','<h3>Show on card</h3>'):'')
    +a.gizle.map(([id,ad])=>`<div class="ar"><span>${ad}</span><button class="sw" role="switch" data-g="${id}" aria-checked="${!gz.includes(id)}" aria-label="${ad}"></button></div>`).join('')
    +L('<p class="m kaIpucu">Bu pencereyi kartta boş bir yere sağ tıklayarak da açabilirsin.</p></div>','<p class="m kaIpucu">You can also open this window by right-clicking an empty spot on the card.</p></div>'));
  const kart=$(`main [data-kart="${k}"]`),yaz=(key,v)=>{S.ayar[key]=v;kaydet();KART_SONRA[key]?.(v);ekSig(kart)};
  d.onclick=e=>{
    const ls=e.target.closest('[data-liste]');if(ls){const key=ls.dataset.liste,x=d.querySelector(`input[data-a="${key}"]`);return listedenSec(key==='sehirler').then(()=>{x.value=deger(key,'')})}
    const kg=e.target.closest('[data-kg]');if(kg){const on=kg.getAttribute('aria-checked')!=='true';kg.setAttribute('aria-checked',on);return kartAc(k,on)}
    const b=e.target.closest('[data-g],[data-a]');if(!b||b.tagName==='INPUT'||b.tagName==='SELECT')return;
    if(b.dataset.g){const on=b.getAttribute('aria-checked')!=='true',l=new Set(A('kartGizle')?.[k]||[]);b.setAttribute('aria-checked',on);on?l.delete(b.dataset.g):l.add(b.dataset.g);
      (S.ayar.kartGizle??={})[k]=[...l];kaydet();kartAyarUygula();if(k==='uygulamalar'&&!on){$('#uygAra').value='';uygSuz()}if(k==='haber')haber();ekSig(kart);return}
    if(b.classList.contains('sw')){const on=b.getAttribute('aria-checked')!=='true';b.setAttribute('aria-checked',on);return yaz(b.dataset.a,on)}
    for(const x of b.parentElement.children)x.setAttribute('aria-pressed',x===b); // seg
    yaz(b.dataset.a,b.dataset.a==='havaGun'?b.dataset.v==='gun':b.dataset.v);
  };
  d.onchange=e=>{
    const x=e.target,key=x.dataset.a;if(!key)return;
    if(key==='sehir'||key==='sehirler')return (key==='sehir'?sehirKaydet(x.value.trim()):sehirlerKaydet(x.value)).then(()=>{x.value=deger(key,'')});
    if(x.type==='number'){const [lo,hi]=x.min?[+x.min,+x.max]:[1,180],v=Math.round(+x.value),n=Math.min(hi,Math.max(lo,x.value.trim()!==''&&Number.isFinite(v)?v:+x.defaultValue)); /* 0 is a value (long break off) */x.value=n;return yaz(key,n)}
    yaz(key,x.value);
  };
}
$('#aYerSifir').onclick=()=>{delete S.ayar.yerlesim;delete S.ayar.kartBoy;delete S.ayar.sutunEn;delete S.ayar.yanOran;delete S.ayar.kartMin;kaydirarak(yerlesimUygula);kaydet();tost(L('Kartlar varsayılan yerlerine ve boyutlarına döndü','Cards are back in their default places and sizes'))};
dugmeSw('#aAnim',on=>{S.ayar.anim=on;ayarUygula();kaydet()});
dugmeSw('#aCam',on=>{S.ayar.cam=on;const k=$('#aCam').getBoundingClientRect();temaGecis(k.left+k.width/2,k.top+k.height/2);kaydet();if(on&&K.dataset.theme==='dark')tost(L('Cam görünüm açık temada görünür','The glass look shows in light themes'))});
dugmeSw('#aEtk',on=>{S.ayar.etk=on;kaydet()});
dugmeSw('#aGelis',on=>{S.ayar.gelistirici=on;$('#aGelisAlan').hidden=!on;kaydet()});
$('#aKare').onclick=()=>{$('#ayarlar').close();kareOlc()};$('#aYerOlc').onclick=()=>{$('#ayarlar').close();yerOlc()};
dugmeSw('#aOzet',on=>{S.ayar.ozet=on;kaydet()});dugmeSw('#aHaftaOzet',on=>{S.ayar.haftaOzet=on;kaydet()});
dugmeSw('#aHavaUy',on=>{S.ayar.havaUyari=on;kaydet()});dugmeSw('#aHavaAksam',on=>{S.ayar.havaAksam=on;kaydet()});dugmeSw('#aRahatsiz',on=>{S.ayar.rahatsiz=on;kaydet()});
$('#aSaat2').onchange=e=>{S.ayar.saat2=e.target.value;kaydet();ustSon=''};
dugmeSw('#aBaslat',async on=>{
  const r=await api('/api/autostart',{on});
  $('#aBaslat').setAttribute('aria-checked',r.durum==='ok'&&r.veri===true);
  if(r.durum!=='ok'||r.veri!==on)tost(L('Ayar değiştirilemedi','Could not change the setting'));
});
$('#aAd').onchange=e=>adKaydet(e.target.value);
$('#aSehirL').onclick=()=>listedenSec(false).then(ayarCiz);
$('#aSehir').onchange=e=>{const sehir=e.target.value.trim();if(!sehir)return ayarCiz();sehirKaydet(sehir)};
$('#aHedef').onchange=e=>{const n=Math.min(20,Math.max(1,Math.round(+e.target.value)||4));e.target.value=S.ayar.hedef=n;kaydet();odakIstat()};
for(const k of ['calisma','mola'])$(k==='mola'?'#aMola':'#aCal').onchange=e=>{
  const n=Math.min(180,Math.max(1,Math.round(+e.target.value)||VARS[k]));
  e.target.value=S.ayar[k]=n;
  if(!O.bitis)O={mod:'calisma',kalan:sure('calisma'),bitis:0}; // a running timer is not disturbed; the new duration applies from the next round
  odakCiz();kaydet();
};
for(const p of ['google','spotify']){
  $('#k_'+p).onclick=()=>kurulum(p);
  $('#b_'+p).onclick=async e=>{
    const d=e.currentTarget.dataset.d;
    if(d==='kimlik_yok')return kurulum(p);
    if(d!=='ok')return bagla(p);
    if(!await sor(KUR[p].ad+L(' bağlantısı kesilsin mi?',' – disconnect?'),[],L('Bağlantıyı kes','Disconnect'),L('Yeniden bağlanmak için tarayıcıda tekrar izin vermen gerekir.','To reconnect you will need to grant permission again in the browser.'),true))return;
    const r=await api('/api/disconnect/'+p,{});
    tost(r.durum==='ok'?L('Bağlantı kesildi','Disconnected'):String(r.durum).slice(0,120));
    ayarCiz();takvimYenile();spotify();
  };
}

// Account setup: a step-by-step dialog; credentials are written to config.json through the server, no need to open the file by hand
export const KUR={
  google:{ad:L('Google Takvim','Google Calendar'),gizli:true,ipucu:'1234…apps.googleusercontent.com',
    adim:[
      [L('Google Cloud’da yeni bir proje oluştur (adı önemli değil, ör. RYOCS).','Create a new project in Google Cloud (any name, e.g. RYOCS).'),'https://console.cloud.google.com/projectcreate'],
      [L('Projede Google Calendar API’yi etkinleştir.','Enable the Google Calendar API (and the Gmail API for the mail card) in the project.'),'https://console.cloud.google.com/apis/library/calendar-json.googleapis.com'],
      [L('Google Auth Platform’u başlat: uygulama adı RYOCS, kitle “Harici”.','Start Google Auth Platform: app name RYOCS, audience “External”.'),'https://console.cloud.google.com/auth/overview'],
      [L('Kitle sayfasında kendi Gmail adresini test kullanıcısı olarak ekle.','On the Audience page add your own Gmail address as a test user.'),'https://console.cloud.google.com/auth/audience'],
      [L('İstemciler → İstemci oluştur → uygulama türü “Masaüstü uygulaması”. Çıkan JSON dosyasını indir ya da iki değeri aşağıya yapıştır.','Clients → Create client → application type “Desktop app”. Download the JSON file or paste the two values below.'),'https://console.cloud.google.com/auth/clients']],
    not:L('Uygulama “Test” durumundayken Google 7 günde bir yeniden giriş ister. Bunu önlemek için Kitle sayfasında “Uygulamayı yayınla”ya bas; girişte çıkan “Google bu uygulamayı doğrulamadı” uyarısında Gelişmiş → RYOCS’a git’i seç.','While the app is in “Testing”, Google asks you to sign in again every 7 days. To avoid this press “Publish app” on the Audience page; on the “Google hasn’t verified this app” warning choose Advanced → Go to RYOCS.')},
  spotify:{ad:'Spotify',gizli:false,ipucu:L('32 karakter, ör. 3f9a0c…','32 characters, e.g. 3f9a0c…'),
    adim:[
      [L('Spotify for Developers panelinde “Create app”e tıkla.','In the Spotify for Developers dashboard click “Create app”.'),'https://developer.spotify.com/dashboard'],
      [L('Redirect URI alanına bunu ekle, “Web API”yi işaretle ve kaydet:','Add this to the Redirect URI field, tick “Web API” and save:'),null,'http://127.0.0.1:8765/callback/spotify'],
      [L('Uygulamanın Settings sayfasındaki Client ID’yi aşağıya yapıştır. Gizli anahtar gerekmez.','Paste the Client ID from the app’s Settings page below. No secret is needed.')]],
    not:L('Oynat/duraklat ve ses kontrolü Spotify Premium ister.','Play/pause and volume control require Spotify Premium.')},
  // Outlook / Hotmail: a free app registration in Azure (Microsoft Entra); a public client, so no secret
  microsoft:{ad:'Outlook',gizli:false,ipucu:'0a1b2c3d-4e5f-6789-abcd-ef0123456789',
    adim:[
      [L('Azure’da Microsoft hesabınla oturum aç ve “Uygulama kayıtları → Yeni kayıt”a tıkla.','Sign in to Azure with your Microsoft account and click “App registrations → New registration”.'),'https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade'],
      [L('Ad: RYOCS. Desteklenen hesap türleri: “Herhangi bir kuruluş dizinindeki hesaplar ve kişisel Microsoft hesapları”.','Name: RYOCS. Supported account types: “Accounts in any organizational directory and personal Microsoft accounts”.')],
      [L('Yeniden yönlendirme URI’si: platform “Genel istemci/yerel (mobil ve masaüstü)”, adres bu. Sonra “Kaydet”:','Redirect URI: platform “Public client/native (mobile & desktop)”, this address. Then “Register”:'),null,'http://localhost:8765/callback/microsoft'],
      [L('Kimlik doğrulama → Gelişmiş ayarlar → “Genel istemci akışlarına izin ver”: Evet → Kaydet.','Authentication → Advanced settings → “Allow public client flows”: Yes → Save.')],
      [L('API izinleri → İzin ekle → Microsoft Graph → Temsilci izinleri: Mail.ReadWrite (User.Read zaten ekli).','API permissions → Add a permission → Microsoft Graph → Delegated permissions: Mail.ReadWrite (User.Read is already there).')],
      [L('Genel bakış sayfasındaki “Uygulama (istemci) kimliği”ni aşağıya yapıştır. Gizli anahtar gerekmez.','Paste the “Application (client) ID” from the Overview page below. No secret is needed.')]],
    not:L('RYOCS maillerini okur; okundu ya da okunmadı işaretleyebilir ve Arşiv klasörüne taşıyabilir; silemez, gönderemez.','RYOCS reads your mail and can mark it read or unread and move it to the Archive folder; it cannot delete or send.')}
};
export const idGecerli=(p,v)=>p==='google'?/^[\x21-\x7e]{1,200}\.apps\.googleusercontent\.com$/.test(v):p==='microsoft'?/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v):/^[0-9a-f]{32}$/i.test(v);
export const idHata=p=>p==='google'?L('Google istemci kimliği “.apps.googleusercontent.com” ile biter.','A Google client ID ends with “.apps.googleusercontent.com”.'):p==='microsoft'?L('Uygulama (istemci) kimliği 8-4-4-4-12 biçimindedir, ör. 0a1b2c3d-4e5f-….','An Application (client) ID looks like 8-4-4-4-12, e.g. 0a1b2c3d-4e5f-….'):L('Spotify Client ID 32 karakterlik bir koddur (0-9, a-f).','A Spotify Client ID is a 32-character code (0-9, a-f).');
export async function kurulum(p){
  const k=KUR[p],c=await api('/api/config'),id=c.veri?.[p+'_id']||'',kurulu=!!id;
  const d=pencere(`<form class="ic"><div class="dh"><h1>${k.ad}${L(' bağlantısı</h1><button class="rb" type="button" data-kapat aria-label="Kapat" title="Kapat (Esc)">',' connection</h1><button class="rb" type="button" data-kapat aria-label="Close" title="Close (Esc)">')}${SVG(IKON.kapat)}${L('</button></div>\n    <p class="m">Bir kerelik kurulum, birkaç dakika sürer. Kimlikler yalnızca bu bilgisayarda saklanır.</p>\n    <ol class="adim">','</button></div>\n    <p class="m">A one-time setup that takes a few minutes. The credentials are stored only on this computer.</p>\n    <ol class="adim">')}${k.adim.map(([m,url,kopya])=>`<li><span>${m}${kopya?`<code>${kopya}</code>`:''}</span>${url?`<button type="button" class="btn k" data-ac="${url}${L('" title="Tarayıcıda aç">Aç ↗</button>','" title="Open in browser">Open ↗</button>')}`:kopya?`<button type="button" class="btn k" data-kopya="${kopya}${L('">Kopyala</button>','">Copy</button>')}`:''}</li>`).join('')}</ol>
    ${k.gizli?L('<button type="button" class="btn k" id="kJson">İndirilen JSON dosyasını seç…</button><input type="file" id="kDosya" accept=".json,application/json" hidden>','<button type="button" class="btn k" id="kJson">Choose the downloaded JSON file…</button><input type="file" id="kDosya" accept=".json,application/json" hidden>'):''}${L('\n    <label>İstemci kimliği (Client ID)<input class="in" name="id" value="','\n    <label>Client ID<input class="in" name="id" value="')}${esc(id)}" placeholder="${k.ipucu}" required autocomplete="off" spellcheck="false"></label>
    ${k.gizli?`${L('<label>Gizli anahtar (Client secret)<input class="in" name="sec" type="password" autocomplete="off" spellcheck="false" placeholder="','<label>Client secret<input class="in" name="sec" type="password" autocomplete="off" spellcheck="false" placeholder="')}${kurulu?L('değiştirmeyeceksen boş bırak','leave empty to keep the current one'):'GOCSPX-…'}"${kurulu?'':' required'}></label>`:''}
    <p class="m kucuk">${k.not}${L('</p><p class="hata" role="alert"></p>\n    <div class="db"><button class="btn" type="button" data-kapat>Vazgeç</button><button class="btn ana">Kaydet ve bağlan</button></div></form>','</p><p class="hata" role="alert"></p>\n    <div class="db"><button class="btn" type="button" data-kapat>Cancel</button><button class="btn ana">Save and connect</button></div></form>')}`,true);
  const f=d.firstChild,hata=m=>f.querySelector('.hata').textContent=m||'',alan=n=>f.querySelector(`[name=${n}]`);
  alan('id').focus();
  f.onclick=e=>{
    const b=e.target;
    if(b.dataset.ac)api('/api/open',{url:b.dataset.ac});
    if(b.dataset.kopya){
      const tamam=()=>{b.textContent=L('Kopyalandı ✓','Copied ✓');setTimeout(()=>b.textContent=L('Kopyala','Copy'),1500)};
      // if the clipboard API is not allowed, the old way: select the text and copy
      navigator.clipboard.writeText(b.dataset.kopya).then(tamam,()=>{
        const s=getSelection();s.selectAllChildren(b.previousElementSibling.querySelector('code'));
        if(document.execCommand('copy'))tamam();else hata(L('Kopyalanamadı; adresi seçip Ctrl+C ile kopyalayın.','Could not copy; select the address and press Ctrl+C.'));
        s.removeAllRanges();
      });
    }
    if(b.id==='kJson')f.querySelector('#kDosya').click();
  };
  // The client_secret_….json Google downloads: {"installed":{"client_id","client_secret"}}
  f.querySelector('#kDosya')?.addEventListener('change',async e=>{
    const fl=e.target.files[0];e.target.value='';if(!fl)return;
    try{const j=JSON.parse(await fl.text()),o=j.installed||j.web||{};if(!o.client_id)throw 0;
      alan('id').value=o.client_id;alan('sec').value=o.client_secret||'';hata('');
      if(j.web)hata(L('Bu bir “Web uygulaması” istemcisi; “Masaüstü uygulaması” türünde istemci oluşturman gerekir.','This is a “Web application” client; you need to create a “Desktop app” client.'));
    }catch{hata(L('Bu dosyada Google istemci kimliği bulunamadı.','No Google client ID found in this file.'))}
  });
  f.oninput=e=>{if(e.target.name==='id'){const v=e.target.value.trim();hata(v&&!idGecerli(p,v)?idHata(p):'')}};
  f.onsubmit=async e=>{
    e.preventDefault();
    const id=alan('id').value.trim();if(!idGecerli(p,id)){alan('id').focus();return hata(idHata(p))}
    const b=f.querySelector('.ana');b.disabled=true;b.textContent=L('Kaydediliyor…','Saving…');
    const bas=Math.floor(Date.now()/1000)-2;
    const r=await api('/api/creds/'+p,{client_id:id,client_secret:alan('sec')?.value.trim()||''});
    if(r.durum!=='ok'){b.disabled=false;b.textContent=L('Kaydet ve bağlan','Save and connect');return hata(String(r.durum).slice(0,200))}
    if(p==='microsoft')return postaBekle('microsoft',bas); // saving opened the sign-in already
    bekle(p);
  };
}
// An extra mail account (tur: 'gmail' | 'microsoft'): the service asks which account in the browser; done once the settings
// list a new connected address. Gmail uses the main Google client (connected first), Outlook its own app registration.
export async function postaEkle(tur='gmail'){
  const c0=await api('/api/config');
  if(tur==='gmail'){
    if(c0.veri?.google==='kimlik_yok')return kurulum('google');
    if(c0.veri?.google!=='ok')return tost(L('Önce ana Google hesabını bağla','Connect your main Google account first'));
  }else if(c0.veri?.microsoft!=='ok')return kurulum('microsoft');
  const bas=Math.floor(Date.now()/1000)-2;
  const r=await api('/api/connect/'+tur,{});if(r.durum!=='ok')return tost(String(r.durum).slice(0,120));
  postaBekle(tur,bas);
}
// waits for an account of this type signed in after bas (seconds): an account already there, or re-added, is told apart by that
export function postaBekle(tur,bas){
  const ms=tur==='microsoft';
  const d=pencere(`<div class="ic"><div class="dh"><h1>${ms?'Outlook':'Gmail'}</h1><button class="rb" data-kapat aria-label="${L('Kapat','Close')}" title="${L('Kapat (Esc)','Close (Esc)')}">${SVG(IKON.kapat)}</button></div>`
    +`<div class="durum" aria-live="polite"><span class="cark"></span><p>${L('Tarayıcıda eklemek istediğin hesabı seçip izin ver.','Choose the account to add in your browser and allow access.')}<br><small class="m">${ms?L('Microsoft “Bu uygulama doğrulanmadı” derse, kaydı sen yaptığın için Kabul et’e basabilirsin.','If Microsoft says the app is unverified, you can accept: you registered it yourself.'):L('Hesap Google Cloud’da test kullanıcısı olarak ekli olmalı.','The account must be a test user in Google Cloud.')}</small></p></div>`
    +`<div class="db"><button class="btn" id="kTekrar">${L('Tarayıcıyı tekrar aç','Open the browser again')}</button><button class="btn" data-kapat>${L('Kapat','Close')}</button></div></div>`);
  d.querySelector('#kTekrar').onclick=()=>api('/api/connect/'+tur,{});
  d.yokla=setInterval(async()=>{
    const c=await api('/api/config'),y=(c.veri?.posta||[]).find(h=>h.durum==='ok'&&(h.tur||'gmail')===tur&&(+h.eklendi||0)>=bas);
    if(!d.open||!y)return;
    clearInterval(d.yokla);
    d.querySelector('.durum').innerHTML=`<span class="tamam">✓</span><p>${esc(y.eposta)}${L(' eklendi.',' added.')}</p>`;d.querySelector('#kTekrar').remove();
    mail(true);if($('#ayarlar').open)ayarCiz();
    setTimeout(()=>kapat(d),animMs(1400)+300);
  },1500);
}
$('#b_posta').onclick=()=>postaEkle('gmail');$('#b_outlook').onclick=()=>postaEkle('microsoft');$('#k_microsoft').onclick=()=>kurulum('microsoft');
$('#aPosta').onclick=async e=>{
  const pb=e.target.closest('[data-pb]');if(pb)return postaEkle(pb.dataset.pb);
  const pr=e.target.closest('[data-pr]');if(pr)return mailRenkSec(pr.dataset.pr);
  const s=e.target.closest('[data-ps]')?.dataset.ps;if(!s)return;
  if(!await sor(L('Hesap kaldırılsın mı?','Remove the account?'),[],L('Kaldır','Remove'),s+L(': RYOCS bu hesabın maillerini artık göstermez. Hesaptaki maillere dokunulmaz.',': RYOCS no longer shows its mail. Nothing changes in the mailbox.'),true))return;
  await api('/api/posta_sil',{eposta:s});if(A('mailHesap')===s)delete S.ayar.mailHesap;ayarCiz();mail(true);
};
export async function bagla(p){
  const r=await api('/api/connect/'+p,{});
  if(r.durum==='kimlik_yok')return kurulum(p);
  if(r.durum!=='ok')return tost(String(r.durum).slice(0,120));
  bekle(p);
}
// Waits for permission in the browser; the dialog updates itself once connected
export function bekle(p){
  const k=KUR[p],d=pencere(`<div class="ic"><div class="dh"><h1>${k.ad}</h1><button class="rb" data-kapat aria-label="${L('Kapat','Close')}" title="${L('Kapat (Esc)','Close (Esc)')}">${SVG(IKON.kapat)}${L('</button></div>\n    <div class="durum" aria-live="polite"><span class="cark"></span><p>Tarayıcıda açılan sayfada hesabını seçip izin ver.<br><small class="m">Bu pencere bağlantı kurulunca kendiliğinden güncellenir.</small></p></div>\n    <div class="db"><button class="btn" id="kTekrar">Tarayıcıyı tekrar aç</button><button class="btn" data-kapat>Kapat</button></div></div>','</button></div>\n    <div class="durum" aria-live="polite"><span class="cark"></span><p>Choose your account and allow access on the page that opened in your browser.<br><small class="m">This window updates by itself once connected.</small></p></div>\n    <div class="db"><button class="btn" id="kTekrar">Open the browser again</button><button class="btn" data-kapat>Close</button></div></div>')}`);
  d.querySelector('#kTekrar').onclick=()=>api('/api/connect/'+p,{});
  d.yokla=setInterval(async()=>{
    const c=await api('/api/config');
    if(!d.open||c.veri?.[p]!=='ok'||(p==='google'&&!c.veri.google_izin))return;
    clearInterval(d.yokla);
    d.querySelector('.durum').innerHTML=`<span class="tamam">✓</span><p>${k.ad}${L(' bağlandı.</p>',' connected.</p>')}`;
    d.querySelector('#kTekrar').remove();
    takvimYenile();spotify();if($('#ayarlar').open)ayarCiz();
    setTimeout(()=>kapat(d),animMs(1400)+300);
  },1500);
}
$('#aKbd').onchange=async e=>{
  const v=e.target.value,r=await api('/api/kisayol',{i:v==='yok'?null:+v});
  if(r.durum==='ok'){S.ayar.kisayol=v==='yok'?'yok':+v;kaydet();tost(v==='yok'?L('Kısayol kapatıldı','Shortcut turned off'):L('Kısayol: ','Shortcut: ')+r.veri)}
  else tost(String(r.durum).slice(0,120));
  ayarCiz();
};
$('#aCfg').onclick=()=>api('/api/config/open',{});
$('#aLog').onclick=()=>api('/api/log/open',{});
$('#aYedek').onclick=async()=>{await kaydetSimdi();api('/api/backups',{})};
$('#aDis').onclick=async()=>{
  await kaydetSimdi();const r=await api('/api/export',{});
  tost(r.durum==='ok'?L('İndirilenler klasörüne kaydedildi (şifresiz)','Saved to the Downloads folder (not encrypted)'):String(r.durum).slice(0,120));
};
// Operations that replace all data: the current state is saved first, then the page reloads
export async function veriDegistir(yol,govde){
  await kaydetSimdi();
  clearTimeout(kt);const eski=S;S=null; // S empty: no autosave during the request or on close writes the old data over the new
  const r=await api(yol,govde);
  if(r.durum!=='ok'){S=eski;return tost(String(r.durum).slice(0,120))}
  location.reload();
}
$('#aGeri').onclick=async()=>{
  const ad=$('#aYedekSec').value;if(!ad)return;
  if(await sor(L('Yedek geri yüklensin mi?','Restore this backup?'),[],L('Geri yükle','Restore'),`"${yedekAd(ad)}${L('" yüklenecek. Şu anki veriler "Geri yüklemeden önceki hâl" olarak saklanır, istersen ona geri dönebilirsin.','" will be loaded. The current data is kept as "State before restore", so you can go back to it.')}`,true))
    veriDegistir('/api/backups/restore',{ad});
};
$('#aIc').onclick=()=>$('#aDosya').click();
$('#aDosya').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  let v;try{v=JSON.parse(await f.text())}catch{return tost(L('Dosya okunamadı: geçerli bir JSON değil','Could not read the file: not valid JSON'))}
  if(!v||typeof v!=='object'||Array.isArray(v)||!(Array.isArray(v.todos)||Array.isArray(v.notlar)||typeof v.notes==='string'))return tost(L('Bu bir RYOCS yedeği gibi görünmüyor','This does not look like a RYOCS backup'));
  if(await sor(L('İçe aktarılsın mı?','Import?'),[],L('İçe aktar','Import'),`"${f.name}${L('" şu anki verilerin yerine geçecek. Şu anki veriler "Geri yüklemeden önceki hâl" olarak saklanır.','" will replace the current data. The current data is kept as "State before restore".')}`,true))
    veriDegistir('/api/import',{veri:v});
};

// Focus timer; the end time is stored, so timers slowed down in the background do not drift
export const VARS={calisma:25,mola:5},dk=m=>A(m)||VARS[m],sure=m=>dk(m)*60;
export let O={mod:'calisma',kalan:sure('calisma'),bitis:0},odakGeri=false;
try{const o=JSON.parse(localStorage.odakO||'null');if((o?.mod==='calisma'||o?.mod==='mola')&&o.kalan>=0&&o.bitis>=0){O={mod:o.mod,kalan:+o.kalan,bitis:+o.bitis,...o.uzun&&o.mod==='mola'?{uzun:1}:{}};odakGeri=true}}catch{}
// Long break: after every N-th work round of the day (card settings; 0 minutes turns it off)
export const uzunDk=()=>{const v=A('uzunMola');return typeof v==='number'?v:15},uzunAra=()=>A('uzunAralik')||4;
export const sureO=()=>O.uzun?uzunDk()*60:sure(O.mod); // length of the current round
// the next round after the current one ends or is skipped; a finished work round counts toward the long break
export function sonrakiTur(sayildi){
  if(O.mod==='mola')return{mod:'calisma',kalan:sure('calisma'),bitis:0};
  const n=S?.odak[gunStr(new Date())]||0,uzun=sayildi&&uzunDk()>0&&n>0&&n%uzunAra()===0;
  return uzun?{mod:'mola',uzun:1,kalan:uzunDk()*60,bitis:0}:{mod:'mola',kalan:sure('mola'),bitis:0};
}
export function odakSessiz(){return A('rahatsiz')!==false&&O.mod==='calisma'&&O.bitis>Date.now()}
// mode names: the user's own (card settings) or Work / Break
export const modAd=(m,uzun)=>uzun?L('Uzun mola','Long break'):String(A(m==='calisma'?'calismaAd':'molaAd')||'').trim().slice(0,20)||(m==='calisma'?L('Çalışma','Work'):L('Mola','Break'));
// notification when a round ends, with the "what I'm working on" text
export const odakMetin=(yeni,uzun)=>{const ne=A('odakNe')?` (${A('odakNe')})`:'';return yeni==='mola'?`${modAd('calisma')}${L(' bitti',' done')}${ne}. ${modAd('mola',uzun)}: ${uzun?uzunDk():dk('mola')}${L(' dakika.',' min.')}`:`${modAd('mola')}${L(' bitti. Sıradaki: ',' over. Next: ')}${modAd('calisma')}${ne}.`};
export function odakCiz(){
  if(O.bitis){
    O.kalan=Math.max(0,Math.round((O.bitis-Date.now())/1000));
    // the data must be loaded first: a round that ended while RYOCS was closed is counted, not lost at startup
    if(!O.kalan&&S){
      if(O.mod==='calisma'){const g=gunStr(new Date(O.bitis));S.odak[g]=(S.odak[g]||0)+1;(S.odakLog??=[]).push(A('odakNe')?{g,dk:dk('calisma'),ne:A('odakNe')}:{g,dk:dk('calisma')});kaydet();odakIstat()}
      const hl=$('.halka');hl.classList.add('bitti');hl.onanimationend=()=>hl.classList.remove('bitti'); // tur bitti: halka parlar
      const n=bekleyen.length,y=sonrakiTur(true),taze=Date.now()-O.bitis<6e4; // not fresh: ended while RYOCS was closed
      if(taze)api('/api/notify',{baslik:L('Odak','Focus'),metin:odakMetin(y.mod,y.uzun),metin2:n?`${L('Odak sırasında ','During focus ')}${n}${Ln(' bildirim: ',' notifications: ',n,' notification: ')}`+bekleyenYazi():''});
      O={...y,bitis:A('odakOto')&&taze?Date.now()+y.kalan*1000:0}; // card setting: the next round starts by itself (not after RYOCS was closed for a while)
    }
  }
  if(bekleyen.length&&!odakSessiz()){const n=bekleyen.length;api('/api/notify',{baslik:`${L('Odak sırasında ','During focus ')}${n}${Ln(' bildirim',' notifications',n,' notification')}`,metin:bekleyenYazi()})} // paused/reset/setting turned off
  const oS=JSON.stringify(O);if(oS!==odakCiz.son){odakCiz.son=oS;try{localStorage.odakO=oS}catch{}} // written only when it changes (not every second while paused)
  $('#sure').textContent=iki(O.kalan/60|0)+':'+iki(O.kalan%60);
  $('#ilerleme').style.strokeDashoffset=289*(1-Math.min(1,O.kalan/sureO()));
  $('#ilerleme').style.stroke=O.mod==='calisma'?'var(--ye)':'#e9a25b';
  $('#mod').textContent=modAd(O.mod,O.uzun);$('.halka').title=modAd(O.mod,O.uzun)+' · '+sureO()/60+L(' dakika · sağ tıkla: atla, +5 dk',' min · right-click: skip, +5 min');odakNeCiz();
  const et=O.bitis?L('Duraklat','Pause'):O.kalan<sureO()?L('Devam et','Resume'):L('Başlat','Start'),ob=$('#obas');
  if(ob.title!==et){ob.title=et;ob.setAttribute('aria-label',et);ob.innerHTML=SVG(O.bitis?IK.pause:IK.play)}
}
export function odakIstat(){
  if(!S)return;
  const g=[...Array(7)].map((_,k)=>{const d=new Date();d.setDate(d.getDate()-6+k);return[d,S.odak[gunStr(d)]||0]}),en=Math.max(4,...g.map(x=>x[1]));
  $('#odakIst').innerHTML=`${L('<span class="spark" role="img" aria-label="Son 7 gün: ','<span class="spark" role="img" aria-label="Last 7 days: ')}${g.map(([d,n])=>d.toLocaleDateString(LOC,{weekday:'short'})+' '+n).join(', ')}">${g.map(([d,n])=>`<i style="height:${Math.max(2,n/en*14)}px" title="${d.toLocaleDateString(LOC,{weekday:'long'})}: ${n}${Ln(' tur',' rounds',n,' round')}"></i>`).join('')}</span>${g[6][1]}${Ln(' tur',' rounds',g[6][1],' round')}`;$('#odakIst').title=`${L('Bugün ','Today ')}${g[6][1]}${Ln(' odak turu',' focus rounds',g[6][1],' focus round')}`;
  if(odakIstat.son!==undefined&&odakIstat.son<g[6][1])sayiPop($('#odakIst'));odakIstat.son=g[6][1];
  // ek (kart büyükken): bugün, seri, günlük hedef, büyük 7 gün grafiği
  const bug=g[6][1],hd=A('hedef')||4;let seri=0;
  for(let d=new Date(),k=0;k<90;k++,d.setDate(d.getDate()-1)){if(S.odak[gunStr(d)])seri++;else if(k)break}
  ekYaz('#odakEk',`${L('<div><div class="ekSat" style="margin:0 0 6px;font-size:12px"><span>Bugün <b>','<div><div class="ekSat" style="margin:0 0 6px;font-size:12px"><span>Today <b>')}${bug}${Ln(' tur · ',' rounds · ',bug,' round · ')}${bug*dk('calisma')}${L(' dk</b></span><span>',' min</b></span><span>')}${seri?seri+Ln(' günlük seri','-day streak',seri):L('Seri yok','No streak')}</span></div>`
    +`<div class="cizgi"><i style="width:${Math.min(100,bug/hd*100)}${L('%"></i></div><div class="ekSat"><span>Günlük hedef</span><span>','%"></i></div><div class="ekSat"><span>Daily goal</span><span>')}${bug}/${hd}${bug>=hd?' ✓':''}</span></div></div>`
    +`${L('<div><h3>Son 7 gün</h3>','<div><h3>Last 7 days</h3>')}${bar7(S.odak,L('tur','rounds'))}</div>`+odakNeEk());
}
// This week by "working on" text (when the card is large): minutes of finished work rounds in the last 7 days
export function odakNeEk(){
  const bas=gunStr(new Date(Date.now()-6*864e5)),t={};
  for(const x of S.odakLog||[])if(x.g>=bas){const k=x.ne||L('Not yok','No note');t[k]=(t[k]||0)+x.dk}
  const l=Object.entries(t).sort((a,b)=>b[1]-a[1]).slice(0,4),en=l[0]?.[1]||1;
  return l.length?`<div class="odNe"><h3>${L('Bu hafta neye çalıştın','This week by task')}</h3>${l.map(([k,v])=>`<div><span title="${esc(k)}">${esc(k)}</span><small>${sureYaz(v*6e4)}</small><i style="width:${v/en*100}%"></i></div>`).join('')}</div>`:'';
}
$('#obas').onclick=()=>{O.bitis=O.bitis?0:Date.now()+O.kalan*1000;odakCiz()};
// Free timer ("10 min tea"): a single timer independent of focus. The end time is in localStorage: it continues after a restart.
// Paused: dur = the milliseconds left (bitis is then not used). Shown on the focus card and on the clock card.
export let SY=null;try{SY=JSON.parse(localStorage.sayac||'null')}catch{}
if(!SY||typeof SY.ad!=='string'||!(SY.bitis>0||SY.dur>0))SY=null;
export const sySakla=()=>{try{SY?localStorage.sayac=JSON.stringify(SY):localStorage.removeItem('sayac')}catch{}};
export const sySure=k=>(k>=3600?(k/3600|0)+':'+iki(k%3600/60|0):iki(k/60|0))+':'+iki(k%60);
export const syKalan=()=>SY?Math.max(0,Math.round((SY.dur>0?SY.dur:SY.bitis-Date.now())/1000)):0;
export function syDuraklat(){if(!SY)return;if(SY.dur>0){SY.bitis=Date.now()+SY.dur;delete SY.dur}else SY.dur=Math.max(1e3,SY.bitis-Date.now());sySakla();serbestCiz()}
export function serbestCiz(){
  if(SY&&!(SY.dur>0)&&SY.bitis<=Date.now()){if(S){api('/api/notify',{baslik:L('Sayaç','Timer'),metin:SY.ad+L(' süresi doldu.',' is up.')});/* a timer the user set: comes through during do-not-disturb too */tost(SY.ad+L(' süresi doldu',' is up'))}else return;SY=null;sySakla()} // do not notify before the data loads (lock/startup)
  const dur=SY?.dur>0,ip=L('Sayacı iptal et','Cancel timer'),da=dur?L('Sürdür','Resume'):L('Duraklat','Pause');
  ekYaz('#serbest',SY?`<span>${esc(SY.ad)} · <b class="${dur?'durdu':''}" data-sy="d" role="button" tabindex="0" title="${da}" aria-label="${da}: ${sySure(syKalan())}">${sySure(syKalan())}</b></span><button class="mb" data-sy="x" aria-label="${ip}" title="${ip}">${SVG(IKON.kapat)}</button>`
    :`<button class="btn k" data-sy="yeni" title="${L('Serbest sayaç başlat (ör. 10 dk çay)','Start a free timer (e.g. 10 min tea)')}">${SVG(IKON.arti)}${L('Sayaç</button>','Timer</button>')}`);
  saatSayCiz();
}
export async function sayacBaslat(){
  const v=await sor(L('Sayaç başlat','Start timer'),[{ad:L('Ad','Name'),v:localStorage.sayacAd||L('Çay','Tea'),zorunlu:1},{ad:L('Süre (dakika)','Duration (minutes)'),tip:'number',v:localStorage.sayacDk||10,zorunlu:1}],L('Başlat','Start'));
  if(!v)return;const dk=Math.min(600,Math.max(1,Math.round(+v[1])||0));if(!v[0])return;
  SY={ad:v[0].slice(0,40),bitis:Date.now()+dk*6e4};sySakla();try{localStorage.sayacAd=SY.ad;localStorage.sayacDk=dk}catch{}serbestCiz();
}
// Stopwatch on the clock card: KR = {bas: start ms while running (0: paused), top: ms counted before}; kept across restarts
export let KR=null;try{KR=JSON.parse(localStorage.kronometre||'null')}catch{}
if(!KR||!(KR.bas>=0)||!(KR.top>=0))KR=null;
export const krSakla=()=>{try{KR?localStorage.kronometre=JSON.stringify(KR):localStorage.removeItem('kronometre')}catch{}};
export const krMs=()=>KR?KR.top+(KR.bas?Date.now()-KR.bas:0):0;
export function krDuraklat(){if(!KR)return;if(KR.bas){KR.top=krMs();KR.bas=0}else KR.bas=Date.now();krSakla();saatSayCiz()}
export function krBaslat(){KR={bas:Date.now(),top:0};krSakla();saatSayCiz()}
export function krDurdur(){KR=null;krSakla();saatSayCiz()}
// the clock card's line for the running timer and stopwatch: click pauses / resumes, × stops
export function saatSayCiz(){
  const kr=KR?Math.floor(krMs()/1000):0,ip=L('Durdur','Stop');
  const p=(ad,cls,sure,durdu,veri)=>`<span class="ssOge ${cls}"><b class="${durdu?'durdu':''}" data-ss="${veri}" role="button" tabindex="0" title="${durdu?L('Sürdür','Resume'):L('Duraklat','Pause')}">${ad}${sure}</b><button class="mb" data-ss="${veri}x" aria-label="${ip}" title="${ip}">${SVG(IKON.kapat)}</button></span>`;
  ekYaz('#saatSay',(SY?p('⏳ '+esc(SY.ad)+' · ','sy',sySure(syKalan()),SY.dur>0,'sy'):'')+(KR?p('⏱ ','kr',sySure(kr),!KR.bas,'kr'):''));
}
$('#saatSay').onclick=e=>{const b=e.target.closest('[data-ss]');if(!b)return;({sy:syDuraklat,syx:()=>{SY=null;sySakla();serbestCiz()},kr:krDuraklat,krx:krDurdur})[b.dataset.ss]?.()};
$('#saatSay').onkeydown=e=>{if(e.key==='Enter'&&e.target.dataset.ss)e.target.click()};
$('#geriSay').onclick=()=>S&&sayimPencere();$('#geriSay').onkeydown=e=>{if(e.key==='Enter'&&S)sayimPencere()};
$('#serbest').onclick=e=>{
  const b=e.target.closest('[data-sy]');if(!b)return;
  if(b.dataset.sy==='x'){SY=null;sySakla();return serbestCiz()}
  if(b.dataset.sy==='d')return syDuraklat();
  sayacBaslat();
};
$('#serbest').onkeydown=e=>{if(e.key==='Enter'&&e.target.dataset.sy==='d')syDuraklat()};
$('#osif').onclick=()=>{O={mod:'calisma',kalan:sure('calisma'),bitis:0};odakCiz()};
// Right-click on the timer: skip the round (a skipped work round is not counted) or add 5 minutes
export function odakMenu(x,y){
  const y2=sonrakiTur(false);
  menu(x,y,[[L('Turu atla → ','Skip round → ')+modAd(y2.mod,y2.uzun),()=>{const calis=!!O.bitis;O={...y2,bitis:calis?Date.now()+y2.kalan*1000:0};odakCiz()}],
    [L('+5 dakika','+5 minutes'),()=>{if(O.bitis)O.bitis+=3e5;else O.kalan+=300;odakCiz()}],
    O.bitis||O.kalan!==sureO()||O.mod!=='calisma'?[L('Sıfırla','Reset'),()=>$('#osif').click()]:0]);
}
// "What are you working on?": stays until changed (several rounds on the same thing are common)
export function odakNeCiz(){const b=$('#odakNe'),t=A('odakNe')||'',y=t||L('+ Ne üzerinde çalışıyorsun?','+ What are you working on?');if(b.textContent!==y){b.textContent=y;b.classList.toggle('bos',!t);b.title=t?L('Değiştirmek için tıkla','Click to change'):''}}
$('#odakNe').onclick=async()=>{if(!S)return;
  const v=await sor(L('Üzerinde çalıştığın iş','What you are working on'),[{ad:L('Ne üzerinde çalışıyorsun?','What are you working on?'),v:A('odakNe')||'',ipucu:L('ör. Matematik ödevi','e.g. Math homework')}],L('Kaydet','Save'),L('Kartta ve tur bitince gelen bildirimde görünür. Boş bırakırsan kaldırılır.','Shows on the card and in the notification when a round ends. Leave it empty to remove it.'));
  if(!v)return;if(v[0])S.ayar.odakNe=v[0].slice(0,60);else delete S.ayar.odakNe;kaydet();odakNeCiz()};

// Calendar (month / week view)
// First day of the week: S.ayar.haftaBasi 'pzt' | 'paz'; missing: the locale's habit (Sunday for en-US). 1 = Monday, 0 = Sunday.
export const OTO_HB=(()=>{try{const l=new Intl.Locale(LOC),w=l.getWeekInfo?.()||l.weekInfo;return w?.firstDay===7?0:1}catch{return 1}})();
export const HB=()=>{const v=A('haftaBasi');return v==='paz'?0:v==='pzt'?1:OTO_HB};
export const GUN=()=>[...Array(7)].map((_,i)=>GUNK[(i+HB())%7]); // column titles, in week order
export const sutun=d=>(d.getDay()-HB()+7)%7; // column of a day in a week row
export let ref=new Date();ref.setHours(0,0,0,0);
export let gorunum='ay',evler=[],secili=null,gBagli=false;
export const zaman=e=>new Date(e.start.dateTime||e.start.date+'T00:00'),evGun=e=>gunStr(zaman(e));
export function gunleri(e){
  const d=zaman(e);d.setHours(0,0,0,0);
  let son=e.end?.date?new Date(e.end.date+'T00:00'):e.end?.dateTime?new Date(+new Date(e.end.dateTime)-1):null; // -1 ms: ending at 00:00 is not on the next day
  if(son&&e.end.date)son.setDate(son.getDate()-1); // all day: the end date is exclusive
  const g=[gunStr(d)];
  for(let n=0;son&&n<62;n++){d.setDate(d.getDate()+1);if(d>son)break;g.push(gunStr(d))}
  return g;
}
export const evGunde=(e,t)=>gunleri(e).includes(t);
// same month: "4–13 Jan"; different months: "26 Mar – 3 Apr" (so it does not crowd the title on a narrow row)
export const aralikYazi=e=>{const g=gunleri(e),[a,b]=[g[0],g.at(-1)].map(d=>new Date(d+'T00:00')),k=d=>d.toLocaleDateString(LOC,{day:'numeric',month:'short'});
  return a.getMonth()===b.getMonth()&&a.getFullYear()===b.getFullYear()?a.getDate()+'–'+k(b):k(a)+' – '+k(b)};
// an ongoing period in the list: days left says more than the date range
export const surecYazi=e=>{const g=gunleri(e),b=g.indexOf(gunStr(new Date()));return b<0?aralikYazi(e):b===g.length-1?L('son gün','last day'):L('bitişe ','to the end ')+(g.length-1-b)+Ln(' gün',' days',g.length-1-b,' day')};
export let takvimler=[],eksikIzin=false;
// If the user has not chosen: while the regional holiday calendar is present, holiday calendars in other languages should not repeat the same days
// Holiday calendar by language/region (Google's public holiday calendars); other holiday calendars are hidden unless the user picks

export const gizliT=()=>{if(A('gizliTakvim'))return A('gizliTakvim');const t=tatilId();return takvimler.some(x=>x.id===t)?takvimler.filter(x=>x.id.includes('#holiday')&&x.id!==t).map(x=>x.id):[]};
export const TUR={dogum:'🎂',yildonumu:'💐',onemli:'⭐',tatil:'🎉'};
export const tur=e=>e.extendedProperties?.private?.ryocs||(e.eventType==='birthday'||String(e._t).startsWith('addressbook#')?'dogum':String(e._t).includes('#holiday')?'tatil':'');
export const tBilgi=e=>takvimler.find(t=>t.id===e._t)||{};
// the colour tells the event type (Google's calendar colours did not match the app palette)
export const RENK={onemli:'#e9a25b',tatil:'#e6c35c',dogum:'#e8b4b8',yildonumu:'#e8b4b8','':'#8fb996'};
// Colour/icon chosen by the user: first the event's own (for repeating ones the whole series), then its type's
export const evAnahtar=e=>e.recurringEventId||e.id;
export const stilAl=e=>({...A('stil')?.tur?.[tur(e)||'diger'],...A('stil')?.ev?.[evAnahtar(e)]});
export const renk=e=>stilAl(e).c||RENK[tur(e)]||RENK[''];
export const simge=e=>{const s=stilAl(e);return s.i!==undefined?s.i:TUR[tur(e)]||''};
export const TUR_AD={dogum:L('Doğum günleri','Birthdays'),yildonumu:L('Yıldönümleri','Anniversaries'),onemli:L('Önemli tarihler','Important dates'),tatil:L('Tatiller','Holidays'),diger:L('Diğer etkinlikler','Other events')};
export const PALET=['#8fb996','#79b4a9','#8db5dd','#a99bd6','#e8b4b8','#e58f9a','#e9a25b','#e6c35c','#c4a484','#9aa1ab'];
export const SIMGE=['','⭐','🎂','💐','🎉','🎓','📚','📝','💼','✈️','🏠','❤️','🎵','⚽','🏥','💊','🛒','💰','📌','🔔','🎁','🍽️','🌙','☀️'];
// Colour/icon picker: {c,i} | 'sifir' | null (cancel)
export function stilSec(baslik,s,ornek){
  let c=s.c,i=s.i;
  const d=pencere(`<div class="ic"><div class="dh"><h1>${esc(baslik)}</h1><button class="rb" data-kapat aria-label="${L('Kapat','Close')}" title="${L('Kapat (Esc)','Close (Esc)')}">${SVG(IKON.kapat)}${L('</button></div>\n    <div class="row onizle"><span class="dot"></span><span></span></div>\n    <h3>Renk</h3><div class="palet">','</button></div>\n    <div class="row onizle"><span class="dot"></span><span></span></div>\n    <h3>Color</h3><div class="palet">')}${PALET.map(p=>`<button class="renkB" data-c="${p}" style="--c:${p}" aria-label="${L('Renk','Color')} ${p}"></button>`).join('')}${L('</div>\n    <h3>Simge</h3><div class="simgeler">','</div>\n    <h3>Icon</h3><div class="simgeler">')}${SIMGE.map(x=>`<button class="simB" data-i="${x}" aria-label="${x?L('Simge ','Icon ')+x:L('Simge yok','No icon')}"${x?'':L(' title="Simge yok"',' title="No icon"')}>${x||'—'}</button>`).join('')}${L('</div>\n    <div class="db"><button class="btn" data-sifir>Varsayılana dön</button><button class="btn ana" data-tamam>Kaydet</button></div></div>','</div>\n    <div class="db"><button class="btn" data-sifir>Reset to default</button><button class="btn ana" data-tamam>Save</button></div></div>')}`);
  const ciz=()=>{
    const r=c||ornek.c,sm=i!==undefined?i:ornek.i;
    d.querySelector('.onizle .dot').style.setProperty('--c',r);d.querySelector('.onizle span:last-child').textContent=(sm?sm+' ':'')+ornek.ad;
    for(const b of d.querySelectorAll('.renkB'))b.setAttribute('aria-pressed',b.dataset.c===r);
    for(const b of d.querySelectorAll('.simB'))b.setAttribute('aria-pressed',b.dataset.i===sm);
  };
  ciz();d.querySelector('[data-tamam]').focus();
  d.onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.kapat!==undefined)return;
    if(b.dataset.c)c=b.dataset.c;else if(b.dataset.i!==undefined)i=b.dataset.i;
    else if(b.dataset.sifir!==undefined)return kapat(d,'sifir');else if(b.dataset.tamam!==undefined)return kapat(d,'ok');
    ciz()};
  return new Promise(t=>d.bitti=v=>{d.onclick=null;t(v==='ok'?{c,i}:v==='sifir'?'sifir':null)});
}
export function stilYaz(alan,k,v){
  const st=S.ayar.stil??={};const o=st[alan]??={};
  if(v==='sifir')delete o[k];else{o[k]={};if(v.c)o[k].c=v.c;if(v.i!==undefined)o[k].i=v.i}
  kaydet();const a=aralik(),c=tCache.get(tAnahtar(a.bas,a.son));if(c)takvimCiz(c.r,a.bas,a.son);ustSon='';
  if($('#ayarlar').open)stilAyarCiz();
}
export async function evStil(e){
  const ts=A('stil')?.tur?.[tur(e)||'diger']||{};
  const v=await stilSec(L('Renk ve simge','Color and icon'),A('stil')?.ev?.[evAnahtar(e)]||{},{c:ts.c||RENK[tur(e)]||RENK[''],i:ts.i??TUR[tur(e)]??'',ad:e.summary||L('(başlıksız)','(untitled)')});
  if(v)stilYaz('ev',evAnahtar(e),v);
  const i=evler.findIndex(x=>x.id===e.id&&x._t===e._t);if(i>=0)detay(i);
}
export function stilAyarCiz(){
  $('#aStil').innerHTML=Object.entries(TUR_AD).map(([t,ad])=>{const s=A('stil')?.tur?.[t]||{},sm=s.i!==undefined?s.i:TUR[t]||'';
    return `<button class="btn stilB" data-t="${t}"><span class="dot" style="--c:${s.c||RENK[t==='diger'?'':t]}"></span>${sm?sm+' ':''}${ad}</button>`}).join('');
}
$('#aStil').onclick=async e=>{
  const t=e.target.closest('[data-t]')?.dataset.t;if(!t)return;
  const v=await stilSec(TUR_AD[t],A('stil')?.tur?.[t]||{},{c:RENK[t==='diger'?'':t],i:TUR[t]||'',ad:TUR_AD[t]});
  if(v)stilYaz('tur',t,v);
};
// Icon + title; age / anniversary year for birthdays and anniversaries added in RYOCS
export function etkAd(e){
  const t=tur(e),y=+e.extendedProperties?.private?.yil,yil=zaman(e).getFullYear();
  const sm=simge(e);let s=(sm?sm+' ':'')+(e.summary||L('(başlıksız)','(untitled)'));
  if(y&&y<yil)s+=t==='dogum'?` · ${yil-y}${Ln(' yaşında',' years old',yil-y,' year old')}`:t==='yildonumu'?` · ${yil-y}${L('. yıl','. year')}`:'';
  return s;
}
export function aralik(r=ref){
  if(gorunum==='ay'){const bas=new Date(r.getFullYear(),r.getMonth(),1);return{bas,son:new Date(r.getFullYear(),r.getMonth()+1,1),baslik:bas.toLocaleDateString(LOC,{month:'long',year:'numeric'})}}
  const bas=new Date(r);bas.setDate(bas.getDate()-sutun(bas));
  const son=new Date(bas);son.setDate(son.getDate()+7);
  const sg=new Date(son);sg.setDate(sg.getDate()-1);
  const ay=d=>d.toLocaleDateString(LOC,{month:'long'});
  return{bas,son,baslik:bas.getMonth()===sg.getMonth()?`${bas.getDate()} – ${sg.getDate()} ${ay(sg)} ${sg.getFullYear()}`:`${bas.getDate()} ${ay(bas)} – ${sg.getDate()} ${ay(sg)} ${sg.getFullYear()}`};
}
export const kaydir=(r,n)=>{if(gorunum==='ay'){r.setDate(1);r.setMonth(r.getMonth()+n)}else r.setDate(r.getDate()+7*n);return r};
export function izgara(){
  const {bas}=aralik(),bugun=gunStr(new Date()),sec=secili&&gunStr(secili),g=$('#grid');
  for(const b of $('#gor').children)b.setAttribute('aria-pressed',b.dataset.v===gorunum);
  g.classList.toggle('hafta',gorunum==='hafta');
  if(gorunum==='hafta'){
    g.innerHTML=GUN().map((ad,k)=>{
      const d=new Date(bas);d.setDate(d.getDate()+k);const t=gunStr(d);
      return `<div class="hg"><button data-t="${t}" class="${t===bugun?'today ':''}${t===sec?'sec':''}" aria-label="${d.toLocaleDateString(LOC,{weekday:'long',day:'numeric',month:'long'})}"><i>${ad}</i><b>${d.getDate()}</b></button>`
        +evler.map((e,i)=>!evGunde(e,t)?'':`<button class="ec" data-e="${i}" style="--c:${esc(renk(e,i))}" title="${esc(etkAd(e))}">${e.start.dateTime?saat(zaman(e))+' ':''}${esc(etkAd(e))}</button>`).join('')+'</div>';
    }).join('');
    return;
  }
  const y=bas.getFullYear(),m=bas.getMonth(),bos=sutun(bas),gun=new Date(y,m+1,0).getDate(),gunEv={};
  evler.forEach((e,i)=>{for(const g of gunleri(e))(gunEv[g]??=[]).push([e,i])});
  let h=GUN().map(g=>`<i>${g}</i>`).join('')+'<span></span>'.repeat(bos);
  for(let k=1;k<=gun;k++){
    const t=gunStr(new Date(y,m,k)),ev=gunEv[t]||[],sut=(bos+k-1)%7;
    const tekler=ev.filter(([e])=>gunleri(e).length===1),bant=ev.find(([e])=>gunleri(e).length>1)?.[0];
    const nk=tekler.length?'<span class="nk">'+[...new Set(tekler.map(([e])=>renk(e)))].slice(0,3).map(c=>`<span style="--c:${c}"></span>`).join('')+'</span>':'';
    let sinif=(t===bugun?'today ':'')+(t===sec?'sec ':'')+(ev.length?'ev ':''),stil='',etiket='';
    if(bant){
      const g=gunleri(bant),bb=g[0]===t,bs=g.at(-1)===t;
      sinif+='bant '+(bb?'bb ':'')+(bs?'bs ':'')+(sut===0?'sb ':'')+(sut===6?'ss':'');
      stil=` style="--bc:${renk(bant)}"`;
      if(!tekler.length&&(bb||bs)&&g.length>1){sinif+=' et';etiket=bb?L('<b data-k="baş">başlar</b>','<b data-k="start">starts</b>'):L('<b data-k="son">biter</b>','<b data-k="end">ends</b>')} // ends of the period
    }
    // on a wide card: week number at the start of a row, the first event's name in the cell (shown via CSS)
    const hf=sut===0||k===1?` data-hf="${haftaNo(new Date(y,m,k+(sut===0&&!HB())))}"`:'',ad=tekler[0]&&!etiket?`<em>${esc(etkAd(tekler[0][0]))}${tekler.length>1?' +'+(tekler.length-1):''}</em>`:'';
    h+=`<button data-t="${t}"${hf} class="${sinif.trim()}"${stil}${ev.length?` title="${esc(ev.map(([e])=>etkAd(e)+(gunleri(e).length>1?' ('+aralikYazi(e)+')':'')).join('\n'))}"`:''} aria-label="${k} ${$('#ayad').textContent}${ev.length?', '+ev.length+Ln(' etkinlik',' events',ev.length,' event'):''}">${k}${ad}${nk}${etiket}</button>`;
  }
  g.innerHTML=h;
}
// arrow keys move between days (left/right a day, up/down a week); past the edge the month or week turns
$('#grid').addEventListener('keydown',async e=>{
  const n={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key],t=e.target.closest?.('[data-t]')?.dataset.t;if(!n||!t)return;
  e.preventDefault();const d=new Date(t+'T00:00');d.setDate(d.getDate()+n);const h=gunStr(d);
  if(!$(`#grid [data-t="${h}"]`))await ayGit(0,d)
  $(`#grid [data-t="${h}"]`)?.focus();
});
$('#grid').onclick=e=>{
  const b=e.target.closest('[data-t],[data-e]');if(!b)return;
  if(b.dataset.e!==undefined)return detay(+b.dataset.e);
  if(!gBagli)return tost(L('Etkinlik eklemek için önce Google Takvim’i bağlayın','Connect Google Calendar first to add events'));
  secili=new Date(b.dataset.t+'T00:00');izgara();formCiz();$('#etkAd').focus();
};
export function formCiz(){
  const f=$('#etk');if(!f)return;
  // events of the selected day (past days included): click opens details; the new event form is below
  const sg=secili&&gunStr(secili),gunun=secili?evler.map((e,i)=>[e,i]).filter(([e])=>evGunde(e,sg)):[];
  f.innerHTML=secili
    ?`<p class="m">${secili.toLocaleDateString(LOC,{day:'numeric',month:'long',weekday:'long'})}${gunun.length?'':L(' · etkinlik yok',' · no events')}</p>`
      +gunun.map(([e,i])=>`<div class="row" data-e="${i}" tabindex="0" role="button" aria-label="${esc(etkAd(e))}${L(' ayrıntıları"><span class="dot" style="--c:',' details"><span class="dot" style="--c:')}${esc(renk(e,i))}"></span><span title="${esc(etkAd(e))}">${esc(etkAd(e))}</span><small>${e.start.dateTime?saat(zaman(e)):gunleri(e).length>1?surecYazi(e):L('tüm gün','all day')}</small></div>`).join('')
      +`${L('<p class="m">Yeni etkinlik</p>\n      <input class="in" id="etkAd" placeholder="Başlık" aria-label="Etkinlik başlığı" maxlength="200">\n      <input class="in" id="etkSaat" type="time" aria-label="Saat (boşsa tüm gün)" title="Saat (boşsa tüm gün)">\n      <button class="btn" id="etkEkle">Ekle</button>','<p class="m">New event</p>\n      <input class="in" id="etkAd" placeholder="Title" aria-label="Event title" maxlength="200">\n      <input class="in" id="etkSaat" type="time" aria-label="Time (empty for all day)" title="Time (empty for all day)">\n      <button class="btn" id="etkEkle">Add</button>')}`
    :L('<p class="m">Etkinlikler için takvimde bir güne tıklayın.</p>','<p class="m">Click a day in the calendar to see its events.</p>');
  ekTazele('#olay'); // when the form opens, the extra below makes room
}
export function detay(i){
  const e=evler[i];if(!e)return;
  const tb=tBilgi(e),z=zaman(e),bit=e.end&&new Date(e.end.dateTime||e.end.date+'T00:00'),gun=z.toLocaleDateString(LOC,{weekday:'long',day:'numeric',month:'long'});
  const gs=gunleri(e),uz=d=>new Date(d+'T00:00').toLocaleDateString(LOC,{weekday:'long',day:'numeric',month:'long'});
  const ne=(gs.length>1&&!e.start.dateTime?`${uz(gs[0])} – ${uz(gs.at(-1))} · ${gs.length}${Ln(' gün',' days',gs.length,' day')}`:e.start.dateTime?`${gun}, ${saat(z)}${bit?' – '+saat(bit):''}`:`${gun}${L(' · tüm gün',' · all day')}`)+(e.recurringEventId?L(' · tekrarlanan',' · repeating'):'')+(tb.ad?' · '+tb.ad:'');
  // video meeting (Google Meet or another conference link) and the place on a map: only https links are offered
  const meet=[e.hangoutLink,...(e.conferenceData?.entryPoints||[]).filter(p=>p.entryPointType==='video').map(p=>p.uri)].find(u=>/^https:\/\//.test(u||''));
  const harita=e.location?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(e.location):'';
  const acik=(e.description||'').replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,'').slice(0,2000); // Google descriptions may be HTML
  const sil=tb.yaz===false?'':e.recurringEventId
    ?L('<button class="btn tehb" data-sil="tek">Yalnızca bunu sil</button><button class="btn tehb" data-sil="seri">Tüm tekrarları sil</button>','<button class="btn tehb" data-sil="tek">Delete only this</button><button class="btn tehb" data-sil="seri">Delete all repeats</button>')
    :L('<button class="btn tehb" data-sil="tek">Sil</button>','<button class="btn tehb" data-sil="tek">Delete</button>');
  const d=pencere(`<div class="ic"><div class="dh"><h1>${esc(etkAd(e))}</h1><button class="rb" data-kapat aria-label="${L('Kapat','Close')}" title="${L('Kapat (Esc)','Close (Esc)')}">${SVG(IKON.kapat)}</button></div>
    <p class="m">${esc(ne)}</p>${e.location?`<p class="m">${L('Yer','Place')}: ${esc(e.location)}</p>`:''}${acik.trim()?`<div class="aciklama">${esc(acik.trim())}</div>`:''}
    <div class="db">${meet?`<button class="btn ana" id="eMeet">${L('Toplantıya katıl','Join the meeting')}</button>`:''}${harita?`<button class="btn" id="eHarita">${L('Haritada aç','Open in Maps')}</button>`:''}${tb.yaz===false?'':L('<button class="btn" id="eDuz">Düzenle</button>','<button class="btn" id="eDuz">Edit</button>')}<button class="btn" id="eStil"><span class="dot" style="--c:${esc(renk(e))}${L('"></span>Renk ve simge</button>','"></span>Color and icon</button>')}${e.htmlLink?L('<button class="btn" id="eAc">Google Takvim’de aç</button>','<button class="btn" id="eAc">Open in Google Calendar</button>'):''}${sil}</div></div>`);
  d.querySelector('[data-kapat]').focus();
  d.querySelector('#eStil').onclick=()=>evStil(e);
  d.querySelector('#eDuz')?.addEventListener('click',()=>etkDuzenle(e));
  d.querySelector('#eAc')?.addEventListener('click',()=>api('/api/open',{url:e.htmlLink}));
  d.querySelector('#eMeet')?.addEventListener('click',()=>api('/api/open',{url:meet}));
  d.querySelector('#eHarita')?.addEventListener('click',()=>api('/api/open',{url:harita}));
  d.querySelector('.db').addEventListener('click',async ev=>{
    const b=ev.target.closest('[data-sil]');if(!b)return;
    if(!b.dataset.onay){b.dataset.onay=1;b.textContent=L('Kalıcı olarak silinsin mi? Tekrar tıkla','Delete permanently? Click again');return} // Google has no undo
    b.disabled=true;
    const r=await api('/api/calendar/delete',{takvim:e._t,id:b.dataset.sil==='seri'?e.recurringEventId:e.id});
    if(r.durum!=='ok'){b.disabled=false;return tost(L('Silinemedi: ','Could not delete: ')+String(r.durum).slice(0,120))}
    kapat(d);tost(b.dataset.sil==='seri'?L('Tüm tekrarlar silindi','All repeats deleted'):L('Etkinlik silindi','Event deleted'));takvimYenile();
  });
}
// Edit title, date and time. The duration stays the same (all-day: the number of days). A repeating event: "only this" changes the
// date too; "all repeats" changes the title only (moving a whole series is done in Google Calendar).
export async function etkDuzenle(e){
  const tum=!e.start.dateTime,z=zaman(e),gun=gunleri(e).length,dk=tum?0:Math.max(15,Math.round(((e.end?.dateTime?new Date(e.end.dateTime):new Date(z.getTime()+36e5))-z)/6e4));
  const alan=[{ad:L('Başlık','Title'),v:e.summary||'',zorunlu:1},{ad:L('Tarih','Date'),tip:'date',v:gunStr(z),zorunlu:1},{ad:L('Saat (boşsa tüm gün)','Time (empty for all day)'),tip:'time',v:tum?'':saat24(z)}];
  if(e.recurringEventId)alan.push({ad:L('Değişiklik','Apply to'),secenek:{tek:L('Yalnızca bu','Only this one'),seri:L('Tüm tekrarlar (yalnız başlık)','All repeats (title only)')},v:'tek'});
  const v=await sor(L('Etkinliği düzenle','Edit event'),alan,L('Kaydet','Save'));if(!v||!v[0])return;
  const [ad,tarih,st,kapsam]=v,g={takvim:e._t,id:kapsam==='seri'?e.recurringEventId:e.id,summary:ad.slice(0,300)};
  if(kapsam!=='seri'&&/^\d{4}-\d\d-\d\d$/.test(tarih)){
    if(st){const [h,m]=st.split(':'),b=new Date(tarih+'T00:00');b.setHours(+h,+m,0,0);g.start={dateTime:offTarih(b),date:null};g.end={dateTime:offTarih(new Date(b.getTime()+(dk||60)*6e4)),date:null}}
    else{const s=new Date(tarih+'T00:00');s.setDate(s.getDate()+(tum?gun:1));g.start={date:tarih,dateTime:null};g.end={date:gunStr(s),dateTime:null}}
  }
  const r=await api('/api/calendar/edit',g);
  if(r.durum!=='ok')return tost(L('Kaydedilemedi: ','Could not save: ')+String(r.durum).slice(0,120));
  tost(L('Etkinlik güncellendi','Event updated'));takvimYenile();
}
// Birthday, anniversary or important day: added to Google as an all-day event that repeats every year
export async function onemliEkle(gun){
  const v=await sor(L('Önemli tarih ekle','Add important date'),[
    {ad:L('Tür','Type'),secenek:{dogum:L('🎂 Doğum günü','🎂 Birthday'),yildonumu:L('💐 Yıldönümü','💐 Anniversary'),onemli:L('⭐ Önemli gün','⭐ Important day')},v:'dogum'},
    {ad:L('Kim / ne','Who / what'),zorunlu:1,ipucu:L('ör. Ayşe','e.g. Alex')},
    {ad:L('Tarih (doğum ya da başlangıç yılını biliyorsan onu seç; yaş otomatik hesaplanır)','Date (if you know the birth or start year, pick it; the age is calculated automatically)'),tip:'date',v:gun||gunStr(new Date()),zorunlu:1},
    {ad:L('Tekrar','Repeat'),secenek:{yil:L('Her yıl','Every year'),bir:L('Yalnızca bir kez','Only once')},v:'yil'}],L('Ekle','Add'));
  if(!v)return;
  const [t,ad,tarih,tek]=v;
  if(!ad||!/^\d{4}-\d{2}-\d{2}$/.test(tarih))return tost(L('Ad ve tarih gerekli','Name and date are required'));
  const d=new Date(tarih+'T00:00'),s=new Date(d);s.setDate(s.getDate()+1);
  const baslik=t==='dogum'?L('Doğum günü: ','Birthday: ')+ad:t==='yildonumu'?L('Yıldönümü: ','Anniversary: ')+ad:ad;
  const r=await api('/api/calendar/add',{summary:baslik.slice(0,200),start:{date:tarih},end:{date:gunStr(s)},yillik:tek==='yil',tur:t,yil:d.getFullYear()});
  if(r.durum!=='ok')return tost(L('Eklenemedi: ','Could not add: ')+String(r.durum).slice(0,120));
  tost(TUR[t]+' '+ad+L(' eklendi',' added')+(tek==='yil'?L(' (her yıl)',' (every year)'):''));takvimYenile();
}
$('#olay').addEventListener('click',async e=>{
  const row=e.target.closest('[data-e]');if(row)return detay(+row.dataset.e);
  if(e.target.id==='onemliEkle')return onemliEkle(secili&&gunStr(secili));
  if(e.target.id!=='etkEkle')return;
  const ad=$('#etkAd').value.trim(),st=$('#etkSaat').value;if(!ad)return $('#etkAd').focus();
  let start,end;
  if(st){
    const [h,m]=st.split(':'),b=new Date(secili);b.setHours(+h,+m,0,0);const s=new Date(b.getTime()+36e5);
    start={dateTime:offTarih(b)};end={dateTime:offTarih(s)};
  }else{
    const s=new Date(secili);s.setDate(s.getDate()+1);
    start={date:gunStr(secili)};end={date:gunStr(s)};
  }
  e.target.disabled=true;
  const r=await api('/api/calendar/add',{summary:ad,start,end});
  if(r.durum!=='ok'){e.target.disabled=false;return tost(L('Eklenemedi: ','Could not add: ')+String(r.durum).slice(0,120))}
  tost(L('Etkinlik eklendi','Event added'));secili=null;document.activeElement.blur();takvimYenile();
});
$('#olay').addEventListener('keydown',e=>{
  if(e.target.id==='etkAd'&&e.key==='Enter')$('#etkEkle').click();
  if(e.key==='Enter'&&e.target.dataset.e!==undefined)detay(+e.target.dataset.e);
  if(e.key==='Escape'&&secili){secili=null;izgara();formCiz()}
});
// Calendar cache: a known period is drawn at once while navigating and refreshed in the background if older than 1 minute.
// Recent periods are kept on disk too: at startup and on a slow network the calendar shows without waiting (t:0 = refresh now)
export const tCache=new Map(),tAnahtar=(b,s)=>b.getTime()+'|'+s.getTime();
export const tSakla=()=>onbSakla();
export async function takvimAl(bas,son,zorla){
  const k=tAnahtar(bas,son),c=tCache.get(k);
  if(c&&!zorla&&Date.now()-c.t<6e4)return c.r;
  const r=await api('/api/calendar',{min:bas.toISOString(),max:son.toISOString(),tatil:tatilId()});
  if(r.durum==='ok'){tCache.delete(k);tCache.set(k,{t:Date.now(),r});tSakla()}
  else if(r.durum==='kimlik_yok'||r.durum==='bagli_degil'){tCache.clear();tSakla()}
  else if(c)return {...c.r,eski:true}; // network error: keep showing the last known data
  return r;
}
export let takvimUyarildi=false;
export const takvimYenile=()=>{tCache.clear();tSakla();ileriAl(true);return takvim(true)}; // after add/delete/connect
export async function takvim(zorla){
  const {bas,son,baslik}=aralik(),istek=gorunum+bas.getTime(),c=tCache.get(tAnahtar(bas,son));
  $('#ayad').textContent=baslik;
  if($('#grid').dataset.ay!==istek){
    evler=[];$('#grid').dataset.ay=istek;
    if(c)takvimCiz(c.r,bas,son);else{izgara();$('#olay').classList.add('yukleniyor')}
  }
  const r=await takvimAl(bas,son,zorla);
  if(gorunum+aralik().bas.getTime()!==istek)return; // the view changed in the meantime
  $('#olay').classList.remove('yukleniyor');
  if(r.eski){if(!takvimUyarildi)tost(L('İnternet yavaş ya da yok: takvimin son bilinen hâli gösteriliyor','Internet is slow or offline: showing the last known calendar'));takvimUyarildi=true;return}
  takvimUyarildi=false;
  if(r!==c?.r||zorla)takvimCiz(r,bas,son);
  // neighbouring periods: open without waiting when going forward/back
  for(const n of [-1,1]){const a=aralik(kaydir(new Date(ref),n));if(!tCache.has(tAnahtar(a.bas,a.son)))takvimAl(a.bas,a.son)}
}
export function takvimCiz(r,bas,son){
  const el=$('#olay'),simdi=new Date(),icinde=bas<=simdi&&simdi<son;
  if(icinde)takvimDenendi=true;
  if(document.activeElement&&el.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return; // refresh while the form is being typed
  gBagli=r.durum==='ok';
  if(baglan(el,r,L('Google Takvim','Google Calendar'),'google')){el.insertAdjacentHTML('afterbegin',L('<h2>Etkinlikler</h2>','<h2>Events</h2>'));return}
  takvimler=r.veri.takvimler||[];eksikIzin=!!r.veri.eksik_izin;
  const gizli=gizliT();
  evler=(r.veri.items||[]).filter(e=>e.start&&!gizli.includes(e._t)).sort((a,b)=>zaman(a)-zaman(b));
  izgara();
  const g0=new Date();g0.setHours(0,0,0,0);
  const liste=evler.map((e,i)=>[e,i]).filter(([e])=>new Date(gunleri(e).at(-1)+'T00:00')>=g0||bas>g0||son<=g0); // periods that started but have not ended too
  el.innerHTML=L('<h2>Etkinlikler <button class="btn k" id="onemliEkle" title="Doğum günü, yıldönümü ya da önemli bir gün ekle">','<h2>Events <button class="btn k" id="onemliEkle" title="Add a birthday, anniversary or important day">')+SVG(IKON.arti)+L('Önemli tarih</button></h2>','Important date</button></h2>')
    +(eksikIzin?L('<div class="bilgi"><span>Doğum günlerini, tatilleri ve diğer takvimlerini görmek için Google iznini güncelle.</span><button class="btn k" onclick="bagla(\'google\')">Güncelle</button></div>','<div class="bilgi"><span>Update the Google permission to see birthdays, holidays and your other calendars.</span><button class="btn k" onclick="bagla(\'google\')">Update</button></div>'):'')
    +'<div id="etk"></div>'
    +(liste.map(([e,i])=>`<div class="row" data-e="${i}" tabindex="0" role="button" aria-label="${esc(etkAd(e))}${L(' ayrıntıları"><span class="dot" style="--c:',' details"><span class="dot" style="--c:')}${esc(renk(e,i))}"></span><span title="${esc(etkAd(e))}${tBilgi(e).ad?' · '+esc(tBilgi(e).ad):''}">${esc(etkAd(e))}</span><small${gunleri(e).length>1?` title="${aralikYazi(e)}"`:''}>${gunleri(e).length>1?surecYazi(e):zaman(e).toLocaleDateString(LOC,{day:'numeric',month:'short'})+(e.start.dateTime?' '+saat(zaman(e)):'')}</small></div>`).join('')||'<p class="m">'+(gorunum==='ay'?L('Bu ay için yaklaşan etkinlik yok.','No upcoming events this month.'):L('Bu hafta için yaklaşan etkinlik yok.','No upcoming events this week.'))+'</p>');
  formCiz();
  $('#etk').insertAdjacentHTML('afterend','<div id="takvimEk"></div>');takvimEk(); // the 7 days sit right below the form: they do not disappear when the form opens; if space is short the list scrolls
  if($('#ayarlar').open)takvimAyarCiz();
}
// n: -1 previous, 1 next, 0 today; the grid slides in from the direction travelled
export function ayGit(n,hedef){ // hedef: go to that day's month / week (keyboard)
  const eski=aralik().bas.getTime();
  if(hedef){ref=new Date(hedef);ref.setHours(0,0,0,0)}else if(!n){ref=new Date();ref.setHours(0,0,0,0)}else kaydir(ref,n);
  secili=null;
  const g=$('#grid'),yon=Math.sign(aralik().bas.getTime()-eski);
  if(yon){g.style.setProperty('--dx',yon*16+'px');g.classList.remove('kay');void g.offsetWidth;g.classList.add('kay')}
  return takvim();
}
$('#geri').onclick=()=>ayGit(-1);$('#ileri').onclick=()=>ayGit(1);$('#bugun').onclick=()=>ayGit(0);
// clock card: the date opens today in the calendar, the alarm line opens the alarms
$('#tarih').onclick=$('#gun').onclick=()=>{if(!kartAcik('takvim'))return;ayGit(0);$('[data-kart=takvim]').scrollIntoView({block:'nearest',behavior:'smooth'})};
$('#sAlarm').onclick=()=>S&&alarmPencere();$('#sAlarm').onkeydown=e=>{if(e.key==='Enter'&&S)alarmPencere()};
$('#gor').onclick=e=>{
  const v=e.target.dataset.v;if(!v||v===gorunum)return;
  gorunum=v;if(S){S.ayar.gorunum=v;kaydet()}
  const n=new Date();if(v==='hafta'&&n.getFullYear()===ref.getFullYear()&&n.getMonth()===ref.getMonth())ref=new Date(n.setHours(0,0,0,0)); // this month: show this week
  secili=null;takvim();
};

// Spotify
export const IK={previous:'M6 5h2v14H6zM20 5v14L9 12z',next:'M16 5h2v14h-2zM4 5v14l11-7z',play:'M7 4v16l13-8z',pause:'M6 5h4v14H6zM14 5h4v14h-4z'};
export const AD={previous:L('Önceki parça','Previous track'),next:L('Sonraki parça','Next track'),play:L('Oynat','Play'),pause:L('Duraklat','Pause')};
export const dugme=c=>`<button class="rb" data-c="${c}" aria-label="${AD[c]}" title="${AD[c]}"><svg viewBox="0 0 24 24"><path d="${IK[c]}"/></svg></button>`;
export const dkSn=ms=>(ms/6e4|0)+':'+iki((ms/1e3|0)%60);
export let spSon='',spPos=null,sesBekle=0,spIstekT=0;
export async function spotify(hata){
  if(spMesgul&&hata===undefined)return; // the 5 s poll must not interfere while a command runs
  if(S&&!kartAcik('spotify'))return; // closed card: do not ask every 5 s
  spIstekT=Date.now();const r=await api('/api/spotify');
  if(spMesgul&&hata===undefined)return; // a slow response must not undo the optimistic view of a command given meanwhile
  if(r.durum===AG_YOK&&spPos&&hata===undefined){spPos.on=false;return} // offline: keep the last track in its paused state
  spCiz(r,hata);
  if(r.durum==='ok'&&r.veri?.item?.id!==spO?.veri?.item?.id){spO=r;onbSakla()} // written when the track changes, not every 5 s
}
export function spCiz(r,hata){
  const el=$('#sp');
  if(baglan(el,r,'Spotify','spotify')){spSon='';spPos=null;$('#ses').hidden=true;spSiraId=null;ekYaz('#spEk','');return}
  // a podcast episode has the show instead of an album and artists
  const v=r.veri,it=v&&v.item,img=it&&(it.album?.images?.[0]||it.images?.[0]||it.show?.images?.[0]),alt=it?(it.artists||[]).map(a=>a.name).join(', ')||it.show?.name||'':'';
  const url=/^https:\/\/open\.spotify\.com\//.test(it?.external_urls?.spotify||'')?it.external_urls.spotify:'';
  spDurum=v?{shuffle:!!v.shuffle_state,repeat:v.repeat_state||'off',cihaz:v.device?.name||'',url}:null;
  spPos=it?{p:v.progress_ms||0,d:it.duration_ms||0,t:Date.now(),on:!!v.is_playing}:null;
  $('[data-kart=spotify]').classList.toggle('calar',!!spPos?.on); // sound wave in the title
  const h=(img?`<img src="${esc(img.url)}" alt="">`:'<div class="noart"></div>')
    +`<div class="tr"><b${url?` data-u title="${L('Spotify’da aç','Open in Spotify')}"`:''}>${esc(it?it.name:L('Şu an çalan bir şey yok','Nothing is playing right now'))}</b><span>${esc(hata||(it?alt:L('Spotify\'ı bir cihazda açın','Open Spotify on a device')))}</span>`
    +(it?`<div class="ilerle" id="spIlerle" role="slider" tabindex="0" aria-label="${L('Şarkıda konum','Position in the track')}" aria-valuemin="0" aria-valuemax="${Math.round((it.duration_ms||0)/1e3)}"><span><i id="spBar"></i></span></div>`
      +`<div class="spAlt"><small id="spZaman"></small><button class="spCihaz" title="${L('Cihaz, karışık çalma ve tekrar','Device, shuffle and repeat')}">${esc(spCihazYazi())}</button></div>`:'')
    +`<div class="ctl">${dugme('previous')}${dugme(v&&v.is_playing?'pause':'play')}${dugme('next')}${it?.uri?`<button class="rb spBegen" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M12 20.5s-7.6-4.6-9.3-9.4C1.6 7.8 3.8 4.5 7.1 4.5c2 0 3.5 1.1 4.9 2.9 1.4-1.8 2.9-2.9 4.9-2.9 3.3 0 5.5 3.3 4.4 6.6-1.7 4.8-9.3 9.4-9.3 9.4z"/></svg></button>`:''}</div></div>`;
  if(h!==spSon)el.innerHTML=spSon=h; // do not touch if unchanged: the cover must not flicker
  if((it?.id??null)!==spSiraId){spSiraId=it?.id??null;spSira()}
  if((it?.uri??null)!==spBegen.uri)spBegenOku(it?.uri??null);else begenCiz();
  const ses=v?.device?.volume_percent,s=$('#ses');
  s.hidden=ses==null;
  if(ses!=null&&document.activeElement!==s&&Date.now()>sesBekle){s.value=ses;s.title=L('Ses düzeyi: ','Volume: ')+yz(ses)}
  spIlerle();
}
// News (Bundle feed through Rust /api/haber): per category in memory and the last fetched in localStorage; refreshed every 15 min.
// Clicking a row opens the story at its original source in the browser.
$('#hKat').innerHTML=Object.entries(HKAT).map(([v,ad])=>`<button data-v="${v}">${ad}</button>`).join('');tasma($('#hKat'));
export const hGizli=v=>(A('kartGizle')?.haber||[]).includes('k'+v);
export const haberK=()=>{const v0=DIL==='tr'?'gundem':DIL+'_top',k=A('haberKat')??v0;return HKAT[k]&&!hGizli(k)?k:Object.keys(HKAT).find(v=>!hGizli(v))||v0};
export const rssMi=k=>k==='sondakika'||/^(en|es|pl)_/.test(k),hKaynak=k=>k==='sondakika'?(hbKaynakSay?hbKaynakSay+Ln(' kaynak',' sources',hbKaynakSay,' source'):L('Son dakika kaynakları','Breaking news sources')):k.startsWith('en_')?'BBC News':k.startsWith('es_')?'El País':k.startsWith('pl_')?'Polsat News':'Bundle'; // if the selected tab was hidden, the first visible one
export let haberV={},haberT={},haberHata={},hbOkundu=[],hbKaynakSay=0;
try{haberT=JSON.parse(localStorage.hbT||'{}');hbOkundu=JSON.parse(localStorage.hbOkundu||'[]')}catch{}
// publication time in ms; a feed that writes Turkish time but labels it GMT (CNN Türk) lands in the future: taken back 3 hours
export function hbZaman(t){
  let v=Date.parse(t);if(isNaN(v))v=Date.parse(String(t).replace(/\s+Z$/,' GMT').replace(/\s{2,}/g,' '));
  if(isNaN(v))return 0;
  return v>Date.now()+3e5?v-108e5:v;
}
export const trtAyir=(s,kay='TRT Haber')=>[...new DOMParser().parseFromString(s,'text/xml').querySelectorAll('item')].map(i=>{const g=n=>i.querySelector(n)?.textContent.trim()||'';const z=hbZaman(g('pubDate'));return {b:g('title'),l:g('link'),k:kay,lg:'',g:g('imageUrl')||i.getElementsByTagName('media:thumbnail')[0]?.getAttribute('url')||'',t:z?new Date(z).toISOString():'',o:g('description').slice(0,300)}});
// Same story from several outlets: the words of 4+ letters of the two headlines, at least half of the shorter one's (and at least 2)
// in common, published within 3 hours. The first outlet stays as the row, the others go to d: [{k, l, t}].
export const HB_BOS=new Set(['için','olarak','sonra','kadar','daha','gibi','değil','oldu','yeni','büyük','önce','ilgili','yaptı','dedi','geldi']); // in almost every headline
export const hbKelimeler=b=>new Set(trK(b).replace(/son dakika|flaş|haberi|açıklama/g,' ').replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(w=>w.length>=4&&!HB_BOS.has(w)));
export function hbBirlestir(l){
  const gruplar=[];
  for(const x of [...l].sort((a,b)=>(hbZaman(a.t)||0)-(hbZaman(b.t)||0))){
    const w=hbKelimeler(x.b),t=hbZaman(x.t);
    const g=w.size>=2&&gruplar.find(g=>{if(Math.abs((g.z||t)-t)>108e5)return false;let o=0;for(const k of w)if(g.w.has(k))o++;return o>=2&&o>=Math.min(w.size,g.w.size)/2});
    if(!g){gruplar.push({x:{...x,d:[]},w,z:t});continue}
    if(g.x.k!==x.k&&!g.x.d.some(y=>y.k===x.k))g.x.d.push({k:x.k,l:x.l,t:x.t});
  }
  return gruplar.map(g=>g.x);
}
// what a row shows once hidden sources are left out: the first outlet that is not hidden; null if all are
export function hbGoster(x,gz){
  const l=[x,...(x.d||[])].filter(y=>!gz.includes(y.k));
  return l.length?{...x,k:l[0].k,l:l[0].l,d:l.slice(1)}:null;
}
// "New" dot: a story counts as seen once it was on screen while the window was visible; that is taken into account on the next
// refresh (or when the window comes back), so the dot stays for that look. hbGor: {category: seen links (500)}, hbBek: shown, not yet counted.
export let hbGor={};export const hbBek={};
try{hbGor=JSON.parse(localStorage.hbGorulen||'{}')||{}}catch{}
export const hbGorYaz=()=>{try{localStorage.hbGorulen=JSON.stringify(hbGor)}catch{}};
export function hbIsle(k){
  const b=hbBek[k];if(!b?.size)return;
  hbGor[k]=[...b,...(hbGor[k]||[]).filter(u=>!b.has(u))].slice(0,500);hbBek[k]=new Set();hbGorYaz();
}
export async function haber(zorla){
  if(!S||!kartAcik('haber'))return;const k=haberK(); // no request for a closed card
  for(const b of $('#hKat').children)b.setAttribute('aria-pressed',b.dataset.v===k);
  if(!haberV[k])try{const o=JSON.parse(localStorage['haber_'+k]||'null');if(o)haberV[k]=o}catch{}
  if(haberV[k])haberCiz();else ekYaz('#haberler',L('<p class="m yuk">Haberler yükleniyor…</p>','<p class="m yuk">Loading news…</p>'));
  if(!zorla&&Date.now()-(haberT[k]||0)<(k==='sondakika'?18e4:9e5))return; // breaking news 3 min, the others 15 min
  $('#hYenile').classList.add('don');
  const r=await api('/api/haber',{kat:k});
  $('#hYenile').classList.remove('don');
  if(k!==haberK())return; // the category changed in the meantime
  const l=r.durum!=='ok'?null:k==='sondakika'?Array.isArray(r.veri)&&(hbKaynakSay=r.veri.length,hbBirlestir(r.veri.flatMap(f=>typeof f?.x==='string'?trtAyir(f.x,String(f.k||'')):[])))
    :rssMi(k)?typeof r.veri==='string'&&trtAyir(r.veri,hKaynak(k))
    :Array.isArray(r.veri)&&r.veri.map(x=>({b:String(x.title||''),l:String(x.link||''),k:String(x.channelName||x.channel_name||''),lg:x.channel_logo_src||'',g:x.imageLink||'',t:/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?$/.test(x.pubDate)?x.pubDate+'Z':x.pubDate||''}));
  haberHata[k]=!l?.length;
  if(l?.length){
    const zt=x=>Date.parse(x.t)||0;l.sort((a,b)=>zt(b)-zt(a));
    hbIsle(k); // what was on screen until now counts as seen: only what arrived since gets the dot
    haberT[k]=Date.now();haberV[k]=l.slice(0,30);
    try{localStorage['haber_'+k]=JSON.stringify(haberV[k]);localStorage.hbT=JSON.stringify(haberT)}catch{}
  }else if(!haberV[k])return ekYaz('#haberler',r.durum===AG_YOK?agYok():`${L('<p class="m">Haberler alınamadı. ','<p class="m">Could not load the news. ')}${hKaynak(k)}${L(' akışı değişmiş olabilir.</p>',' feed may have changed.</p>')}${tekrarB()}`);
  haberCiz();
}
// tr-TR lowercasing: İ→i, I→ı; "MAGAZİN" matches "magazin"
export const trK=s=>String(s).toLocaleLowerCase(LOC);
export const hbKelime=()=>trK(A('haberKelime')||'').split(',').map(x=>x.trim()).filter(Boolean);
export function haberCiz(){
  const k=haberK(),l=haberV[k],gz=A('haberGizli')||[],kl=hbKelime();
  $('#hbAlt').textContent=hKaynak(k)+(haberT[k]?' · '+Lf('{0} güncellendi','updated {0}',oncesi(haberT[k])):'')+(haberHata[k]&&haberV[k]?L(' · yenilenemedi',' · could not refresh'):'');
  if(!l)return;
  if(!hbGor[k]){hbGor[k]=l.map(x=>x.l).slice(0,500);hbGorYaz()} // first time in this category: nothing is "new"
  const gor=new Set(hbGor[k]);
  if(!gizliMi())hbBek[k]=new Set(l.map(x=>x.l));
  ekYaz('#haberler',l.map((y,i)=>{const x=hbGoster(y,gz);if(!x)return'';if(kl.length){const m=trK(x.b+' '+(x.o||''));if(kl.some(w=>m.includes(w)))return''}const t=x.t?new Date(x.t).getTime():0;
    return `<button class="hb${hbOkundu.includes(x.l)?' okundu':''}" data-h="${i}" title="${esc(x.b)} — ${esc([x.k,...x.d.map(d=>d.k)].join(', '))}">`
    +(x.lg?`<img class="hbLogo" src="${esc(x.lg)}" alt="" loading="lazy">`:'')
    +`<span><b>${gor.has(y.l)?'':`<i class="hbNokta" role="img" aria-label="${L('yeni','new')}"></i>`}${esc(x.b)}</b><small>${esc(x.k)}${x.d.length?' +'+x.d.length+(x.d.length>1?Ln(' kaynak',' sources',x.d.length,' source'):L(' kaynak',' source')):''}${t?' · '+oncesi(t):''}</small></span>`
    +(x.g?`<img class="hbGorsel" src="${esc(x.g)}" alt="" loading="lazy">`:'')+'</button>'}).join('')
    ||(l.length?`<p class="m">${l.length}${L(' haberin hepsi gizlenen kaynaklara ya da kelimelere takıldı.',' stories are all hidden by your sources or words.')}</p>`:L('<p class="m">Bu kategoride haber yok.</p>','<p class="m">No news in this category.</p>')));
  yeniSatirlar('haber:'+k,[...$('#haberler').querySelectorAll('[data-h]')].map(b=>[b,l[+b.dataset.h].l]));
}
// Saved for later: S.haberKayit = [{b,l,k,t}] (newest first, at most 50); read from the card's menu
export const hbKayitli=x=>(S.haberKayit||[]).some(y=>y.l===x.l);
export function haberMenu(x,y,h){
  const ok=/^https?:\/\//i.test(h.l);if(!ok&&!h.k&&!S.haberKayit?.length)return; // nothing to offer: no empty menu
  menu(x,y,[ok?[hbKayitli(h)?L('Kaydedilenlerden çıkar','Remove from saved'):L('Sonra oku','Save for later'),()=>{
      S.haberKayit=hbKayitli(h)?S.haberKayit.filter(y=>y.l!==h.l):[{b:h.b.slice(0,300),l:h.l,k:h.k,t:Date.now()},...S.haberKayit||[]].slice(0,50);kaydet();
      tost(hbKayitli(h)?L('Sonra okumak için kaydedildi','Saved for later'):L('Kaydedilenlerden çıkarıldı','Removed from saved'))}]:0,
    ok?[L('Bağlantıyı kopyala','Copy link'),()=>navigator.clipboard.writeText(h.l).then(()=>tost(L('Bağlantı kopyalandı','Link copied')),()=>tost(L('Kopyalanamadı','Could not copy')))]:0,
    ...kaynakOgeleri(h),
    h.k?null:0,h.k?[h.k+L(' haberlerini gizle',' – hide its news'),()=>hbKaynakGizle(h.k)]:0,
    S.haberKayit?.length?null:0,S.haberKayit?.length?[L('Sonra okunacaklar','Saved for later')+` (${S.haberKayit.length})…`,hbKayitPencere]:0,null,kartAltMenu('haber')].filter(o=>o!==0));
}
// "Open at <source>": up to 2 flat, 3+ in a submenu so the menu stays short
export function kaynakOgeleri(h){
  const k=(h.d||[]).filter(d=>/^https?:\/\//i.test(d.l)),ack=d=>()=>api('/api/open',{url:d.l});
  return k.length>2?[null,[L('Kaynakta aç','Open at source'),k.map(d=>[d.k,ack(d)])]]:grup(L('Kaynakta aç','Open at source'),...k.map(d=>[L('Kaynakta aç: ','Open at ')+d.k,ack(d)]));
}
export function hbKayitPencere(){
  const l=S.haberKayit||[];
  const d=pencere(`<div class="ic"><div class="dh"><h1>${L('Sonra okunacaklar','Saved for later')}</h1><button class="rb" data-kapat aria-label="${L('Kapat','Close')}" title="${L('Kapat (Esc)','Close (Esc)')}">${SVG(IKON.kapat)}</button></div>`
    +(l.map((x,i)=>`<div class="ar"><span>${esc(x.b)}<small>${esc(x.k)}${x.k?' · ':''}${L('kaydedildi ','saved ')}${oncesi(x.t)}</small></span><div class="grp"><button class="btn k" data-ka="${i}">${L('Aç','Open')}</button><button class="btn k tehb" data-ks="${i}">${L('Kaldır','Remove')}</button></div></div>`).join('')
      ||`<p class="m">${L('Kaydedilen haber yok. Bir habere sağ tıkla → Sonra oku.','Nothing saved. Right-click a story → Save for later.')}</p>`)+'</div>');
  d.onclick=e=>{const a=e.target.dataset.ka,s=e.target.dataset.ks;
    if(a!==undefined){const x=l[+a];if(/^https?:\/\//i.test(x?.l))api('/api/open',{url:x.l});return}
    if(s!==undefined){S.haberKayit=l.filter((_,i)=>i!==+s);kaydet();hbKayitPencere()}};
}
// every story of the open category counts as read (the dimmed look); kept to the same 300 as clicks
export function hbTumOkundu(){
  const l=(haberV[haberK()]||[]).map(x=>x.l).filter(u=>u&&!hbOkundu.includes(u));
  hbOkundu=[...l,...hbOkundu].slice(0,300);try{localStorage.hbOkundu=JSON.stringify(hbOkundu)}catch{}haberCiz();
}
export function hbKaynakGizle(k){
  const gz=A('haberGizli')||[],l=haberV[haberK()]||[];
  satirCik([...$('#haberler').querySelectorAll('[data-h]')].filter(b=>{const y=l[+b.dataset.h];return y&&hbGoster(y,gz)?.k===k}),()=>hbKaynakGizle2(k));
}
export function hbKaynakGizle2(k){
  S.ayar.haberGizli=[...new Set([...(A('haberGizli')||[]),k])];kaydet();haberCiz();
  tost(k+L(' haberleri gizlendi',' news hidden'),L('Geri al','Undo'),()=>{S.ayar.haberGizli=(A('haberGizli')||[]).filter(x=>x!==k);kaydet();haberCiz()});
}
$('#hYenile').onclick=()=>{$('#haberler').scrollTop=0;haber(true)};
$('#hKat').onclick=e=>{const v=e.target.dataset.v;if(!v||!S||v===haberK())return;S.ayar.haberKat=v;kaydet();$('#haberler').scrollTop=0;haber();gecisOynat('#haberler')};
export const hbSatir=b=>{const y=b&&haberV[haberK()]?.[+b.dataset.h];return y&&hbGoster(y,A('haberGizli')||[])};
$('#haberler').onclick=e=>{const b=e.target.closest('[data-h]'),x=hbSatir(b);if(!x||!/^https?:\/\//i.test(x.l))return;api('/api/open',{url:x.l});
  if(!hbOkundu.includes(x.l)){hbOkundu=[x.l,...hbOkundu].slice(0,300);try{localStorage.hbOkundu=JSON.stringify(hbOkundu)}catch{}b.classList.add('okundu')}};
// Currency and gold: USD/EUR from the TCMB daily rate (renewed at 15:30 on working days; on weekends the last working day),
// gram gold is computed from the gold-api.com ounce price (ounce × dollar ÷ 31.1035). The last successful data is in localStorage.
export let kurV=null,kurHata=false;try{kurV=JSON.parse(localStorage.kur||'null');if(!kurV?.k)kurV=null}catch{} // cache from before 1.1 (no k) is dropped
// TCMB: per currency, TL for one unit (JPY is quoted per 100): s selling, a buying, e banknote selling
// codes the central bank lacks (e.g. PLN) are cross-calculated from world rates per dollar: TL per X = TL per USD ÷ X per USD
export const capraz=(k,dunya,f)=>Object.entries(dunya&&typeof dunya==='object'?dunya:{}).filter(([c,r])=>/^[A-Z]{3}$/.test(c)&&r>0&&!k[c]&&c!=='TRY').map(([c,r])=>(k[c]=f(r),c));
export const kurAyir=(xml,ons,ag,dunya)=>{const d=new DOMParser().parseFromString(xml,'text/xml'),k={};
  for(const c of d.querySelectorAll('Currency[CurrencyCode]')){const u=+c.querySelector('Unit')?.textContent||1,al=t=>+c.querySelector(t)?.textContent/u||0;
    k[c.getAttribute('CurrencyCode')]={s:al('ForexSelling'),a:al('ForexBuying'),e:al('BanknoteSelling')}}
  const u=k.USD,w=u?.s>0?capraz(k,dunya,r=>({s:u.s/r,a:u.a/r,e:u.e/r})):[];
  return u?.s>0?{t:Date.now(),tarih:d.documentElement.getAttribute('Tarih')||'',k,w,ons:ons>0?ons:null,ag:ag>0?ag:null}:null};
// English: ECB reference rates per euro; dollar values are derived (USD per X = USD per EUR / X per EUR).
export const ecbAyir=(xml,ons,ag,dunya)=>{const d=new DOMParser().parseFromString(xml,'text/xml'),k={EUR:1};
  for(const c of d.querySelectorAll('Cube[currency]'))k[c.getAttribute('currency')]=+c.getAttribute('rate');
  const w=k.USD>0?capraz(k,dunya,r=>r*k.USD):[]; // X per EUR = X per USD × USD per EUR
  return k.USD>0?{t:Date.now(),tarih:d.querySelector('Cube[time]')?.getAttribute('time')||'',ecb:1,k,w,ons:ons>0?ons:null,ag:ag>0?ag:null}:null};
// TRY as home currency: TCMB (buying / selling / banknote). Any other: ECB + world rates, value of X in home B = (B per EUR) / (X per EUR).
export const kurTR=()=>kurTaban()==='TRY',kurUygun=v=>!!v&&!v.ecb===kurTR(); // cached rates of the other source wait for a new fetch
// codes typed in the card settings: three letters, no repeats, at most 10, not the home currency
export const kurKodlar=()=>{const b=kurTaban(),l=[...new Set(String(A('kurListe')??'').toUpperCase().split(/[^A-Z]+/).filter(x=>x.length===3&&x!==b))].slice(0,10);return l.length?l:kurVarsListe(b)};
export async function kur(zorla){
  if(!S||!kartAcik('kur'))return;kurCiz();
  if(!zorla&&kurUygun(kurV)&&Date.now()-kurV.t<18e5)return; // 30 dk
  // world rates are needed if a code (or the home currency) was not in the bank's own feed last time, or nothing was fetched yet
  const b=kurTaban(),son=kurUygun(kurV)?kurV:null,capr=!son||[...kurKodlar(),...kurTR()?[]:[b]].some(c=>!son.k[c]||son.w?.includes(c));
  const r=await api((kurTR()?'/api/kur':'/api/kur_ecb')+`?ag=${A('gumus')?1:0}&dunya=${capr?1:0}`),x=r.veri||{},v=r.durum!=='ok'?null:typeof x.tcmb==='string'?kurAyir(x.tcmb,x.ons,x.ag,x.dunya):typeof x.ecb==='string'?ecbAyir(x.ecb,x.ons,x.ag,x.dunya):null;
  kurHata=!v&&(r.durum===AG_YOK?'ag':true);
  if(v){if(!!v.ecb!==!!kurV?.ecb)kurV=null;v.ons||=kurV?.ons||null;v.ag||=kurV?.ag||null; // if gold or silver could not be fetched, the old price stays
    v.dun=kurV&&kurV.tarih!==v.tarih?kurV.k:kurV?.dun||null; // rates of the previous published day, for the change arrow
    v.mDun=kurV&&gunStr(new Date(kurV.t))!==gunStr(new Date())?{ons:kurV.ons,ag:kurV.ag,usd:kurUsd(kurV),b:kurTaban()}:kurV?.mDun||null; // gold / silver of an earlier day, in that day's home currency
    kurV=v;try{localStorage.kur=JSON.stringify(v)}catch{}}
  kurCiz();
}
// Rate alert: S.ayar.kurAlarm = {CODE:{y:'>'|'<', v:number, b:home currency}}; only alerts of the current home currency count; the direction follows the target vs. the current rate; removed after it fires.
export let kurDeg=()=>0;
// gold (XAU) and silver (XAG) alerts keep their unit (gram / ounce): an alert set per gram does not count per ounce
export const MADEN={XAU:L('Altın','Gold'),XAG:L('Gümüş','Silver')},kurBirim=()=>(A('altinBirim')||ONS0)==='gram'?'gram':'ons';
export const kurAlarmlar=()=>Object.fromEntries(Object.entries(A('kurAlarm')||{}).filter(([c,a])=>(a?.y==='<'||a?.y==='>')&&typeof a.v==='number'&&a.v>0&&a.b===kurTaban()&&(!MADEN[c]||a.u===kurBirim())));
// home currency per dollar in a set of rates (TCMB: TL per USD; ECB: home per EUR ÷ USD per EUR)
export const kurUsd=V=>!V?.k?0:!V.ecb?V.k.USD?.s||0:V.k[kurTaban()]>0&&V.k.USD>0?V.k[kurTaban()]/V.k.USD:0;
export const kurAlarmSil=c=>{const a={...A('kurAlarm')};delete a[c];S.ayar.kurAlarm=a;kaydet()};
export async function kurAlarm(c){
  const al=kurAlarmlar(),su=kurDeg(c);
  if(!su)return tost(L('Bu kur şu an alınamıyor, alarm kurulamaz','This rate is not available right now, so no alert can be set'));
  const v=await sor(`${MADEN[c]?MADEN[c]+(kurBirim()==='gram'?L(' (gram)',' (gram)'):L(' (ons)',' (ounce)')):c} ${L('alarmı','alert')}`,[{ad:(MADEN[c]?L('Hedef fiyat','Target price'):L('Hedef kur','Target rate'))+` (${kurTaban()})`,v:al[c]?.v??'',zorunlu:1}],L('Kur','Set'),su?L('Şu an: ','Now: ')+su.toLocaleString(LOC)+L('. Kur bu değere ulaşınca bildirim gelir (kart açıkken, 30 dakikada bir kontrol edilir).','. You get a notification when the rate reaches it (checked every 30 minutes while the card is open).'):'');
  if(!v)return;const h=+v[0].replace(/\s/g,'').replace(',','.');
  if(!(h>0))return tost(L('Geçerli bir sayı gir','Enter a valid number'));
  if(h===su)return tost(L('Hedef şu anki kurdan farklı olmalı','The target must differ from the current rate'));
  S.ayar.kurAlarm={...A('kurAlarm'),[c]:{y:h>=su?'>':'<',v:h,b:kurTaban(),...MADEN[c]?{u:kurBirim()}:{}}};kaydet();kurCiz();tost(L('Alarm kuruldu','Alert set'));
}
export function kurAlarmMenu(x,y,c){const al=kurAlarmlar();menu(x,y,[[al[c]?L('Alarmı değiştir…','Change alert…'):L('Alarm kur…','Set alert…'),()=>kurAlarm(c)],
  al[c]?[L('Alarmı kaldır','Remove alert'),()=>{kurAlarmSil(c);kurCiz()},'teh']:0])}
$('#kur').onclick=e=>{const r=e.target.closest('[data-c]');if(r){const b=r.getBoundingClientRect();kurAlarmMenu(b.left+20,b.bottom,r.dataset.c)}};
$('#kur').onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset.c){e.preventDefault();e.target.click()}};
export function kurCiz(){
  const B=kurTaban(),V=kurUygun(kurV)?kurV:null;
  if(!V)return ekYaz('#kur',kurHata==='ag'?agYok():kurHata?L('<p class="m">Kurlar alınamadı. Kaynak geçici olarak kapalı ya da değişmiş olabilir.</p>','<p class="m">Could not load the rates. The source may be down or may have changed.</p>')+tekrarB():L('<p class="m yuk">Kurlar yükleniyor…</p>','<p class="m yuk">Loading rates…</p>'));
  const tr=!V.ecb,k=V.k;
  if(!tr&&!(k[B]>0)){$('#kurAlt').textContent='';return ekYaz('#kur',`<p class="m">${L('Ana para birimi bulunamadı: ','Home currency not found: ')}${esc(B)}</p>`)}
  const tur=tr?A('kurTur')||'':'',gram=(A('altinBirim')||ONS0)==='gram',ad=new Intl.DisplayNames([LOC],{type:'currency'}),yok=[];
  // value of one unit of code c in the home currency; 0 if missing
  const deg=(k,c)=>!k?.[c]?0:tr?(tur==='al'?k[c].a:tur==='ef'?k[c].e:k[c].s):k[B]>0?k[B]/k[c]:0;
  const para=x=>{const f=x<.1?6:x<10?4:2;return x.toLocaleString(LOC,{style:'currency',currency:B,minimumFractionDigits:f,maximumFractionDigits:f})};
  const fark=(c,v)=>{const o=deg(V.dun,c);if(A('kurDegisim')===false||!o||!v)return'';const p=(v-o)/o*100;
    return ` <small class="kurD" title="${L('önceki güne göre','since the previous day')}">${p>0?'▲':p<0?'▼':'='} ${Math.abs(p).toLocaleString(LOC,{minimumFractionDigits:2,maximumFractionDigits:2})}%</small>`};
  const al=kurAlarmlar();
  const sat=(ad,alt,v,f='',s='',c='')=>`<div class="kurS${s}"${c&&(v!=='—'||al[c])?` data-c="${c}" tabindex="0" role="button" aria-label="${esc(ad)}: ${L('alarm kur','set an alert')}"`:''}><span>${ad} <small>${alt}</small></span><b>${c&&al[c]?`<span class="kurA" title="${esc(L('Alarm: ','Alert: ')+al[c].y+' '+para(al[c].v))}">🔔</span> `:''}${v}${f}</b></div>`;
  let h='',capr=0;for(const c of kurKodlar()){const v=deg(k,c);if(!k[c]){yok.push(c);continue}
    const cp=V.w?.includes(c);if(cp)capr=1;
    h+=sat(esc(ad.of(c)),c+' → '+B+(cp?L(' · çapraz',' · cross'):''),v?para(v):'—',fark(c,v),'',c)}
  const usd=kurUsd(V),metal=(o,u=usd)=>o>0&&u>0?o*u/(gram?31.1035:1):0; // usd: home currency per dollar
  // gold / silver change since an earlier day: in the home currency, so the dollar's move is in it too
  const farkM=(o,od)=>{const v=metal(o),e=V.mDun?.b===B?metal(od,V.mDun.usd):0; // another home currency since then: no comparison
   if(A('kurDegisim')===false||!v||!e)return'';const p=(v-e)/e*100;
    return ` <small class="kurD" title="${L('önceki güne göre','since the previous day')}">${p>0?'▲':p<0?'▼':'='} ${Math.abs(p).toLocaleString(LOC,{minimumFractionDigits:2,maximumFractionDigits:2})}%</small>`};
  const maden=(o,od,a,c)=>sat(a,gram?L('gram · hesaplanan','gram · calculated'):L('ons','ounce'),metal(o)?para(metal(o)):'—',farkM(o,od),' kurAltin',c);
  h+=maden(V.ons,V.mDun?.ons,MADEN.XAU,'XAU');if(A('gumus'))h+=maden(V.ag,V.mDun?.ag,MADEN.XAG,'XAG');
  kurDeg=c=>c==='XAU'?metal(V.ons):c==='XAG'?metal(V.ag):deg(k,c);
  ekYaz('#kur',h);kurCevCiz();
  // alerts only on rates fetched in the last hour: rates cached from days ago must not fire (and remove) an alert at startup
  if(Date.now()-V.t<36e5)for(const [c,a] of Object.entries(al)){const v=kurDeg(c);
    if(v&&(a.y==='>'?v>=a.v:v<=a.v)){bildir(MADEN[c]?L('Fiyat alarmı','Price alert'):L('Kur alarmı','Rate alert'),`${MADEN[c]||c} → ${B}: ${para(v)} (${a.y} ${para(a.v)})`);kurAlarmSil(c);return kurCiz()}}
  const eksik=(capr?L(' · çapraz kurlar: ExchangeRate-API',' · cross rates by ExchangeRate-API'):'')+(yok.length?L(' · bulunamadı: ',' · not found: ')+yok.join(', '):''),yenilenmedi=kurHata?L(' · yenilenemedi',' · could not refresh'):'';
  $('#kurAlt').textContent=(tr?`TCMB ${V.tarih} `+(tur==='al'?L('alış kuru','buying rate'):tur==='ef'?L('efektif satış kuru','banknote selling rate'):L('satış kuru','selling rate'))
    :`ECB ${V.tarih} `+L('referans kuru','reference rate'))+` · ${Lf('{0} güncellendi','updated {0}',oncesi(V.t))}${eksik}${yenilenmedi}`;
}
// Converter (opened with ⇄ in the title, remembered): an amount in one of the shown currencies ⇄ the home currency (the card's rates)
export let kurCevYon=0; // 0: currency → home, 1: home → currency
export function kurCevCiz(){
  const el=$('#kurCev'),B=kurTaban(),kod=kurKodlar().filter(c=>kurDeg(c)>0);const ac=A('kurCevir')===true,b=$('#kurCevB');b.setAttribute('aria-pressed',ac);b.title=b.ariaLabel=ac?L('Çeviriciyi kapat','Close the converter'):L('Çevirici','Converter');
  el.hidden=!ac||!kod.length;if(el.hidden)return;
  const imza=B+kod.join()+kurCevYon;
  if(el.dataset.i!==imza){ // rebuilt only when the codes or the direction change: typing keeps its focus
    const n=el.querySelector('input')?.value||'100',sec=el.querySelector('select')?.value,odak=document.activeElement?.closest?.('#kurCev [data-yon]');el.dataset.i=imza;
    const s=`<select class="in" aria-label="${L('Döviz','Currency')}">${kod.map(c=>`<option${c===sec?' selected':''}>${c}</option>`).join('')}</select>`,b=`<span>${B}</span>`;
    el.innerHTML=`<input class="in" inputmode="decimal" value="${esc(n)}" aria-label="${L('Tutar','Amount')}">${kurCevYon?b:s}<button class="mb" data-yon title="${L('Yönü çevir','Swap direction')}" aria-label="${L('Yönü çevir','Swap direction')}">⇄</button><b></b>${kurCevYon?s:b}`;
    if(odak)el.querySelector('[data-yon]').focus()}
  const c=el.querySelector('select').value,n=+el.querySelector('input').value.replace(/\s/g,'').replace(',','.'),r=kurDeg(c),x=kurCevYon?n/r:n*r;
  el.querySelector('b').textContent='= '+(n>=0&&r>0?x.toLocaleString(LOC,{maximumFractionDigits:x&&Math.abs(x)<1?4:2}):'—');
}
$('#kurCev').oninput=$('#kurCev').onchange=()=>kurCevCiz();
$('#kurCevB').onclick=()=>{if(!S)return;S.ayar.kurCevir=A('kurCevir')!==true;kaydet();kurCevCiz();if(S.ayar.kurCevir)$('#kurCev input')?.focus()};
$('#kurCev').onclick=e=>{if(e.target.closest('[data-yon]')){kurCevYon^=1;kurCevCiz()}};
// System card: every 3 s while the card is open and the window visible. CPU percent is the difference of two readings: empty on the first read.
// CPU of the last minute (20 readings, 3 s apart) for the small line next to the CPU value; cleared after a pause
export let cpuGecmis=[],cpuSonT=0;
export async function sistem(){
  if(!S||!kartAcik('sistem')||gizliMi())return;
  const r=await api('/api/sistem'),v=r.durum==='ok'&&r.veri;
  if(!v)return ekYaz('#sistem',L('<p class="m">Sistem bilgisi alınamadı.</p>','<p class="m">Could not read system info.</p>'));
  if(Date.now()-cpuSonT>1e4)cpuGecmis=[];cpuSonT=Date.now();
  if(typeof v.cpu==='number')cpuGecmis=[...cpuGecmis,v.cpu].slice(-20);
  const gb=b=>(b/2**30).toLocaleString(LOC,{maximumFractionDigits:b<1e10?1:0});
  // a bar at 90 % or more (a full disk, memory) is drawn in the warning colour
  const cubuk=(ad,yz,yazi,ek='')=>`<div class="sisS"><span>${ad}${ek}</span><small>${yazi}</small></div><div class="cizgi${yz>=90?' dolu':''}"><i style="width:${Math.min(100,Math.max(0,yz))}%"></i></div>`;
  const egri=cpuGecmis.length>1?`<svg class="sisEgri" viewBox="0 0 57 14" preserveAspectRatio="none" aria-hidden="true"><polyline points="${cpuGecmis.map((c,i)=>`${(i+20-cpuGecmis.length)*3},${(13-c*.12).toFixed(1)}`).join(' ')}"/></svg>`:'';
  const pil=v.pil,kalan=pil?.kalan>0?' · '+sureYaz(pil.kalan*1e3)+L(' kaldı',' left'):'';
  ekYaz('#sistem',(typeof v.cpu==='number'?cubuk(L('İşlemci','CPU'),v.cpu,yz(Math.round(v.cpu)),egri):cubuk(L('İşlemci','CPU'),0,L('ölçülüyor…','measuring…')))
    +(v.bellek?cubuk(L('Bellek','Memory'),100*(1-v.bellek.bos/v.bellek.toplam),`${gb(v.bellek.toplam-v.bellek.bos)} / ${gb(v.bellek.toplam)} GB`):'')
    +(Array.isArray(v.diskler)?v.diskler:v.disk?[{ad:'',...v.disk}]:[]).map(d=>cubuk('Disk'+(d.ad?' '+esc(d.ad):''),100*(1-d.bos/d.toplam),`${gb(d.bos)}${L(' GB boş / ',' GB free / ')}${gb(d.toplam)} GB`)).join('')
    +(pil?cubuk(L('Pil','Battery'),pil.yuzde,yz(pil.yuzde)+(pil.sarj?L(' · şarjda',' · charging'):kalan)):'')
    +(v.acik>0?`<small class="sisAcik">${L('Açık kalma süresi: ','Up for ')}${v.acik<864e2?sureYaz(v.acik*1e3):Math.floor(v.acik/864e2)+L(' gün ',' d ')+Math.floor(v.acik%864e2/3600)+L(' sa',' h')}</small>`:''));
}
// Screen time: Rust counts seconds per program while this card is open (ekran.json, this PC only); the card asks once a minute,
// in the tray too while a daily limit is set. S.ayar.ekranGizli: programs left out; S.ayar.ekranSinir: {program: daily minutes}
export let ekranV=null,ekranU=null,ekranGun=null;
// program names come from Rust (the exe's own description); under a minute reads "<1 min", not "0 min"
export const ekranSure=s=>s>0&&s<60?'<'+sureYaz(6e4):sureYaz(s*1e3);
// S.ayar.ekranAd: {measured name: name the user gave}; programs given the same name share one row. Hide and limit go by the shown name.
export const ekranAdi=p=>A('ekranAd')?.[p]||p;
export function ekranTopla(g){const o={};for(const [p,s] of Object.entries(ekranV.gunler[g]||{}))o[ekranAdi(p)]=(o[ekranAdi(p)]||0)+s;return o}
// rename the row shown as p (every measured name behind it); an empty name, or the measured one, goes back to the measured names
export function ekranAdYaz(p,yeni){
  yeni=String(yeni||'').trim().slice(0,60);
  const ad={...A('ekranAd')},asil=[...new Set(Object.values(ekranV?.gunler||{}).flatMap(Object.keys).concat(p))].filter(k=>ekranAdi(k)===p);
  for(const k of asil)if(!yeni||yeni===k)delete ad[k];else ad[k]=yeni;
  // the hide and the limit follow the row to its new name(s)
  const hedef=[...new Set(asil.map(k=>ad[k]||k))].filter(n=>n!==p),sinir={...A('ekranSinir')},gz=A('ekranGizli')||[];
  if(hedef.length){
    if(sinir[p])for(const n of hedef)sinir[n]??=sinir[p];
    delete sinir[p];S.ayar.ekranSinir=sinir;
    if(gz.includes(p))S.ayar.ekranGizli=[...new Set(gz.filter(x=>x!==p).concat(hedef))];
    // today's notifications follow too: a renamed program does not warn a second time
    if(ekranU){for(const k of ['p','o'])if(ekranU[k]?.includes(p))ekranU[k]=[...new Set(ekranU[k].filter(x=>x!==p).concat(hedef))];
      try{localStorage.ekranUyar=JSON.stringify(ekranU)}catch{}}
  }
  S.ayar.ekranAd=ad;kaydet();ekranCiz();
}
export async function ekranAyar(sil){ekranCiz(await api('/api/ekran',{acik:!!S&&kartAcik('ekran'),...sil?{sil:true}:{}}))}
export async function ekran(){if(S&&kartAcik('ekran')&&(!gizliMi()||+A('ekranToplam')>0||Object.keys(A('ekranSinir')||{}).length))ekranCiz(await api('/api/ekran',{}))}
export function ekranCiz(r){
  if(r){if(r.durum!=='ok'||!r.veri?.gunler)return ekYaz('#ekran',L('<p class="m">Ekran süresi okunamadı.</p>','<p class="m">Could not read screen time.</p>'));ekranV=r.veri}
  if(!ekranV)return;
  const gz=Array.isArray(A('ekranGizli'))?A('ekranGizli'):[],sinir=A('ekranSinir')||{},say=g=>Object.entries(ekranTopla(g)).filter(([p,s])=>!gz.includes(p)&&s>0);
  const gun=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const g=i===6?ekranV.bugun:gunStr(d);
      return{g,ad:d.toLocaleDateString(LOC,{weekday:'short'}),uzun:d.toLocaleDateString(LOC,{weekday:'long',day:'numeric',month:'long'}),t:say(g).reduce((t,x)=>t+x[1],0)}}),
    enG=Math.max(...gun.map(g=>g.t),1);
  // total daily limit (minutes): orange from 75%, red from 90%, a red card edge once passed; counts what the card counts, so hidden programs stay out of it
  const ts=+A('ekranToplam')>0?+A('ekranToplam')*60:0,bt=gun[6].t,durum=!ts?'':bt>=ts*.9?'asti':bt>=ts*.75?'yakin':'',doldu=ts&&bt>=ts;
  ekranUyar(ekranTopla(ekranV.bugun),sinir,ts&&bt);
  $('[data-kart=ekran]').classList.toggle('ekAsti',!!doldu);
  // a clicked bar shows that day; today when nothing is picked or the picked day left the last 7
  const sec=gun.find(x=>x.g===ekranGun)||gun[6];if(sec===gun[6])ekranGun=null;
  const l=say(sec.g).sort((a,b)=>b[1]-a[1]),top=sec.t,en=l[0]?.[1]||1;
  // daily average of the 6 days before today that have any time
  const once=gun.slice(0,6).filter(g=>g.t>0),ort=once.length?once.reduce((t,g)=>t+g.t,0)/once.length:0,fark=top-ort;
  ekYaz('#ekran',`<div class="ekTop${doldu&&!ekranGun?' asti':''}"><b>${ekranSure(top)}</b><small>${ekranGun?esc(sec.uzun):L('bugün','today')}</small></div>`
    +(ts&&!ekranGun?`<div class="ekSn ${durum}" title="${L('Günlük toplam sınır','Daily total limit')}"><div class="cizgi"><i style="width:${Math.min(100,100*bt/ts)}%"></i></div><small>${ekranSure(bt)} / ${sureYaz(ts*1e3)}${doldu?L(' · sınır doldu',' · limit reached'):''}</small></div>`:'')
    +(l.length?l.slice(0,6).map(([p,s])=>{const dk=+sinir[p]>0?+sinir[p]:0;
      return `<div data-e="${esc(p)}" tabindex="0"><div class="sisS"><span>${esc(p)}</span><small>${ekranSure(s)}${dk?' / '+sureYaz(dk*6e4):''}</small></div><div class="cizgi${dk&&s>=dk*60?' dolu':''}"><i style="width:${100*s/en}%"></i></div></div>`}).join('')
      :ekranGun?L('<p class="m">Bu gün ölçüm yok.</p>','<p class="m">Nothing measured that day.</p>')
      :L('<p class="m">Henüz ölçüm yok. Bu kart açıkken programlarda geçirdiğin süre burada birikir.</p>','<p class="m">Nothing measured yet. Time spent in programs adds up here while this card is open.</p>'))
    +`<div class="ekHaftaK"><div class="ekHafta" role="group" aria-label="${L('Son 7 gün','Last 7 days')}">${gun.map(g=>`<button type="button" data-g="${g.g}" class="${g===sec?'bu':''}" aria-pressed="${g===sec}" style="height:${Math.max(6,100*g.t/enG)}%" title="${g.ad}: ${sureYaz(g.t*1e3)}" aria-label="${esc(g.uzun)}: ${sureYaz(g.t*1e3)}"></button>`).join('')}</div>`
    +(ort?`<small class="ekOrt">${L('Günlük ort. ','Daily avg. ')+ekranSure(ort)}${top&&Math.abs(fark)>=60?' · '+(fark>0?Lf('ortalamadan {0} fazla','{0} above average',ekranSure(fark)):Lf('ortalamadan {0} az','{0} below average',ekranSure(-fark))):''}</small>`:'')+'</div>');
  $('#ekran .ekHafta').onclick=e=>{const b=e.target.closest('[data-g]');if(b){ekranGun=b.dataset.g===ekranGun||b.dataset.g===ekranV.bugun?null:b.dataset.g;ekranCiz();gecisOynat('#ekran :is(.ekTop,[data-e],p.m)')}};
}
// a daily limit: one notification 10 minutes before it (limits over 10 minutes) and one when it is passed, per program per day,
// remembered across restarts (in memory if storage fails). ekranU: {g: day, p: passed, o: warned before}
export function ekranUyar(bugun,sinir,top){
  if(!ekranU)try{ekranU=JSON.parse(localStorage.ekranUyar||'null')}catch{}
  if(ekranU?.g!==ekranV.bugun||!Array.isArray(ekranU.p))ekranU={g:ekranV.bugun,p:[]};
  if(!Array.isArray(ekranU.o))ekranU.o=[];
  let yeni=false;
  for(const [p,dk] of Object.entries(sinir)){const s=bugun[p]||0;if(!(+dk>0))continue;
    if(s>=dk*60&&!ekranU.p.includes(p)){ekranU.p.push(p);yeni=true;
      bildir(L('Ekran süresi sınırı','Screen time limit'),p+L(': bugünkü ',': today\'s ')+sureYaz(dk*6e4)+L(' sınırını geçtin.',' limit is reached.'))}
    else if(dk>10&&s<dk*60&&s>=(dk-10)*60&&!ekranU.o.includes(p)){ekranU.o.push(p);yeni=true;
      bildir(L('Ekran süresi sınırı','Screen time limit'),p+L(': bugünkü sınırına 10 dk kaldı.',': 10 min left of today\'s limit.'))}}
  const dk=+A('ekranToplam');
  if(top&&dk>0){if(top>=dk*60&&!ekranU.tp){ekranU.tp=yeni=true;
      bildir(L('Ekran süresi sınırı','Screen time limit'),Lf('Bugünkü toplam {0} sınırını geçtin. Biraz mola?',"Today's total {0} limit is reached. Time for a break?",sureYaz(dk*6e4)))}
    else if(dk>10&&top<dk*60&&top>=(dk-10)*60&&!ekranU.to){ekranU.to=yeni=true;
      bildir(L('Ekran süresi sınırı','Screen time limit'),L('Bugünkü toplam sınırına 10 dk kaldı.',"10 min left of today's total limit."))}}
  if(yeni)try{localStorage.ekranUyar=JSON.stringify(ekranU)}catch{}
}
// total daily limit in minutes, 0 removes it; a changed limit may warn again today
export function ekranToplamYaz(dk){if(dk===(+A('ekranToplam')||0))return;if(dk)S.ayar.ekranToplam=dk;else delete S.ayar.ekranToplam;if(ekranU)ekranU.tp=ekranU.to=false;kaydet();ekranCiz()}
export async function ekranToplamSor(){const dk=+A('ekranToplam')||360,v=await sor(L('Günlük toplam ekran süresi sınırı','Daily total screen time limit'),
    [{ad:L('Saat','Hours'),tip:'number',v:Math.floor(dk/60)},{ad:L('Dakika','Minutes'),tip:'number',v:dk%60}]);
  if(!v)return;const m=Math.round(Math.max(0,+v[0]||0)*60+Math.max(0,+v[1]||0));if(m>0)ekranToplamYaz(Math.min(1440,m))}
export function ekranSinirYaz(p,dk){const o={...A('ekranSinir')};if(dk)o[p]=dk;else delete o[p];S.ayar.ekranSinir=o;if(ekranU){ekranU.p=ekranU.p.filter(x=>x!==p);ekranU.o=(ekranU.o||[]).filter(x=>x!==p)}kaydet();ekranCiz()}
// hidden programs: bring one back, or all
export function ekranGizliOgeler(){const gz=A('ekranGizli')||[],yaz=l=>{if(l.length)S.ayar.ekranGizli=l;else delete S.ayar.ekranGizli;kaydet();ekranCiz()};
  return[...gz.map(p=>[L('Göster: ','Show: ')+p,()=>yaz(gz.filter(z=>z!==p))]),null,[L('Hepsini göster','Show all'),()=>yaz([])]]}
export function ekranMenu(x,y,p){const s=A('ekranSinir')||{};menu(x,y,[...grup(L('Sınır','Limit'),
  [s[p]?L('Günlük sınırı değiştir…','Change daily limit…'):L('Günlük sınır koy…','Set a daily limit…'),async()=>{
    const v=await sor(esc(p)+L(': günlük sınır',': daily limit'),[{ad:L('Dakika','Minutes'),tip:'number',v:s[p]||60,zorunlu:true}]),dk=Math.round(+v?.[0]);
    if(v&&dk>0)ekranSinirYaz(p,Math.min(1440,dk))}],
  s[p]&&[L('Sınırı kaldır','Remove limit'),()=>ekranSinirYaz(p,0)]),
  ...grup(L('Liste','List'),[L('Yeniden adlandır…','Rename…'),async()=>{const v=await sor(L('Programın adı','Program name'),[{ad:L('Ad','Name'),v:p}]);if(v)ekranAdYaz(p,v[0])}],
  Object.values(A('ekranAd')||{}).includes(p)&&[L('Özgün adına dön','Back to its own name'),()=>ekranAdYaz(p,'')],
  [L('Listeden gizle','Hide from the list'),()=>{S.ayar.ekranGizli=[...(A('ekranGizli')||[]),p];kaydet();ekranCiz()}]),null,kartAltMenu('ekran')])}
// Clipboard history: the last 20 texts in memory (cleared when RYOCS closes; pinned ones are kept in pano.json), collected only while the card is open.
// Copies that password managers mark "exclude from history" are skipped on the Rust side. Clicking a row copies the text again.
// panoL: [{m: text, t: copied (ms), s: pinned}]; panoSurum: the server's version of the list we have (only a change is sent)
export let panoL=[],panoDurdu=false,panoSurum=0,panoCizT=0;try{panoDurdu=localStorage.panoDur==='1'}catch{}
export async function panoAyar(temizle){
  const acik=!!S&&kartAcik('pano');
  // closing the card and "Clear" both drop the unpinned copies; pinned ones stay until you unpin or delete them (an undone close
  // must not lose them, nor a start whose data could not load)
  const r=await api('/api/pano',{acik:acik&&!panoDurdu,...!acik||temizle?{temizle:true}:{}});
  $('#panoDur').textContent=panoDurdu?L('Devam et','Resume'):L('Duraklat','Pause');$('#panoDur').title=panoDurdu?L('Kopyalananları yeniden topla','Collect copied text again'):L('Kopyalananları toplamayı durdur','Stop collecting copied text');
  panoCiz(r);
}
// every 2 s: only the version is exchanged until something changes; the "… ago" times are redrawn once a minute
export async function pano(){if(S&&kartAcik('pano')&&!gizliMi())panoCiz(await api('/api/pano',{surum:panoSurum}))}
export function panoCiz(r){
  if(r.durum!=='ok'||(!Array.isArray(r.veri?.liste)&&r.veri?.surum!==panoSurum))return ekYaz('#pano',L('<p class="m">Pano okunamadı.</p>','<p class="m">Could not read the clipboard.</p>'));
  if(Array.isArray(r.veri.liste)){panoL=r.veri.liste.map(x=>typeof x==='string'?{m:x}:x).filter(x=>typeof x?.m==='string');panoSurum=r.veri.surum||0}
  else if(Date.now()-panoCizT<6e4)return;
  panoCizT=Date.now();
  ekYaz('#pano',panoL.map(({m,t,s},i)=>`<button class="pn${s?' sabit':''}" data-p="${i}" title="${esc(m.slice(0,300))}"><span>${s?'📌 ':''}${esc(m.trim().slice(0,160))}</span>${t?`<small>${oncesi(t)}</small>`:''}</button>`).join('')
    ||`<p class="m">${panoDurdu?L('Duraklatıldı: kopyaladıkların toplanmıyor.','Paused: your copies are not being collected.'):L('Kopyaladığın metinler burada görünür. RYOCS kapanınca silinir; sabitlediklerin kalır.','Text you copy appears here. Cleared when RYOCS closes; what you pin stays.')}</p>`);
  yeniSatirlar('pano',[...$('#pano').querySelectorAll('[data-p]')].map(b=>[b,panoL[+b.dataset.p]?.m]));
}
$('#pano').onclick=e=>{const b=e.target.closest('[data-p]'),m=b&&panoL[+b.dataset.p]?.m;if(m)navigator.clipboard.writeText(m).then(()=>tost(L('Panoya kopyalandı','Copied to clipboard')),()=>tost(L('Kopyalanamadı','Could not copy')))};
// server change from the menu: the answer carries the new list
export const panoIs=async b=>{panoCiz(await api('/api/pano',b))};
export function panoMenu(x,y,m){
  const o=panoL.find(x=>x.m===m);
  menu(x,y,[o?[o.s?L('Sabitlemeyi kaldır','Unpin'):L('Sabitle','Pin'),()=>panoIs({sabitle:{m,on:!o.s}})]:0,
    o?[L('Sil','Delete'),()=>satirCik([$(`#pano [data-p="${panoL.indexOf(o)}"]`)],()=>panoIs({sil:m})),'teh']:0,null,L('Gönder','Send to'),[L('Görev olarak ekle','Add as task'),()=>{S.todos.push({t:m.split('\n')[0].slice(0,300),d:false});ciz();kaydet();tost(L('Görevlere eklendi','Added to tasks'))}],
    [L('Nota ekle','Add to note'),()=>{const n=S.notlar[S.aktifNot];n.metin+=(n.metin&&!n.metin.endsWith('\n')?'\n':'')+m;n.t=Date.now();notCiz();kaydet();tost(`"${n.ad}" ${L('notuna eklendi','note updated')}`)}],null,kartAltMenu('pano')])}
$('#panoDur').onclick=()=>{panoDurdu=!panoDurdu;try{localStorage.panoDur=panoDurdu?'1':''}catch{}panoAyar()};
$('#panoSil').onclick=()=>panoAyar(true);
// Gmail card (existing Google sign-in): the last 15 inbox messages per account (card setting mailSayi), unread ones bold. Every 5 min while the card is open;
// clicking opens the mail in the browser and marks it read, the right-click menu marks it read without opening.
export let mailV=null,mailHata='',mailT=0;export const mailOkunan=new Set(),mailArsiv=new Set(); // marked read here until a refresh shows them read: an older refresh must not make them bold again
export async function mail(zorla){
  if(!S||!kartAcik('mail'))return;
  if(!zorla&&mailV&&Date.now()-mailT<3e5)return mailCiz();
  const r=await api('/api/mail?n='+(A('mailSayi')||15));mailT=Date.now();
  if(r.durum==='ok'&&Array.isArray(r.veri?.liste)){mailV=r.veri;mailHata='';
    // archived here: dropped from a refresh that started earlier, forgotten once a refresh no longer has them
    for(const id of mailArsiv)if(!mailV.liste.some(m=>m.id===id))mailArsiv.delete(id);
    mailV.liste=mailV.liste.filter(m=>!mailArsiv.has(m.id)||(m.yeni&&mailSay(-1,m.hesap),false));mailYeniBildir(mailV.liste);for(const m of mailV.liste)if(mailOkunan.has(m.id)&&!m.yeni)mailOkunan.delete(m.id);for(const m of mailV.liste)if(mailOkunan.has(m.id)&&m.yeni){m.yeni=false;mailSay(-1,m.hesap)}}else mailHata=String(r.durum);
  mailCiz();
}
// New mail: a notification for unread mail not seen before (card setting). The first fetch only remembers what is there.
// An account seen for the first time (just added) counts as a first fetch too: its inbox is remembered, not announced.
export let mailGorulen=null;export const mailHesapGor=new Set();
export function mailYeniBildir(l){
  const y=mailGorulen?l.filter(m=>m.yeni&&!mailGorulen.has(m.id)&&mailHesapGor.has(m.hesap||'')):[];
  for(const m of l)mailHesapGor.add(m.hesap||'');
  mailGorulen=new Set([...l.map(m=>m.id),...mailGorulen||[]].slice(0,300));
  if(!y.length||A('mailBildir')===false)return;
  // with several accounts the notification says which one (all the same: in the title, mixed: on each line)
  const cok=(mailV?.hesaplar?.length||0)>1,hs=[...new Set(y.map(m=>m.hesap))],tek=cok&&hs.length===1?' · '+hs[0]:'';
  bildir((y.length>1?y.length+Ln(' yeni mail',' new emails',y.length,' new email'):L('Yeni mail','New email'))+tek,y.slice(0,3).map(m=>(cok&&!tek&&m.hesap?m.hesap.split('@')[0]+' · ':'')+mailAd(m.kimden)+': '+(m.konu||L('(konusuz)','(no subject)'))).join('\n'));
}
// Several accounts: S.ayar.mailHesap = the address shown ('' or unknown: all, newest first, a colour dot per account)
export const mailHesaplar=()=>mailV?.hesaplar||[];
export const mailSecili=()=>{const h=A('mailHesap')||'';return mailHesaplar().some(x=>x.eposta===h)?h:''};
// colour of an account: the one chosen (S.ayar.mailRenk {address: #rrggbb}, checked: it goes into a style), else by its place
export const mailRenk=e=>{const r=A('mailRenk')?.[e];return /^#[0-9a-f]{6}$/i.test(r||'')?r:C[Math.max(0,mailHesaplar().findIndex(x=>x.eposta===e))%4]};
export async function mailRenkSec(e){
  const v=await sor(L('Hesap rengi','Account colour'),[{ad:e,tip:'color',v:mailRenk(e)}],L('Kaydet','Save'));
  if(!v||!/^#[0-9a-f]{6}$/i.test(v[0]))return;
  S.ayar.mailRenk={...A('mailRenk'),[e]:v[0].toLowerCase()};kaydet();mailCiz();if($('#ayarlar').open)ayarCiz();
}
export function mailRenkSifirla(e){const o={...A('mailRenk')};delete o[e];if(Object.keys(o).length)S.ayar.mailRenk=o;else delete S.ayar.mailRenk;kaydet();mailCiz();if($('#ayarlar').open)ayarCiz()}
export function mailHesapMenu(x,y,e){
  menu(x,y,[[L('Rengini değiştir…','Change its colour…'),()=>mailRenkSec(e)],A('mailRenk')?.[e]?[L('Varsayılan renk','Default colour'),()=>mailRenkSifirla(e)]:0]);
}
// Gmail's preview text comes HTML-escaped (&#39; …): turned into plain text (DOMParser runs no scripts)
export const mailOzet=t=>t?new DOMParser().parseFromString(String(t),'text/html').documentElement.textContent.trim():'';
export const mailAd=f=>{const m=String(f).match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>/);return m?m[1].trim()||m[2]:String(f)}; // "Ali Veli <ali@x>" → Ali Veli
export function mailCiz(){
  const el=$('#mail'),sec=mailSecili(),hl=mailHesaplar(),hs=hl.find(x=>x.eposta===sec),say=sec?+hs?.okunmamis||0:+mailV?.okunmamis||0;
  $('#mailSay').textContent=!mailHata&&say>0?say:'';
  if(mailHata==='izin_yok')return el.innerHTML=`${L('<div><p class="m">Gmail için Google iznini güncellemen gerekiyor. RYOCS maillerini okur; okundu ya da okunmadı işaretleyebilir ve arşivleyebilir; silemez, gönderemez.</p><button class="btn ana" onclick="bagla(\'google\')">İzni güncelle</button></div>','<div><p class="m">Update the Google permission for Gmail. RYOCS reads your mail and can mark it read or unread and archive it; it cannot delete or send.</p><button class="btn ana" onclick="bagla(\'google\')">Update permission</button></div>')}`;
  if(mailHata&&/^403/.test(mailHata)&&/Gmail API|accessNotConfigured|has not been used/i.test(mailHata))
    return el.innerHTML=L('<p class="m">Gmail API, Google Cloud projende kapalı. console.cloud.google.com → APIs &amp; Services → Library → "Gmail API" → Enable, sonra yenile.</p>','<p class="m">The Gmail API is turned off in your Google Cloud project. console.cloud.google.com → APIs &amp; Services → Library → "Gmail API" → Enable, then refresh.</p>');
  if(mailHata&&!mailV)return baglan(el,{durum:mailHata},'Google','google');
  if(!mailV)return ekYaz('#mail',L('<p class="m yuk">Mailler yükleniyor…</p>','<p class="m yuk">Loading mail…</p>'));
  // account chips (only with more than one account): unread count each, "!" for one that needs reconnecting
  const cip=hl.length>1?`<div class="hvSehir mailHs" role="group" aria-label="${L('Hesap','Account')}">${[{eposta:''},...hl].map(h=>{const n=h.eposta?+h.okunmamis||0:+mailV.okunmamis||0;
    return `<button data-mh="${esc(h.eposta)}" aria-pressed="${h.eposta===sec}" title="${esc(h.eposta||L('Bütün hesaplar','All accounts'))}">${h.eposta?`<i class="mhN" style="--c:${mailRenk(h.eposta)}"></i>${esc(h.eposta.split('@')[0])}`:L('Tümü','All')}${h.hata?' !':n?' · '+n:''}</button>`}).join('')}</div>`:'';
  const hata=hs?.hata?`<div><p class="m">${esc(sec)}${hs.hata==='bagli_degil'?L(' hesabının bağlantısı koptu. Yeniden bağla.',' was disconnected. Connect it again.'):L(' okunamadı: ',' could not be read: ')+esc(String(hs.hata).slice(0,120))}</p><button class="btn ana" data-mbagla>${L('Yeniden bağla','Connect again')}</button></div>`:'';
  const l=mailV.liste.map((m,i)=>[m,i]).filter(([m])=>!sec||m.hesap===sec);
  ekYaz('#mail',cip+(hata||l.map(([m,i])=>`<button class="hb${m.yeni?' yeni':''}" data-m="${i}" title="${esc(m.konu||L('(konusuz)','(no subject)'))} — ${esc(m.kimden)}${hl.length>1&&m.hesap?' → '+esc(m.hesap):''}${m.ozet?'\n\n'+esc(mailOzet(m.ozet)):''}"><span><b>${hl.length>1&&!sec?`<i class="mhN" style="--c:${mailRenk(m.hesap)}" aria-hidden="true"></i>`:''}${esc(m.konu||L('(konusuz)','(no subject)'))}</b><small>${esc(mailAd(m.kimden))}${m.t?' · '+oncesi(m.t):''}</small></span></button>`).join('')
    ||L('<p class="m">Gelen kutusu boş.</p>','<p class="m">The inbox is empty.</p>')));
  yeniSatirlar('mail',[...el.querySelectorAll('[data-m]')].map(b=>[b,mailV.liste[+b.dataset.m]?.id??b.title]));
  $('#mailAlt').textContent='Mail · '+Lf('{0} güncellendi','updated {0}',oncesi(mailT))+(mailHata?L(' · yenilenemedi',' · could not refresh'):'');
}
// The card changes at once; a failed request puts it back (opening the mail in Gmail marks it read anyway, so a click stays quiet)
export const mailSay=(d,e)=>{mailV.okunmamis=Math.max(0,(+mailV.okunmamis||0)+d);const h=mailHesaplar().find(x=>x.eposta===e);if(h)h.okunmamis=Math.max(0,(+h.okunmamis||0)+d)};
export async function mailIslem(m,islem,sessiz){
  if(!m||!mailV||(islem==='okundu'&&!m.yeni)||(islem==='okunmadi'&&m.yeni))return;
  const i=mailV.liste.indexOf(m),yeni=m.yeni;
  if(islem==='okundu'){m.yeni=false;mailOkunan.add(m.id);mailSay(-1,m.hesap)}
  else if(islem==='okunmadi'){m.yeni=true;mailOkunan.delete(m.id);mailSay(1,m.hesap)}
  else{mailV.liste.splice(i,1);mailArsiv.add(m.id);if(yeni)mailSay(-1,m.hesap)} // archive: out of the inbox (it stays in All Mail)
  mailCiz();
  const r=await api('/api/mail_islem',{id:m.id,islem,hesap:m.hesap||''});if(r.durum==='ok'||sessiz)return;
  // back as it was, if the list was not refreshed meanwhile
  if(islem==='okundu')mailOkunan.delete(m.id);
  const g=mailV?.liste.find(x=>x.id===m.id);
  if(islem==='arsiv'){mailArsiv.delete(m.id);if(!g&&i>=0){mailV.liste.splice(Math.min(i,mailV.liste.length),0,m);if(yeni)mailSay(1,m.hesap)}}
  else if(g&&g.yeni!==yeni){g.yeni=yeni;mailSay(yeni?1:-1,m.hesap)}
  mailCiz();
  if(r.durum==='izin_yok')tost(L('Bunun için Google iznini güncelle','Update the Google permission for this'),L('İzni güncelle','Update permission'),()=>bagla('google'));
  else tost(L('Yapılamadı: ','Could not do it: ')+r.durum);
}
export const mailOkundu=(m,sessiz)=>mailIslem(m,'okundu',sessiz);
// Gmail: /u/<address> opens the right account when several are signed in. Outlook: the message's own web link from Graph.
export const mailOutlook=m=>!!m&&!m.zincir&&'link' in m;
export const mailAc=m=>{
  if(!m)return;
  if(mailOutlook(m)){api('/api/open',{url:/^https:\/\/outlook\.(live|office|office365)\.com\//.test(m.link||'')?m.link:'https://outlook.live.com/mail/'});return mailOkundu(m,true)}
  if(/^[0-9a-z]+$/i.test(m.zincir)){api('/api/open',{url:'https://mail.google.com/mail/u/'+(m.hesap?encodeURIComponent(m.hesap):'0')+'/#inbox/'+m.zincir});mailOkundu(m,true)}
};
export function mailMenu(x,y,m){
  menu(x,y,[[mailOutlook(m)?L('Outlook’ta aç','Open in Outlook'):L('Gmail’de aç','Open in Gmail'),()=>mailAc(m)],null,m.yeni?[L('Okundu olarak işaretle','Mark as read'),()=>mailIslem(m,'okundu')]:[L('Okunmadı olarak işaretle','Mark as unread'),()=>mailIslem(m,'okunmadi')],
    [L('Arşivle','Archive'),()=>mailIslem(m,'arsiv')],null,kartAltMenu('mail')]);
}
$('#mail').onclick=e=>{
  const h=e.target.closest('[data-mh]');if(h){if(h.dataset.mh)S.ayar.mailHesap=h.dataset.mh;else delete S.ayar.mailHesap;kaydet();mailCiz();return gecisOynat('#mail .hb')}
  if(e.target.closest('[data-mbagla]'))return postaEkle();
  const b=e.target.closest('[data-m]');mailAc(b&&mailV?.liste[+b.dataset.m])};
$('#mailYenile').onclick=()=>mail(true);
// Layout backups (Settings → Appearance): S.ayar.yerYedek=[{ad,t,v}], at most 10. Before applying, the current state is kept as "Previous layout".
export const YER_ANAH=['yerlesim','kartBoy','sutunEn','yanOran','kartMin','kartKapali','kartGizle'];
export const yerAl=()=>JSON.parse(JSON.stringify(Object.fromEntries(YER_ANAH.filter(k=>S.ayar[k]!==undefined).map(k=>[k,S.ayar[k]]))));
export function yerListe(){
  const l=(Array.isArray(A('yerYedek'))?A('yerYedek'):[]).filter(y=>y&&typeof y.ad==='string'&&y.v&&typeof y.v==='object');
  $('#aYerSec').innerHTML=l.map((y,i)=>`<option value="${i}">${esc(y.ad)} · ${new Date(y.t).toLocaleDateString(LOC)}</option>`).join('')||L('<option value="">Kayıtlı yedek yok</option>','<option value="">No saved layouts</option>');
  $('#aYerYukle').disabled=$('#aYerSilB').disabled=!l.length;return l;
}
$('#aYerKaydet').onclick=async()=>{
  const a=await sor(L('Yerleşimi kaydet','Save layout'),[{ad:L('Ad','Name'),ipucu:L('ör. Çalışma düzeni','e.g. Work layout'),zorunlu:1}],L('Kaydet','Save'),L('Kartların yeri, boyutu ve hangilerinin açık olduğu saklanır. Aynı adlı yedeğin yerine geçer.','Card places, sizes and which cards are open are saved. Replaces a layout with the same name.'));
  const ad=a?.[0]?.trim().slice(0,40);if(!ad)return;
  S.ayar.yerYedek=[{ad,t:Date.now(),v:yerAl()},...yerListe().filter(y=>y.ad!==ad)].slice(0,10);kaydet();yerListe();tost(L('Yerleşim kaydedildi: ','Layout saved: ')+ad);
};
$('#aYerYukle').onclick=async()=>{
  const l=yerListe(),y=l[+$('#aYerSec').value];if(!y)return;
  const once={ad:L('Önceki yerleşim (otomatik)','Previous layout (automatic)'),t:Date.now(),v:yerAl()};
  for(const k of YER_ANAH)y.v[k]===undefined?delete S.ayar[k]:S.ayar[k]=JSON.parse(JSON.stringify(y.v[k]));
  S.ayar.yerYedek=[once,...l.filter(x=>x.ad!==once.ad)].slice(0,10);
  await kaydetSimdi();location.reload(); // cards, sizes and open/closed state are rebuilt from scratch
};
$('#aDil').onchange=async e=>{const v=e.target.value;try{v?localStorage.dil=v:localStorage.removeItem('dil')}catch{}v?S.ayar.dil=v:delete S.ayar.dil;await kaydetSimdi();location.reload()}; // Rust tray and notifications read ayar.dil too
$('#aYerSilB').onclick=()=>{const l=yerListe(),i=+$('#aYerSec').value;if(!l[i])return;S.ayar.yerYedek=l.filter((_,j)=>j!==i);kaydet();yerListe();tost(L('Yedek silindi','Backup deleted'))};
// OneDrive sync (Settings → Data). If both computers have changes, the user is asked which one stays; the loser stays in the backups.
export let esDurum='';
export function esitleYaz(r){
  const v=r.durum==='ok'&&r.veri?r.veri:{durum:'hata'};esDurum=v.durum;
  $('#aEs').setAttribute('aria-checked',!!v.acik);$('#aEsCoz').hidden=v.durum!=='catisma';$('#aEsPar').hidden=!v.acik;
  const sif=v.parola?L(' · parolayla şifreli',' · password-encrypted'):L(' · kopya şifresiz (Parola…)',' · copy not encrypted (Password…)');
  $('#aEsD').textContent={kapali:L('kapalı','off')+(v.klasor?' · '+v.klasor:''),ok:L('açık · ','on · ')+v.klasor+'\\RYOCS'+sif,guncellendi:L('açık · ','on · ')+v.klasor+'\\RYOCS'+sif,parola:L('OneDrive kopyası parolalı: bu bilgisayarda parolayı gir','The OneDrive copy has a password: enter it on this computer'),uzak_yeni:L('OneDrive\'da daha yeni veri var; RYOCS yeniden açılınca alınır','OneDrive has newer data; it will be loaded when RYOCS restarts'),
    klasor_yok:L('OneDrive klasörü bulunamadı','OneDrive folder not found'),catisma:L('iki bilgisayarda farklı değişiklik var: eşitleme bekliyor','different changes on two computers: sync is waiting')}[v.durum]||L('durum okunamadı: ','could not read status: ')+String(r.durum).slice(0,80);
  return v;
}
export function esitleBildir(){const d=esDurum;esDurum='';if(d==='guncellendi')tost(L('OneDrive\'daki daha yeni veri alındı','Loaded the newer data from OneDrive'));else if(d==='catisma')esitleSor();else if(d==='parola')tost(L('OneDrive kopyası parolalı: Ayarlar → Veri ve yedekler → Parola…','The OneDrive copy has a password: Settings → Data and backups → Password…'))} // once at startup
export async function esitleSor(){
  const d=pencere(`${L('<div class="ic"><h1>Eşitleme çakışması</h1><p class="m">Bu bilgisayardaki veri ile OneDrive\'daki veri birbirinden farklı değişmiş. Hangisi kalsın? Diğeri silinmez: Ayarlar → Veri ve yedekler → "Yedekten geri yükle" listesinde durur.</p>','<div class="ic"><h1>Sync conflict</h1><p class="m">The data on this computer and on OneDrive changed differently. Which one should stay? The other is not deleted: it stays in Settings → Data and backups → "Restore from backup".</p>')}`
    +`${L('<div class="db"><button class="btn" data-kapat>Sonra</button><button class="btn" data-es="uzak">OneDrive\'daki</button><button class="btn ana" data-es="yerel">Bu bilgisayardaki</button></div></div>','<div class="db"><button class="btn" data-kapat>Later</button><button class="btn" data-es="uzak">The OneDrive one</button><button class="btn ana" data-es="yerel">This computer\'s</button></div></div>')}`);
  d.onclick=async e=>{const s=e.target.dataset?.es;if(!s)return;kapat(d);
    if(s==='uzak')return veriDegistir('/api/esitle',{sec:'uzak'});
    await kaydetSimdi();const v=esitleYaz(await api('/api/esitle',{sec:'yerel'}));tost(v.durum==='ok'?L('Bu bilgisayardaki veri OneDrive\'a yazıldı','Wrote this computer\'s data to OneDrive'):L('Eşitlenemedi','Could not sync'))};
}
$('#aEsCoz').onclick=esitleSor;
// OneDrive copy password: the same on every computer; this PC keeps it encrypted. Empty = the copy is written without encryption again.
$('#aEsPar').onclick=async()=>{
  const k=await sor(L('OneDrive parolası','OneDrive password'),[{ad:L('Parola (en az 8 karakter; boş: şifreleme kapalı)','Password (at least 8 characters; empty: no encryption)'),tip:'password'}],L('Kaydet','Save'),
    L('OneDrive\'daki kopya bu parolayla şifrelenir. Diğer bilgisayarda da aynı parolayı gir. Parolayı unutursan OneDrive kopyası açılmaz; bu bilgisayardaki veri etkilenmez.','The copy on OneDrive is encrypted with this password. Enter the same password on the other computer. If you forget it the OneDrive copy cannot be opened; the data on this computer is not affected.'));
  if(!k)return;
  await kaydetSimdi();const r=await api('/api/esitle',{parola:k[0]});
  if(r.durum!=='ok')return tost(String(r.durum).slice(0,120));
  const v=esitleYaz(r);tost(k[0]?L('OneDrive parolası kaydedildi','OneDrive password saved'):L('OneDrive kopyası artık şifresiz','The OneDrive copy is no longer encrypted'));
  if(v.durum==='uzak_yeni'||v.durum==='catisma')esitleSor();
};
dugmeSw('#aEs',async on=>{
  let v=esitleYaz(await api('/api/esitle',{acik:on}));
  if(on&&v.durum==='klasor_yok'){
    const k=await sor(L('OneDrive klasörü','OneDrive folder'),[{ad:L('Klasör yolu','Folder path'),ipucu:L('ör. D:\\OneDrive','e.g. D:\\OneDrive'),zorunlu:1}],L('Kaydet','Save'),L('OneDrive klasörü kendiliğinden bulunamadı. Tam yolunu yaz.','The OneDrive folder was not found automatically. Type its full path.'));
    v=esitleYaz(await api('/api/esitle',k?{acik:true,klasor:k[0]}:{acik:false}));
    if(k&&v.durum==='hata')tost(L('Klasör bulunamadı','Folder not found'));
  }
  if(v.durum==='catisma')esitleSor();
});
// Spotify extra: upcoming tracks (fetched once per track change). If the old connection lacks the permission, reconnecting is suggested.
export let spSiraId=null;
export async function spSira(){
  let h='';
  if(spSiraId){
    const r=await api('/api/spotify/queue',{});
    if(r.durum==='ok'){const l=(r.veri?.queue||[]).slice(0,5);if(l.length)h=L('<div class="spSira"><h3>Sıradaki</h3>','<div class="spSira"><h3>Up next</h3>')+l.map(t=>{const im=(t.album||t.show)?.images?.at(-1);
      return `<div class="row">${im?`<img src="${esc(im.url)}" alt="">`:''}<span title="${esc(t.name)}">${esc(t.name)}</span><small>${esc((t.artists||[]).map(a=>a.name).join(', '))}</small></div>`}).join('')+'</div>'}
    else if(/^40[13]/.test(r.durum))h=L('<p class="m">Sıradaki şarkıları görmek için Spotify’ı yeniden bağla. <button class="btn k" onclick="bagla(\'spotify\')">Yeniden bağla</button></p>','<p class="m">Reconnect Spotify to see upcoming songs. <button class="btn k" onclick="bagla(\'spotify\')">Reconnect</button></p>');
  }
  ekYaz('#spEk',h);
}
export const spIlerleAn=()=>({...spPos,p:Math.min(spPos.d,spPos.p+(spPos.on?Date.now()-spPos.t:0)),t:Date.now()});
export function spIlerle(){
  const b=$('#spBar');if(!spPos||!b)return;
  const p=spIlerleAn().p;
  b.style.width=(spPos.d?p/spPos.d*100:0)+'%';$('#spZaman').textContent=dkSn(p)+' / '+dkSn(spPos.d);
  const s=$('#spIlerle');s.ariaValueNow=Math.round(p/1e3);s.ariaValueText=dkSn(p);
  // the track ends before the next 5 s poll: ask once right after it, so the next track shows at once
  if(spPos.on&&spPos.d&&p>=spPos.d&&!spPos.son){spPos.son=1;setTimeout(()=>gizliMi()||spotify(),900)}
}
// Device line: device name, shuffle and repeat; a click (or right-click on the card) opens the player menu
export let spDurum=null;
export const spCihazYazi=()=>spDurum?[spDurum.cihaz,spDurum.shuffle&&L('karışık','shuffle'),spDurum.repeat==='track'?L('tekrar: şarkı','repeat: track'):spDurum.repeat==='context'&&L('tekrar','repeat')].filter(Boolean).join(' · '):'';
export async function spKomut(c,b,tamam){
  const r=await api('/api/spotify/'+c,b||{});
  if(r.durum!=='ok')tost(L('Komut reddedildi (Premium ve açık bir cihaz gerekir)','Command refused (needs Premium and an active device)'));else if(tamam)tost(tamam);
  if(r.durum==='ok')await new Promise(t=>setTimeout(t,500)); // Spotify reports the new state a little later
  spSon='';spotify(''); // refused too: the bar or the menu state shown in advance goes back to the real one
}
export async function spMenu(x,y){
  if(!spDurum)return;
  const r=await Promise.race([api('/api/spotify/devices'),new Promise(t=>setTimeout(()=>t({}),1500))]),cihazlar=r.durum==='ok'?(r.veri?.devices||[]).filter(d=>d.id&&!d.is_active&&!d.is_restricted):[];
  const sonraki={off:['context',L('Listeyi tekrarla','Repeat the list')],context:['track',L('Bu şarkıyı tekrarla','Repeat this track')],track:['off',L('Tekrarı kapat','Turn repeat off')]}[spDurum.repeat]||['off',L('Tekrarı kapat','Turn repeat off')];
  menu(x,y,[L('Çalma','Playback'),[spDurum.shuffle?L('Karışık çalmayı kapat','Turn shuffle off'):L('Karışık çal','Shuffle'),()=>spKomut('shuffle',{on:!spDurum.shuffle})],
    [sonraki[1],()=>spKomut('repeat',{mod:sonraki[0]})],
    ...grup(L('Cihaz','Device'),...cihazlar.map(d=>[L('Şurada çal: ','Play on ')+d.name,()=>spKomut('transfer',{id:d.id},L('Çalma aktarıldı: ','Playback moved to ')+d.name)])),
    spDurum.url?null:0,spDurum.url?[L('Spotify’da aç','Open in Spotify'),()=>api('/api/open',{url:spDurum.url})]:0,null,kartAltMenu('spotify')]);
}
// Seek: click on the bar or the arrow keys (±10 s); the bar moves at once
export function spAtla(ms){
  if(!spPos?.d)return;ms=Math.max(0,Math.min(spPos.d-1000,Math.round(ms)));
  spPos={...spIlerleAn(),p:ms,son:0};spIlerle();
  clearTimeout(spAtla.t);spAtla.t=setTimeout(()=>spKomut('seek',{ms}),400); // a held arrow key: one request, not 30 a second
}
export let spMesgul=false;
// Like (save to Your Library): asked once per track, not every 5 s; null = not known yet (or no permission)
export let spBegen={uri:null,on:null};
export function begenCiz(){
  const b=$('#sp .spBegen');if(!b)return;const on=!!spBegen.on;
  b.setAttribute('aria-pressed',on);b.title=b.ariaLabel=on?L('Beğenilenlerden çıkar','Remove from Liked Songs'):L('Beğenilenlere ekle','Add to Liked Songs');
}
export async function spBegenOku(uri){
  spBegen={uri,on:null};begenCiz();if(!uri)return;
  const r=await api('/api/spotify/begen_mi',{uri});
  if(spBegen.uri===uri&&r.durum==='ok'&&Array.isArray(r.veri)){spBegen.on=!!r.veri[0];begenCiz()}
}
export async function spBegenDegistir(){
  const {uri}=spBegen,on=!spBegen.on;if(!uri)return;
  spBegen.on=on;begenCiz(); // shown at once; put back if Spotify refuses
  const r=await api('/api/spotify/'+(on?'begen':'begenme'),{uri});
  if(r.durum==='ok'){if(spBegen.uri===uri)tost(on?L('Beğenilen Şarkılar’a eklendi','Added to Liked Songs'):L('Beğenilen Şarkılar’dan çıkarıldı','Removed from Liked Songs'));return}
  if(spBegen.uri===uri){spBegen.on=!on;begenCiz()}
  tost(r.durum==='izin_yok'?L('Beğenmek için Spotify’ı bir kez yeniden bağlayın (Ayarlar → Hesaplar)','To like songs, connect Spotify again once (Settings → Accounts)'):L('Spotify beğeniyi kaydedemedi','Spotify could not save the like'));
}
$('#sp').onclick=async e=>{
  if(e.target.closest('.spBegen'))return spBegenDegistir();
  const il=e.target.closest('#spIlerle');if(il&&spPos){const k=il.getBoundingClientRect();return spAtla((e.clientX-k.left)/k.width*spPos.d)}
  if(e.target.closest('.spCihaz')){const k=e.target.getBoundingClientRect();return spMenu(k.left,k.bottom+4)}
  if(e.target.closest('.tr b[data-u]')&&spDurum?.url)return api('/api/open',{url:spDurum.url});
  const b=e.target.closest('[data-c]');if(!b||spMesgul)return;
  spMesgul=true;
  // optimistic view: the button responds at once without waiting for the answer on a slow network; on error the refresh below corrects it
  const c=b.dataset.c;
  if(spPos&&(c==='play'||c==='pause')){spPos={...spIlerleAn(),on:c==='play'};$('[data-kart=spotify]').classList.toggle('calar',c==='play');b.dataset.c=c==='play'?'pause':'play';b.title=b.ariaLabel=AD[b.dataset.c];b.querySelector('path').setAttribute('d',IK[b.dataset.c]);spSon=''}
  else if(c==='next'||c==='previous')$('#sp .tr')?.classList.add('bekle');
  for(const x of $('#sp').querySelectorAll('[data-c]'))x.disabled=true;
  try{
    const r=await api('/api/spotify/'+c,{});
    await new Promise(t=>setTimeout(t,500)); // Spotify yeni durumu hemen bildirmez
    spSon='';await spotify(r.durum==='ok'?'':L('Komut reddedildi (Premium ve açık bir cihaz gerekir)','Command refused (needs Premium and an active device)'));
  }finally{spMesgul=false;for(const x of $('#sp').querySelectorAll('[data-c]'))x.disabled=false}
};
$('#sp').addEventListener('keydown',e=>{
  if(e.target.id!=='spIlerle'||!spPos)return;const a={ArrowRight:1e4,ArrowLeft:-1e4,ArrowUp:1e4,ArrowDown:-1e4}[e.key];
  if(a){e.preventDefault();spAtla(spIlerleAn().p+a)}else if(e.key==='Home'){e.preventDefault();spAtla(0)}
});
$('#ses').oninput=e=>e.target.title=L('Ses düzeyi: ','Volume: ')+yz(e.target.value);
$('#ses').onchange=async e=>{
  sesBekle=Date.now()+3000; // Spotify can take a few seconds to report the new value: the slider must not jump back
  const r=await api('/api/spotify/volume',{v:+e.target.value});
  if(r.durum!=='ok')tost(L('Ses değiştirilemedi (Premium ve sesi destekleyen bir cihaz gerekir)','Could not change the volume (needs Premium and a device that supports it)'));
};

// Sliding selection indicator: .seg transitions and note tabs. Even when the card is redrawn (weather, notes) the indicator
// starts from the last position of the same set, so it slides on every click.
export const kayanSon=new Map();
export function kayanGuncelle(){
  for(const g of document.querySelectorAll('.seg,#nsek')){
    const a=g.querySelector('[aria-pressed=true]'),k=g.id||g.getAttribute('aria-label')||'';
    if(!a||!a.offsetWidth){g.classList.remove('kayan');delete g.dataset.kp;continue} // no selection, or in a closed dialog
    const p=[a.offsetLeft,a.offsetWidth,a.offsetTop,a.offsetHeight],yeni=p.join();
    if(g.dataset.kp===yeni)continue;
    const yaz=q=>{g.style.setProperty('--kx',q[0]+'px');g.style.setProperty('--kw',q[1]+'px');g.style.setProperty('--ky',q[2]+'px');g.style.setProperty('--kh',q[3]+'px')};
    if(!g.dataset.kp){ // a freshly drawn set: start from the previous position (otherwise settle without animation)
      const o=kayanSon.get(k);
      g.classList.add('kayan','ilk');yaz(o||p);void g.offsetWidth;g.classList.remove('ilk');
    }
    yaz(p);g.dataset.kp=yeni;kayanSon.set(k,p);
  }
}
export let kayanIstek=0;
export const kayanPlanla=()=>{if(!kayanIstek)kayanIstek=requestAnimationFrame(()=>{kayanIstek=0;kayanGuncelle()})};
new MutationObserver(kayanPlanla).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed','open']});
addEventListener('resize',kayanPlanla);document.fonts?.ready.then(kayanPlanla);


// Marquee: text cut with "…" scrolls to show all of it on hover (or keyboard focus)
export let kayYazi=null;
export const kisa=x=>x.nodeType===1&&x.scrollWidth>x.clientWidth+1&&getComputedStyle(x).textOverflow==='ellipsis';
export function yaziKaydir(e){
  const t=e.target;if(t.nodeType!==1||kayYazi?.kap.contains(t))return;
  const sat=t.closest('button,[role=button],[role=option],.row,li,a,h2,label,.cip'),kap=sat||t;
  let el=null;for(let x=t;x&&x!==kap.parentElement;x=x.parentElement)if(kisa(x)){el=x;break}
  if(!el&&sat)el=[...sat.querySelectorAll('*')].find(kisa); // hovering anywhere on the row scrolls the truncated text inside it
  yaziDur();if(!el||K.dataset.anim==='off')return;
  const d=el.scrollWidth-el.clientWidth;el.style.textOverflow='clip';
  kayYazi={el,kap,a:el.animate([{textIndent:'0'},{textIndent:'0',offset:.12},{textIndent:-d+'px',offset:.88},{textIndent:-d+'px'}],{duration:1400+d*28,iterations:Infinity,direction:'alternate',easing:'ease-in-out'})};
}
export function yaziDur(){if(!kayYazi)return;kayYazi.a.cancel();kayYazi.el.style.textOverflow='';kayYazi=null}
document.addEventListener('mouseover',yaziKaydir);document.addEventListener('focusin',yaziKaydir);
document.addEventListener('mouseout',e=>{if(kayYazi&&!kayYazi.kap.contains(e.relatedTarget))yaziDur()});
document.addEventListener('focusout',e=>{if(kayYazi&&!kayYazi.kap.contains(e.relatedTarget))yaziDur()});

// ===== Card layout: every card can be grabbed by its title and dragged elsewhere; sizes adjust by themselves
export const KOLON={sol:'.left',orta:'.orta',sag:'.sag'};
export const VARSAYILAN_YER={sol:['saat','takvim'],orta:['uygulamalar','gorevler','notlar','haber'],sag:['hava','spotify','odak','kur','sistem','ekran','pano','mail']};
export const BUYUYEN=new Set(['takvim','gorevler','notlar','spotify','odak','haber','pano','mail']); // cards whose content scrolls or is centred
export const GENIS=new Set(['uygulamalar','takvim']); // a row of its own in the middle
export const kartAd=el=>el.classList.contains('tasinan')||el.hidden?undefined:el.dataset.kart||el.dataset.yer; // a moved or closed card does not count in the layout (a placeholder holds the moved card's place)
export function yerlesim(){
  const y=A('yerlesim'),gorulen=new Set(),o={sol:[],orta:[],sag:[]};
  if(y&&typeof y==='object')for(const k in o)for(const id of (Array.isArray(y[k])?y[k]:[]))if(VARSAYILAN_YER.sol.concat(VARSAYILAN_YER.orta,VARSAYILAN_YER.sag).includes(id)&&!gorulen.has(id)){gorulen.add(id);o[k].push(id)}
  for(const k in o)for(const id of VARSAYILAN_YER[k])if(!gorulen.has(id))o[k].push(id); // a missing card goes to its default place (a broken save does not lose cards)
  return o;
}
export function yerlesimUygula(){
  const y=yerlesim();
  for(const k in y)for(const id of y[k])$(KOLON[k]).append($(`[data-kart="${id}"]`));
  boyutla();
}
// Heights: growing cards in a side column share the remaining space (if none, the last one); in the middle, wide cards and an unpaired card take a full row
addEventListener('resize',()=>{sutunUygula();ortaOran();const d=$(KOLON.orta).clientWidth<560;if(d!==boyutla.dar){boyutla.dar=d;boyutla()}});
// Card size: S.ayar.kartBoy[card] is the share weight of a growing card (a ratio, not pixels; missing → 1, so old saves look the same),
// S.ayar.sutunEn={sol,sag} side column widths (px). Cards stay in the flow, so they cannot overlap.
export const buyuyenMi=k=>BUYUYEN.has(k)||typeof A('kartBoy')?.[k]==='number'; // a card resized by hand also shares the remaining space
export const kb=k=>{const v=A('kartBoy')?.[k];return typeof v==='number'&&v>0&&isFinite(v)?Math.min(8,Math.max(.1,v)):1};
export function sutunUygula(){
  const m=document.querySelector('main'),se=A('sutunEn'),px=v=>typeof v==='number'&&v>=240&&v<=420?Math.round(v):0;
  const sol=px(se?.sol),sag=px(se?.sag),varS=innerWidth<=1200?[276,250]:[300,310]; // the defaults in CSS
  // if the middle column would fall below 400 px (small window), the saved width is not applied
  m.style.gridTemplateColumns=(sol||sag)&&m.clientWidth-(sol||varS[0])-(sag||varS[1])-28>=400?`${sol||varS[0]}px minmax(0,1fr) ${sag||varS[1]}px`:'';
}
export function kartBoyDeg(k,carpan){
  const el=$(`[data-kart="${k}"]`),eski=[A('kartBoy')?.[k]??null,A('kartMin')?.[k]??null],h0=el.getBoundingClientRect().height;
  kaydirarak(()=>{
    const km=S.ayar.kartMin??={};delete km[k];
    (S.ayar.kartBoy??={})[k]=carpan?Math.min(8,Math.max(.1,kb(k)*carpan)):1;if(!carpan)delete S.ayar.kartBoy[k];
    boyutla();
    if(carpan&&h0*carpan>el.getBoundingClientRect().height+1){km[k]=Math.round(h0*carpan);boyutla()} // no free space: grow with a minimum height
    if(!Object.keys(km).length)delete S.ayar.kartMin;
  });kaydet();
  tost(KART_AD[k]+(carpan?carpan>1?L(' büyütüldü',' enlarged'):L(' küçültüldü',' shrunk'):L(' varsayılan boyutta',' at default size')),L('Geri al','Undo'),()=>{const [b,m]=eski;
    b===null?delete S.ayar.kartBoy?.[k]:(S.ayar.kartBoy??={})[k]=b;m===null?delete S.ayar.kartMin?.[k]:(S.ayar.kartMin??={})[k]=m;kaydirarak(boyutla);kaydet()});
}
// Two cards side by side in the middle column: S.ayar.yanOran["left|right"] is the left one's share (default 1:1, 1.35:1 below 1200 px). The grid has 100 slices (no column gap, a 14 px margin between the two cards); each card ≥260 px.
export const ciftAd=s=>s.map(kartAd).join('|');
export function ortaOran(){
  const W=$(KOLON.orta).clientWidth-12,lo=Math.min(50,Math.max(30,Math.ceil(100*267/W)));
  for(const s of boyutla.cift||[]){
    const v=A('yanOran')?.[ciftAd(s)],f=typeof v==='number'&&isFinite(v)?v:innerWidth<=1200?1.35/2.35:.5,n=Math.min(100-lo,Math.max(lo,Math.round(f*100)));
    Object.assign(s[0].style,{gridColumn:`span ${n}`,marginRight:'7px'});Object.assign(s[1].style,{gridColumn:`span ${100-n}`,marginLeft:'7px'});
  }
}
// Drag-resizing: the gap between two stacked/side-by-side cards and the gap between columns are handles.
export const buyuyor=e=>e.classList.contains('buyur')||e.parentElement===$(KOLON.orta)&&buyuyenMi(kartAd(e));
export function boslukBul(e){
  const m=document.querySelector('main'),t=e.target;if(!S||!(t===m||t.parentElement===m))return null;
  const R=k=>$(KOLON[k]).getBoundingClientRect(),o=R('orta'),x=e.clientX,y=e.clientY;
  if(Math.abs(x-(R('sol').right+o.left)/2)<=7)return {yan:'sol'};
  if(Math.abs(x-(o.right+R('sag').left)/2)<=7)return {yan:'sag'};
  if(t===m)return null;
  for(const s of boyutla.cift||[]){const [a,b]=s.map(e=>e.getBoundingClientRect());if(t===$(KOLON.orta)&&y>=a.top&&y<=a.bottom&&x>=a.right-2&&x<=b.left+2)return {cift:s}}
  const l=[...t.children].filter(kartAd).map(el=>[el,el.getBoundingClientRect()]),us=l.filter(([,r])=>r.bottom<=y+1),al=l.filter(([,r])=>r.top>=y-1);
  if(!us.length||!al.length)return null;
  const ub=Math.max(...us.map(([,r])=>r.bottom)),at=Math.min(...al.map(([,r])=>r.top));
  if(at-ub>20)return null; // the vertical gap between two side-by-side cards: not a handle
  const ust=us.filter(([,r])=>ub-r.bottom<2).map(x=>x[0]),alt=al.filter(([,r])=>r.top-at<2).map(x=>x[0]);
  return ust.length&&alt.length?{ust,alt}:null;
}
export const icYuk=el=>{const c=getComputedStyle(el);return el.getBoundingClientRect().height-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom)-parseFloat(c.borderTopWidth)-parseFloat(c.borderBottomWidth)}; // padding is not divided by weight
// If there is no free space to share (the column overflows or the card below is at its minimum), the weight does nothing:
// the upper card then grows with S.ayar.kartMin[card] (px, minimum height) and the column scrolls. When shrinking, this record is undone first.
export const kmGecerli=v=>typeof v==='number'&&v>=40&&v<=4000;
export function minUygula(b){
  const km=S.ayar.kartMin??={};
  for(const el of b.ust){delete km[kartAd(el)];el.style.minHeight=''}
  const el=b.ust[0],ek=b.hU+b.dy-icYuk(el);
  if(ek>1){const px=Math.round(el.getBoundingClientRect().height+ek);for(const e of b.ust){km[kartAd(e)]=px;e.style.minHeight=px+'px'}}
  if(!Object.keys(km).length)delete S.ayar.kartMin;
}
export let boyS=null;
{const m=document.querySelector('main');
m.addEventListener('pointermove',e=>{if(!boyS&&!tas?.basladi){const b=boslukBul(e);m.style.cursor=b?b.yan||b.cift?'col-resize':'row-resize':''}});
m.addEventListener('pointerdown',e=>{
  const b=!e.button&&boslukBul(e);if(!b)return;e.preventDefault();
  const h=icYuk,yuk=l=>h(l[0]);
  // the starting weight of a non-growing card comes from its current height: cards do not jump when the drag starts
  const ref=b.ust&&[...b.ust[0].parentElement.children].find(el=>kartAd(el)&&buyuyenMi(kartAd(el))&&buyuyor(el)),birim=ref?h(ref)/kb(kartAd(ref)):b.ust&&(yuk(b.ust)+yuk(b.alt))/2;
  const ag=l=>Math.max(...l.map(el=>buyuyenMi(kartAd(el))?kb(kartAd(el)):h(el)/birim));
  boyS={...b,id:e.pointerId,x:e.clientX,y:e.clientY,eski:JSON.stringify([A('kartBoy')||null,A('sutunEn')||null,A('yanOran')||null,A('kartMin')||null]),raf:0,
    ...(b.cift?{aW:b.cift[0].getBoundingClientRect().width,bW:b.cift[1].getBoundingClientRect().width}:b.yan?{en:$(KOLON[b.yan]).getBoundingClientRect().width-12}:{hU:yuk(b.ust),hA:yuk(b.alt),top:ag(b.ust)+ag(b.alt)})};
  K.classList.add('boyutlaniyor');
});}
addEventListener('pointermove',e=>{
  if(!boyS||e.pointerId!==boyS.id)return;const b=boyS;
  if(b.cift)(S.ayar.yanOran??={})[ciftAd(b.cift)]=+Math.min(.7,Math.max(.3,(b.aW+e.clientX-b.x)/(b.aW+b.bW))).toFixed(3);
  else if(b.yan){
    const m=document.querySelector('main'),diger=$(KOLON[b.yan==='sol'?'sag':'sol']).getBoundingClientRect().width-12;
    (S.ayar.sutunEn??={})[b.yan]=Math.round(Math.max(240,Math.min(420,m.clientWidth-diger-28-480,b.en+(b.yan==='sol'?1:-1)*(e.clientX-b.x)))); // the middle column does not go below 480 px
  }else{
    const f=Math.min(.92,Math.max(.08,(b.hU+e.clientY-b.y)/(b.hU+b.hA))),u=Math.min(8,Math.max(.1,b.top*f)),a=Math.min(8,Math.max(.1,b.top-u));
    S.ayar.kartBoy??={};for(const el of b.ust)S.ayar.kartBoy[kartAd(el)]=+u.toFixed(3);for(const el of b.alt)S.ayar.kartBoy[kartAd(el)]=+a.toFixed(3);
  }
  b.dy=e.clientY-b.y;b.raf||=requestAnimationFrame(()=>{b.raf=0;const kt=Object.values(KOLON).map(x=>[$(x),$(x).scrollTop]);boyutla();if(b.ust)minUygula(b);for(const [x,t] of kt)x.scrollTop=t}); // a column scrolled down must not jump to the top // one layout per frame; the card contents are not redrawn
});
export function boyBitir(iptal){
  if(!boyS)return;const b=boyS,[kb0,se0,yo0,km0]=JSON.parse(b.eski);boyS=null;K.classList.remove('boyutlaniyor');
  const geri=()=>{kb0?S.ayar.kartBoy=kb0:delete S.ayar.kartBoy;se0?S.ayar.sutunEn=se0:delete S.ayar.sutunEn;yo0?S.ayar.yanOran=yo0:delete S.ayar.yanOran;km0?S.ayar.kartMin=km0:delete S.ayar.kartMin;boyutla();kaydet()};
  if(iptal)return geri();
  boyutla();if(JSON.stringify([A('kartBoy')||null,A('sutunEn')||null,A('yanOran')||null,A('kartMin')||null])===b.eski)return;
  kaydet();tost(L('Boyut değişti','Size changed'),L('Geri al','Undo'),geri);
}
// Keyboard: Alt+Shift+↑/↓ makes the focused card taller/shorter, Alt+Shift+←/→ the side column narrower/wider (same settings as dragging)
addEventListener('keydown',e=>{
  if(!S||!e.altKey||!e.shiftKey||e.ctrlKey||!/^Arrow(Up|Down|Left|Right)$/.test(e.key))return;
  const el=document.activeElement?.closest?.('main [data-kart]');if(!el)return;e.preventDefault();
  const k=kartAd(el),yan=Object.keys(KOLON).find(x=>(x==='sol'||x==='sag')&&el.parentElement===$(KOLON[x]));
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){(S.ayar.kartBoy??={})[k]=+Math.min(8,Math.max(.1,kb(k)+(e.key==='ArrowUp'?.25:-.25))).toFixed(3);delete S.ayar.kartMin?.[k]}
  else if(yan){const en=$(KOLON[yan]).getBoundingClientRect().width-12,d=(e.key==='ArrowRight')===(yan==='sol')?20:-20;(S.ayar.sutunEn??={})[yan]=Math.round(Math.max(240,Math.min(420,en+d)))}
  else return;
  boyutla();kaydet();
});
addEventListener('pointerup',()=>boyBitir());addEventListener('pointercancel',()=>boyBitir(true));
addEventListener('keydown',e=>{if(e.key==='Escape'&&boyS)boyBitir(true)});
export function boyutla(){
  // "Fit content" (S.ayar.kartYuk='icerik'): no card stretches into free space; it stays at the bottom of the column. Sizes set by hand (kartMin) still count.
  const icerik=A('kartYuk')==='icerik';K.dataset.kartYuk=icerik?'icerik':'';
  for(const k of ['sol','sag']){
    const l=[...$(KOLON[k]).children].filter(kartAd),buy=l.some(e=>buyuyenMi(kartAd(e)));
    l.forEach((e,i)=>{const b=!icerik&&(buy?buyuyenMi(kartAd(e)):i===l.length-1);e.classList.toggle('buyur',b);e.style.flexGrow=b?kb(kartAd(e)):''});
  }
  for(const e of document.querySelectorAll('main [data-kart]')){const v=A('kartMin')?.[e.dataset.kart];e.style.minHeight=kmGecerli(v)?v+'px':''}
  const o=$(KOLON.orta),l=[...o.children].filter(kartAd),satir=[];let yarim=[];
  const bitir=()=>{if(yarim.length===1)yarim[0].classList.add('tam');if(yarim.length)satir.push(yarim);yarim=[]};
  const dar=o.clientWidth<560; // if a half cell is narrower than 260 px, weather/tasks overflow: all full rows
  for(const e of l){e.classList.remove('tam','buyur');e.style.gridColumn=e.style.marginLeft=e.style.marginRight='';if(dar||GENIS.has(kartAd(e))){bitir();e.classList.add('tam');satir.push([e])}else{yarim.push(e);if(yarim.length===2){satir.push(yarim);yarim=[]}}}
  bitir();
  const buy=!icerik&&satir.some(s=>s.some(e=>buyuyenMi(kartAd(e))));
  // max-content, not auto: when the column overflows, auto rows stay at a card's hand-set minimum (kartMin) below its content and the next card overlaps it
  if(icerik){o.style.gridTemplateRows=satir.map(()=>'max-content').join(' ');boyutla.cift=satir.filter(s=>s.length===2);ortaOran();return sutunUygula()}
  if(!buy)satir.at(-1)?.forEach(e=>e.classList.add('buyur')); // if nothing grows, the last row fills the space
  const ag=s=>Math.max(...s.filter(e=>!buy||buyuyenMi(kartAd(e))).map(e=>kb(kartAd(e)))); // row weight: the largest of its growing cards
  o.style.gridTemplateRows=satir.map((s,i)=>(buy?s.some(e=>buyuyenMi(kartAd(e))):i===satir.length-1)?`minmax(auto,${ag(s)}fr)`:'auto').join(' ');
  boyutla.cift=satir.filter(s=>s.length===2);ortaOran();
  sutunUygula();
}
export const ekRO=new ResizeObserver(l=>l.forEach(e=>ekSig(e.target)));
document.querySelectorAll('main [data-kart]').forEach(k=>ekRO.observe(k));
// FLIP: cards that change place slide in from their old positions
export function kaydirarak(fn){
  const els=[...document.querySelectorAll('main [data-kart],main .kartYer')].filter(e=>!e.classList.contains('tasinan'));
  const once=new Map(els.map(e=>[e,e.getBoundingClientRect()]));fn();
  if(K.dataset.anim==='off')return;
  for(const [e,r] of once){if(!e.isConnected)continue;const n=e.getBoundingClientRect(),dx=r.left-n.left,dy=r.top-n.top;
    if(Math.abs(dx)+Math.abs(dy)>1)e.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.75,.3,1)'})}
}
export let tas=null;
export const tutulabilir=(e,k)=>!e.target.closest('button,input,textarea,select,a,.seg,label')&&(e.target===k||!!e.target.closest('h2,.head h1,.saatUst'));
document.querySelector('main').addEventListener('pointerdown',e=>{
  const k=e.target.closest('[data-kart]');
  if(e.button||!k||!S||!tutulabilir(e,k))return;
  tas={k,x:e.clientX,y:e.clientY,basladi:false,id:e.pointerId};
});
addEventListener('pointermove',e=>{
  if(!tas||e.pointerId!==tas.id)return;
  const {k}=tas;
  if(!tas.basladi){
    if(Math.hypot(e.clientX-tas.x,e.clientY-tas.y)<6)return;
    tas.basladi=true;getSelection()?.removeAllRanges();
    const r=k.getBoundingClientRect();tas.r=r;
    const yer=document.createElement('div');yer.className='kartYer'+(k.classList.contains('tam')?' tam':'')+(k.classList.contains('buyur')?' buyur':'');yer.dataset.yer=k.dataset.kart;
    if(!k.classList.contains('buyur'))yer.style.height=r.height+'px';
    tas.yer=yer;tas.kol0=k.parentElement;k.before(yer);
    Object.assign(k.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});k.classList.add('tasinan');K.classList.add('tasiyor');boyutla();
  }
  k.style.translate=`${e.clientX-tas.x}px ${e.clientY-tas.y}px`;
  // target column: the one under the cursor, otherwise the nearest
  const kollar=Object.values(KOLON).map(x=>$(x)),mx=e.clientX,my=e.clientY;
  // over the middle of another card: on drop it swaps with that card (near its edges it is inserted between)
  const alt=document.elementFromPoint(mx,my)?.closest('main [data-kart]');let degis=null;
  if(alt&&alt!==k){const r=alt.getBoundingClientRect(),py=Math.min(r.height*.25,60);if(mx>r.left+r.width*.15&&mx<r.right-r.width*.15&&my>r.top+py&&my<r.bottom-py)degis=alt}
  // the chosen card stays chosen while hovered or until the cursor moves 40 px: no flicker when cards shift as the gap returns
  if(!degis&&tas.hedef&&(alt===tas.hedef||Math.hypot(mx-tas.hx,my-tas.hy)<40))degis=tas.hedef;
  if(degis!==tas.hedef){tas.hedef?.classList.remove('degisHedef');degis?.classList.add('degisHedef');tas.hedef=degis;tas.hx=mx;tas.hy=my}
  if(degis){ // a swap is relative to the card's original place: if it was inserted on the way, the gap returns to the original place
    if(tas.yer.nextElementSibling!==k)kaydirarak(()=>{k.before(tas.yer);boyutla();tas.yer.style.height=tas.yer.classList.contains('buyur')?'':tas.r.height+'px'});
    return;
  }
  const kol=kollar.find(c=>{const r=c.getBoundingClientRect();return mx>=r.left&&mx<=r.right})
    ||kollar.reduce((a,c)=>{const r=c.getBoundingClientRect(),d=Math.abs(mx-(r.left+r.right)/2);return!a||d<a.d?{c,d}:a},null).c;
  const orta=kol===$(KOLON.orta),l=[...kol.children].filter(x=>x.dataset.kart&&x!==k&&!x.hidden);
  // cards before the cursor: by vertical midpoint in the sides, by left/right half within a row in the middle
  const once=l.filter(x=>{const r=x.getBoundingClientRect();
    if(!orta||x.classList.contains('tam'))return my>r.top+r.height/2;
    return my>r.bottom||(my>=r.top&&mx>r.left+r.width/2)}).length;
  const hedef=l[once]??null;
  let sonra=tas.yer.nextElementSibling;if(sonra===k)sonra=k.nextElementSibling;
  if(tas.yer.parentNode===kol&&sonra===hedef)return; // place did not change: cards must not jump
  kaydirarak(()=>{kol.insertBefore(tas.yer,hedef);boyutla();tas.yer.style.height=tas.yer.classList.contains('buyur')||(orta&&kol!==tas.kol0)?'':tas.r.height+'px'});
});
export const tasBitir=e=>{
  if(!tas||(e&&e.pointerId!==tas.id))return;
  const t=tas;tas=null;if(!t.basladi)return;
  const {k,yer,hedef}=t,r=k.getBoundingClientRect();
  hedef?.classList.remove('degisHedef');
  kaydirarak(()=>{
    if(hedef){const m=document.createComment('');hedef.before(m);yer.replaceWith(hedef);m.replaceWith(k)} // swap: the target takes the moved card's place
    else yer.replaceWith(k);
    k.classList.remove('tasinan');K.classList.remove('tasiyor');k.style.cssText='';boyutla();
  });
  S.ayar.yerlesim=Object.fromEntries(Object.entries(KOLON).map(([n,sel])=>[n,[...$(sel).children].map(x=>x.dataset.kart).filter(Boolean)]));kaydet();
  const n=k.getBoundingClientRect();
  if(K.dataset.anim!=='off')k.animate([{transform:`translate(${r.left-n.left}px,${r.top-n.top}px)`},{transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.75,.3,1)'});
  tasBitti=performance.now();
  kayanPlanla();
};
export let tasBitti=0;addEventListener('click',e=>{if(performance.now()-tasBitti<80){e.stopPropagation();e.preventDefault()}},true); // the thing underneath must not be clicked on drop
addEventListener('pointerup',tasBitir);addEventListener('pointercancel',tasBitir);
addEventListener('keydown',e=>{if(e.key==='Escape'&&tas?.basladi){const t=tas;tas=null;t.hedef?.classList.remove('degisHedef');t.k.classList.remove('tasinan');K.classList.remove('tasiyor');t.k.style.cssText='';t.yer.remove();yerlesimUygula()}});

// data.json does not open (damaged, locked, or encrypted in another Windows account). Settings need the data, so the way out is offered here.
export async function veriKurtar(m){
  $('#todos').innerHTML=`<p class="m">${esc(m)}</p>`;
  const y=await api('/api/backups/list?acilan=1'),l=y.durum==='ok'?y.veri:[]; // only backups that open here (after a Windows reinstall none do)
  const d=pencere(`<div class="ic" id="kurtar"><h1>${L('Veriler açılamadı','Could not open the data')}</h1><p class="m">${esc(m)}</p>`
    +(l.length?`<label>${L('Yedekten geri yükle','Restore from backup')}<select class="in" id="kurtarSec">${l.map(a=>`<option value="${esc(a)}">${esc(yedekAd(a))}</option>`).join('')}</select></label>`
      :`<p class="m">${L('Bu Windows hesabında açılabilen yedek yok. Dışa aktardığın bir dosya varsa içe aktar.','No backup opens in this Windows account. If you have an exported file, import it.')}</p>`)
    +`<div class="db"><button class="btn" data-k="klasor">${L('Klasörü aç','Open folder')}</button><button class="btn" data-k="ice">${L('Dosyadan içe aktar','Import a file')}</button>`
    +(l.length?`<button class="btn ana" data-k="yedek">${L('Geri yükle','Restore')}</button>`:'')+'</div></div>');
  d.onclick=e=>{const k=e.target.dataset?.k;if(k==='klasor')api('/api/klasor',{});else if(k==='ice')$('#aDosya').click();else if(k==='yedek')veriDegistir('/api/backups/restore',{ad:$('#kurtarSec').value})};
}
export async function yukle(){
  const es=await api('/api/esitle',{baslangic:true});esDurum=es.veri?.durum||''; // if sync is off or fails, continue with the local data
  const [r]=await Promise.all([api('/api/state'),onbYukle()]);
  if(r.durum!=='ok')veriKurtar(r.durum); // S stays null: do not overwrite data that failed to load
  else{
    S=normal(r.veri);if(adO!==(A('ad')||'')){adO=A('ad')||'';onbSakla()}
    profilCiz();if(A('pin'))kilitle();
    if(A('gorunum')==='hafta'){gorunum='hafta';takvim()}
    if(!odakGeri)O.kalan=sure('calisma'); // the work length is in the settings; a round restored from the last run keeps its time
    yerlesimUygula();ciz();notCiz();linkCiz();uygCiz();ayarUygula();hatirlat();odakCiz();odakIstat();
  }
  // let the splash animation finish (at least ~1.7 s), then it fades while the panel entrance plays
  setTimeout(()=>{K.classList.add('hazir');$('#acilis').classList.add('bitti');setTimeout(()=>$('#acilis').remove(),600);if(S&&A('ad')===undefined&&!kilitli)adSor();else if(S&&!kilitli){esitleBildir();turGoster()}},Math.max(0,(K.dataset.anim==='off'?300:1700)-(performance.now()-acilisT)));
}
export function adKaydet(a){a=String(a||'').trim().slice(0,40);S.ayar.ad=a;adO=a;onbSakla();kaydet();tick();profilCiz()}
// A few tips, once (S.ayar.tur); people updating from an older version see them once too
export function turGoster(){
  if(!S||A('tur')||kilitli||$('#sor').open)return;S.ayar.tur=1;kaydet();
  pencere(`<div class="ic"><h1>${L('Birkaç ipucu','A few tips')}</h1><ul class="tur">${[
    L('Kartları başlıklarından sürükleyip taşı; aralarındaki boşluğu sürükleyerek boyutlarını değiştir.','Drag a card by its title to move it; drag the gap between cards to resize them.'),
    L('Ctrl+F ile uygulamaları, görevleri, notları, etkinlikleri ve komutları ara.','Press Ctrl+F to search apps, tasks, notes, events and commands.'),
    L('Bir kartta boş bir yere sağ tıklayınca o kartın ayarları açılır.','Right-click an empty spot on a card to open its settings.'),
    L('Google Takvim, Gmail ve Spotify için Ayarlar → Hesaplar.','Connect Google Calendar, Gmail and Spotify in Settings → Accounts.')].map(t=>`<li>${t}</li>`).join('')}</ul><div class="db"><button class="btn ana" data-kapat>${L('Anladım','Got it')}</button></div></div>`);
  $('#sor [data-kapat]').focus();
}
export async function adSor(){const v=await sor(L('Hoş geldin','Welcome'),[{ad:L('Adın','Your name'),ipucu:L('Sana nasıl hitap edelim?','What should we call you?')}],L('Başla','Start'),L('RYOCS seni adınla selamlasın. Sonradan Ayarlar → Profil’den değiştirebilirsin.','RYOCS will greet you by name. You can change it later in Settings → Profile.'));adKaydet(v?.[0]);setTimeout(turGoster,animMs(200))}
// Profile: avatar (photo or initial) and PIN lock.
// The PIN is stored only as a salted SHA-256 hash; this is a privacy lock, data.json is not encrypted.
export function avatarHtml(){const f=A('foto'),a=(A('ad')||'').trim();
  return f?`<img src="${esc(f)}" alt="">`:a?esc(a[0].toLocaleUpperCase(LOC)):'<svg viewBox="0 0 24 24"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-3.3 0-8 1.7-8 5v1h16v-1c0-3.3-4.7-5-8-5z"/></svg>'}
export function profilCiz(){const h=avatarHtml();$('#avatar').innerHTML=$('#aAvatar').innerHTML=$('#kilit .avatar').innerHTML=h;
  $('#avatar').title=A('ad')||L('Profil','Profile');const p=!!A('pin');$('#aPinD').textContent=p?L('açık: açılışta ve tepsiden dönüşte PIN sorulur','on: the PIN is asked at startup and when restoring from the tray'):L('kapalı','off');
  $('#aPin').textContent=p?L('Değiştir','Change'):L('PIN belirle','Set PIN');$('#aPinSil').hidden=!p;$('#aFotoSil').hidden=!A('foto')}
$('#avatar').onclick=()=>{try{localStorage.ayKat='profil'}catch{};ayarAc()};
$('#aFotoSec').onclick=()=>$('#aFoto').click();
$('#aFoto').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const b=await createImageBitmap(f),k=Math.min(b.width,b.height),c=document.createElement('canvas');c.width=c.height=128; // crop square, scale to 128 px: keep data.json small
    c.getContext('2d').drawImage(b,(b.width-k)/2,(b.height-k)/2,k,k,0,0,128,128);S.ayar.foto=c.toDataURL('image/jpeg',.85);kaydet();profilCiz()}
  catch{tost(L('Bu resim açılamadı','Could not open this image'))}};
$('#aFotoSil').onclick=()=>{delete S.ayar.foto;kaydet();profilCiz()};
export async function pinOz(pin,tuz){const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(tuz+':'+pin));return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')}
export const pinDogru=async pin=>!!A('pin')&&await pinOz(pin,A('pin').tuz)===A('pin').oz;
export async function pinSor(baslik){const v=await sor(baslik,[{ad:L('Mevcut PIN','Current PIN'),tip:'pin',zorunlu:true}],L('Devam','Continue'));if(!v)return false;
  if(await pinDogru(v[0]))return true;tost(L('PIN yanlış','Wrong PIN'));return false}
$('#aPin').onclick=async()=>{if(A('pin')&&!await pinSor(L('PIN’i değiştir','Change PIN')))return;
  const v=await sor(L('PIN belirle','Set PIN'),[{ad:L('Yeni PIN (4–8 rakam)','New PIN (4–8 digits)'),tip:'pin',zorunlu:true},{ad:L('Yeni PIN tekrar','Repeat new PIN'),tip:'pin',zorunlu:true}],L('Kaydet','Save'),L('Unutursan: %APPDATA%\\RYOCS\\data.json içindeki "pin" alanını silerek kaldırabilirsin.','If you forget it: delete the "pin" field in %APPDATA%\\RYOCS\\data.json.'));
  if(!v)return;if(!/^\d{4,8}$/.test(v[0]))return tost(L('PIN 4–8 rakam olmalı','The PIN must be 4–8 digits'));if(v[0]!==v[1])return tost(L('PIN’ler eşleşmedi','The PINs do not match'));
  const tuz=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
  S.ayar.pin={tuz,oz:await pinOz(v[0],tuz)};kaydet();profilCiz();tost(L('PIN kilidi açık','PIN lock is on'))};
$('#aPinSil').onclick=async()=>{if(!await pinSor(L('PIN kilidini kaldır','Remove PIN lock')))return;delete S.ayar.pin;kaydet();profilCiz();tost(L('PIN kilidi kaldırıldı','PIN lock removed'))};
addEventListener('input',e=>{const i=e.target;if(i.inputMode==='numeric'&&/\D/.test(i.value))i.value=i.value.replace(/\D/g,'')});
export let kilitYanlis=0;
export function kilitle(){if(kilitli)return;for(const d of document.querySelectorAll('dialog[open]'))if(d.id!=='kilit'){d.classList.remove('kapan');d.close();d.bitti?.('')}
  kilitli=true;$('#kilitB').textContent=selamAd(selamYazi(new Date(),havaV?.daily),A('ad'));$('#kilitHata').textContent='';$('#kilitPin').value='';
  $('#kilit').showModal();$('#kilitPin').focus()}
$('#kilit').addEventListener('keydown',e=>e.stopPropagation()); // global shortcuts (Ctrl+N etc.) must not work while locked
$('#kilit form').onsubmit=async e=>{e.preventDefault();const i=$('#kilitPin');if(i.disabled)return;
  if(await pinDogru(i.value)){kilitYanlis=0;kilitli=false;$('#kilit').close();konumDenetle();if(A('ad')===undefined)adSor();else{esitleBildir();turGoster()}return}
  kilitYanlis++;i.value='';$('#kilitHata').textContent=L('PIN yanlış','Wrong PIN');
  if(kilitYanlis>=5){i.disabled=true;$('#kilitHata').textContent=L('Çok fazla deneme, 30 sn bekle','Too many attempts, wait 30 s');setTimeout(()=>{i.disabled=false;i.focus();$('#kilitHata').textContent=''},30e3)}};
// Rust calls this when the window is closed (hidden to the tray)
export function kapandi(){
  gorunmez=true;uykuYaz();arkaYenile();
  for(const d of document.querySelectorAll('dialog[open]'))kapat(d);
  if(S&&!A('tepsiBilgi')){S.ayar.tepsiBilgi=true;api('/api/config').then(c=>bildir(L('RYOCS arka planda çalışıyor','RYOCS is running in the background'),`${L('Açmak için ','To open it use ')}${c.veri?.kisayol?c.veri.kisayol+L(' ya da ',' or '):''}${L('tepsideki simge. Tamamen kapatmak için simgeye sağ tıklayıp Çıkış’ı seçin.','the tray icon. To quit completely, right-click the icon and choose Exit.')}`))}
  kaydetSimdi();if(A('pin'))kilitle();
}
export async function hepsi(){
  const b=$('#yenile');b.classList.add('don');
  panoAyar();sistem();ekranAyar();
  await Promise.all([hava(),takvim(true),spotify(),ileriAl(true),haber(true),kur(),mail()]);
  b.classList.remove('don');ozet();sonGuncel=Date.now();ustSon='';
}
$('#yenile').onclick=hepsi;
addEventListener('keydown',e=>{
  if(e.key==='F5'){e.preventDefault();return hepsi()}
  if(!e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return;
  const k=e.key.toLowerCase();
  if(k==='f'){e.preventDefault();$('#ara').focus();$('#ara').select()}
  else if(k==='n'){e.preventDefault();$('#yeni').focus()}
  else if(k===','){e.preventDefault();ayarAc()}
});
addEventListener('focus',()=>{takvim();spotify();if($('#ayarlar').open)ayarCiz()}); // cards refresh after returning from the OAuth consent in the browser
addEventListener('pagehide',kaydetSimdi);
// Update check: once a day (also while running in the tray for days) and from Settings → General.
// "Update" installs it in one click: Rust downloads and checks the installer, runs it silently, RYOCS quits and starts again.
export let gunV=null;
export const gunYaz=m=>{$('#aGunD').textContent=m||(gunV?gunV.yeni?L('yeni sürüm var: ','new version available: ')+gunV.son:L('güncel · ','up to date · ')+gunV.surum:'');$('#aGunB').textContent=gunV?.yeni?L('Güncelle','Update'):L('Şimdi denetle','Check now')};
export let gunKuruyor=false;
export async function gunKur(){
  if(gunKuruyor)return;gunKuruyor=true;gunYaz(L('indiriliyor ve doğrulanıyor…','downloading and checking…'));tost(L('Güncelleme indiriliyor…','Downloading the update…'));
  const k=await kaydetSimdi(); // the installer closes RYOCS: nothing may be left unsaved
  const r=k?.durum==='ok'?await api('/api/guncelle',{}):{durum:L('veriler kaydedilemedi','the data could not be saved')};
  if(r.durum==='ok')return tost(L('RYOCS güncelleniyor, birazdan yeniden açılacak','RYOCS is updating and will open again shortly'));
  gunKuruyor=false;gunYaz(L('güncellenemedi: ','could not update: ')+String(r.durum).slice(0,100));tost(L('Güncellenemedi: ','Could not update: ')+String(r.durum).slice(0,100));
}
export async function guncelle(elle){
  const r=await api('/api/guncelleme');
  if(r.durum!=='ok'){if(elle)gunYaz(L('denetlenemedi: ','could not check: ')+String(r.durum).slice(0,80));return}
  gunV=r.veri;let once='';try{localStorage.gunT=Date.now();once=localStorage.gunGoster||''}catch{}gunYaz();
  if(gunV.yeni&&(elle||once!==gunV.son)){try{localStorage.gunGoster=gunV.son}catch{}tost(L('Yeni sürüm var: RYOCS ','A new version is available: RYOCS ')+gunV.son,L('Güncelle','Update'),gunKur)} // the toast once per new version
  else if(elle&&!gunV.yeni)tost(L('RYOCS güncel','RYOCS is up to date'));
}
export const gunDenetle=()=>{let t=0;try{t=+localStorage.gunT||0}catch{}if(Date.now()-t>864e5)guncelle()};
$('#aGunB').onclick=()=>gunV?.yeni?gunKur():guncelle(true);
tick();setInterval(tick,1000);setInterval(gunDenetle,36e5);
yukle().then(()=>{konumDenetle();return hepsi()}).then(gunDenetle); // the city question must not wait for (or be lost with) a slow or failing card
addEventListener('online',hepsi);setInterval(()=>{if($('main .ag'))hepsi()},3e4);
setInterval(sistem,3000);setInterval(ekran,6e4);setInterval(()=>(!gizliMi()||A('mailBildir')!==false)&&mail(),6e4); // in the tray too while new-mail notifications are on (every 5 min)
setInterval(pano,2000);setInterval(kur,18e5);setInterval(()=>gizliMi()||(!spPos?.on&&Date.now()-spIstekT<14e3)||spotify(),5000); // paused or nothing playing: every 15 s
setInterval(hava,9e5);setInterval(()=>gizliMi()||haber(),18e4);setInterval(()=>{takvim(true);ileriAl()},6e5);addEventListener('offline',()=>ustSon='');setInterval(hatirlat,15e3);
// Test build only (the shipped build drops this label): R reads the module live, R.set rebinds what tests replace, R.lastMenu is the menu last shown.
TEST: {
  const setters = {
    adO: (v) => (adO = v),
    alarmSon: (v) => (alarmSon = v),
    bekleyen: (v) => (bekleyen = v),
    bosta: (v) => (bosta = v),
    cpuGecmis: (v) => (cpuGecmis = v),
    cpuSonT: (v) => (cpuSonT = v),
    evler: (v) => (evler = v),
    FAV: (v) => (FAV = v),
    gorunmez: (v) => (gorunmez = v),
    gorunum: (v) => (gorunum = v),
    gunKuruyor: (v) => (gunKuruyor = v),
    havaC: (v) => (havaC = v),
    havaO: (v) => (havaO = v),
    havaSec: (v) => (havaSec = v),
    havaSehir: (v) => (havaSehir = v),
    havaV: (v) => (havaV = v),
    hbGor: (v) => (hbGor = v),
    hbOkundu: (v) => (hbOkundu = v),
    ileri: (v) => (ileri = v),
    kilitli: (v) => (kilitli = v),
    KR: (v) => (KR = v),
    kurHata: (v) => (kurHata = v),
    kurV: (v) => (kurV = v),
    mailGorulen: (v) => (mailGorulen = v),
    O: (v) => (O = v),
    panoL: (v) => (panoL = v),
    panoSurum: (v) => (panoSurum = v),
    ref: (v) => (ref = v),
    S: (v) => (S = v),
    sekme: (v) => (sekme = v),
    sonDk: (v) => (sonDk = v),
    sonGirdi: (v) => (sonGirdi = v),
    sor: (v) => (sor = v),
    spDurum: (v) => (spDurum = v),
    spMesgul: (v) => (spMesgul = v),
    spO: (v) => (spO = v),
    spPos: (v) => (spPos = v),
    spSon: (v) => (spSon = v),
    suz: (v) => (suz = v),
    SY: (v) => (SY = v),
    temaGecis: (v) => (temaGecis = v),
    ustSon: (v) => (ustSon = v),
  };
  window.R = Object.assign(Object.create(mod), {
    set(o) {
      for (const k in o) {
        if (!setters[k]) throw new Error('R.set: ' + k);
        setters[k](o[k]);
      }
    },
    lastMenu: () => $('#menu').og,
  });
}
