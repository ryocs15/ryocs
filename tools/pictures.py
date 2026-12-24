"""Takes the pictures of the README and the website (docs/img): the app's page with demo data, in English and Turkish, at a fixed time of day.

Usage:  npm run build:test, then  python tools/pictures.py [scene ...]     (no names: all; needs Microsoft Edge and Pillow)
look0 to look8 are the ready-made looks; together they become looks.png. Look at the pictures before committing them.
"""
import datetime as dt
import os
import shutil
import subprocess
import sys
import tempfile
import types
from concurrent.futures import ThreadPoolExecutor

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'docs', 'img')
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(ROOT, 'tests', 'ui'))
import run  # noqa: E402  the stubbed page of the UI tests

# today at 10:41, for the demo data of run.py and for the page
REAL = dt.datetime.now()
SHIFT = REAL.replace(hour=10, minute=41, second=20) - REAL


class Shifted(dt.datetime):
    @classmethod
    def now(cls, tz=None):
        return cls.fromtimestamp((dt.datetime.now(tz) + SHIFT).timestamp(), tz)


run.dt = types.SimpleNamespace(datetime=Shifted, timedelta=dt.timedelta)
CLOCK = ('<script nonce="test">{const N=Date,d=%d;window.Date=class extends N{constructor(...a){a.length?super(...a):super(N.now()+d)}'
         'static now(){return N.now()+d}}}</script>' % (SHIFT.total_seconds() * 1000))
COMMON = r"""
const {wait,q}=RT,f0=window.fetch,now=Date.now(),S=R.S,s=S.settings,tr=document.documentElement.lang==='tr',X=(t,e)=>tr?t:e;
for(const x of document.querySelectorAll('dialog[open]'))x.close();
const day=(d,hm='')=>R.dayStr(new Date(now+d*864e5))+(hm&&'T'+hm);
const cover=(a,b)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="300" height="300" fill="url(#g)"/><circle cx="150" cy="150" r="70" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="12"/><circle cx="150" cy="150" r="18" fill="#fff" fill-opacity=".6"/></svg>`);
const icon=(c,t)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" rx="11" fill="${c}"/><text x="24" y="32" font-family="Segoe UI" font-size="22" font-weight="600" fill="#fff" text-anchor="middle">${t}</text></svg>`);
Object.assign(s,{name:X('Deniz','Alex'),doNotDisturb:false,secondClock:'',planTip:true,style:'soft',tipsShown:99,animations:false});
S.todos=[{text:X('Raporu gönder','Send the report'),done:false,priority:1,due:day(0,'18:00'),plan:{start:day(0,'10:45'),minutes:60}},{text:X('Market alışverişi','Groceries'),done:false,due:day(0,'19:30')},{text:X('Sunumu hazırla','Prepare the slides'),done:false,plan:{start:day(0,'14:00'),minutes:60}},{text:X('Kitap kulübü için oku','Read for book club'),done:true}];
S.noteList=[{name:X('Hafta','Week'),text:X('Bu hafta\n- [x] Sunum slaytları\n- [ ] Faturaları öde\n- [ ] Annemi ara\n\nFilm önerileri: Arrival, Her, Interstellar','This week\n- [x] Presentation slides\n- [ ] Pay the bills\n- [ ] Call mom\n\nMovie ideas: Arrival, Her, Interstellar'),t:now-6e4},{name:X('Fikirler','Ideas'),text:''}];S.activeNote=0;
S.focusLog=[{day:day(0),task:X('Rapor','Report'),minutes:75}];S.apps=[['Visual Studio Code','#2f7fd6','{}'],['Spotify','#1fb955','♫'],['Discord','#5b66c9','D'],[X('Hesap Makinesi','Calculator'),'#4a5160','='],['Steam','#1c3a52','S'],['Hunt: Showdown','#8a3a2a','H']].map(([name,c,t],i)=>({name,path:'C:/a'+i+'.exe',icon:icon(c,t),n:3,last:now-i*6e5}));
const ev=(id,a,b,summary)=>({id,summary,start:{dateTime:a},end:{dateTime:b},_t:'primary'});
const EV=[ev('m',day(0,'13:00'),day(0,'14:00'),X('Ekip toplantısı','Team meeting')),ev('d',day(1,'10:00'),day(1,'10:30'),X('Diş hekimi','Dentist')),ev('b',day(3,'20:00'),day(3,'22:00'),X('Doğum günü yemeği','Birthday dinner')),ev('w',day(-3,'09:00'),day(-3,'10:00'),X('Planlama','Planning')),ev('g',day(-8,'18:00'),day(-8,'19:00'),X('Spor','Gym')),{id:'t',summary:X('Yaz tatili','Summer trip'),start:{date:day(43)},end:{date:day(53)},_t:'primary',extendedProperties:{private:{ryocs:'onemli'}}}];
const NEWS=tr?[['Merkez Bankası faiz kararını açıkladı','Gazete Oksijen'],['Yerli uydu yörüngeye yerleşti','BBC Türkçe'],['Yapay zekâ düzenlemesi Avrupa Parlamentosundan geçti','BBC Türkçe'],['Müzeler bu hafta sonu ücretsiz','Gazete Oksijen'],['Borsa güne yükselişle başladı','Ekonomist'],['Antik kentte yeni mozaikler bulundu','Gazete Oksijen']]:[['Scientists map the deepest ocean trench in new detail'],['Electric car sales pass a new record in Europe'],['Ancient city found under a desert in Peru'],['How four-day weeks are changing small businesses'],['New telescope sends its first pictures'],['The bakery that has not closed for a hundred years']];
const at=i=>new Date(now-(i*17+6)*6e4);
const news=tr?NEWS.map(([title,channelName],i)=>({title,channelName,link:'https://example.com/'+i,channel_logo_src:'',imageLink:'',pubDate:at(i).toISOString().slice(0,19)})):`<rss><channel>${NEWS.map(([t],i)=>`<item><title>${t}</title><link>https://example.com/${i}</link><pubDate>${at(i).toUTCString()}</pubDate></item>`).join('')}</channel></rss>`;
const days={};[1,.8,1.1,.6,.9,.4,.7].forEach((k,d)=>days[day(-d)]=Object.fromEntries([['Visual Studio Code',9400],['Microsoft Edge',6100],['Discord',2300],['Steam',1500],['Spotify',900],[X('Dosya Gezgini','File Explorer'),600]].map(([n,v])=>[n,Math.round(v*k)])));
const mail=[[X('Toplantı notları ve sonraki adımlar','Meeting notes and next steps'),'"Ece Demo" <e@example.com>',true,.6],[X('Kargonuz yola çıktı','Your order has shipped'),'"Market" <m@example.com>',true,2],[X('Proje taslağı hakkında','About the project draft'),'"Can Demo" <c@example.com>',false,5],[X('Haftalık bülten','Weekly newsletter'),'"News" <b@example.com>',false,26]].map(([subject,from,unread,h],i)=>({id:'m'+i,subject,from,thread:'m'+i,t:now-h*36e5,unread,preview:'…'}));
const clips=[[X('Toplantı 15:30, oda B-204','Meeting at 3:30 pm, room B-204'),1],['https://github.com/ryocs15/ryocs',4],[X('Alışveriş: süt, ekmek, kahve','Groceries: milk, bread, coffee'),12],['cargo build --release',30]].map(([m,k],i)=>({m,t:now-k*6e4,s:i===0}));
const G=2**30;
window.fetch=async(p,a)=>{const o=data=>({json:async()=>({status:'ok',data})}),b=p.split('?')[0];
 if(b==='/api/music')return o({id:'Spotify.exe',app:'Spotify',key:'k',title:'Northern Lights',artist:'Lumen Avenue',album:'Aurora',playing:true,position:83000,duration:214000,can:{play:true,pause:true,next:true,previous:true,seek:true,shuffle:true,repeat:true},shuffle:false,repeat:'off',cover:cover('#7b5ea7','#e58f9a')});
 if(b==='/api/mail')return o({unread:2,list:mail});
 if(b==='/api/system')return o({cpu:18,memory:{total:32*G,free:19*G},disks:[{name:'C:',total:1000*G,free:420*G},{name:'D:',total:2000*G,free:1300*G}],battery:null,uptime:2*86400+5*3600});
 if(b==='/api/screentime')return o({on:true,today:day(0),days});
 if(b==='/api/clipboard')return o({on:true,version:7,list:clips});
 if(b==='/api/news')return o(news);
 if(b==='/api/calendar')return o({items:EV,calendars:[{id:'primary',name:'Calendar',color:'#8fb996',writable:true}]});
 if(b==='/api/rates')return o({tcmb:`<Tarih_Date Tarih="${new Date(now-864e5).toLocaleDateString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric'})}">${[['USD',42.31],['EUR',48.95],['GBP',55.61]].map(([c,v])=>`<Currency CurrencyCode="${c}"><Unit>1</Unit><ForexBuying>${v}</ForexBuying><ForexSelling>${v+.08}</ForexSelling><BanknoteSelling>${v+.12}</BanknoteSelling></Currency>`).join('')}</Tarih_Date>`,gold:4071.2,silver:50.3});
 if(b==='/api/rates/ecb')return o({ecb:`<e><Cube><Cube time="${day(-1)}"><Cube currency="USD" rate="1.1563"/><Cube currency="GBP" rate="0.8811"/><Cube currency="JPY" rate="181.2"/></Cube></Cube></e>`,gold:4071.2,silver:50.3});
 if(b==='/api/weather'){const w=JSON.parse(JSON.stringify((await(await f0(p,a)).json()).data));w.city=X('İzmir','Seattle');w.region=X('','');w.utc_offset_seconds=-new Date().getTimezoneOffset()*60;w.hourly.is_day=w.hourly.time.map(t=>+t.slice(11,13)>=7&&+t.slice(11,13)<17?1:0);w.current.is_day=1;w.yesterday=15.4;w.daily.wind_gusts_10m_max=[24,31,45,22,18,20,38];w.air_quality={european_aqi:24,pm2_5:6.2,grass_pollen:14};return o(w)}
 if(b==='/api/notify')return o(null);
 return f0(p,a)};
const show=(open,closed)=>{s.closedCards=[...new Set([...(s.closedCards||[]).filter(k=>!open.includes(k)),...closed])]};
async function load(){R.applyCardSettings();R.applySettings();R.applyColumns();R.drawApps?.();R.drawTasks();R.drawNotes();R.calendarCache?.clear?.();
 await Promise.all([R.loadCalendar(true),R.fetchUpcoming(true),R.loadWeather(),R.loadNews(true),R.loadMail(true),R.loadRates(true),R.drawSystem(),R.applyClipboard(),R.pollScreenTime(),R.spotify('')]);
 await R.applyScreenTime?.();await R.drawSystem();R.drawPlan();R.drawFocusStats();R.sizeCards();await wait(700);R.sizeCards();
 for(const x of document.querySelectorAll('dialog[open]'))x.close();try{q('#toast').hidePopover()}catch{}}
const LOOK=n=>{const l=structuredClone(R.READY_LOOKS[n]);Object.assign(s,{style:l.style,background:l.background,clockStyle:l.clockStyle});S.theme=l.theme};
"""
MAIN = "s.cardMinHeights={plan:262};s.planEnd=15;show(['plan','spotify','hava'],['odak','kur','sistem','pano','mail','ekran']);"
SCENES = {
    'dashboard':MAIN+"LOOK(0);await load();",
    'dark':"S.theme='dark';s.background='stars';show(['mail','kur','sistem','pano'],['spotify','odak','hava','plan','ekran']);await load();",
    'search':MAIN+"S.theme='sand';s.background='waves';await load();const i=q('#search');i.focus();i.value=X('su','re');i.dispatchEvent(new Event('input',{bubbles:true}));await wait(400);",
    'settings':MAIN+"LOOK(3);await load();R.openSettings();R.settingsTab('gorunum');await wait(500);",
    'glass':MAIN+"LOOK(4);await load();",
    'weather':"S.theme='ice';s.background='aurora';show(['hava'],['spotify','odak','plan','kur','sistem','pano','mail','ekran']);s.cardWeights={hava:4};s.columnWidths={right:560};await load();",
    'screentime':"S.theme='midnight';s.background='fireflies';show(['ekran','odak'],['spotify','hava','plan','kur','pano','mail','sistem']);s.columnWidths={right:520};await load();",
}
for n in range(9):
    SCENES[f'look{n}'] = MAIN + f'LOOK({n});await load();'


def shot(job):
    folder, name, lang = job
    work = tempfile.mkdtemp(prefix='ryocs-pictures-')
    taken = os.path.join(work, 'taken.png')
    target = os.path.join(folder, name + ('-tr' if lang == 'tr' else '') + '.png')
    try:
        # an error covers the picture in red text instead of staying unseen
        h = run.page_html(COMMON + SCENES[name] + '\nawait wait(900);', lang).replace(
            "p.id='RESULT'", "p.id='RESULT';p.style.cssText=RT.fail.length?'position:fixed;inset:0;z-index:9;background:#fff;color:red;font-size:30px':'display:none'")
        i = h.index('<script')
        page = os.path.join(work, 'page.html')
        with open(page, 'w', encoding='utf-8') as f:
            f.write(h[:i] + CLOCK + h[i:])
        subprocess.run([run.EDGE, '--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', '--lang=' + ('tr-TR' if lang == 'tr' else 'en-US'),
                        '--user-data-dir=' + os.path.join(work, 'edge'), '--window-size=1600,900', '--virtual-time-budget=12000',
                        '--screenshot=' + taken, 'file:///' + page.replace('\\', '/')], capture_output=True, timeout=110, check=True)
        shutil.move(taken, target)  # fails when Edge took none: an old picture never passes for a new one
    finally:
        shutil.rmtree(work, ignore_errors=True)


if __name__ == '__main__':
    names = sys.argv[1:] or list(SCENES)
    looks = [f'look{n}' for n in range(9)]
    with tempfile.TemporaryDirectory() as single:  # the looks one by one are only parts of looks.png
        with ThreadPoolExecutor(6) as pool:
            list(pool.map(shot, [(single if n in looks else OUT, n, lang) for n in names for lang in ('en', 'tr')]))
        if set(looks) <= set(names):
            for end in ('', '-tr'):
                sheet = Image.new('RGB', (1600, 900), '#e9eaec')
                for n, look in enumerate(looks):
                    with Image.open(os.path.join(single, look + end + '.png')) as p:
                        sheet.paste(p.convert('RGB').resize((526, 296), Image.LANCZOS), (5 + n % 3 * 532, 3 + n // 3 * 299))
                sheet.save(os.path.join(OUT, 'looks' + end + '.png'))
    print(f'{len(names)} scenes in two languages: {OUT}')
