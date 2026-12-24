// Fails when a line, a comment, a name or a file name is Turkish where it should be English. Run: node tools/turkish.mjs
// It looks for Turkish letters and for the words in WORDS (the repo's old Turkish names). shortcut: it does not know Turkish, so a new word without
// Turkish letters that is not in WORDS passes; so does anything inside a part allowed below. Add a word to WORDS when one slips through.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.join(import.meta.dirname, '..');

// whole files that are Turkish on purpose
const FILES = [
  [/^src\/lang\//, 'the translations of the app'],
  [/^data\/places\.tsv$/, 'place names'],
  [/^src\/ui\/ts\/stored\.ts$/, 'the table of the names in saved files'],
  [/^docs\/DATA\.md$/, 'describes the saved files: their names next to the names in the code'],
  [/^tests\/fixtures\//, 'saved files of older versions, as they are'],
  [/^CHANGELOG\.md$/, 'history; quotes old texts of the app'],
  [/^src\/ui\.gen\.html$/, 'built from src/ui, which is checked'],
  [/^(package-lock\.json|Cargo\.lock|assets\/fonts\/OFL\.txt|\.gitignore|tools\/turkish\.mjs)$/, 'not our text, names of local files, this list'],
];

const STRING = /'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`/g;
const REGEX = /(?<=[(,=:|&?!]\s*)\/(?![/*])(?:\\.|\[(?:\\.|[^\]\\])*\]|[^/\\[])+\/[a-z]*/g;
const CARDS = 'saat|takvim|uygulamalar|gorevler|notlar|haber|hava|odak|kur|sistem|ekran|pano';
// other words the saved data holds and the page uses as they are: settings tabs, parts of cards, news categories, event kinds, focus rounds
const SAVED = `${CARDS}|profil|gorunum|kartlar|bildirim|bolge|genel|hesaplar|gizlilik|veri|liste|kaynak|hafta|sayac|diger|sondakika|gundem|calisma|mola|gorsel|sira|tatil`;
// parts of a line that are Turkish on purpose: [files, part, reason]
const PARTS = [
  [/./, /\b(hata\.(log|old)|(pano|ekran|onbellek|esitle|pencere|ekran\.bozuk)\.json|data-geri-alma)\b/g, 'names of saved files'],
  [/./, /Köyceğiz|Muğla|Şırnak|Yeşilova|Türkiye| İlçesi|Türkçe/g, 'names of places and of the language'],
  [/./, /SIL Open Font License/g, 'a license'],
  [/./, /CNN Türk|TRT Haber|Sözcü|Habertürk|En Son Haber|https:\/\/www\.[\w./-]+/g, 'news outlets'],
  [/^src\/ui\/(ts|styles)\//, new RegExp(`(['"])(haber:|${SAVED})\\1|data-card=(${CARDS})\\]|^\\s+(${SAVED})(?=:)|{ calisma: 25, mola: 5 }|, tatil: '🎉'|\\?\\.haber\\b`, 'g'), 'card names and other saved words'],
  [/^src\/ui\/index\.html$/, new RegExp(`data-(card|b)="(${SAVED})"|Dil / Language|uygulama yeniden yüklenir / the app reloads`, 'g'), 'card names, settings tabs; the two-language row of the language setting'],
  [/^src\/ui\/ts\/boot\.ts$/, /^  (\w+|old): ('\w*'|\['ileri'.*\]),|stored: '\w+'/, 'names in the browser storage and saved theme names'],
  [/^src\/ui\/ts\/(focus|cards|settings|load|calendar)\.ts$/, /\b(kalan|bitis|uzun)\b/g, 'fields of the focus round in the browser storage'],
  [/^src\/ui\/ts\/currency\.ts$/, /\b(tarih|dun)\b|'Tarih'/g, 'fields of the rates in the browser storage; the central bank\'s XML'],
  [/^src\/ui\/ts\/(taskdates|news|search)\.ts$/, STRING, 'Turkish words the app looks for in tasks, news and searches'],
  [/^src\/ui\/ts\/(taskdates|news|search)\.ts$/, REGEX, 'the same'],
  [/^src\/ui\/ts\/search\.ts$/, /^\s+[çğıöşü](?=: )|^\s+\/\[ç.*\/g,$/, 'letters a search takes as the same'],
  [/^src\/ui\/ts\/news\.ts$/, /İ→i, I→ı/, 'the same'],
  [/^src\/main\.rs$/, /'İ' \| 'I' \| 'ı'|İstanbul/g, 'Turkish letters in the search of places'],
  [/^installer\/.*\.iss$/, /^tr\.(?=\w+=).*$|"(masaustu|baslat)"/g, 'Turkish messages; names Windows keeps for an installed RYOCS'],
  [/^docs\/index\.html$/, / data-tr(-\w+)?="[^"]*"|^const TR=.*|localStorage\.dil\b|Language \/ Dil/g, 'Turkish texts of the page; its saved language'],
  [/^tools\/translations\.py$/, STRING, 'texts of the language setting'],
  [/^tools\/pictures\.py$/, STRING, 'demo texts of the Turkish pictures, card names'],
  // test data, expected Turkish texts, saved names; the description of a check is not allowed (its first string is put back below)
  [/^tests\//, STRING, 'test data and expected texts'],
  [/^tests\//, REGEX, 'expected texts'],
  [/^tests\/ui\/english\.test\.ts$/, /^  \/\[ç.*\/;$/, 'the Turkish it looks for'],
  [/^tests\/.*\.ts$/, /\.\w+\b|\b\w+(?=: (?!any|string|number|boolean))/g, 'fields of saved data'],
];
const LETTERS = /[çğıöşüÇĞİÖŞÜ]/;
// whole words (parts of a camelCase or snake_case name count); left out: words that are also English or too short (son, at, on, not, ad, ara, sure, tek, dun)
const WORDS = new Set(
  `acik acilan acilis adet adim adlar adres adsiz ahsap akis aksam aktar aktif alanlar aliskanlik alinan alarmlar anahtar anahtari animasyon animasyonlar
  aralik arka arsiv ayar ayarla ayarlar aygun ayir aylik ayni bagla baglan bagli bak basla basladi baslangic baslat baslik bekle beklenen bekleyen belirtec
  bellek betik bicimi bildir bildirim bildirimler bilgi bilinmeyen birim biten bitir bitti bolge bos bosluk boyut boyutla bozuk bugun bul bulunan bulundu
  bulut buyuk buyut cagri calis calisma calistir cevap cevir ceviri cihaz cihazlar cikti cipler ciz cizgi coz cubuk dakika damla deger degerler degis degisti
  degistir dene denetle deprem detay dizi diger dil diller disa dogru dogrula dogrulama doldur dosya dosyalar dosyasi dugme dunya duraklat durdu durdur durum
  durumu dusuk duz duzen duzenle ekle ekler ekli ekran eksik elle eposta ertele esit esitle esitleme eski etiket etkinlik etkinlikler eylem fazla gece gecen
  gecerli gecici gecis gecmis gelen gelistirici genis gerek gerekli geri getir giden girdi gizle gizlendi gizli gonder gorev gorevler gorsel gorulen gorunen
  gorunum gorunur goster govde grup gruplar gumus guncel guncelle guncelleme gunler gunluk haber haberler hafta harf harita hata hatalar hatirlat hava hazir
  hedef hepsi hesap hesapla hesaplar icerik icinde ikon iki ilce ilerle ilk imza indir indirilenler iptal ipucu isaretle isaretli islem istek izgara izin
  izinli izinsiz kacan kadar kalan kaldir kalip kalite kanal kapali kapan kapandi kapat karar kare karsilastir kart kartlar kaydet kaydi kaydir kaynak kayit
  kayitli kelime kelimeler kenar kendi kilit kilitle kimden kimlik kisa kisayol kisayollar klasor klasoru kod kodlar kok kolon komut komutlar konu konum kopya
  koyu kucuk kullan kur kurulum kutu kutusu liste listesi maden merkez mesaj mesgul metin mola nesne nokta notlar odak oge ogeler oku okundu okunmamis olay
  onay onbellek onceki oncelik onek ornek ortak ozel ozet pano parca parcali parola pencere planla posta rahatsiz rastgele renk saat saatler saatlik sabit
  sabitle sablon sahip sakla saniye satir satirlar sayac sayfa sayfasi sayi sayim secenek secili secim sehir sekme selam serit sessiz sifir sifirla sifre
  sifrele sikisik sil silinen silme simdi simge simgeler sinif sinir sira sirala sirada siradaki sirali solma sonra sonraki sonsuz sonuc sorgu soru
  sozdizimi surec surucu suruk surukle surum sutun taban takvim tamam tara tarih tasi tasma tatil taze tazele tehlike tekrar tema temalar temel temizle tepsi
  tercih tiklama toplam topla tost tuz tur ulke ulkeler uyar uyari uyarildi uygula uygulama uygulamalar uygun uyku uzak uzanti uzun varsayilan veri veriler
  vurgu vurulan yagis yagmur yalniz yanit yap yardim yarin yatay yaz yazi yedek yedekler yeni yenile yerel yerler yerlesim yok yol yollar yonetici yukari
  yukle yukseklik yumusak yuzde zaman zamanli zincir zorla zorunlu`.split(/\s+/),
);
const turkish = (s) => LETTERS.test(s) || (s.match(/[A-Z]?[a-z]+|[A-Z]+/g) || []).some((w) => WORDS.has(w.toLowerCase()));

let total = 0;
for (const f of execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean)) {
  if (FILES.some(([r]) => r.test(f)) || !fs.existsSync(path.join(root, f))) continue;
  const found = turkish(f) ? [`${f}: file name`] : [];
  const text = fs.readFileSync(path.join(root, f), 'utf8');
  if (!text.includes('\0')) {
    const lines = text.split(/\r?\n/);
    // main.rs: the table of stored names, and the strings of its tests (test data)
    const stored = f === 'src/main.rs' ? [lines.indexOf('mod stored {'), lines.findIndex((l, i) => l === '}' && lines[i + 1] === '' && i > lines.indexOf('mod stored {'))] : [1, 0];
    const tests = f === 'src/main.rs' ? lines.indexOf('mod tests {') : Infinity;
    lines.forEach((line, i) => {
      if (i >= stored[0] && i <= stored[1]) return;
      let rest = line;
      const label = /^tests\/ui\//.test(f) && (/\b(?:equal|truthy)\($/.test(lines[i - 1]) ? 'equal(' + line.trim() : line).match(/\b(?:equal|truthy)\('((?:\\.|[^'\\])*)'/)?.[1];
      if (i > tests) rest = rest.replace(/r#".*?"#/g, '').replace(STRING, '');
      for (const [file, part] of PARTS) if (file.test(f)) rest = rest.replace(part, '');
      if (turkish(rest) || (label && turkish(label))) found.push(`${f}:${i + 1}: ${line.trim().slice(0, 160)}`);
    });
  }
  for (const l of found) console.log(l);
  total += found.length;
}
console.log(total ? `${total} lines are Turkish (allowed parts: tools/turkish.mjs)` : 'turkish: none found');
process.exit(total ? 1 : 0);
