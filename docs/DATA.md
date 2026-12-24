# RYOCS data files

Everything RYOCS stores lives in `%APPDATA%\RYOCS`. Nothing is sent anywhere except to the services you connect yourself.

| File | What it holds |
|---|---|
| `data.json` | Your tasks, notes, settings and layout (below). Written by the app on every change. Encrypted (see below). |
| `config.json` | Weather city and the Google / Spotify / Microsoft (Outlook) keys you created. Plain JSON you can edit; only `client_secret` and the addresses of calendar links are stored encrypted. |
| `onbellek.json` | Cached for a fast start: calendar events, held notifications, the last weather (with the place), the last Spotify track, your name for the start screen. Encrypted. |
| `tokens.json` | Sign-in tokens for Google and Spotify, and under `posta` those of extra mail accounts by address (mail only; `tur`: `gmail` or `microsoft`), encrypted with Windows DPAPI (only your Windows account on this PC can read them; deleted by *Disconnect*). |
| `esitle.json` | OneDrive sync: on/off, folder, last synced fingerprint, the OneDrive password (`parola`, encrypted). |
| `pano.json` | Clipboard card: only the pinned items, `[{"m": "text", "t": ms}]`. Kept until you unpin or delete the item (closing the card keeps it); not synced. Encrypted. |
| `ekran.json` | Screen time card: seconds per program per day, `{"g": {"YYYY-MM-DD": {"msedge": 3600}}}`, the 30 newest days. Written only while the card is open; not synced. Encrypted. |
| `pencere.json` | Window: maximized or not, and the normal position and size (`maks`, `x`, `y`, `w`, `h`, screen pixels). |
| `yedekler\` | Backups (encrypted): `data-YYYY-MM-DD.json` (one per day, last 14), `data-geri-alma.json` (the state before the last restore or import), `data-onedrive.json` (the OneDrive copy that lost a sync conflict). |
| `hata.log` | Error log (over 1 MB the old one becomes `hata.old`). |
| `ryocs.png` | Notification icon. |
| `*.bozuk.json` | A file that did not open, kept aside under its own name with this ending. |

Files are written to a temporary file, flushed to disk and then renamed, so neither a crash nor a power cut can leave half a file.

## Encryption (since 1.1)

- `data.json`, the backups, `onbellek.json` and `client_secret` in `config.json` are encrypted with Windows DPAPI: `RYOCS-DPAPI1:` followed by base64. Only your Windows account on this PC can open them; you can no longer read them with Notepad.
- A plain file from an older version is still read and is encrypted at the next start. Version 1.0.7 and older cannot open the encrypted files (they show "corrupt" and do not overwrite them).
- **After a Windows reinstall, an administrator password reset, or on another PC the encrypted files and backups cannot be opened.** *Settings → Data → Export* writes a plain JSON copy for exactly that case; keep it somewhere safe.
- OneDrive copy (`<OneDrive>\RYOCS\data.json`): plain JSON unless you set a password in *Settings → Data → Password…*. With a password it is `RYOCS-PAROLA1:` + base64(salt 16 · nonce 12 · tag 16 · ciphertext): AES-256-GCM with a key from PBKDF2-HMAC-SHA256 (310 000 rounds), all from Windows CNG. Every computer needs the same password; the sync fingerprint is taken over the plain JSON.

## data.json

Format version: `surum` (currently **1**). A save without `surum` is format 0 (versions up to 0.4). The app upgrades older saves when it opens them (`normal()` in `src/ui/ts/state.ts`) and never removes fields it does not know, so a save from a newer version is not damaged by an older one.

| Field | Type | Meaning |
|---|---|---|
| `surum` | number | Format version. |
| `tema` | string | Theme: `""` (light), `"dark"`, another theme name, `"auto"` (follows Windows) or `"gunes"` (follows sunrise and sunset). |
| `todos` | array | Tasks: `{t, d, due, p, tek, ayGun, snoozedFrom, n, alt, plan}`. `plan`: when the task is planned on the My day card, `{start, minutes, done}` (`start` local time like `due`, 5 to 720 minutes, `done` only for a repeating task finished in that plan). `snoozedFrom`: the regular time of a repeating task that is snoozed (same format as `due`). `t` text · `d` done · `due` local time `YYYY-MM-DDTHH:MM` · `p` priority 1 or 2 · `tek` repeat: `gun`, `isgunu`, `hafta`, `ay` or `g:1,3,5` (weekdays, 0 = Sunday) · `ayGun` the day of the month of a monthly task (so 31 January → 28 February → 31 March) · `n` reminder already shown · `alt` subtasks `[{t, d}]` (at most 30). |
| `aliskanlik` | array | Habits: `{ad, g}`, `g` = `{"YYYY-MM-DD": 1}` for ticked days. |
| `notlar`, `aktifNot` | array, number | Notes `{ad, metin, t}` (`t` last edit, ms) and the open note's index. Format 0 had a single `notes` string. |
| `links` | array | Quick links `{a, u}` (name, address). |
| `uygulamalar` | array | Apps and games `{ad, yol, simge, n, son}`: name, path or `steam://` link, icon (PNG data URL), times opened, last opened (ms). |
| `alarmlar` | array | Alarms `{s, ad, tekrar, acik}`: time `HH:MM`, name, every day, on (missing: on; a one-time alarm turns itself off after it rings). |
| `haberKayit` | array | Stories saved for later `{l, b, k, t}`: link, title, source, when saved (ms). Newest first, at most 50. |
| `sayimlar` | array | Countdowns `{ad, t}` (`t` = `YYYY-MM-DD`). |
| `odak`, `biten` | object | Per day (`YYYY-MM-DD`): finished focus rounds and completed tasks. Kept for 90 days. |
| `odakLog` | array | Finished work rounds `{g, dk, ne}`: day, minutes, the "working on" note (if any). Kept for 90 days. |
| `havaUyari`, `havaAksam`, `ozet`, `haftaOzet` | string | Day of the last weather alert, evening weather note, morning summary and weekly summary. |
| `ayar` | object | Settings (below). |

### ayar (settings)

Missing keys mean the default.

| Key | Meaning |
|---|---|
| `ad`, `foto`, `pin` | Your name, profile picture (data URL), PIN lock `{tuz, oz}` (salted SHA-256, not the PIN itself). |
| `dil` | Language `"tr"` / `"en"` / `"pl"` / `"es"`; missing = follows Windows. |
| `cam`, `anim`, `arka`, `vurgu`, `temaGunduz`, `temaGece` | Glass style (still written next to `style`, so that an older RYOCS shows it; read only when there is no `style`), animations, background animation (`yok` none, missing = light, `kabarcik`, `serit`, `aurora`, `geometri`, `dalga`, `yildiz`, `bokeh`, `lav`, `kar`, `ates`, `rastgele` random, `picture` your own picture), accent colour, day / night themes for the automatic switch. |
| `ownThemes` | Your own themes `[{id, name, color, dark, tint, brightness}]`, at most 10: `id` is `own-` plus 1 to 12 of `a-z0-9` (used as the theme, day and night theme), `color` `#rrggbb`, `dark` true / false, `tint` and `brightness` whole numbers 0 to 100 (defaults 33 and 50). Checked on every load; a bad entry is dropped. |
| `style` | Style: `soft` / `flat` / `line` / `glass` / `paper` / `terminal` / `comic`. Missing: Glass when `cam` is on and the theme is light, else Soft. |
| `textSize`, `corners`, `spacing` | Fine-tuning: `small` / `large`; `sharp` / `round`; `tight` / `airy`. Missing = normal. |
| `cardColors` | Cards with a colour of their own `{card: "#rrggbb"}`. |
| `looks` | Your own looks, at most 10: `[{name, style, theme, dayTheme, nightTheme, accent, background, clockStyle, corners, spacing, cardColors}]`. Themes, `background` and `clockStyle` are saved in the words of `tema`, `arka` and `saatModel`. A missing value leaves what is in use; `none` (accent) and `normal` (corners, spacing) are the defaults. Checked on every load: a damaged value is dropped; what a newer version added stays, but is not used. |
| `uygBoyut`, `notYazi` | App icon size and note font size (`kucuk` / `""` / `buyuk`). |
| `yerlesim` | Card columns `{sol, orta, sag}` (lists of card names). |
| `kartYuk` | Card height: `icerik` = fit the content; missing = fill the free space. |
| `kartBoy`, `kartMin`, `sutunEn`, `yanOran` | Card size weights, minimum heights (px), side column widths (px), side-by-side ratios. |
| `kartKapali`, `kartBilinen`, `kartGizle` | Closed cards, cards the save already knows (a newer card starts closed), hidden parts per card. |
| `yerYedek` | Saved layouts `[{ad, t, v}]`, at most 10 and the automatic copy of the previous one. |
| `saatModel`, `saniye`, `saat2`, `saatBicim` | Clock dial, second hand, second clock time zone (`""` = off), time format `h24` / `h12` (missing = the system's habit). |
| `gorunum`, `etk`, `etkDk`, `gizliTakvim`, `stil`, `haftaBasi`, `tatil` | Calendar view (`ay` / `hafta`), event notifications, minutes before the event (`5` / `10` / `15` / `30`, missing = 10), hidden calendars, colour and icon per event type or event, first day of the week (`pzt` / `paz`), public holidays (country key such as `turkish`, `usa`, or `yok` = off). |
| `bitenGizle` | Hide completed tasks. |
| `havaGun`, `havaUyari`, `havaAksam`, `yerUlke`, `sehirler`, `birim` | Weather: 3-day view, morning alert, evening note about tomorrow (missing = on), the country last picked in the place lists, extra cities `[{ad, bolge, lat, lon}]` (older saves: plain names), units `c` / `f` (missing = °F in the US). |
| `haberKat`, `haberKelime`, `haberGizli` | News category, hidden words, hidden sources. |
| `kurAlarm`, `kurCevir` | Rate alerts by currency code `{"USD": {y, v, b, u}}`: `y` direction (`>` / `<`), `v` target, `b` home currency it was set in, `u` unit (gold and silver: `gram` / `ons`); removed after it fires. Converter open. |
| `mailHesap`, `mailRenk`, `mailBildir`, `mailSayi` | Mail: the address shown (missing = all), colour per address, notification for new mail (missing = on), emails per account (5 to 50, missing = 15). |
| `ekranGizli`, `ekranSinir`, `ekranToplam`, `ekranAd` | Screen time: hidden programs, daily limit per program (minutes), total daily limit (minutes), your own names for programs. |
| `kurTaban`, `kurListe`, `kurTur`, `altinBirim`, `gumus`, `kurDegisim` | Currency card: home currency (ISO code; missing = from the Windows country, e.g. TRY in Turkey, EUR in Germany, else USD; TRY uses TCMB, any other ECB), codes to show (comma separated; missing = USD, EUR or the two of USD/EUR/GBP that are not home), rate type `''` selling / `al` buying / `ef` banknote (TRY only), gold unit `gram` / `ons` (missing = ounce in US, GB, CA, AU, else gram), silver row, change since the previous day (missing = on). Codes the central bank feed lacks (e.g. PLN) are cross rates from open.er-api.com. |
| `otherPlayers` | Music card: show other players than Spotify (missing = yes without a Spotify connection, no with one). |
| `planStart`, `planEnd`, `planTip` | My day: the hours between which free time is counted (missing = 8 and 22), the one-time message about the card was shown. |
| `calisma`, `mola`, `uzunMola`, `uzunAralik`, `hedef`, `odakOto`, `rahatsiz`, `calismaAd`, `molaAd`, `odakNe` | Focus: work and break minutes, long break minutes (missing = 15, 0 = off), a long break after this many rounds (missing = 4), daily goal, auto start, do not disturb, own labels, "working on" note. |
| `ozet`, `haftaOzet`, `gelistirici`, `tepsiBilgi`, `tur` | Morning summary on/off, weekly summary (missing = on), developer tools shown, "running in the tray" notice already shown, first-run tips already shown. |
| `kisayol` | Global show / hide shortcut: index in the list (0 Win+Ctrl+R, 1 Win+Alt+Y, 2 Ctrl+Alt+Shift+R, 3 Ctrl+Alt+Space) or `yok` = off. |

## Stored names and the names in the code

Files keep the names above, so every version can read them. The page uses English names and translates in one place, `src/ui/ts/stored.ts`, after `GET /api/state` and before `POST /api/state`; import, export, backups and OneDrive copies stay in the stored names. Each pair below is *stored* = *in the code*. Names that are not listed are the same in both, and unknown fields and words are kept as they are.

| Where | Fields |
|---|---|
| top level | `surum` = `version` · `notlar` = `noteList` · `aktifNot` = `activeNote` · `uygulamalar` = `apps` · `aliskanlik` = `habits` · `haberKayit` = `savedNews` · `ayar` = `settings` · `odak` = `focusDays` · `biten` = `doneDays` · `odakLog` = `focusLog` · `alarmlar` = `alarms` · `sayimlar` = `countdowns` · `tema` = `theme` · `ozet` = `summaryDay` · `haftaOzet` = `weekSummaryDay` · `havaUyari` = `weatherAlertDay` · `havaAksam` = `eveningWeatherDay` |
| `ayar` (settings) | `ad` = `name` · `foto` = `photo` · `dil` = `language` · `tur` = `tipsShown` · `saatBicim` = `timeFormat` · `saat2` = `secondClock` · `saatModel` = `clockStyle` · `saniye` = `secondHand` · `temaGunduz` = `dayTheme` · `temaGece` = `nightTheme` · `vurgu` = `accent` · `arka` = `background` · `cam` = `glass` · `anim` = `animations` · `gorunum` = `calendarView` · `kartKapali` = `closedCards` · `kartBilinen` = `knownCards` · `kartGizle` = `hiddenParts` · `kartYuk` = `cardHeight` · `kartBoy` = `cardWeights` · `kartMin` = `cardMinHeights` · `sutunEn` = `columnWidths` · `yanOran` = `sideRatios` · `yerlesim` = `layout` · `yerYedek` = `layoutBackups` · `uygBoyut` = `appSize` · `sehirler` = `cities` · `yerUlke` = `placeCountry` · `birim` = `units` · `havaGun` = `threeDayWeather` · `haftaBasi` = `weekStart` · `tatil` = `holidays` · `gizliTakvim` = `hiddenCalendars` · `etk` = `eventNotices` · `etkDk` = `eventNoticeMinutes` · `havaUyari` = `weatherAlert` · `havaAksam` = `eveningWeather` · `ozet` = `morningSummary` · `haftaOzet` = `weekSummary` · `rahatsiz` = `doNotDisturb` · `stil` = `eventStyles` · `mailHesap` = `mailAccount` · `mailRenk` = `mailColors` · `mailBildir` = `mailNotices` · `mailSayi` = `mailCount` · `ekranGizli` = `hiddenPrograms` · `ekranToplam` = `screenTimeLimit` · `ekranSinir` = `programLimits` · `ekranAd` = `programNames` · `kurAlarm` = `rateAlarms` · `kurCevir` = `converterOpen` · `kurListe` = `currencies` · `kurTaban` = `homeCurrency` · `kurTur` = `rateType` · `kurDegisim` = `rateChange` · `altinBirim` = `goldUnit` · `gumus` = `silverRow` · `haberGizli` = `hiddenSources` · `haberKat` = `newsCategory` · `haberKelime` = `hiddenWords` · `bitenGizle` = `hideDone` · `odakNe` = `focusTask` · `calisma` = `workMinutes` · `mola` = `breakMinutes` · `calismaAd` = `workLabel` · `molaAd` = `breakLabel` · `odakOto` = `focusAuto` · `uzunMola` = `longBreak` · `uzunAralik` = `longBreakEvery` · `hedef` = `dailyGoal` · `notYazi` = `noteSize` · `gelistirici` = `developer` · `kisayol` = `shortcut` · `tepsiBilgi` = `trayNoticeShown` |
| `pin` | `tuz` = `salt` · `oz` = `hash` |
| `yerlesim`, `sutunEn` (also inside a saved layout) | `sol` = `left` · `orta` = `middle` · `sag` = `right` |
| `stil` | `tur` = `byKind` · `ev` = `byEvent` |
| a task | `tek` = `repeat` · `ayGun` = `monthDay` · `alt` = `subtasks` · `t` = `text` · `d` = `done` · `p` = `priority` · `n` = `reminded` |
| a subtask | `t` = `text` · `d` = `done` |
| a note | `ad` = `name` · `metin` = `text` |
| a quick link | `a` = `name` · `u` = `url` |
| an app | `ad` = `name` · `yol` = `path` · `simge` = `icon` · `n` = `opens` · `son` = `lastOpened` |
| a habit | `ad` = `name` · `g` = `days` |
| an alarm | `s` = `time` · `ad` = `name` · `tekrar` = `daily` · `acik` = `on` |
| a countdown | `ad` = `name` · `t` = `date` |
| a finished round (`odakLog`) | `g` = `day` · `dk` = `minutes` · `ne` = `task` |
| a saved story (`haberKayit`) | `l` = `link` · `b` = `title` · `k` = `source` |
| a saved layout (`yerYedek`) | `ad` = `name` |
| an event style | `ad` = `name` · `c` = `color` · `i` = `icon` |
| a currency alert (`kurAlarm`) | `y` = `when` · `b` = `base` · `u` = `unit` |
| a place (`sehirler`, also `konum` in config.json) | `ad` = `name` · `bolge` = `region` |
| `onbellek.json` | `ileri` = `upcoming` · `tCache` = `calendarReplies` · `bekleyen` = `heldNotices` · `hava` = `weather` · `sp` = `track` · `ad` = `name` |

| Field | Words |
|---|---|
| `tek` | `gun` = `day` · `isgunu` = `workday` · `hafta` = `week` · `ay` = `month` |
| `gorunum` | `ay` = `month` · `hafta` = `week` |
| `haftaBasi` | `pzt` = `monday` · `paz` = `sunday` |
| `tatil` | `yok` = `off` |
| `uygBoyut`, `notYazi` | `kucuk` = `small` · `buyuk` = `large` |
| `kartYuk` | `icerik` = `content` |
| `kurTur` | `al` = `buying` · `ef` = `banknote` |
| `altinBirim`, `u` of a currency alert | `ons` = `ounce` |
| `kisayol` | `yok` = `off` |
| `arka` | `yok` = `none` · `isik` = `light` · `kabarcik` = `bubbles` · `serit` = `ribbon` · `geometri` = `geometry` · `dalga` = `waves` · `yildiz` = `stars` · `lav` = `lava` · `kar` = `snow` · `ates` = `fireflies` · `rastgele` = `random` · `picture` = `picture` |
| `saatModel` | `sade` = `plain` · `cizgi` = `ticks` · `nokta` = `dots` · `rakam` = `numbers` · `klasik` = `classic` · `dort` = `fourNumbers` · `romen` = `roman` · `romenDort` = `romanFour` · `dijital` = `digital` · `krom` = `chrome` · `gece` = `night` · `ahsap` = `wood` · `cicek` = `flower` · `istasyon` = `station` · `cam` = `glass` · `gumus` = `silver` |
| `tema`, `temaGunduz`, `temaGece` | `kum` = `sand` · `buz` = `ice` · `adacayi` = `sage` · `lavanta` = `lavender` · `gul` = `rose` · `nane` = `mint` · `seftali` = `peach` · `kontrast` = `contrast` · `gece` = `midnight` · `orman` = `forest` · `kahve` = `coffee` · `grafit` = `graphite` · `okyanus` = `ocean` · `erik` = `plum` · `gunes` = `sun` |

The same in both on purpose: card names (`saat`, `takvim`, …) and the names of a card's parts (`kartGizle`), because they are also keys and marks in the page; news categories (`sondakika`, `gundem`, …), which the server sends on; event kinds (`onemli`, `diger`, …), which are also in Google Calendar; keys that are data (days, addresses, programs, currencies, event ids).

Browser storage: the keys stay too; `STORAGE` in `src/ui/ts/boot.ts` lists them with their names in the code. What is inside them is not renamed; a theme, the last random background, the open settings tab (`genel`, `kartlar`, …), the focus round and the cached rates are written there in the stored words. `ownTheme` holds the 7 colours of the own theme in use (`{id, k, r}`, `r` as `#rrggbb`), so the first paint is right; it is checked when read and removed when another theme is in use. `look` holds the style and the fine-tuning (`{style, textSize, corners, spacing}`) for the same reason.

The background picture is not in `data.json`, its backups or the OneDrive copy; only the choice (`arka`: `picture`) is. The picture stays on this PC in the web view's own database (IndexedDB `ryocs`, store `picture`, key `background`) as `{blob, dark, light}`: a JPEG of at most 2560 px, not encrypted, and the colours of its darkest and lightest area. Without it the Light pattern shows.

## config.json

```json
{
  "sehir": "Köyceğiz",
  "konum": { "ad": "Köyceğiz", "bolge": "Muğla", "lat": 36.97, "lon": 28.68 },
  "google": { "client_id": "…apps.googleusercontent.com", "client_secret": "…" },
  "spotify": { "client_id": "…", "client_secret": "" }
}
```

`konum` is the place chosen in the city picker (several towns can share a name). Older configs have only `sehir`; the first match for that name is used.

Forgot the PIN: exit RYOCS, add `"pinReset": true,` after the first `{` and start RYOCS again. The PIN is removed from `data.json` and the line goes away.

`calendar_links`: calendars shown from a link, `[{id, name, color, url}]`, at most 5; `url` is encrypted (`RYOCS-DPAPI1:`). A missing list means none.

## Look files

*Save as a file* in the menu of one of your looks writes `RYOCS look - <name>.json` to Downloads: `{"ryocsLook": 1, "look": {…}, "themes": […]}`. `look` is one entry of `looks`, without a picture of your own; `themes` are the own themes it uses, as in `ownThemes`. Nothing else is in it. A file over 64 KB, or one made by a newer RYOCS (a higher `ryocsLook`), is not opened.

## Per-computer settings (browser storage, not in data.json)

Small conveniences kept by the app's web view (plain, not synced): last settings tab, read news, cached rates / news / site icons and the last sunrise and sunset times (start screen), the free timer, the focus round, the clipboard pause, the last version the update notice was shown for. Calendar events, held notifications, the weather with its place, the last track and your name are no longer kept here (they moved to `onbellek.json`; older entries are moved once and removed). Uninstalling RYOCS deletes this storage.
