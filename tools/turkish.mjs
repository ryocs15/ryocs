// Lists what is still Turkish in the repo: lines with a Turkish letter or a word from WORDS, and such file names. Exit 1 if there are any.
// Run: node tools/turkish.mjs
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.join(import.meta.dirname, '..');
// Turkish on purpose (docs: dictionaries, place and news outlet names, the stored names, old changelog entries quoting the app) or not written by us
const ALLOWED = [
  /^src\/(dil|lang)\//, /^data\//, /^CHANGELOG\.md$/, /^docs\/DATA\.md$/, /^src\/ui\/ts\/stored\.ts$/, /^tests\/fixtures\//,
  /^src\/ui\.gen\.html$/, /^(package-lock\.json|Cargo\.lock)$/, /^tools\/turkish\.mjs$/,
];
// parts of a line that are Turkish on purpose: the installer's Turkish messages; texts in tests (test data and expected Turkish texts)
const ALLOWED_PARTS = [
  [/\.iss$/, /^tr\.(?=\w+=).*$/],
  [/^tests\//, /'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`/g],
];
const LETTERS = /[çğıöşüÇĞİÖŞÜ]/;
// whole words (parts of a camelCase or snake_case name count); left out: words that are also English (son, at, on, not, ad, ara, sure, tek, dun)
const WORDS = new Set(
  `acik acilis adet adlar alarmlar aliskanlik anahtar animasyon arka aylik ayar ayarlar ayarla aygun baglan baslat baslik bekle
  bekleyen beklenen bildir bilgi birim biten bitti bolge bos bugun buyuk calis calisma cevir ceviri ciz cizgi coz denetle deger degerler
  dene degistir diger dil diller dizi dogru dosya dugme durum duzen ekle ekran eksik eposta esitle eski etiket etkinlik fazla geri getir
  gizle gizli gorev gorevler gorunum goster govde gunes gunler guncelle haber hafta hata hatalar hava hepsi hesap iki ilerle izin kalan
  kalip kanal kapali kapat kapandi karsilastir kart kartlar kaydet kaynak kayit kelime kimlik klasor kok konum kopya kur kurulum kucuk
  liste metin mesaj mola nesne notlar odak oku okunmamis onay onbellek onceki ozet pano parola pencere posta renk saat sayfa sayac
  satir sehir sekme sil silme simdi simge sinir sirala sonra sonraki sonuc soru surum takvim tamam tarih tekrar tema temizle tepsi tost tur
  ulke uyari uygulama uygula uzak varsayilan veri yap yardim yaz yazi yedek yeni yenile yerel yerler yerlesim yok yol yukle yuk`.split(/\s+/),
);
const turkish = (s) => LETTERS.test(s) || (s.match(/[A-Z]?[a-z]+|[A-Z]+/g) || []).some((w) => WORDS.has(w.toLowerCase()));

let total = 0;
const counts = [];
for (const f of execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean)) {
  if (ALLOWED.some((r) => r.test(f)) || !fs.existsSync(path.join(root, f))) continue;
  const found = turkish(f) ? [`${f}: file name`] : [];
  const text = fs.readFileSync(path.join(root, f), 'utf8');
  if (!text.includes('\0')) // not a binary file
    text.split(/\r?\n/).forEach((line, i) => {
      let rest = line;
      for (const [file, part] of ALLOWED_PARTS) if (file.test(f)) rest = rest.replace(part, '');
      if (turkish(rest)) found.push(`${f}:${i + 1}: ${line.trim().slice(0, 160)}`);
    });
  for (const l of found) console.log(l);
  if (found.length) counts.push([found.length, f]);
  total += found.length;
}
for (const [n, f] of counts.sort((a, b) => b[0] - a[0])) console.log(String(n).padStart(6), f);
console.log(`${total} lines in ${counts.length} files`);
process.exit(total ? 1 : 0);
