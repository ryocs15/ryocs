#![windows_subsystem = "windows"]
// RYOCS personal dashboard: local HTTP server (API + OAuth callback) + the WebView2 window that shows it.
use serde_json::{json, Value};
use std::collections::HashMap;
use std::io::Read;
use std::sync::{Arc, LazyLock, Mutex};
use std::time::{Duration, SystemTime, UNIX_EPOCH};
use std::{fs, path::PathBuf, thread};
use tiny_http::{Header, Method, Request, Response, Server};

mod accounts;
mod clipboard;
mod links;
mod media;
mod screentime;
mod sync;
use accounts::*;
use clipboard::*;
use links::*;
use media::*;
use screentime::*;
use sync::*;

const ADDR: &str = "127.0.0.1:8765";
const ORIGIN: &str = "http://127.0.0.1:8765";
const AUMID: &str = "RYOCS";

/// Names in the files on users' PCs (docs/DATA.md) and in Google Calendar. Never change a value: an older version, another PC
/// and a later version read the same files. The page has its own list: src/ui/ts/stored.ts.
mod stored {
    pub const DPAPI_PREFIX: &str = "RYOCS-DPAPI1:";
    pub const PASSWORD_PREFIX: &str = "RYOCS-PAROLA1:";
    /// Argument in the startup entry that starts RYOCS in the tray.
    pub const START_HIDDEN: &str = "--gizli";
    /// data.json ayar.haberKat, also the name Bundle and the page's cache use.
    pub const NEWS_CATEGORIES: [&str; 24] = ["sondakika", "gundem", "bilim", "finans", "yasam", "spor", "en_top", "en_world", "en_business", "en_tech", "en_science", "en_sport",
        "es_top", "es_world", "es_business", "es_tech", "es_science", "es_sport", "pl_top", "pl_world", "pl_business", "pl_tech", "pl_science", "pl_sport"];
    pub const NEWS_BREAKING: &str = "sondakika";
    pub const NEWS_DEFAULT: &str = "gundem";
    pub mod file {
        pub const DATA: &str = "data.json";
        pub const CONFIG: &str = "config.json";
        pub const TOKENS: &str = "tokens.json";
        pub const CACHE: &str = "onbellek.json";
        pub const SYNC: &str = "esitle.json";
        pub const PINS: &str = "pano.json";
        pub const SCREEN: &str = "ekran.json";
        pub const WINDOW: &str = "pencere.json";
        pub const LOG: &str = "hata.log";
        /// extension of a file that did not open and was kept aside
        pub const DAMAGED: &str = "bozuk.json";
        pub const BACKUPS: &str = "yedekler";
        pub const UNDO_BACKUP: &str = "data-geri-alma.json";
        pub const ONEDRIVE_BACKUP: &str = "data-onedrive.json";
        /// exported copies in Downloads: this and the date
        pub const EXPORT: &str = "RYOCS-yedek-";
    }
    pub mod data {
        pub const SETTINGS: &str = "ayar";
        pub const LANGUAGE: &str = "dil";
        pub const SHORTCUT: &str = "kisayol";
        pub const SHORTCUT_OFF: &str = "yok";
    }
    pub mod config {
        pub const TEMPLATE: &str = r#"{
  "sehir": "Istanbul",
  "google": { "client_id": "", "client_secret": "" },
  "spotify": { "client_id": "", "client_secret": "" }
}
"#;
        pub const CITY: &str = "sehir";
        pub const PLACE: &str = "konum";
        /// in a place, with lat and lon
        pub const NAME: &str = "ad";
        pub const REGION: &str = "bolge";
        /// typed by hand by someone who forgot the PIN: the page removes the PIN, then this line
        pub const PIN_RESET: &str = "pinReset";
        /// calendars shown from a private address; the address is encrypted
        pub const LINKS: &str = "calendar_links";
        pub const LINK_ID: &str = "id";
        pub const LINK_NAME: &str = "name";
        pub const LINK_COLOR: &str = "color";
        pub const LINK_URL: &str = "url";
    }
    pub mod tokens {
        pub const MAIL: &str = "posta";
        pub const KIND: &str = "tur";
        pub const ADDED: &str = "eklendi";
        pub const EMAIL: &str = "eposta";
    }
    pub mod sync {
        pub const ON: &str = "acik";
        pub const FOLDER: &str = "klasor";
        pub const FINGERPRINT: &str = "oz";
        pub const PASSWORD: &str = "parola";
    }
    pub mod pins {
        pub const TEXT: &str = "m";
        pub const TIME: &str = "t";
    }
    pub mod screen {
        pub const DAYS: &str = "g";
    }
    pub mod window {
        pub const MAXIMIZED: &str = "maks";
        pub const X: &str = "x";
        pub const Y: &str = "y";
        pub const W: &str = "w";
        pub const H: &str = "h";
    }
    /// Private properties of the events RYOCS adds to Google Calendar.
    pub mod event {
        pub const KIND: &str = "ryocs";
        pub const YEAR: &str = "yil";
        pub const KINDS: [&str; 3] = ["dogum", "yildonumu", "onemli"];
    }
}

/// Window events: from the server and UI threads to the event loop.
enum AppEvent {
    Exit,
    Quit,    // save and exit (tray menu)
    Toggle, // shortcut: show/hide
    Show(bool), // true: bring to front; false: show only if still hidden
    Dark(bool),   // the title bar should match the theme
    Window(String), // from our own title bar: drag | minimize | maximize | close | resize:<direction>
}
static PROXY: Mutex<Option<tao::event_loop::EventLoopProxy<AppEvent>>> = Mutex::new(None);
fn post_event(o: AppEvent) {
    if let Some(p) = lock(&PROXY).as_ref() {
        p.send_event(o).ok();
    }
}

/// Also unlocks a poisoned lock: one request that panicked must not lock up everything else.
fn lock<T>(m: &Mutex<T>) -> std::sync::MutexGuard<'_, T> {
    m.lock().unwrap_or_else(|e| e.into_inner())
}

/// One refresh per provider: Spotify changes the refresh token every time, a second concurrent refresh would be rejected.
/// Separate locks: on a slow network Spotify's refresh must not wait for Google's.
static REFRESH_LOCKS: [Mutex<()>; 2] = [Mutex::new(()), Mutex::new(())];
/// tokens.json read-modify-write lock (so one provider's save is not lost when two save at once).
static TOKENS_FILE_LOCK: Mutex<()> = Mutex::new(());

/// Calendar list cache (so Google is not asked on every month navigation).
static CALENDAR_LIST: Mutex<Option<(std::time::Instant, Value)>> = Mutex::new(None);

/// Pending OAuth requests per provider: (state, PKCE verifier). Google and Spotify can be connected at the same time.
static OAUTH_STATE: LazyLock<Mutex<HashMap<&'static str, (String, String)>>> = LazyLock::new(Default::default);
static AGENT: LazyLock<ureq::Agent> = LazyLock::new(|| {
    ureq::AgentBuilder::new()
        .tls_connector(Arc::new(native_tls::TlsConnector::new().expect("TLS")))
        .timeout(Duration::from_secs(15))
        .max_idle_connections_per_host(16)
        .build()
});

struct Provider {
    name: &'static str,
    auth: &'static str,
    token: &'static str,
    scope: &'static str,
    extra: &'static [(&'static str, &'static str)],
}

fn provider(name: &str) -> Result<Provider, String> {
    match name {
        "google" => Ok(Provider {
            name: "google",
            auth: "https://accounts.google.com/o/oauth2/v2/auth",
            token: "https://oauth2.googleapis.com/token",
            // events + calendar list (birthdays, holidays, shared calendars)
            scope: "https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.calendarlist.readonly https://www.googleapis.com/auth/gmail.modify",
            // to get a refresh_token
            extra: &[("access_type", "offline"), ("prompt", "consent")],
        }),
        // an extra Gmail account: mail only (no calendar), with the main Google client; Google asks which account
        "gmail" => Ok(Provider {
            name: "gmail",
            auth: "https://accounts.google.com/o/oauth2/v2/auth",
            token: "https://oauth2.googleapis.com/token",
            scope: "https://www.googleapis.com/auth/gmail.modify",
            extra: &[("access_type", "offline"), ("prompt", "select_account consent")],
        }),
        // Outlook / Hotmail (Microsoft Graph): the user's own app registration, a public client (PKCE, no secret).
        // "common": personal and work accounts. offline_access gives the refresh token.
        "microsoft" => Ok(Provider {
            name: "microsoft",
            auth: "https://login.microsoftonline.com/common/oauth2/v2.0/authorize",
            token: "https://login.microsoftonline.com/common/oauth2/v2.0/token",
            scope: "offline_access User.Read Mail.ReadWrite",
            extra: &[("prompt", "select_account")],
        }),
        "spotify" => Ok(Provider {
            name: "spotify",
            auth: "https://accounts.spotify.com/authorize",
            token: "https://accounts.spotify.com/api/token",
            scope: "user-read-playback-state user-modify-playback-state user-read-currently-playing user-library-read user-library-modify",
            extra: &[],
        }),
        _ => Err("unknown service".into()),
    }
}

fn dir() -> PathBuf {
    let d = PathBuf::from(std::env::var("APPDATA").unwrap_or_else(|_| ".".into())).join("RYOCS");
    fs::create_dir_all(&d).ok();
    d
}

/// Language of user-facing text: the choice in Settings (`stored::data::LANGUAGE`), otherwise the Windows UI language if it is one of LANGS, else English.
/// Cached (0: not read yet, otherwise index in LANGS + 1); reset whenever data.json is written, because the setting may have changed.
static LANG: std::sync::atomic::AtomicU8 = std::sync::atomic::AtomicU8::new(0);
const LANGS: [&str; 4] = ["tr", "en", "pl", "es"];
fn lang() -> &'static str {
    use std::sync::atomic::Ordering::Relaxed;
    if let Some(d) = LANGS.get((LANG.load(Relaxed) as usize).wrapping_sub(1)) {
        return d;
    }
    let setting = read_json(stored::file::DATA)[stored::data::SETTINGS][stored::data::LANGUAGE].as_str().and_then(|d| LANGS.iter().position(|x| *x == d));
    // Windows primary language ids: 0x1f Turkish, 0x15 Polish, 0x0a Spanish
    let i = setting.unwrap_or(match unsafe { windows_sys::Win32::Globalization::GetUserDefaultUILanguage() } & 0x3ff { 0x1f => 0, 0x15 => 2, 0x0a => 3, _ => 1 });
    LANG.store(i as u8 + 1, Relaxed);
    LANGS[i]
}
/// Turkish, Polish and Spanish texts, keyed by the English one (the same files the UI uses).
const DICT_TR: &str = include_str!("lang/tr.json");
const DICT_PL: &str = include_str!("lang/pl.json");
const DICT_ES: &str = include_str!("lang/es.json");
static DICT: LazyLock<Value> = LazyLock::new(|| serde_json::from_str(&dict_js()).unwrap_or_default());
/// What the page gets for __DICT__: all dictionaries, since the page picks its language itself (localStorage) before the data loads.
fn dict_js() -> String {
    format!(r#"{{"tr":{},"pl":{},"es":{}}}"#, DICT_TR.trim(), DICT_PL.trim(), DICT_ES.trim()).replace("</", "<\\/")
}

/// Windows "Country or region" as two letters (e.g. "DE"); empty if it is not a country code (e.g. "001" world).
/// The UI uses it for defaults that depend on the country, not the language: base currency, °C/°F, holidays, clock.
fn region() -> String {
    let mut b = [0u16; 16];
    let n = unsafe { windows_sys::Win32::Globalization::GetUserDefaultGeoName(b.as_mut_ptr(), b.len() as i32) };
    region_code(&String::from_utf16_lossy(&b[..(n.max(1) - 1) as usize]))
}
/// First weather city for a new install: the capital (or largest city) of the Windows country, not always Istanbul.
/// shortcut: countries not listed get London; the user picks the real city in Settings anyway.
fn default_city() -> &'static str {
    match region().as_str() {
        "TR" => "Istanbul", "US" => "New York", "GB" => "London", "IE" => "Dublin", "CA" => "Toronto", "AU" => "Sydney", "NZ" => "Auckland",
        "DE" => "Berlin", "AT" => "Vienna", "CH" => "Zurich", "FR" => "Paris", "BE" => "Brussels", "NL" => "Amsterdam", "LU" => "Luxembourg",
        "ES" => "Madrid", "PT" => "Lisbon", "IT" => "Rome", "GR" => "Athens", "CY" => "Nicosia", "MT" => "Valletta",
        "PL" => "Warsaw", "CZ" => "Prague", "SK" => "Bratislava", "HU" => "Budapest", "RO" => "Bucharest", "BG" => "Sofia",
        "RS" => "Belgrade", "HR" => "Zagreb", "SI" => "Ljubljana", "UA" => "Kyiv", "RU" => "Moscow", "AZ" => "Baku", "GE" => "Tbilisi",
        "SE" => "Stockholm", "NO" => "Oslo", "DK" => "Copenhagen", "FI" => "Helsinki", "EE" => "Tallinn", "LV" => "Riga", "LT" => "Vilnius",
        "KZ" => "Almaty", "IL" => "Tel Aviv", "SA" => "Riyadh", "AE" => "Dubai", "QA" => "Doha", "KW" => "Kuwait City", "EG" => "Cairo",
        "ZA" => "Johannesburg", "NG" => "Lagos", "IN" => "New Delhi", "PK" => "Karachi", "CN" => "Beijing", "JP" => "Tokyo", "KR" => "Seoul",
        "SG" => "Singapore", "HK" => "Hong Kong", "ID" => "Jakarta", "TH" => "Bangkok", "MY" => "Kuala Lumpur", "PH" => "Manila", "VN" => "Hanoi",
        "BR" => "Sao Paulo", "MX" => "Mexico City", "AR" => "Buenos Aires", "CL" => "Santiago", "CO" => "Bogota",
        _ => "London",
    }
}
fn region_code(s: &str) -> String {
    if s.len() == 2 && s.bytes().all(|c| c.is_ascii_uppercase()) { s.into() } else { String::new() }
}

/// The text in the UI language; a missing one shows in English.
fn l(en: &'static str) -> &'static str { translate(lang(), en) }
/// The key may end in a context, "connected@done" (two translations of one English text): never shown. Same rule as L() in boot.ts.
fn translate(d: &str, en: &'static str) -> &'static str {
    let plain = en.rsplit_once('@').filter(|(_, c)| !c.is_empty() && c.bytes().all(|b| b.is_ascii_lowercase())).map_or(en, |(x, _)| x);
    DICT[d][en].as_str().unwrap_or(plain)
}

fn read_json(name: &str) -> Value {
    fs::read_to_string(dir().join(name))
        .ok()
        .and_then(|s| dpapi_try_decrypt(&s))
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_else(|| json!({}))
}

/// For read-change-write: like read_json, but a file that exists and cannot be read now (locked, disk error) is an error, so the write
/// does not replace it with almost nothing. One that does not open here (another Windows account, damaged) is kept aside under `stored::file::DAMAGED`.
fn read_for_update(name: &str) -> Result<Value, String> {
    let p = dir().join(name);
    let mut r = fs::read(&p);
    for _ in 0..4 {
        if r.as_ref().err().is_none_or(|e| e.kind() == std::io::ErrorKind::NotFound) { break; }
        thread::sleep(Duration::from_millis(50)); // antivirus holds a file only for a moment
        r = fs::read(&p);
    }
    match r {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(json!({})),
        Err(e) => Err(format!("{name}: {e}")),
        Ok(b) => match String::from_utf8(b).ok().and_then(|s| dpapi_try_decrypt(&s)).and_then(|s| serde_json::from_str(&s).ok()) {
            Some(v) => Ok(v),
            None => {
                fs::rename(&p, p.with_extension(stored::file::DAMAGED)).map_err(|e| format!("{name}: {e}"))?;
                Ok(json!({}))
            }
        },
    }
}

/// data.json: empty data if the file does not exist; an error if it exists but cannot be read (so the UI does not save empty data over the real data).
fn read_data() -> Result<Value, String> {
    parse_data(fs::read_to_string(dir().join(stored::file::DATA)))
}
/// Only "file not found" gives empty data. Any other read error (locked by antivirus or OneDrive, not UTF-8) is an error:
/// the UI then does not start with empty data that it would later save over the real file.
fn parse_data(r: std::io::Result<String>) -> Result<Value, String> {
    match r {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(json!({})),
        Err(e) => Err(format!("{} ({e})", l("Could not read the data file (data.json). Restart RYOCS."))),
        Ok(s) => serde_json::from_str::<Value>(&dpapi_decrypt(&s)?).ok().filter(Value::is_object)
            .ok_or(l("The data file (data.json) is corrupt. Restore a backup.").into()),
    }
}

/// Appends crashes and UI errors to %APPDATA%\RYOCS\hata.log (over 1 MB the old one becomes .old).
fn log_error(text: &str) {
    use std::io::Write;
    let p = dir().join(stored::file::LOG);
    if fs::metadata(&p).is_ok_and(|m| m.len() > 1 << 20) {
        fs::rename(&p, p.with_extension("old")).ok();
    }
    if let Ok(mut f) = fs::OpenOptions::new().create(true).append(true).open(&p) {
        let (t, secs) = (now(), now() % 86_400);
        writeln!(f, "[{} {:02}:{:02}:{:02} UTC] {}", ymd((t / 86_400) as i64), secs / 3600, secs / 60 % 60, secs % 60, text).ok();
    }
}

/// Windows DPAPI: only this Windows user on this PC can decrypt (other programs reading the file cannot).
fn dpapi(data: &[u8], encrypt: bool) -> Option<Vec<u8>> {
    use windows_sys::Win32::Security::Cryptography::{CryptProtectData, CryptUnprotectData, CRYPTPROTECT_UI_FORBIDDEN, CRYPT_INTEGER_BLOB};
    let input = CRYPT_INTEGER_BLOB { cbData: data.len() as u32, pbData: data.as_ptr() as *mut u8 };
    let mut output = CRYPT_INTEGER_BLOB { cbData: 0, pbData: std::ptr::null_mut() };
    let n = std::ptr::null();
    let ok = unsafe {
        if encrypt {
            CryptProtectData(&input, n as _, n as _, n, n as _, CRYPTPROTECT_UI_FORBIDDEN, &mut output)
        } else {
            CryptUnprotectData(&input, std::ptr::null_mut(), n as _, n, n as _, CRYPTPROTECT_UI_FORBIDDEN, &mut output)
        }
    };
    if ok == 0 {
        return None;
    }
    let v = unsafe { std::slice::from_raw_parts(output.pbData, output.cbData as usize).to_vec() };
    unsafe { windows_sys::Win32::Foundation::LocalFree(output.pbData as _) };
    Some(v)
}

/// tokens.json is DPAPI-encrypted (base64); a plain JSON file from an older version is still read and encrypted on the next write.
fn read_tokens() -> Value {
    read_json(stored::file::TOKENS)
}
/// Changes tokens.json under its lock.
fn update_tokens(f: impl FnOnce(&mut Value)) -> Result<(), String> {
    let _d = lock(&TOKENS_FILE_LOCK);
    let mut all = read_for_update(stored::file::TOKENS)?;
    if !all.is_object() { all = json!({}); }
    f(&mut all);
    write_tokens(&all)
}
fn write_tokens(v: &Value) -> Result<(), String> {
    write_json(stored::file::TOKENS, v)
}

/// Files with personal data are stored DPAPI-encrypted with this prefix: data.json, its backups, the calendar/notification cache.
/// Only this Windows user on this PC can open them; config.json keeps only its secrets encrypted (it stays editable by hand).
use stored::{DPAPI_PREFIX, PASSWORD_PREFIX};
fn is_encrypted_file(name: &str) -> bool {
    use stored::file::*;
    matches!(name, DATA | CACHE | TOKENS | SCREEN | PINS) || name.starts_with(BACKUPS)
}
fn dpapi_encrypt(s: &str) -> Result<String, String> {
    use base64::Engine;
    let b = dpapi(s.as_bytes(), true).ok_or("DPAPI")?;
    Ok(format!("{DPAPI_PREFIX}{}", base64::engine::general_purpose::STANDARD.encode(b)))
}
/// Plain text of a stored file or value: DPAPI-encrypted (prefix), or plain as an older version or the user wrote it.
/// An encrypted file that does not open here is an error, never "empty": it belongs to another Windows account or PC.
fn dpapi_decrypt(s: &str) -> Result<String, String> {
    dpapi_try_decrypt(s).ok_or_else(|| l("The data file cannot be opened in this Windows account (it was encrypted in another account or on another PC). Load an exported backup.").into())
}
/// Same without a message: read_json uses it, and l() itself reads data.json through read_json (a message there would recurse).
fn dpapi_try_decrypt(s: &str) -> Option<String> {
    use base64::Engine;
    let s = s.trim().trim_start_matches('\u{feff}');
    let open = |b: &str| base64::engine::general_purpose::STANDARD.decode(b).ok().and_then(|b| dpapi(&b, false)).and_then(|b| String::from_utf8(b).ok());
    match s.strip_prefix(DPAPI_PREFIX) {
        Some(b) => open(b),
        None if s.starts_with('{') || s.is_empty() => Some(s.to_string()),
        // tokens.json up to 1.0.7: DPAPI base64 without the prefix
        None => open(s).or_else(|| Some(s.to_string())),
    }
}

fn write_json(name: &str, v: &Value) -> Result<(), String> {
    write_text(name, &v.to_string())
}

fn write_text(name: &str, s: &str) -> Result<(), String> {
    let data = if is_encrypted_file(name) { dpapi_encrypt(s)? } else { s.to_string() };
    if name == stored::file::DATA {
        LANG.store(0, std::sync::atomic::Ordering::Relaxed);
    }
    durable_write(&dir().join(name), data.as_bytes())
}
/// Temporary file, flushed to disk, then rename: neither a half-finished write nor a power cut leaves a broken or empty file.
/// Every write of RYOCS files goes through here (also the OneDrive copy), under one lock: two writers never share a temporary file.
fn durable_write(p: &std::path::Path, b: &[u8]) -> Result<(), String> {
    use std::io::Write;
    static WRITE_LOCK: Mutex<()> = Mutex::new(());
    let _y = lock(&WRITE_LOCK);
    let tmp = p.with_extension("tmp");
    let write = || -> std::io::Result<()> {
        let mut f = fs::File::create(&tmp)?;
        f.write_all(b)?;
        f.sync_all()?;
        drop(f);
        fs::rename(&tmp, p)
    };
    write().map_err(|e| e.to_string())
}

/// Encrypts files an older version left plain: data.json, backups, the secrets in config.json. Runs once per start, cheap when done.
fn encrypt_old_files() {
    let old = |name: &str| fs::read_to_string(dir().join(name)).ok().filter(|s| !s.trim_start_matches('\u{feff}').trim_start().starts_with(DPAPI_PREFIX));
    let backups = backup_list();
    let names = [stored::file::DATA, stored::file::TOKENS].map(String::from).into_iter().chain(backups.as_array().into_iter().flatten().filter_map(|v| v.as_str().map(|s| format!("{}/{s}", stored::file::BACKUPS))));
    for name in names {
        // only valid JSON is rewritten: a damaged file stays as it is for the user to inspect
        if let Some(s) = old(&name).and_then(|s| dpapi_try_decrypt(&s)).filter(|s| serde_json::from_str::<Value>(s).is_ok()) {
            if let Err(e) = write_text(&name, &s) { log_error(&format!("encrypt {name}: {e}")); }
        }
    }
    if let Ok(mut c) = read_config() {
        let mut changed = false;
        for p in ["google", "spotify"] {
            if let Some(g) = c[p]["client_secret"].as_str().filter(|g| !g.trim().is_empty() && !g.starts_with(DPAPI_PREFIX)) {
                if let Ok(s) = dpapi_encrypt(g.trim()) { c[p]["client_secret"] = json!(s); changed = true; }
            }
        }
        if changed { write_config(&c).ok(); }
    }
}

fn now() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0)
}

fn body(r: Result<ureq::Response, ureq::Error>) -> Result<Value, String> {
    match r {
        Ok(r) => Ok(r.into_json().unwrap_or(Value::Null)), // 204 / empty body -> null
        Err(ureq::Error::Status(c, r)) => Err(format!("{c}: {}", r.into_string().unwrap_or_default())),
        // connection/timeout: the raw address and TLS details are not shown to the user
        Err(ureq::Error::Transport(_)) => Err(OFFLINE.into()),
    }
}

/// Raw text (RSS / XML, parsed in the UI); errors as in body().
fn fetch_text(u: &str) -> Result<String, String> {
    match AGENT.get(u).call() {
        Ok(r) => r.into_string().map_err(|e| e.to_string()),
        Err(ureq::Error::Status(c, _)) => Err(format!("{c}")),
        Err(ureq::Error::Transport(_)) => Err(OFFLINE.into()),
    }
}

/// The UI recognises this text: the "retry when the connection is back" state.
const OFFLINE: &str = "No internet connection";

/// A city's coordinates do not change: do not look them up on every weather request (saves a round trip on a slow network).
static LOCATED: LazyLock<Mutex<HashMap<String, Value>>> = LazyLock::new(Default::default);

const GEO: &str = "https://geocoding-api.open-meteo.com/v1/search";

fn locate(city: &str) -> Result<Value, String> {
    let lang = lang(); // the city name comes back in the UI language
    let key = format!("{lang}:{city}");
    if let Some(v) = lock(&LOCATED).get(&key) {
        return Ok(v.clone());
    }
    let g = body(AGENT.get(GEO).query("name", city).query("count", "8").query("language", lang).call())?;
    let mut r = g["results"].as_array().cloned().unwrap_or_default();
    sort_places(&mut r, city);
    let v = r.first().map(place).ok_or(format!("{} {city}", l("City not found:")))?;
    lock(&LOCATED).insert(key, v.clone());
    Ok(v)
}

/// A place in the short form the UI uses: name, region (district, province / state), country, coordinates.
fn place(r: &Value) -> Value {
    let name = r["name"].as_str().unwrap_or("");
    let mut b: Vec<&str> = vec![];
    for k in ["admin2", "admin1"] {
        if let Some(s) = r[k].as_str().map(|s| s.trim_end_matches(" İlçesi").trim_end_matches(" District")) {
            if !s.is_empty() && s != name && !b.contains(&s) {
                b.push(s);
            }
        }
    }
    json!({ "name": name, "region": b.join(", "), "country": r["country"], "lat": r["latitude"], "lon": r["longitude"] })
}

/// A place sent by the UI (picker result, saved extra city): coordinates in range, short texts only.
fn check_place(v: &Value) -> Result<Value, String> {
    let k = |s: &str, n: usize| v[s].as_str().map(|x| x.trim().chars().take(n).collect::<String>()).unwrap_or_default();
    let name = k("name", 80);
    match (v["lat"].as_f64().filter(|x| x.abs() <= 90.0), v["lon"].as_f64().filter(|x| x.abs() <= 180.0)) {
        (Some(lat), Some(lon)) if !name.is_empty() => Ok(json!({ "name": name, "region": k("region", 120), "lat": lat, "lon": lon })),
        _ => Err(l("Invalid location").into()),
    }
}

/// The place in config.json, under its stored names; coordinates are checked by check_place.
fn stored_place(v: &Value) -> Value {
    json!({ (stored::config::NAME): v["name"], (stored::config::REGION): v["region"], "lat": v["lat"], "lon": v["lon"] })
}

fn place_from_stored(v: &Value) -> Result<Value, String> {
    check_place(&json!({ "name": v[stored::config::NAME], "region": v[stored::config::REGION], "lat": v["lat"], "lon": v["lon"] }))
}

fn city_name(s: &str) -> Result<&str, String> {
    Some(s.trim()).filter(|s| !s.is_empty() && s.chars().count() <= 80).ok_or(l("City name is required").into())
}

/// City search for the picker: several towns share a name (Köyceğiz, Yeşilova…), so up to 8 places with their region.
fn search_city(q: &str) -> Result<Value, String> {
    let q = city_name(q)?;
    let g = body(AGENT.get(GEO).query("name", q).query("count", "8").query("language", lang()).call())?;
    let mut r = g["results"].as_array().cloned().unwrap_or_default();
    sort_places(&mut r, q);
    Ok(json!(r.iter().map(place).collect::<Vec<_>>()))
}

/// Country -> province -> district list for the picker (GeoNames, built by tools/places.py):
/// country, province code, district code (empty for a province), geonameid, name.
static PLACES: LazyLock<Vec<[&'static str; 5]>> = LazyLock::new(|| {
    include_str!("../data/places.tsv")
        .lines()
        .filter_map(|l| {
            let k: Vec<&str> = l.trim_end_matches('\r').split('\t').collect(); // a CRLF checkout still parses
            k.try_into().ok()
        })
        .collect()
});

fn countries() -> Value {
    let mut u: Vec<&str> = PLACES.iter().map(|y| y[0]).collect();
    u.dedup(); // the file is sorted by country
    json!(u)
}

/// The provinces of a country, or with `province` the districts of that province.
fn place_list(country: &str, province: Option<&str>) -> Value {
    let mut l: Vec<_> = PLACES
        .iter()
        .filter(|y| y[0] == country && province.map_or(y[2].is_empty(), |i| y[1] == i && !y[2].is_empty()))
        .map(|y| (fold_turkish(y[4]), json!({ "code": if province.is_some() { y[2] } else { y[1] }, "id": y[3], "name": y[4] })))
        .collect();
    l.sort_by(|a, b| a.0.cmp(&b.0));
    json!(l.into_iter().map(|x| x.1).collect::<Vec<_>>())
}

/// A picked province or district with its coordinates. Only the public GeoNames id is sent (the weather sends the place anyway).
fn fetch_place(id: &str) -> Result<Value, String> {
    if id.is_empty() || id.len() > 10 || !id.bytes().all(|b| b.is_ascii_digit()) {
        return Err(l("Invalid place").into());
    }
    let mut g = body(AGENT.get(&GEO.replace("/search", "/get")).query("id", id).query("language", lang()).call())?;
    if !g["latitude"].is_number() {
        return Err(l("Place not found").into());
    }
    let name = g["name"].as_str().unwrap_or("").trim_end_matches(" İlçesi").trim_end_matches(" District").to_string();
    g["name"] = json!(name); // "Köyceğiz İlçesi" -> "Köyceğiz", so the region is "Muğla"
    Ok(place(&g))
}

/// Turkish-aware fold for matching and sorting: dotted and dotless i fold together ("Istanbul" matches "İstanbul").
fn fold_turkish(s: &str) -> String {
    s.trim().chars().map(|c| if matches!(c, 'İ' | 'I' | 'ı') { 'i' } else { c }).collect::<String>().to_lowercase()
}

/// Most likely place first: the district seat (its name is its district's: Köyceğiz in Muğla, not the village in Şırnak),
/// then the larger population, then the API's order (stable sort).
fn sort_places(r: &mut [Value], name: &str) {
    let name = fold_turkish(name);
    r.sort_by_key(|y| {
        let district = y["admin2"].as_str().unwrap_or("").trim_end_matches(" İlçesi").trim_end_matches(" District");
        (fold_turkish(district) != name, -y["population"].as_i64().unwrap_or(0))
    });
}

/// Weather of a place: ?lat=&lon=&name=&region= (chosen in the picker), ?city= (a name, older saves), else the main city in config.json.
fn weather(q: &HashMap<String, String>) -> Result<Value, String> {
    let cfg = read_json(stored::file::CONFIG);
    let s = |k: &str| q.get(k).cloned().unwrap_or_default();
    let loc = if q.contains_key("lat") {
        check_place(&json!({ "name": s("name"), "region": s("region"), "lat": s("lat").parse::<f64>().ok(), "lon": s("lon").parse::<f64>().ok() }))?
    } else if let Some(c) = q.get("city") {
        locate(city_name(c)?)?
    } else if cfg[stored::config::PLACE].is_object() {
        place_from_stored(&cfg[stored::config::PLACE])?
    } else {
        locate(city_name(cfg[stored::config::CITY].as_str().unwrap_or(default_city()))?)?
    };
    let f = q.get("unit").is_some_and(|b| b == "f"); // °F, mph, inch; anything else is metric
    let (lat, lon) = (loc["lat"].to_string(), loc["lon"].to_string());
    // air quality (and pollen in Europe) comes from a second Open-Meteo API, in parallel; the card works without it
    let air = thread::spawn({ let (lat, lon) = (lat.clone(), lon.clone()); move || {
        body(AGENT.get("https://air-quality-api.open-meteo.com/v1/air-quality").query("latitude", &lat).query("longitude", &lon)
            .query("current", "european_aqi,pm2_5,alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,olive_pollen,ragweed_pollen")
            .query("timezone", "auto").call()).map(|v| v["current"].clone()).unwrap_or(Value::Null)
    }});
    let mut w = body(
        AGENT.get("https://api.open-meteo.com/v1/forecast")
            .query("latitude", &lat)
            .query("longitude", &lon)
            .query("current", "temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,relative_humidity_2m,pressure_msl,precipitation,is_day")
            .query("hourly", "temperature_2m,precipitation_probability,weather_code,is_day")
            .query("daily", "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max,wind_gusts_10m_max")
            .query("temperature_unit", if f { "fahrenheit" } else { "celsius" })
            .query("wind_speed_unit", if f { "mph" } else { "kmh" })
            .query("precipitation_unit", if f { "inch" } else { "mm" })
            .query("timezone", "auto").query("forecast_days", "7").query("past_days", "1").call(),
    )?;
    split_yesterday(&mut w);
    w["air_quality"] = air.join().unwrap_or(Value::Null);
    w["unit"] = json!(if f { "f" } else { "c" });
    w["city"] = loc["name"].clone();
    w["region"] = loc["region"].clone();
    Ok(w)
}

/// past_days=1 gives yesterday too: its temperature at this hour goes to "yesterday", then yesterday is cut off,
/// so for the UI index 0 is still today (daily) and the hourly list starts at today's midnight.
fn split_yesterday(w: &mut Value) {
    let this_hour = w["current"]["time"].as_str().and_then(|t| t.get(..13)).map(String::from);
    let i = w["hourly"]["time"].as_array().and_then(|a| a.iter().position(|t| t.as_str().and_then(|t| t.get(..13)) == this_hour.as_deref()));
    w["yesterday"] = i.filter(|i| *i >= 24).map(|i| w["hourly"]["temperature_2m"][i - 24].clone()).unwrap_or(Value::Null);
    for (k, n) in [("hourly", 24), ("daily", 1)] {
        for v in w[k].as_object_mut().into_iter().flat_map(|o| o.values_mut()) {
            if let Some(a) = v.as_array_mut() {
                a.drain(..n.min(a.len()));
            }
        }
    }
}

/// Bundle news: the (undocumented) feed the bundle.app site itself uses; no credentials needed.
/// shortcut: not an official API; if Bundle changes it the card says "could not load"; switch to an official API/RSS if one appears.
fn news_category(b: &str) -> &'static str {
    // the category in the request comes only from the allow list: an outside value must not reach the URL path
    let k = serde_json::from_str::<Value>(b).ok().and_then(|v| v["category"].as_str().map(String::from)).unwrap_or_default();
    stored::NEWS_CATEGORIES.into_iter().find(|x| *x == k).unwrap_or(stored::NEWS_DEFAULT)
}

/// Breaking news: several outlets' RSS feeds, merged in the UI. Addresses only from here, never from the request.
/// shortcut: undocumented feeds; one that changes drops out quietly while the others still come (all failing shows the error).
const BREAKING_NEWS: [(&str, &str); 7] = [
    ("TRT Haber", "https://www.trthaber.com/sondakika.rss"),
    ("Sabah", "https://www.sabah.com.tr/rss/sondakika.xml"),
    ("Sözcü", "https://www.sozcu.com.tr/feeds-son-dakika"),
    ("Milliyet", "https://www.milliyet.com.tr/rss/rssnew/sondakikarss.xml"),
    ("CNN Türk", "https://www.cnnturk.com/feed/rss/all/news"),
    ("Habertürk", "https://www.haberturk.com/rss"),
    ("En Son Haber", "https://www.ensonhaber.com/rss/ensonhaber.xml"),
];
/// [{k: outlet, x: raw RSS}] for the feeds that answered, fetched at the same time; Err only when none did.
fn breaking_news(fetch: impl Fn(&str) -> Result<String, String> + Sync) -> Result<Value, String> {
    let outcome: Vec<_> = thread::scope(|k| {
        let jobs: Vec<_> = BREAKING_NEWS.iter().map(|(name, u)| { let g = &fetch; k.spawn(move || (*name, g(u))) }).collect();
        jobs.into_iter().filter_map(|i| i.join().ok()).collect()
    });
    let first_error = outcome.iter().find_map(|(_, r)| r.as_ref().err().cloned());
    let l: Vec<Value> = outcome.into_iter().filter_map(|(name, r)| r.ok().map(|x| json!({ "k": name, "x": x }))).collect();
    if l.is_empty() { Err(first_error.unwrap_or_else(|| OFFLINE.into())) } else { Ok(json!(l)) }
}

fn news(b: &str) -> Result<Value, String> {
    // Bundle has no breaking news: several outlets' RSS feeds go to the UI as raw text and are parsed there with DOMParser.
    // English tabs: BBC News RSS feeds, parsed in the UI the same way.
    let rss = match news_category(b) {
        stored::NEWS_BREAKING => return breaking_news(fetch_text),
        "en_top" => Some("https://feeds.bbci.co.uk/news/rss.xml"),
        "en_world" => Some("https://feeds.bbci.co.uk/news/world/rss.xml"),
        "en_business" => Some("https://feeds.bbci.co.uk/news/business/rss.xml"),
        "en_tech" => Some("https://feeds.bbci.co.uk/news/technology/rss.xml"),
        "en_science" => Some("https://feeds.bbci.co.uk/news/science_and_environment/rss.xml"),
        "en_sport" => Some("https://feeds.bbci.co.uk/sport/rss.xml"),
        // Spanish: El País sections; Polish: Polsat News sections
        "es_top" => Some("https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada"),
        "es_world" => Some("https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/internacional/portada"),
        "es_business" => Some("https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/economia/portada"),
        "es_tech" => Some("https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/tecnologia/portada"),
        "es_science" => Some("https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/ciencia/portada"),
        "es_sport" => Some("https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/deportes/portada"),
        "pl_top" => Some("https://www.polsatnews.pl/rss/wszystkie.xml"),
        "pl_world" => Some("https://www.polsatnews.pl/rss/swiat.xml"),
        "pl_business" => Some("https://www.polsatnews.pl/rss/biznes.xml"),
        "pl_tech" => Some("https://www.polsatnews.pl/rss/technologie.xml"),
        "pl_science" => Some("https://www.polsatnews.pl/rss/nauka.xml"),
        "pl_sport" => Some("https://www.polsatnews.pl/rss/sport.xml"),
        _ => None,
    };
    if let Some(u) = rss {
        return fetch_text(u).map(Value::String);
    }
    body(
        AGENT.get("https://www.bundle.app/api/main/get-feed")
            .query("locale", "tr").query("page", &format!("/{}", news_category(b))).call(),
    )
}

/// "x.y.z" (optionally with a leading v) as numbers; anything else (pre-release tags etc.) is None.
fn version_numbers(s: &str) -> Option<(u32, u32, u32)> {
    let mut p = s.trim_start_matches('v').split('.').map(|x| x.parse::<u32>().ok());
    let r = (p.next()??, p.next()??, p.next()??);
    p.next().is_none().then_some(r)
}

/// Version of the latest GitHub release ("1.2.6") and whether it is newer than this one. Links are built here, not taken from the response.
fn latest_release() -> Result<(String, bool), String> {
    let r = body(AGENT.get("https://api.github.com/repos/ryocs15/ryocs/releases/latest").set("Accept", "application/vnd.github+json").call())?;
    let latest = r["tag_name"].as_str().and_then(version_numbers).ok_or(l("Could not read the version info"))?;
    Ok((format!("{}.{}.{}", latest.0, latest.1, latest.2), Some(latest) > version_numbers(env!("CARGO_PKG_VERSION"))))
}
fn check_update() -> Result<Value, String> {
    let (s, newer) = latest_release()?;
    Ok(json!({ "version": env!("CARGO_PKG_VERSION"), "latest": s, "newer": newer }))
}

/// SHA-256 (lowercase hex) of file `ad` in a SHA256SUMS text ("<64 hex>  <name>" per line); None if missing or malformed.
fn sha_from_sums(text: &str, name: &str) -> Option<String> {
    text.lines().find_map(|s| {
        let (h, a) = s.trim().split_once(char::is_whitespace)?;
        (a.trim().trim_start_matches('*') == name && h.len() == 64 && h.bytes().all(|c| c.is_ascii_hexdigit())).then(|| h.to_ascii_lowercase())
    })
}
/// Release key (ECDSA P-256, Windows CNG public blob, base64). tools/sign-release.ps1 signs each release's SHA256SUMS with its private
/// half, which stays on the maintainer's PC: a taken-over GitHub account can upload an installer and its hash, but not this signature.
const RELEASE_KEY: &str = include_str!("../assets/release-key.pub");
/// Whether `sig` (base64, r|s) is the signature of `key` (base64 public blob) over the SHA-256 of `data`. Windows CNG: no extra crate.
fn signed_by(key: &str, data: &[u8], sig: &str) -> bool {
    use base64::Engine;
    use sha2::{Digest, Sha256};
    use windows_sys::Win32::Security::Cryptography::*;
    let b = base64::engine::general_purpose::STANDARD;
    let (Ok(k), Ok(s)) = (b.decode(key.trim()), b.decode(sig.trim())) else { return false };
    if k.len() != 72 || s.len() != 64 || k[..4] != BCRYPT_ECDSA_PUBLIC_P256_MAGIC.to_le_bytes() {
        return false;
    }
    let h = Sha256::digest(data);
    let mut hk = std::ptr::null_mut();
    unsafe {
        if BCryptImportKeyPair(BCRYPT_ECDSA_P256_ALG_HANDLE, std::ptr::null_mut(), BCRYPT_ECCPUBLIC_BLOB, &mut hk, k.as_ptr(), k.len() as u32, 0) != 0 {
            return false;
        }
        let ok = BCryptVerifySignature(hk, std::ptr::null(), h.as_ptr(), h.len() as u32, s.as_ptr(), s.len() as u32, 0) == 0;
        BCryptDestroyKey(hk);
        ok
    }
}
fn hex(b: &[u8]) -> String {
    b.iter().map(|x| format!("{x:02x}")).collect()
}
/// One-click update: the installer of the latest release is downloaded (GitHub over HTTPS, addresses built here, not taken from the
/// response), checked against the release's SHA256SUMS, whose signature by the release key is checked first, started with /SILENT (no UAC: it installs per user) and RYOCS quits.
/// The installer starts RYOCS again when it is done. The UI saves before calling this.
fn install_update() -> Result<Value, String> {
    use std::io::Read;
    let (s, newer) = latest_release()?;
    if !newer {
        return Err(l("RYOCS is already up to date").into());
    }
    let (name, base) = (format!("RYOCS-Setup-{s}.exe"), format!("https://github.com/ryocs15/ryocs/releases/download/v{s}"));
    // the installer is several MB: a per-read timeout instead of the 15 s total of AGENT (slow networks)
    let download = ureq::AgentBuilder::new()
        .tls_connector(Arc::new(native_tls::TlsConnector::new().map_err(|e| e.to_string())?))
        .timeout_connect(Duration::from_secs(15)).timeout_read(Duration::from_secs(60)).build();
    let net_error = |e: ureq::Error| match e { ureq::Error::Status(c, _) => format!("HTTP {c}"), _ => OFFLINE.to_string() };
    let sums = download.get(&format!("{base}/SHA256SUMS")).call().map_err(|e| match e {
        ureq::Error::Status(404, _) => l("This version cannot be installed in one click (no checksum file)").to_string(),
        e => net_error(e),
    })?.into_string().map_err(|e| e.to_string())?;
    let sig = download.get(&format!("{base}/SHA256SUMS.sig")).call().map_err(|e| match e {
        ureq::Error::Status(404, _) => l("This version is not signed yet. Try again later, or download it from GitHub.").to_string(),
        e => net_error(e),
    })?.into_string().map_err(|e| e.to_string())?;
    if !signed_by(RELEASE_KEY, sums.as_bytes(), &sig) {
        return Err(l("The update's signature is not valid; nothing was installed").into());
    }
    let expected = sha_from_sums(&sums, &name).ok_or(l("The installer is missing from the checksum file"))?;
    let mut b = Vec::new();
    download.get(&format!("{base}/{name}")).call().map_err(net_error)?.into_reader().take(300 << 20).read_to_end(&mut b).map_err(|_| OFFLINE.to_string())?;
    use sha2::{Digest, Sha256};
    if hex(&Sha256::digest(&b)) != expected {
        return Err(l("The downloaded file did not pass the check; nothing was installed").into());
    }
    let path = std::env::temp_dir().join(&name);
    durable_write(&path, &b)?;
    save_screen(); // the installer force-closes RYOCS: the last minute of screen time is written now (the UI saved before calling)
    std::process::Command::new(&path).args(["/SILENT", "/SUPPRESSMSGBOXES", "/NORESTART"]).spawn().map_err(|e| e.to_string())?;
    // answer the UI first, then save and quit (the installer closes a RYOCS that is still running anyway)
    thread::spawn(|| { thread::sleep(Duration::from_millis(300)); post_event(AppEvent::Quit); });
    Ok(json!(s))
}

/// English currency card: ECB daily reference rates (raw XML, parsed in the UI) + gold-api.com gold and silver ounce (USD).
/// silver / with_world: silver and world rates only when the card shows them (silver row on, a code the bank does not publish).
fn rates_ecb(silver: bool, with_world: bool) -> Result<Value, String> {
    collect_rates("ecb", "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml", silver, with_world)
}
/// The bank feed, gold, silver and world rates are fetched at the same time: in a row they took up to 4 × 15 s on a slow network.
fn collect_rates(name: &str, bank_url: &str, silver: bool, with_world: bool) -> Result<Value, String> {
    thread::scope(|k| {
        let (o, a, d) = (k.spawn(|| metal_price("XAU")), k.spawn(move || silver.then(|| metal_price("XAG")).flatten()), k.spawn(move || with_world.then(world_rates).flatten()));
        let b = fetch_text(bank_url)?;
        Ok(json!({ name: b, "gold": o.join().ok().flatten(), "silver": a.join().ok().flatten(), "world": d.join().ok().flatten() }))
    })
}

/// Currency and gold: TCMB daily rates XML (raw text, parsed by the UI) + gold-api.com gold and silver ounce (USD).
/// If gold cannot be fetched the rates still return; the UI computes gram gold as ounce × dollar ÷ 31.1035.
/// shortcut: gold-api.com is a documented but unguaranteed free service; if it closes the gold row shows "—".
fn rates(silver: bool, with_world: bool) -> Result<Value, String> {
    collect_rates("tcmb", "https://www.tcmb.gov.tr/kurlar/today.xml", silver, with_world)
}
/// World rates (units per 1 USD, about 160 currencies, daily) for codes the central bank feed lacks, e.g. PLN in TCMB.
/// shortcut: open.er-api.com is free without a key but asks for attribution (shown in the card) and may rate-limit; on failure those rows are skipped.
fn world_rates() -> Option<Value> {
    body(AGENT.get("https://open.er-api.com/v6/latest/USD").call()).ok().map(|v| v["rates"].clone()).filter(Value::is_object)
}
/// Gold (XAU) or silver (XAG) ounce price in USD from gold-api.com; None if it cannot be fetched.
fn metal_price(code: &str) -> Option<f64> {
    body(AGENT.get(&format!("https://api.gold-api.com/price/{code}")).call()).ok().and_then(|v| v["price"].as_f64())
}

/// System card: CPU (difference between two readings), memory, system disk, battery.
/// The previous reading and when it was taken: after a long pause (window hidden) it is too old to give the current load.
static CPU_PREVIOUS: Mutex<Option<((u64, u64), std::time::Instant)>> = Mutex::new(None);
/// CPU percent: from the difference of the (idle, total) counters between two readings. None on the first reading or with no difference.
fn cpu_percent(previous: Option<(u64, u64)>, current: (u64, u64)) -> Option<f64> {
    let (b0, t0) = previous?;
    let (db, dt) = (current.0.checked_sub(b0)?, current.1.checked_sub(t0)?);
    (dt > 0).then(|| (100.0 * (1.0 - db as f64 / dt as f64)).clamp(0.0, 100.0))
}
fn system_info() -> Value {
    use windows_sys::Win32::Foundation::FILETIME;
    use windows_sys::Win32::Storage::FileSystem::{GetDiskFreeSpaceExW, GetDriveTypeW, GetLogicalDrives};
    use windows_sys::Win32::System::Power::{GetSystemPowerStatus, SYSTEM_POWER_STATUS};
    use windows_sys::Win32::System::SystemInformation::{GetTickCount64, GlobalMemoryStatusEx, MEMORYSTATUSEX};
    use windows_sys::Win32::System::Threading::GetSystemTimes;
    let ft = |f: FILETIME| (f.dwHighDateTime as u64) << 32 | f.dwLowDateTime as u64;
    let z = FILETIME { dwLowDateTime: 0, dwHighDateTime: 0 };
    let (mut idle, mut kernel, mut user) = (z, z, z);
    // kernel time includes idle time: total = kernel + user
    let cpu = (unsafe { GetSystemTimes(&mut idle, &mut kernel, &mut user) } != 0).then(|| (ft(idle), ft(kernel) + ft(user)))
        .and_then(|current| {
            let previous = lock(&CPU_PREVIOUS).replace((current, std::time::Instant::now()));
            // older than 10 s: the average of the whole pause, not the load now; the next reading (3 s later) shows it
            cpu_percent(previous.filter(|(_, t)| t.elapsed() < Duration::from_secs(10)).map(|(o, _)| o), current)
        });
    let mut m: MEMORYSTATUSEX = unsafe { std::mem::zeroed() };
    m.dwLength = std::mem::size_of::<MEMORYSTATUSEX>() as u32;
    let memory = (unsafe { GlobalMemoryStatusEx(&mut m) } != 0).then(|| json!({ "total": m.ullTotalPhys, "free": m.ullAvailPhys }));
    // every fixed drive (A–Z bits of GetLogicalDrives; type 3 = DRIVE_FIXED), the system drive first; at most 4.
    // Read once a minute: many USB disks count as fixed, and asking every 3 s would keep a sleeping one spinning.
    static DISKS: Mutex<Option<(std::time::Instant, Value)>> = Mutex::new(None);
    let cached = lock(&DISKS).as_ref().filter(|(t, _)| t.elapsed() < Duration::from_secs(60)).map(|(_, v)| v.clone());
    let disks = cached.unwrap_or_else(|| {
    let system_drive = std::env::var("SystemDrive").unwrap_or_else(|_| "C:".into()).to_ascii_uppercase();
    let mask = unsafe { GetLogicalDrives() };
    let mut disks: Vec<Value> = (0..26u8).filter(|i| mask >> i & 1 == 1).filter_map(|i| {
        let name = format!("{}:", (b'A' + i) as char);
        let root: Vec<u16> = format!("{name}\\").encode_utf16().chain([0]).collect();
        let (mut db, mut dt) = (0u64, 0u64);
        (unsafe { GetDriveTypeW(root.as_ptr()) } == 3 && unsafe { GetDiskFreeSpaceExW(root.as_ptr(), &mut db, &mut dt, std::ptr::null_mut()) } != 0 && dt > 0)
            .then(|| json!({ "name": name, "total": dt, "free": db }))
    }).collect();
    disks.sort_by_key(|d| d["name"].as_str() != Some(system_drive.as_str()));
    disks.truncate(4);
    let v = json!(disks);
    *lock(&DISKS) = Some((std::time::Instant::now(), v.clone()));
    v
    });
    let mut g: SYSTEM_POWER_STATUS = unsafe { std::mem::zeroed() };
    // BatteryFlag 128: no battery (desktop); percent 255: unknown
    let battery = (unsafe { GetSystemPowerStatus(&mut g) } != 0 && g.BatteryFlag & 128 == 0 && g.BatteryLifePercent <= 100)
        .then(|| json!({ "percent": g.BatteryLifePercent, "charging": g.ACLineStatus == 1,
            "remaining": (g.BatteryLifeTime != u32::MAX && g.ACLineStatus != 1).then_some(g.BatteryLifeTime) })); // seconds; unknown while charging
    json!({ "cpu": cpu, "memory": memory, "disks": disks, "battery": battery, "uptime": unsafe { GetTickCount64() } / 1000 })
}

/// The page is ready. Only the first time, and not when started in the tray, does that open the window: the page also reloads by itself after a sync.
fn opens_when_ready(opened: &mut bool, start_hidden: bool) -> bool {
    !std::mem::replace(opened, true) && !start_hidden
}

fn read_config() -> Result<Value, String> {
    fs::read_to_string(dir().join(stored::file::CONFIG)).ok()
        .and_then(|s| serde_json::from_str(s.trim_start_matches('\u{feff}')).ok())
        .filter(Value::is_object)
        .ok_or(l("Could not read config.json; fix the file first").into())
}

fn write_config(c: &Value) -> Result<(), String> {
    write_text(stored::file::CONFIG, &serde_json::to_string_pretty(c).unwrap_or_default())
}

/// Setup dialog: saves the credentials and opens the consent page in the browser.
/// For the settings dialog: city and account states (credential/token values are never returned).
fn config_get() -> Value {
    let (c, t) = (read_json(stored::file::CONFIG), read_tokens());
    let account_state = |p: &str| {
        if creds(p).is_err() { "no_credentials" } else if t[p]["refresh_token"].is_string() { "ok" } else { "not_connected" }
    };
    json!({
        "city": c[stored::config::CITY].as_str().unwrap_or(default_city()),
        "located": c[stored::config::PLACE].is_object() || !c[stored::config::CITY].is_string(), // false: a city saved by name only, which can mean several towns
        // only the client ID to fill the setup dialog (never the secret)
        "google_id": c["google"]["client_id"].as_str().unwrap_or(""),
        "spotify_id": c["spotify"]["client_id"].as_str().unwrap_or(""),
        "google_permission": google_full_permission(), // whether the calendar list permission was granted too
        "google": account_state("google"), "spotify": account_state("spotify"),
        // Outlook: only whether the app registration is there (the accounts are in "mail_accounts")
        "microsoft": if creds("microsoft").is_ok() { "ok" } else { "no_credentials" },
        "microsoft_id": c["microsoft"]["client_id"].as_str().unwrap_or(""),
        // extra mail accounts: address, Gmail or Outlook, and whether they still work
        "mail_accounts": t[stored::tokens::MAIL].as_object().into_iter().flatten()
            .map(|(e, v)| json!({ "email": e, "type": mail_kind(v), "added": v[stored::tokens::ADDED].as_u64().unwrap_or(0),
                "status": if v["refresh_token"].is_string() { "ok" } else { "not_connected" } })).collect::<Vec<_>>(),
        "calendar_links": link_list(&c),
        "pin_reset": c[stored::config::PIN_RESET] == true,
        "version": env!("CARGO_PKG_VERSION"),
        "shortcut": tray::shortcut(),
        "shortcuts": tray::names(),
    })
}

/// Validates the city and writes it to config.json; returns the city name found. {"pin_reset": false} only takes the PIN reset line out.
fn config_set(b: &str) -> Result<Value, String> {
    let r: Value = serde_json::from_str(b).map_err(|e| e.to_string())?;
    if r["pin_reset"] == false {
        let mut c = read_config()?;
        c.as_object_mut().expect("object").remove(stored::config::PIN_RESET);
        return write_config(&c).map(|_| Value::Null);
    }
    // a place chosen in the picker is saved with its coordinates: the name alone can mean several towns
    let y = if r["place"].is_object() { check_place(&r["place"])? } else { locate(city_name(r["city"].as_str().unwrap_or(""))?)? };
    let mut c = read_config()?;
    c[stored::config::CITY] = y["name"].clone();
    c[stored::config::PLACE] = stored_place(&y);
    write_config(&c)?;
    Ok(y["name"].clone())
}

/// Target allowed in the launcher: an existing .exe/.lnk/.url/.appref-ms file or a game store link
fn check_app(path: &str) -> Result<(), String> {
    if let Some((scheme, _)) = path.split_once("://") {
        return match scheme {
            "steam" | "com.epicgames.launcher" => Ok(()),
            _ => Err(l("Only steam:// and Epic links can be opened").into()),
        };
    }
    let p = std::path::Path::new(path);
    let ext = p.extension().and_then(|e| e.to_str()).unwrap_or("").to_ascii_lowercase();
    if !matches!(ext.as_str(), "exe" | "lnk" | "url" | "appref-ms") {
        return Err(l("Only .exe, .lnk and .url files can be added").into());
    }
    if !p.is_absolute() || !p.is_file() {
        return Err(l("File not found (it may have been moved or deleted)").into());
    }
    Ok(())
}

fn open_app(path: &str, admin: bool) -> Result<Value, String> {
    check_app(path)?;
    let p = std::path::Path::new(path);
    if admin {
        // "runas": Windows asks for permission (UAC); a value above 32 means it started
        use windows_sys::Win32::UI::Shell::ShellExecuteW;
        let g = |s: &std::ffi::OsStr| -> Vec<u16> { use std::os::windows::ffi::OsStrExt; s.encode_wide().chain([0]).collect() };
        let (verb, file, folder) = (g("runas".as_ref()), g(p.as_os_str()), g(p.parent().unwrap_or(p).as_os_str()));
        let r = unsafe { ShellExecuteW(std::ptr::null_mut(), verb.as_ptr(), file.as_ptr(), std::ptr::null(), folder.as_ptr(), 1) } as isize;
        return if r > 32 { Ok(Value::Null) } else { Err(l("Could not open as administrator (not allowed or the file is missing)").into()) };
    }
    // .exe runs in its own folder (games look for their files there); if it needs admin rights the shell handles it
    if p.extension().is_some_and(|e| e.eq_ignore_ascii_case("exe"))
        && std::process::Command::new(p).current_dir(p.parent().unwrap_or(p)).spawn().is_ok()
    {
        return Ok(Value::Null);
    }
    quiet("explorer").arg(path).spawn().map_err(|e| e.to_string())?;
    Ok(Value::Null)
}

/// PowerShell script; input is passed only through an environment variable (no text is spliced into the script), output is UTF-8
fn ps(script: &str, input: &str) -> Result<String, String> {
    let o = quiet("powershell")
        .args(["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", &format!("[Console]::OutputEncoding=[Text.Encoding]::UTF8;{script}")])
        .env("RYOCS_INPUT", input)
        .output()
        .map_err(|e| e.to_string())?;
    Ok(String::from_utf8_lossy(&o.stdout).trim().to_string())
}

/// File icons (PNG, data: URL). For a shortcut the target's icon is used: no Windows arrow overlay
fn app_icons(b: &str) -> Result<Value, String> {
    let v: Value = serde_json::from_str(b).map_err(|e| e.to_string())?;
    let paths: Vec<&str> = v["paths"].as_array().into_iter().flatten().filter_map(|y| y.as_str())
        .filter(|y| !y.contains("://") && check_app(y).is_ok()).take(80).collect();
    let output = ps(r#"Add-Type -AssemblyName System.Drawing;$o=@{};$k=New-Object -ComObject WScript.Shell;foreach($p in ($env:RYOCS_INPUT|ConvertFrom-Json)){try{$h=$p;if($p -like '*.lnk'){$s=$k.CreateShortcut($p);$i=($s.IconLocation -split ',')[0];$h=@($i,$s.TargetPath,$p)|?{$_ -and (Test-Path -LiteralPath $_ -PathType Leaf)}|select -First 1}elseif($p -like '*.url'){$i=(Select-String -LiteralPath $p -Pattern '^IconFile=(.+)$'|select -First 1).Matches.Groups[1].Value;if($i -and (Test-Path -LiteralPath $i)){$h=$i}};$b=[System.Drawing.Icon]::ExtractAssociatedIcon($h).ToBitmap();$m=New-Object IO.MemoryStream;$b.Save($m,[System.Drawing.Imaging.ImageFormat]::Png);$o[[string]$p]='data:image/png;base64,'+[Convert]::ToBase64String($m.ToArray())}catch{}};$o|ConvertTo-Json -Compress"#, &serde_json::to_string(&paths).unwrap_or_default())?;
    Ok(serde_json::from_str(&output).unwrap_or(json!({})))
}

/// Quick link icon: the site's own favicon, fetched from the site itself (no third-party icon service learns the user's links).
/// /favicon.ico first; if that is not an image, the first <link rel="…icon…"> of the home page. Returned as a data: URL.
fn favicon(address: &str) -> Result<Value, String> {
    let u = url::Url::parse(address).map_err(|e| e.to_string())?;
    if !matches!(u.scheme(), "http" | "https") || u.host_str().is_none() {
        return Err("not an http(s) address".into());
    }
    let load = |a: &str| -> Option<(String, Vec<u8>)> {
        let r = AGENT.get(a).call().ok()?;
        let kind = r.content_type().to_string();
        let mut b = Vec::new();
        r.into_reader().take(300_000).read_to_end(&mut b).ok()?;
        Some((kind, b))
    };
    let image = |(kind, b): (String, Vec<u8>)| icon_type(&kind, &b).map(|t| (t, b));
    let root = u.join("/").map_err(|e| e.to_string())?;
    let found = root.join("/favicon.ico").ok().and_then(|a| load(a.as_str())).and_then(image).or_else(|| {
        let (_, page) = load(root.as_str())?;
        let href = icon_href(&String::from_utf8_lossy(&page))?;
        load(root.join(&href).ok()?.as_str()).and_then(image)
    });
    use base64::Engine;
    let (kind, b) = found.ok_or("no icon")?;
    Ok(Value::String(format!("data:{kind};base64,{}", base64::engine::general_purpose::STANDARD.encode(b))))
}
/// Image type of a downloaded icon from its header or its first bytes (servers often send .ico as octet-stream); None if not an image.
fn icon_type(kind: &str, b: &[u8]) -> Option<String> {
    if b.is_empty() {
        return None;
    }
    if b.starts_with(&[0, 0, 1, 0]) {
        return Some("image/x-icon".into());
    }
    if b.starts_with(b"\x89PNG") {
        return Some("image/png".into());
    }
    let t = kind.split(';').next().unwrap_or("").trim().to_ascii_lowercase();
    t.starts_with("image/").then_some(t) // an SVG shown in <img> cannot run scripts
}
/// href of the first <link> whose rel contains "icon" (icon, shortcut icon, apple-touch-icon).
fn icon_href(html: &str) -> Option<String> {
    let k = html.to_ascii_lowercase();
    let mut i = 0;
    while let Some(j) = k[i..].find("<link") {
        let start = i + j;
        let end = start + k[start..].find('>')?;
        let tag = &k[start..end];
        let attr = |name: &str| {
            let p = tag.find(&format!("{name}="))? + name.len() + 1;
            let q = tag[p..].chars().next()?;
            let (a, b) = if q == '"' || q == '\'' { (p + 1, tag[p + 1..].find(q)? + p + 1) } else { (p, tag[p..].find(char::is_whitespace).map_or(tag.len(), |x| x + p)) };
            Some((a, b))
        };
        if attr("rel").is_some_and(|(a, b)| tag[a..b].contains("icon")) {
            let (a, b) = attr("href")?;
            return Some(html[start + a..start + b].trim().to_string()); // original case: paths are case-sensitive
        }
        i = end;
    }
    None
}

/// Desktop shortcuts (user and public desktop; including a desktop moved to OneDrive)
fn desktop_shortcuts() -> Result<Value, String> {
    let mut dirs: Vec<PathBuf> = ["USERPROFILE", "OneDrive", "PUBLIC"].iter().filter_map(std::env::var_os).map(|d| PathBuf::from(d).join("Desktop")).collect();
    dirs.dedup();
    let mut l: Vec<Value> = dirs.iter().filter_map(|d| fs::read_dir(d).ok()).flatten().flatten().map(|e| e.path())
        .filter(|p| check_app(&p.to_string_lossy()).is_ok())
        .map(|p| json!({ "name": p.file_stem().map(|s| s.to_string_lossy().to_string()).unwrap_or_default(), "path": p.to_string_lossy() }))
        .collect();
    l.sort_by_key(|v| v["name"].as_str().unwrap_or("").to_lowercase());
    l.dedup_by(|a, b| a["name"] == b["name"]);
    Ok(json!(l))
}

/// Windows file picker (opens on top); empty if cancelled
fn pick_file() -> Result<Value, String> {
    // the texts go in through RYOCS_INPUT (they come from the dictionary like any other text): the script itself has no language
    let input = json!({ "t": l("Choose an app or game"), "f": l("Apps and shortcuts").replace('|', "") }); // a | would split the filter and the dialog would not open
    let y = ps(r#"$g=$env:RYOCS_INPUT|ConvertFrom-Json;Add-Type -AssemblyName System.Windows.Forms;$f=New-Object System.Windows.Forms.Form -Property @{TopMost=$true};$d=New-Object System.Windows.Forms.OpenFileDialog;$d.Title=$g.t;$d.Filter=$g.f+'|*.exe;*.lnk;*.url;*.appref-ms';if($d.ShowDialog($f) -eq 'OK'){$d.FileName}"#, &input.to_string())?;
    Ok(json!(y))
}

/// Opens in the default browser; http(s) only (blocks running files/programs).
fn open_url(u: &str) -> Result<Value, String> {
    let url = url::Url::parse(u).map_err(|_| l("Invalid address").to_string())?;
    if !matches!(url.scheme(), "http" | "https") {
        return Err(l("Only http/https addresses can be opened").into());
    }
    // no shell: & signs in the URL cause no trouble
    quiet("rundll32").args(["url.dll,FileProtocolHandler", url.as_str()]).spawn().map_err(|e| e.to_string())?;
    Ok(Value::Null)
}

/// Child process that runs without opening a console window.
fn quiet(cmd: &str) -> std::process::Command {
    use std::os::windows::process::CommandExt;
    let mut c = std::process::Command::new(cmd);
    c.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
    c
}

const RUN_KEY: &str = r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run";

fn autostart(set: Option<bool>) -> Result<Value, String> {
    if let Some(on) = set {
        let exe = std::env::current_exe().map_err(|e| e.to_string())?;
        let mut c = quiet("reg");
        if on {
            c.args(["add", RUN_KEY, "/v", "RYOCS", "/t", "REG_SZ", "/d", &format!("\"{}\" {}", exe.display(), stored::START_HIDDEN), "/f"]);
        } else {
            c.args(["delete", RUN_KEY, "/v", "RYOCS", "/f"]);
        }
        c.output().map_err(|e| e.to_string())?;
    }
    let on = quiet("reg").args(["query", RUN_KEY, "/v", "RYOCS"]).output().map(|o| o.status.success()).unwrap_or(false);
    Ok(json!(on))
}

fn notify(b: &str) -> Result<Value, String> {
    use tauri_winrt_notification::Toast;
    let r: Value = serde_json::from_str(b).map_err(|e| e.to_string())?;
    let mut t = Toast::new(AUMID).title(r["title"].as_str().unwrap_or("RYOCS")).text1(r["text"].as_str().unwrap_or(""));
    if let Some(m) = r["text2"].as_str().filter(|m| !m.is_empty()) {
        t = t.text2(m); // an empty second line is not added
    }
    t.show().map_err(|e| e.to_string())?;
    Ok(Value::Null)
}

/// Registers the app ID so notifications show the "RYOCS" name and icon as the source.
fn register_aumid() {
    let icon = dir().join("ryocs.png");
    // written at every start: after an icon update notifications must not show the old one
    fs::write(&icon, include_bytes!("../assets/ryocs.png")).ok();
    let key = format!(r"HKCU\Software\Classes\AppUserModelId\{AUMID}");
    quiet("reg").args(["add", &key, "/v", "DisplayName", "/d", "RYOCS", "/f"]).status().ok();
    quiet("reg").args(["add", &key, "/v", "IconUri", "/d", &icon.display().to_string(), "/f"]).status().ok();
}

/// Today's local date for backup and export names: a save at 01:00 in Istanbul belongs to that day, not to yesterday in UTC.
fn today() -> String {
    let mut t: windows_sys::Win32::Foundation::SYSTEMTIME = unsafe { std::mem::zeroed() };
    unsafe { windows_sys::Win32::System::SystemInformation::GetLocalTime(&mut t) };
    format!("{:04}-{:02}-{:02}", t.wYear, t.wMonth, t.wDay)
}
/// YYYY-MM-DD from a day count (since 1970) (Howard Hinnant civil_from_days).
fn ymd(days: i64) -> String {
    let z = days + 719_468;
    let era = z.div_euclid(146_097);
    let doe = z - era * 146_097;
    let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let (d, m) = (doy - (153 * mp + 2) / 5 + 1, if mp < 10 { mp + 3 } else { mp - 9 });
    format!("{:04}-{:02}-{:02}", yoe + era * 400 + (m <= 2) as i64, m, d)
}

/// Backs up data.json before the first save of the day; keeps the last 14 days.
fn backup() {
    let b = dir().join(stored::file::BACKUPS);
    fs::create_dir_all(&b).ok();
    let f = b.join(format!("data-{}.json", today()));
    if !f.exists() && fs::copy(dir().join(stored::file::DATA), &f).is_err() {
        return;
    }
    // only dated files (data-YYYY-MM-DD.json) count toward the 14; the undo / OneDrive copies stay
    let mut all: Vec<_> = fs::read_dir(&b).into_iter().flatten().flatten().map(|e| e.path())
        .filter(|p| p.file_name().and_then(|n| n.to_str()).is_some_and(|n| is_backup_name(n) && n.len() == 20)).collect();
    all.sort();
    for p in all.iter().rev().skip(14) {
        fs::remove_file(p).ok();
    }
}

const TR_HOLIDAYS: &str = "tr.turkish#holiday@group.v.calendar.google.com";

/// Calendar ID: e-mail, "primary" or "...#holiday@group.v.calendar.google.com" forms.
fn is_calendar_id(s: &str) -> bool {
    !s.is_empty() && s.len() <= 256 && s.bytes().all(|c| c.is_ascii_alphanumeric() || b"@._#-+".contains(&c))
}

/// calendars/{calendar}/... address; # and @ in the ID are encoded as a path segment.
fn calendar_url(calendar_id: &str, rest: &[&str]) -> Result<url::Url, String> {
    let mut u = url::Url::parse("https://www.googleapis.com/calendar/v3/calendars").map_err(|e| e.to_string())?;
    u.path_segments_mut().map_err(|_| "invalid address".to_string())?.push(calendar_id).extend(rest);
    Ok(u)
}

/// Gmail message IDs go into URL paths: letters/digits only.
fn is_mail_id(i: &str) -> bool {
    !i.is_empty() && i.len() <= 64 && i.bytes().all(|c| c.is_ascii_alphanumeric())
}

/// Gmail: unread count in the inbox and the headers of the last `n` inbox messages (card setting, 15 by default), each with its unread state.
/// Reading works with the old gmail.readonly permission too; marking as read needs gmail.modify ("no_permission" otherwise).
/// All accounts: the main Google one (its failure is the card's error, as before) and the extra Gmail accounts (each fetched at
/// the same time; a failing one is reported in "accounts" and the others still come). Mail of all accounts, newest first.
fn mail(n: usize) -> Result<Value, String> {
    let n = &n.clamp(5, 50).to_string();
    // without a main Google account the extra accounts (e.g. Outlook only) still show
    let has_extra = read_tokens()[stored::tokens::MAIL].as_object().is_some_and(|o| !o.is_empty());
    let main_auth = match token(&provider("google")?) {
        Ok(t) => Some(format!("Bearer {t}")),
        Err(e) if has_extra && (e == "no_credentials" || e == "not_connected") => None,
        Err(e) => return Err(e),
    };
    if main_auth.is_some() && !read_tokens()["google"]["scope"].as_str().is_some_and(|s| s.contains("gmail.readonly") || s.contains("gmail.modify")) {
        return Err("no_permission".into());
    }
    let main_address = main_auth.as_deref().and_then(main_email).unwrap_or_default();
    let extras: Vec<(String, bool)> = read_tokens()[stored::tokens::MAIL].as_object()
        .map(|o| o.iter().filter(|(e, _)| **e != main_address).map(|(e, v)| (e.clone(), mail_kind(v) == "microsoft")).collect()).unwrap_or_default();
    let (a, extra) = thread::scope(|k| {
        let jobs: Vec<_> = extras.iter().map(|(e, ms)| k.spawn(move || (e.clone(), mail_token(e).and_then(|t| {
            let auth = format!("Bearer {t}");
            if *ms { outlook_inbox(e, &auth, n) } else { gmail_inbox(e, &auth, n) }
        })))).collect();
        let a = main_auth.as_deref().map(|auth| gmail_inbox(&main_address, auth, n));
        (a, jobs.into_iter().filter_map(|i| i.join().ok()).collect::<Vec<_>>())
    });
    let (mut accounts, mut list, mut total) = (vec![], vec![], 0);
    if let Some(a) = a.transpose()? {
        accounts.push(json!({ "email": main_address, "main": true, "unread": a["unread"] }));
        list = a["list"].as_array().cloned().unwrap_or_default();
        total = a["unread"].as_u64().unwrap_or(0);
    }
    for (e, r) in extra {
        match r {
            Ok(v) => {
                total += v["unread"].as_u64().unwrap_or(0);
                accounts.push(json!({ "email": e, "unread": v["unread"] }));
                list.extend(v["list"].as_array().cloned().unwrap_or_default());
            }
            Err(h) => accounts.push(json!({ "email": e, "error": h })),
        }
    }
    list.sort_by_key(|m| std::cmp::Reverse(m["t"].as_i64().unwrap_or(0)));
    Ok(json!({ "unread": total, "list": list, "accounts": accounts }))
}
/// An Outlook message id as Graph gives it (base64-like); anything else never reaches a URL.
fn is_outlook_id(i: &str) -> bool {
    !i.is_empty() && i.len() <= 400 && i.bytes().all(|c| c.is_ascii_alphanumeric() || b"-_=+/".contains(&c))
}
/// "2026-11-23T10:05:00Z" (Graph's UTC time) → ms since 1970 (days_from_civil, the inverse of ymd()).
fn iso_ms(s: &str) -> Option<i64> {
    let n = |a: usize, b: usize| s.get(a..b)?.parse::<i64>().ok();
    let (y, m, d, h, mins, secs) = (n(0, 4)?, n(5, 7)?, n(8, 10)?, n(11, 13)?, n(14, 16)?, n(17, 19)?);
    let y2 = if m <= 2 { y - 1 } else { y };
    let era = y2.div_euclid(400);
    let yoe = y2 - era * 400;
    let doy = (153 * (if m > 2 { m - 3 } else { m + 9 }) + 2) / 5 + d - 1;
    let day = era * 146_097 + yoe * 365 + yoe / 4 - yoe / 100 + doy - 719_468;
    Some(((day * 24 + h) * 60 + mins) * 60_000 + secs * 1000)
}
/// One Outlook mailbox through Microsoft Graph, in the same shape as a Gmail one; "link" opens the message in Outlook on the web.
fn outlook_inbox(account: &str, auth: &str, n: &str) -> Result<Value, String> {
    let g = "https://graph.microsoft.com/v1.0/me/mailFolders/inbox";
    let inbox = body(AGENT.get(g).query("$select", "unreadItemCount").set("Authorization", auth).call())?;
    let l = body(AGENT.get(&format!("{g}/messages")).query("$top", n).query("$orderby", "receivedDateTime desc")
        .query("$select", "id,subject,from,receivedDateTime,isRead,bodyPreview,webLink").set("Authorization", auth).call())?;
    let list: Vec<Value> = l["value"].as_array().into_iter().flatten().filter(|m| m["id"].as_str().is_some_and(is_outlook_id)).map(|m| {
        let (name, address) = (m["from"]["emailAddress"]["name"].as_str().unwrap_or(""), m["from"]["emailAddress"]["address"].as_str().unwrap_or(""));
        json!({
            "id": m["id"], "account": account, "subject": m["subject"].as_str().unwrap_or(""),
            "from": if name.is_empty() { address.to_string() } else { format!("\"{name}\" <{address}>") },
            "t": m["receivedDateTime"].as_str().and_then(iso_ms), "unread": m["isRead"] == false,
            "preview": m["bodyPreview"].as_str().map(|t| t.chars().take(200).collect::<String>()),
            "link": m["webLink"].as_str().filter(|u| u.starts_with("https://outlook.")),
        })
    }).collect();
    Ok(json!({ "unread": inbox["unreadItemCount"], "list": list }))
}
/// One mailbox: unread count in the inbox and the last `n` inbox messages; each message carries its account.
fn gmail_inbox(account: &str, auth: &str, n: &str) -> Result<Value, String> {
    let g = "https://gmail.googleapis.com/gmail/v1/users/me";
    let inbox = body(AGENT.get(&format!("{g}/labels/INBOX")).query("fields", "messagesUnread").set("Authorization", auth).call())?;
    let list_ids = |q: &str| -> Result<Vec<String>, String> {
        let l = body(AGENT.get(&format!("{g}/messages")).query("q", q).query("maxResults", n)
            .query("fields", "messages(id)").set("Authorization", auth).call())?;
        Ok(l["messages"].as_array().into_iter().flatten().filter_map(|m| m["id"].as_str()).filter(|i| is_mail_id(i)).map(String::from).collect())
    };
    let ids = list_ids("in:inbox")?;
    // the unread state changes, the headers do not: a second id-only list says which of the listed ones are unread
    let unread = list_ids("is:unread in:inbox")?;
    // headers of a message do not change: only new ids are fetched; the memory keeps just the current list, per account
    static CACHE: LazyLock<Mutex<HashMap<String, HashMap<String, Value>>>> = LazyLock::new(Default::default);
    let fresh: Vec<&String> = { let o = lock(&CACHE); ids.iter().filter(|i| !o.get(account).is_some_and(|h| h.contains_key(*i))).collect() };
    // 10 at a time: 50 at once (the largest card setting) is 250 quota units, Gmail's per-second limit, and the extra ones fail with 429
    let fetched: Vec<Value> = fresh.chunks(10).flat_map(|group| thread::scope(|k| {
        let jobs: Vec<_> = group.iter().map(|id| { k.spawn(move || {
            body(AGENT.get(&format!("{g}/messages/{id}")).query("format", "metadata")
                .query("metadataHeaders", "From").query("metadataHeaders", "Subject")
                .query("fields", "id,threadId,internalDate,snippet,payload/headers").set("Authorization", auth).call())
        })}).collect();
        jobs.into_iter().filter_map(|h| h.join().ok()?.ok()).collect::<Vec<Value>>()
    })).collect();
    let messages = merge_mail(lock(&CACHE).entry(account.to_string()).or_default(), fetched, &ids);
    let header = |m: &Value, name: &str| m["payload"]["headers"].as_array().into_iter().flatten()
        .find(|h| h["name"].as_str().is_some_and(|n| n.eq_ignore_ascii_case(name))).and_then(|h| h["value"].as_str()).unwrap_or("").to_string();
    let list: Vec<Value> = messages.iter().map(|m| json!({
        "id": m["id"], "account": account, "subject": header(m, "Subject"), "from": header(m, "From"), "thread": m["threadId"], "t": m["internalDate"].as_str().and_then(|t| t.parse::<i64>().ok()),
        "unread": m["id"].as_str().is_some_and(|i| unread.iter().any(|o| o == i)),
        "preview": m["snippet"].as_str().map(|t| t.chars().take(200).collect::<String>()),
    })).collect();
    Ok(json!({ "unread": inbox["messagesUnread"], "list": list }))
}

/// Changes one message's labels: read (UNREAD off), unread (UNREAD on) or archive (INBOX off, it stays in All Mail).
/// These are the only changes RYOCS makes in the mailbox: nothing is deleted or sent.
fn mail_action(req_body: &str) -> Result<Value, String> {
    let v: Value = serde_json::from_str(req_body).map_err(|e| e.to_string())?;
    let action = v["action"].as_str().unwrap_or("read");
    let account = v["account"].as_str().unwrap_or("");
    // Outlook: Graph marks with isRead and archives by moving to the Archive folder
    if mail_kind(&read_tokens()[stored::tokens::MAIL][account]) == "microsoft" {
        let id = v["id"].as_str().filter(|i| is_outlook_id(i)).ok_or(l("invalid id"))?;
        let u = format!("https://graph.microsoft.com/v1.0/me/messages/{}", url::form_urlencoded::byte_serialize(id.as_bytes()).collect::<String>());
        let auth = format!("Bearer {}", mail_token(account)?);
        match action {
            "read" | "unread" => body(AGENT.request("PATCH", &u).set("Authorization", &auth).send_json(json!({ "isRead": action == "read" })))?,
            "archive" => body(AGENT.post(&format!("{u}/move")).set("Authorization", &auth).send_json(json!({ "destinationId": "archive" })))?,
            _ => return Err(l("invalid action").into()),
        };
        return Ok(json!(true));
    }
    let id = v["id"].as_str().filter(|i| is_mail_id(i)).ok_or(l("invalid id"))?;
    let change = match action {
        "read" => json!({ "removeLabelIds": ["UNREAD"] }),
        "unread" => json!({ "addLabelIds": ["UNREAD"] }),
        "archive" => json!({ "removeLabelIds": ["INBOX"] }),
        _ => return Err(l("invalid action").into()),
    };
    // an extra account by its address; the main one when none is given or it is the main address
    let auth = if !account.is_empty() && read_tokens()[stored::tokens::MAIL][account].is_object() {
        format!("Bearer {}", mail_token(account)?)
    } else {
        let a = format!("Bearer {}", token(&provider("google")?)?);
        if !read_tokens()["google"]["scope"].as_str().is_some_and(|s| s.contains("gmail.modify")) {
            return Err("no_permission".into());
        }
        a
    };
    body(AGENT.post(&format!("https://gmail.googleapis.com/gmail/v1/users/me/messages/{id}/modify")).set("Authorization", &auth)
        .send_json(change))?;
    Ok(json!(true))
}

/// Adds the newly fetched messages to the memory, drops the ones no longer unread, returns them in the order of `idler`.
fn merge_mail(o: &mut HashMap<String, Value>, fetched: Vec<Value>, ids: &[String]) -> Vec<Value> {
    for m in fetched { if let Some(i) = m["id"].as_str() { o.insert(i.into(), m); } }
    o.retain(|i, _| ids.contains(i));
    ids.iter().filter_map(|i| o.get(i).cloned()).collect()
}
fn google_full_permission() -> bool {
    read_tokens()["google"]["scope"].as_str().is_some_and(|s| s.contains("calendar.calendarlist"))
}

/// The list of calendars, fetched again when it is older than 10 minutes. Its age counts from the fetch, not from the last use.
fn calendar_list(fetch: impl FnOnce() -> Result<Value, String>) -> Result<Value, String> {
    let cached = lock(&CALENDAR_LIST).as_ref().filter(|(t, _)| t.elapsed() < Duration::from_secs(600)).map(|(_, v)| v.clone());
    if let Some(v) = cached { return Ok(v); }
    let v = fetch()?;
    *lock(&CALENDAR_LIST) = Some((std::time::Instant::now(), v.clone()));
    Ok(v)
}

/// The calendars Google shows: the ones ticked there, and the main one.
fn google_calendars(auth: &str) -> Result<Vec<Value>, String> {
    let l = calendar_list(|| body(AGENT.get("https://www.googleapis.com/calendar/v3/users/me/calendarList")
        .query("fields", "items(id,summary,summaryOverride,primary,selected,backgroundColor,accessRole)")
        .set("Authorization", auth).call()))?;
    Ok(l["items"].as_array().cloned().unwrap_or_default().into_iter().filter(|c| c["selected"] == true || c["primary"] == true).collect())
}

/// Events of all visible calendars (and the regional holidays); each event gets its calendar as "_t".
fn calendar(req_body: &str) -> Result<Value, String> {
    let r: Value = serde_json::from_str(req_body).unwrap_or_default();
    let auth = format!("Bearer {}", token(&provider("google")?)?);
    let (min, max) = (r["min"].as_str().unwrap_or(""), r["max"].as_str().unwrap_or(""));
    let list = google_calendars(&auth);
    // 403: an old connection only has the events permission; continue with the primary calendar, the UI suggests updating the permission
    let missing_permission = matches!(&list, Err(e) if e.starts_with("403"));
    let mut calendars: Vec<Value> = match list {
        Ok(l) => l.into_iter()
            .map(|c| json!({
                "id": c["id"],
                // the primary calendar's name is the e-mail address; show the user "Main calendar"
                "name": c["summaryOverride"].as_str()
                    .or(if c["primary"].as_bool() == Some(true) { Some(crate::l("Main calendar")) } else { c["summary"].as_str() })
                    .unwrap_or(crate::l("Calendar")),
                "color": c["backgroundColor"].as_str().unwrap_or("#8fb996"),
                "writable": matches!(c["accessRole"].as_str(), Some("owner" | "writer")),
            }))
            .collect(),
        Err(_) if missing_permission => vec![],
        Err(e) => return Err(e),
    };
    if calendars.is_empty() {
        calendars.push(json!({ "id": "primary", "name": l("Calendar"), "color": "#8fb996", "writable": true }));
    }
    // "none": the user turned public holidays off
    let holidays = r["holidays"].as_str().filter(|t| is_calendar_id(t) && t.ends_with("#holiday@group.v.calendar.google.com")).unwrap_or(TR_HOLIDAYS);
    if r["holidays"] != "none" && !calendars.iter().any(|c| c["id"] == holidays) {
        let name = if holidays == TR_HOLIDAYS { l("Holidays in Turkey") } else { l("Holidays") };
        calendars.push(json!({ "id": holidays, "name": name, "color": "#e9a25b", "writable": false }));
    }
    let outcome: Vec<Result<Value, String>> = thread::scope(|k| {
        let jobs: Vec<_> = calendars.iter().map(|c| {
            let (id, auth) = (c["id"].as_str().unwrap_or("primary").to_string(), &auth);
            k.spawn(move || {
                // a busy calendar has more than one page of 250 events (at most 4 pages: 1000 events per calendar)
                let (mut items, mut page) = (vec![], None::<String>);
                for _ in 0..4 {
                    let mut q = AGENT.request_url("GET", &calendar_url(&id, &["events"])?)
                        .query("timeMin", min).query("timeMax", max)
                        .query("singleEvents", "true").query("orderBy", "startTime").query("maxResults", "250")
                        // only the fields the UI uses: on a slow network the response is several times smaller
                        .query("fields", "nextPageToken,items(id,summary,start,end,recurringEventId,location,htmlLink,hangoutLink,conferenceData/entryPoints(uri,entryPointType),extendedProperties,description,eventType)");
                    if let Some(t) = &page {
                        q = q.query("pageToken", t);
                    }
                    let v = body(q.set("Authorization", auth).call())?;
                    items.extend(v["items"].as_array().cloned().unwrap_or_default());
                    match v["nextPageToken"].as_str() {
                        Some(t) => page = Some(t.into()),
                        None => break,
                    }
                }
                Ok(json!({ "items": items }))
            })
        }).collect();
        jobs.into_iter().map(|h| h.join().unwrap_or(Err("thread".into()))).collect()
    });
    let (mut items, mut errors) = (vec![], vec![]);
    for (c, r) in calendars.iter().zip(outcome) {
        match r {
            Ok(v) => items.extend(v["items"].as_array().cloned().unwrap_or_default().into_iter().map(|mut e| {
                e["_t"] = c["id"].clone();
                e
            })),
            Err(e) => errors.push(json!({ "name": c["name"], "error": e })),
        }
    }
    if items.is_empty() && errors.len() == calendars.len() {
        return Err(errors[0]["error"].as_str().unwrap_or(l("Could not load the calendar")).into()); // none could be fetched: a connection problem
    }
    Ok(json!({ "items": items, "calendars": calendars, "missing_permission": missing_permission, "errors": errors }))
}

/// Every year on that day. Calendars skip 29 February in other years: it is then on the last day of February.
fn yearly_rule(start: &Value) -> &'static str {
    if start["date"].as_str().is_some_and(|d| d.ends_with("-02-29")) { "RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=-1" } else { "RRULE:FREQ=YEARLY" }
}

/// Adds an event. Important dates (types) can repeat every year, do not show as busy, and keep their type in the event.
fn calendar_add(req_body: &str) -> Result<Value, String> {
    let r: Value = serde_json::from_str(req_body).map_err(|e| e.to_string())?;
    if r["summary"].as_str().is_none_or(|s| s.trim().is_empty()) || !r["start"].is_object() || !r["end"].is_object() {
        return Err(l("Title and date are required").into());
    }
    let calendar_id = r["calendar"].as_str().unwrap_or("primary");
    if !is_calendar_id(calendar_id) {
        return Err(l("Invalid calendar").into());
    }
    let mut event = json!({ "summary": r["summary"], "start": r["start"], "end": r["end"] });
    if r["yearly"].as_bool() == Some(true) {
        event["recurrence"] = json!([yearly_rule(&r["start"])]);
    }
    if let Some(kind) = r["kind"].as_str().filter(|t| stored::event::KINDS.contains(t)) {
        event["transparency"] = json!("transparent");
        event["extendedProperties"] = json!({ "private": { (stored::event::KIND): kind } });
        if let Some(y) = r["year"].as_u64().filter(|y| (1900..=2100).contains(y)) {
            event["extendedProperties"]["private"][stored::event::YEAR] = json!(y.to_string()); // for age / anniversary year
        }
    }
    let t = token(&provider("google")?)?;
    body(AGENT.request_url("POST", &calendar_url(calendar_id, &["events"])?).set("Authorization", &format!("Bearer {t}")).send_json(event))
}

/// Edits an event: title and/or start + end (PATCH: only the fields sent change). Checked like adding, before any network call.
fn calendar_edit(b: &str) -> Result<Value, String> {
    let r: Value = serde_json::from_str(b).map_err(|e| e.to_string())?;
    let id = r["id"].as_str().filter(|s| is_event_id(s)).ok_or(l("Invalid event"))?;
    let calendar_id = r["calendar"].as_str().unwrap_or("primary");
    if !is_calendar_id(calendar_id) {
        return Err(l("Invalid calendar").into());
    }
    let mut event = json!({});
    if let Some(s) = r["summary"].as_str() {
        let s = s.trim();
        if s.is_empty() || s.chars().count() > 300 {
            return Err(l("A title is required").into());
        }
        event["summary"] = json!(s);
    }
    // the UI sends the other key as null ({date, dateTime: null}): PATCH merges objects, so a timed event can become all-day
    if r["start"].is_object() && r["end"].is_object() {
        event["start"] = r["start"].clone();
        event["end"] = r["end"].clone();
    }
    if event.as_object().is_some_and(|o| o.is_empty()) {
        return Err(l("Nothing to change").into());
    }
    let t = token(&provider("google")?)?;
    body(AGENT.request_url("PATCH", &calendar_url(calendar_id, &["events", id])?).set("Authorization", &format!("Bearer {t}")).send_json(event))
}

/// Google event ID: letters, digits and underscore only (since it is added to the address).
fn is_event_id(s: &str) -> bool {
    !s.is_empty() && s.len() <= 1024 && s.bytes().all(|c| c.is_ascii_alphanumeric() || c == b'_')
}

fn calendar_delete(b: &str) -> Result<Value, String> {
    let r: Value = serde_json::from_str(b).map_err(|e| e.to_string())?;
    let id = r["id"].as_str().filter(|s| is_event_id(s)).ok_or(l("Invalid event"))?;
    let calendar_id = r["calendar"].as_str().unwrap_or("primary");
    if !is_calendar_id(calendar_id) {
        return Err(l("Invalid calendar").into());
    }
    let t = token(&provider("google")?)?;
    body(AGENT.request_url("DELETE", &calendar_url(calendar_id, &["events", id])?).set("Authorization", &format!("Bearer {t}")).call())
}

/// Only names we generate ourselves are read from the backup folder (no escaping the path).
fn is_backup_name(s: &str) -> bool {
    s == stored::file::UNDO_BACKUP || s == stored::file::ONEDRIVE_BACKUP
        || (s.len() == 20 && s.starts_with("data-") && s.ends_with(".json")
            && s[5..15].bytes().enumerate().all(|(i, c)| if i == 4 || i == 7 { c == b'-' } else { c.is_ascii_digit() }))
}

fn backup_list() -> Value {
    let mut v: Vec<String> = fs::read_dir(dir().join(stored::file::BACKUPS)).into_iter().flatten().flatten()
        .filter_map(|e| e.file_name().into_string().ok()).filter(|s| is_backup_name(s)).collect();
    v.sort();
    v.reverse();
    json!(v)
}

/// The current data as the "undo" backup, before something replaces it. No data yet: nothing to keep; a failed copy stops the replacing.
fn keep_undo_copy() -> Result<(), String> {
    let (d, b) = (dir().join(stored::file::DATA), dir().join(stored::file::BACKUPS));
    if !d.exists() { return Ok(()); }
    fs::create_dir_all(&b).and_then(|_| fs::copy(d, b.join(stored::file::UNDO_BACKUP))).map(|_| ())
        .map_err(|e| format!("{} ({e})", l("Could not make the safety copy; nothing was changed")))
}
/// Replaces the data with new data; keeps the current state as the "undo" backup.
fn replace_data(v: Value) -> Result<Value, String> {
    if !v.is_object() {
        return Err(l("Invalid backup file").into());
    }
    keep_undo_copy()?;
    write_json(stored::file::DATA, &v)?;
    Ok(Value::Null)
}

fn restore_backup(b: &str) -> Result<Value, String> {
    let r: Value = serde_json::from_str(b).map_err(|e| e.to_string())?;
    let name = r["name"].as_str().filter(|s| is_backup_name(s)).ok_or(l("Invalid backup name"))?;
    // read first: replace_data overwrites the "undo" file
    let s = fs::read_to_string(dir().join(stored::file::BACKUPS).join(name)).map_err(|e| e.to_string())?;
    replace_data(serde_json::from_str(&dpapi_decrypt(&s)?).map_err(|e| e.to_string())?)
}

/// The user's Downloads folder, also when it was moved (Known Folder API); None if Windows cannot tell.
fn downloads_folder() -> Option<PathBuf> {
    use windows_sys::Win32::System::Com::CoTaskMemFree;
    use windows_sys::Win32::UI::Shell::{FOLDERID_Downloads, SHGetKnownFolderPath};
    unsafe {
        let mut p = std::ptr::null_mut();
        let ok = SHGetKnownFolderPath(&FOLDERID_Downloads, 0, std::ptr::null_mut(), &mut p) >= 0 && !p.is_null();
        let path = ok.then(|| PathBuf::from(String::from_utf16_lossy(std::slice::from_raw_parts(p, (0..).take_while(|&i| *p.add(i) != 0).count()))));
        CoTaskMemFree(p as _); // also required when the call fails
        path
    }
}

/// Downloads, or its usual place when Windows cannot tell.
fn downloads() -> Result<PathBuf, String> {
    downloads_folder().map_or_else(|| Ok(PathBuf::from(std::env::var("USERPROFILE").map_err(|e| e.to_string())?).join("Downloads")), Ok)
}

/// Opens the folder with the file selected.
fn show_in_explorer(file: &std::path::Path) {
    use std::os::windows::process::CommandExt;
    quiet("explorer").raw_arg(format!("/select,\"{}\"", file.display())).spawn().ok();
}

fn export_data() -> Result<Value, String> {
    let target = downloads()?.join(format!("{}{}.json", stored::file::EXPORT, today()));
    // plain JSON on purpose: the only copy that still opens after a Windows reinstall or on another PC (the UI says it is not encrypted)
    fs::write(&target, serde_json::to_string_pretty(&read_data()?).unwrap_or_default()).map_err(|e| e.to_string())?;
    show_in_explorer(&target);
    Ok(json!(target))
}

/// The name of a look's file. The user's name for it is only a part: no path, no character Windows forbids.
fn look_file_name(name: &str) -> String {
    let name: String = name.chars().filter(|c| !c.is_control() && !"<>:\"/\\|?*".contains(*c)).collect();
    let name: String = name.trim_matches([' ', '.']).chars().take(40).collect();
    if name.is_empty() { "RYOCS look.json".into() } else { format!("RYOCS look - {name}.json") }
}

/// Writes a look (`{ name, data }`) into the folder, never over an existing file.
fn save_look(folder: &std::path::Path, b: &str) -> Result<PathBuf, String> {
    use std::io::Write;
    let v: Value = serde_json::from_str(b).map_err(|e| e.to_string())?;
    let text = serde_json::to_string_pretty(&v["data"]).unwrap_or_default();
    if !v["data"].is_object() || text.len() > 65536 { return Err(l("Invalid value").into()); }
    let name = look_file_name(v["name"].as_str().unwrap_or_default());
    for n in 1..1000 {
        let path = folder.join(if n == 1 { name.clone() } else { format!("{} ({n}).json", name.trim_end_matches(".json")) });
        match fs::OpenOptions::new().write(true).create_new(true).open(&path) {
            Ok(mut f) => return f.write_all(text.as_bytes()).map(|_| path).map_err(|e| e.to_string()),
            Err(e) if e.kind() == std::io::ErrorKind::AlreadyExists => {}
            Err(e) => return Err(e.to_string()),
        }
    }
    Err(l("Invalid value").into())
}

/// A Spotify player command's query value, checked before any request (the UI is the only caller, but the values reach the URL).
fn spotify_value(cmd: &str, b: &str) -> Result<String, String> {
    let v: Value = serde_json::from_str(b).unwrap_or_default();
    let error = || l("Invalid value").to_string();
    match cmd {
        "volume" => v["v"].as_u64().filter(|v| *v <= 100).map(|v| v.to_string()).ok_or(l("Invalid volume").into()),
        "seek" => v["ms"].as_u64().filter(|v| *v <= 24 * 3_600_000).map(|v| v.to_string()).ok_or_else(error),
        "shuffle" => v["on"].as_bool().map(|v| v.to_string()).ok_or_else(error),
        "repeat" => v["mode"].as_str().filter(|m| ["off", "context", "track"].contains(m)).map(String::from).ok_or_else(error),
        // device ids are letters and digits; the id goes into the JSON body
        "transfer" => v["id"].as_str().filter(|i| !i.is_empty() && i.len() <= 128 && i.bytes().all(|c| c.is_ascii_alphanumeric())).map(String::from).ok_or_else(error),
        // the playing track or podcast episode, as Spotify names it (spotify:track:<base62 id>); it goes into the query
        "like" | "unlike" | "liked" => v["uri"].as_str()
            .filter(|u| ["spotify:track:", "spotify:episode:"].iter().any(|o| u.strip_prefix(o).is_some_and(|i| !i.is_empty() && i.len() <= 64 && i.bytes().all(|c| c.is_ascii_alphanumeric()))))
            .map(String::from).ok_or_else(error),
        _ => Ok(String::new()),
    }
}

fn spotify(cmd: &str, b: &str) -> Result<Value, String> {
    let value = spotify_value(cmd, b)?;
    let auth = format!("Bearer {}", token(&provider("spotify")?)?);
    let base = "https://api.spotify.com/v1/me/player";
    // liking needs the library permission added in 1.2.1: an older sign-in has to connect again once
    if matches!(cmd, "like" | "unlike" | "liked") && !read_tokens()["spotify"]["scope"].as_str().is_some_and(|s| s.contains("user-library-modify")) {
        return Err("no_permission".into());
    }
    // the library endpoints Spotify has had since February 2026 (/me/tracks was removed); contains answers [true] or [false]
    let library = "https://api.spotify.com/v1/me/library";
    body(match cmd {
        "liked" => AGENT.get(&format!("{library}/contains")).query("uris", &value).set("Authorization", &auth).call(),
        "like" => AGENT.put(library).query("uris", &value).set("Authorization", &auth).send_string(""),
        "unlike" => AGENT.delete(library).query("uris", &value).set("Authorization", &auth).call(),
        // market: so the hundreds of country codes (available_markets) are not returned; episode: podcasts too (else item is null)
        "" => AGENT.get(base).query("market", "from_token").query("additional_types", "track,episode").set("Authorization", &auth).call(),
        "play" | "pause" => AGENT.put(&format!("{base}/{cmd}")).set("Authorization", &auth).send_string(""),
        "next" | "previous" => AGENT.post(&format!("{base}/{cmd}")).set("Authorization", &auth).send_string(""),
        "queue" | "devices" => AGENT.get(&format!("{base}/{cmd}")).set("Authorization", &auth).call(),
        "volume" => AGENT.put(&format!("{base}/volume")).query("volume_percent", &value).set("Authorization", &auth).send_string(""),
        "seek" => AGENT.put(&format!("{base}/seek")).query("position_ms", &value).set("Authorization", &auth).send_string(""),
        "shuffle" => AGENT.put(&format!("{base}/shuffle")).query("state", &value).set("Authorization", &auth).send_string(""),
        "repeat" => AGENT.put(&format!("{base}/repeat")).query("state", &value).set("Authorization", &auth).send_string(""),
        // keeps playing on the new device if something was playing
        "transfer" => AGENT.put(base).set("Authorization", &auth).send_json(json!({ "device_ids": [value], "play": true })),
        _ => return Err("unknown command".into()),
    })
}

/// Only requests from our own page: blocks DNS rebinding (Host) and POSTs from other sites (Origin).
fn allowed(host: Option<&str>, origin: Option<&str>) -> bool {
    host == Some(ADDR) && origin.is_none_or(|o| o == ORIGIN)
}
/// The Microsoft sign-in comes back to localhost:8765 (what the Azure portal accepts): only that one page, only a plain GET.
/// It needs no key and does nothing without the state of a sign-in started here, like the other callbacks.
fn is_ms_return(host: Option<&str>, origin: Option<&str>, url: &str, get: bool) -> bool {
    get && host == Some(MS_HOST) && origin.is_none() && url.split('?').next() == Some("/callback/microsoft")
}
/// Key made at every start and given only to the app's own window (initialization script, not the served HTML).
/// Without it another Windows user or a browser tab on this PC could read /api/state or start programs through /api/apps/open.
static API_KEY: LazyLock<String> = LazyLock::new(random_token);
/// The answer of a running RYOCS to /api/show (the envelope of every answer of handle()).
fn is_ryocs_reply(body: &str) -> bool {
    serde_json::from_str::<Value>(body).is_ok_and(|v| v["status"] == "ok")
}
/// Nonce of the page's own scripts, new at every start: its security policy runs no other script (src/ui/index.html).
static PAGE_NONCE: LazyLock<String> = LazyLock::new(random_token);
/// The page as served: region, dictionaries and the script nonce filled in.
fn page(nonce: &str) -> String {
    include_str!("ui.gen.html").replace("__REGION__", &region()).replacen("__DICT__", &dict_js(), 1).replace("__NONCE__", nonce)
}
/// The window only ever shows its own page: a link or file dropped on it would otherwise replace the app (no way back without
/// restarting) and the initialization script would hand the key to that page. Links open in the browser through /api/open.
fn navigation_allowed(u: &str) -> bool {
    // about:blank: the empty page WebView2 may start from (nothing to hand a key to)
    u == ORIGIN || u == "about:blank" || u.strip_prefix(ORIGIN).is_some_and(|r| r.starts_with(['/', '?', '#']))
}
/// /api/show stays open: a second RYOCS instance uses it to bring this window forward (it only shows the window).
fn needs_key(path: &str) -> bool {
    path.starts_with("/api/") && path != "/api/show"
}

/// Poppins (SIL Open Font License, assets/fonts/OFL.txt) inside the exe: the UI looks the same on a PC without the font.
const FONTS: [(&str, &[u8]); 10] = [
    ("poppins-300-latin.woff2", include_bytes!("../assets/fonts/poppins-300-latin.woff2")),
    ("poppins-300-ext.woff2", include_bytes!("../assets/fonts/poppins-300-ext.woff2")),
    ("poppins-400-latin.woff2", include_bytes!("../assets/fonts/poppins-400-latin.woff2")),
    ("poppins-400-ext.woff2", include_bytes!("../assets/fonts/poppins-400-ext.woff2")),
    ("poppins-500-latin.woff2", include_bytes!("../assets/fonts/poppins-500-latin.woff2")),
    ("poppins-500-ext.woff2", include_bytes!("../assets/fonts/poppins-500-ext.woff2")),
    ("poppins-600-latin.woff2", include_bytes!("../assets/fonts/poppins-600-latin.woff2")),
    ("poppins-600-ext.woff2", include_bytes!("../assets/fonts/poppins-600-ext.woff2")),
    ("poppins-700-latin.woff2", include_bytes!("../assets/fonts/poppins-700-latin.woff2")),
    ("poppins-700-ext.woff2", include_bytes!("../assets/fonts/poppins-700-ext.woff2")),
];

fn send(req: Request, code: u16, ctype: &str, text: String) {
    let h = Header::from_bytes(&b"Content-Type"[..], ctype.as_bytes()).unwrap();
    req.respond(Response::from_string(text).with_status_code(code).with_header(h)).ok();
}

/// Saves in progress and the time the last one started or ended (ms): quitting waits for them instead of a fixed time.
static SAVES_RUNNING: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);
static LAST_SAVE: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);
fn now_ms() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |d| d.as_millis() as u64)
}
struct SaveRunning;
impl SaveRunning {
    fn begin() -> Self {
        SAVES_RUNNING.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
        LAST_SAVE.store(now_ms(), std::sync::atomic::Ordering::SeqCst);
        SaveRunning
    }
}
impl Drop for SaveRunning {
    fn drop(&mut self) {
        LAST_SAVE.store(now_ms(), std::sync::atomic::Ordering::SeqCst);
        SAVES_RUNNING.fetch_sub(1, std::sync::atomic::Ordering::SeqCst);
    }
}
/// Quit only when no save runs and none started or ended in the last 400 ms (the UI sends queued saves one after another), at most 5 s.
fn wait_for_saves() {
    use std::sync::atomic::Ordering::SeqCst;
    let start = now_ms();
    while now_ms() - start < 5000 && (SAVES_RUNNING.load(SeqCst) > 0 || now_ms().saturating_sub(LAST_SAVE.load(SeqCst)) < 400) {
        thread::sleep(Duration::from_millis(50));
    }
}

fn handle(mut req: Request) {
    let hdr = |n: &'static str| req.headers().iter().find(|h| h.field.equiv(n)).map(|h| h.value.as_str().to_string());
    let (host, origin) = (hdr("Host"), hdr("Origin"));
    if !allowed(host.as_deref(), origin.as_deref()) && !is_ms_return(host.as_deref(), origin.as_deref(), req.url(), *req.method() == Method::Get) {
        return send(req, 403, "text/plain", "forbidden".into());
    }
    let url = req.url().to_string();
    let path = url.split('?').next().unwrap_or("");
    if needs_key(path) && hdr("X-Ryocs").as_deref() != Some(API_KEY.as_str()) {
        return send(req, 403, "text/plain", "forbidden".into());
    }
    let mut b = String::new();
    // 16 MB: data.json with years of notes must still save (1 MB cut it off and the save failed)
    req.as_reader().take(16 << 20).read_to_string(&mut b).ok();
    let post = *req.method() == Method::Post;
    const HTML: &str = "text/html; charset=utf-8";

    if !post && path == "/" {
        return send(req, 200, HTML, page(&PAGE_NONCE));
    }
    if let (false, Some(name)) = (post, path.strip_prefix("/fonts/")) {
        let Some((_, b)) = FONTS.iter().find(|y| y.0 == name) else { return send(req, 404, "text/plain", "not found".into()) };
        let h = |a: &str, d: &str| Header::from_bytes(a.as_bytes(), d.as_bytes()).unwrap();
        req.respond(Response::from_data(b.to_vec()).with_header(h("Content-Type", "font/woff2")).with_header(h("Cache-Control", "max-age=31536000"))).ok();
        return;
    }
    if let (false, Some(name)) = (post, path.strip_prefix("/callback/")) {
        let outcome = provider(name).and_then(|p| callback(&p, &url));
        if outcome.is_ok() {
            post_event(AppEvent::Show(true)); // the user should return from the browser to the app
        }
        let service = match name { "google" => l("Google Calendar"), "gmail" => "Gmail", "microsoft" => "Outlook", _ => "Spotify" };
        return send(req, 200, HTML, result_page(service, outcome));
    }
    let out: Result<Value, String> = if !post && path == "/api/state" {
        read_data()
    } else if post && path == "/api/state" {
        let _k = SaveRunning::begin();
        serde_json::from_str::<Value>(&b).map_err(|e| e.to_string())
            .and_then(|v| { backup(); write_json(stored::file::DATA, &v)?; sync_push(); Ok(Value::Null) })
    } else if post && path == "/api/calendar/add" {
        calendar_add(&b)
    } else if post && path == "/api/calendar/edit" {
        calendar_edit(&b)
    } else if post && path == "/api/calendar/links/add" {
        link_add(&b)
    } else if post && path == "/api/calendar/links/change" {
        link_change(&b)
    } else if post && path == "/api/calendar/links/files" {
        link_files(&b)
    } else if post && path == "/api/notify" {
        notify(&b)
    } else if post && path == "/api/open" {
        serde_json::from_str::<Value>(&b).map_err(|e| e.to_string()).and_then(|v| open_url(v["url"].as_str().unwrap_or("")))
    } else if post && path == "/api/apps/open" {
        serde_json::from_str::<Value>(&b).map_err(|e| e.to_string()).and_then(|v| open_app(v["path"].as_str().unwrap_or(""), v["admin"] == true))
    } else if post && path == "/api/apps/icons" {
        app_icons(&b)
    } else if !post && path == "/api/favicon" {
        url::form_urlencoded::parse(url.split_once('?').map_or("", |x| x.1).as_bytes()).find(|(k, _)| k == "u").ok_or("no address".to_string()).and_then(|(_, u)| favicon(&u))
    } else if !post && path == "/api/apps/desktop" {
        desktop_shortcuts()
    } else if post && path == "/api/apps/browse" {
        pick_file()
    } else if post && path == "/api/backups" {
        backup();
        quiet("explorer").arg(dir().join(stored::file::BACKUPS)).spawn().map(|_| Value::Null).map_err(|e| e.to_string())
    } else if post && path == "/api/log" {
        let v: Value = serde_json::from_str(&b).unwrap_or_default();
        log_error(&format!("ui: {}", v["message"].as_str().unwrap_or("?").chars().take(2000).collect::<String>()));
        Ok(Value::Null)
    } else if post && path == "/api/show" {
        post_event(AppEvent::Show(true)); // a second instance tried to start
        Ok(Value::Null)
    } else if post && path == "/api/calendar/delete" {
        calendar_delete(&b)
    } else if !post && path == "/api/backups/list" {
        // ?openable=1 (recovery screen): only backups this Windows account can decrypt
        let l = backup_list();
        if !url.contains("openable=1") { Ok(l) } else {
            Ok(l.as_array().into_iter().flatten().filter(|a| a.as_str().is_some_and(|a| fs::read_to_string(dir().join(stored::file::BACKUPS).join(a)).ok().and_then(|s| dpapi_try_decrypt(&s)).is_some_and(|s| serde_json::from_str::<Value>(&s).is_ok()))).cloned().collect())
        }
    } else if post && path == "/api/backups/restore" {
        restore_backup(&b)
    } else if post && path == "/api/import" {
        serde_json::from_str::<Value>(&b).map_err(|e| e.to_string()).and_then(|v| replace_data(v["data"].clone()))
    } else if post && path == "/api/export" {
        export_data()
    } else if post && path == "/api/looks/export" {
        downloads().and_then(|d| save_look(&d, &b)).map(|p| { show_in_explorer(&p); json!(p) })
    } else if !post && path == "/api/config" {
        Ok(config_get())
    } else if post && path == "/api/config" {
        config_set(&b)
    } else if post && path == "/api/log/open" {
        let p = dir().join(stored::file::LOG);
        fs::OpenOptions::new().create(true).append(true).open(&p).ok(); // Notepad would ask to create a missing file
        quiet("notepad").arg(p).spawn().map(|_| Value::Null).map_err(|e| e.to_string())
    } else if post && path == "/api/shortcut" {
        // index into the shortcut list, or null: none
        let i = serde_json::from_str::<Value>(&b).ok().and_then(|v| v["i"].as_u64()).map_or(usize::MAX, |i| i as usize);
        if tray::set_shortcut(i) { Ok(json!(tray::shortcut())) } else { Err(l("Another app already uses this shortcut").into()) }
    } else if post && path == "/api/config/open" {
        quiet("notepad").arg(dir().join(stored::file::CONFIG)).spawn().map(|_| Value::Null).map_err(|e| e.to_string())
    } else if let (true, Some(n)) = (post, path.strip_prefix("/api/creds/")) {
        provider(n).and_then(|p| creds_set(&p, &b))
    } else if let (true, Some(n)) = (post, path.strip_prefix("/api/disconnect/")) {
        provider(n).and_then(|p| disconnect(&p))
    } else if path == "/api/autostart" {
        autostart(post.then(|| serde_json::from_str::<Value>(&b).ok()?["on"].as_bool()).flatten())
    } else if !post && path == "/api/weather" {
        url::Url::parse(&format!("{ORIGIN}{url}")).map_err(|e| e.to_string())
            .and_then(|u| weather(&u.query_pairs().into_owned().collect()))
    } else if !post && path == "/api/places" {
        // ?country=TR → provinces, &province=48 → districts, ?id=8631961 → the place with coordinates, nothing → countries
        url::Url::parse(&format!("{ORIGIN}{url}")).map_err(|e| e.to_string()).and_then(|u| {
            let q = |k: &str| u.query_pairs().find(|(a, _)| a == k).map(|(_, v)| v.into_owned());
            match (q("id"), q("country")) {
                (Some(id), _) => fetch_place(&id),
                (None, Some(country)) => Ok(place_list(&country, q("province").as_deref())),
                _ => Ok(countries()),
            }
        })
    } else if !post && path == "/api/places/search" {
        url::Url::parse(&format!("{ORIGIN}{url}")).map_err(|e| e.to_string())
            .and_then(|u| search_city(&u.query_pairs().find(|(k, _)| k == "q").map(|(_, v)| v.into_owned()).unwrap_or_default()))
    } else if !post && path == "/api/update" {
        check_update()
    } else if post && path == "/api/update/install" {
        install_update()
    } else if !post && path == "/api/mail" {
        mail(url::Url::parse(&format!("{ORIGIN}{url}")).ok().and_then(|u| u.query_pairs().find(|(k, _)| k == "n").and_then(|(_, v)| v.parse().ok())).unwrap_or(15))
    } else if post && path == "/api/mail/action" {
        mail_action(&b)
    } else if post && path == "/api/mail/remove" {
        remove_mail_account(&b)
    } else if let (false, "/api/rates" | "/api/rates/ecb") = (post, path) {
        let q = |k: &str| url.split_once('?').is_some_and(|(_, s)| url::form_urlencoded::parse(s.as_bytes()).any(|(a, b)| a == k && b == "1"));
        if path == "/api/rates" { rates(q("silver"), q("world")) } else { rates_ecb(q("silver"), q("world")) }
    } else if !post && path == "/api/system" {
        Ok(system_info())
    } else if post && path == "/api/clipboard" {
        Ok(clipboard(&b))
    } else if post && path == "/api/screentime" {
        Ok(screen_time(&b))
    } else if post && path == "/api/sync" {
        sync_request(&b)
    } else if !post && path == "/api/cache" {
        Ok(read_json(stored::file::CACHE))
    } else if post && path == "/api/cache" {
        // calendar and held-notification cache for a fast start (was localStorage, which is plain text on disk)
        serde_json::from_str::<Value>(&b).ok().filter(Value::is_object).ok_or("invalid cache".to_string()).and_then(|v| write_json(stored::file::CACHE, &v)).map(|_| Value::Null)
    } else if post && path == "/api/folder" {
        quiet("explorer").arg(dir()).spawn().map(|_| Value::Null).map_err(|e| e.to_string())
    } else if post && path == "/api/news" {
        news(&b)
    } else if post && path == "/api/calendar" {
        calendar(&b)
    } else if !post && path == "/api/music" {
        let q = |k: &str| url.split_once('?').and_then(|(_, s)| url::form_urlencoded::parse(s.as_bytes()).find(|(a, _)| a == k).map(|(_, v)| v.into_owned())).unwrap_or_default();
        media(&q("cover"), q("spotify") == "1")
    } else if let (true, Some(c)) = (post, path.strip_prefix("/api/music/")) {
        media_command(c, &b)
    } else if !post && path == "/api/spotify" {
        spotify("", "")
    } else if let (true, Some(c)) = (post, path.strip_prefix("/api/spotify/")) {
        spotify(c, &b)
    } else if let (true, Some(n)) = (post, path.strip_prefix("/api/connect/")) {
        provider(n).and_then(|p| connect(&p))
    } else {
        return send(req, 404, "text/plain", "not found".into());
    };
    let j = match out {
        Ok(v) => json!({ "status": "ok", "data": v }),
        Err(e) => json!({ "status": e, "path": dir().join(stored::file::CONFIG) }),
    };
    send(req, 200, "application/json; charset=utf-8", j.to_string());
}

/// Notification area icon and global shortcut: on a separate thread with its own hidden window and message loop.
mod tray {
    use super::{post_event, stored, AppEvent};
    use std::ptr::{null, null_mut};
    use std::sync::atomic::{AtomicPtr, AtomicU32, AtomicUsize, Ordering::Relaxed};
    use windows_sys::Win32::Foundation::*;
    use windows_sys::Win32::System::LibraryLoader::GetModuleHandleW;
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::*;
    use windows_sys::Win32::UI::Shell::*;
    use windows_sys::Win32::UI::WindowsAndMessaging::*;

    const WM_TRAY: u32 = WM_APP + 1;
    const WM_SHORTCUT: u32 = WM_APP + 2; // wParam: new shortcut index (usize::MAX: none); returns 1 if it was taken
    const MENU_OPEN: i32 = 1;
    const MENU_EXIT: i32 = 2;
    static WINDOW: AtomicPtr<core::ffi::c_void> = AtomicPtr::new(null_mut());
    static TASKBAR: AtomicU32 = AtomicU32::new(0);
    /// The user's choice first (`stored::data::SHORTCUT`), then in this order; Windows 11 reserves Win+Shift+R for screen recording.
    const SHORTCUTS: [(u32, char, &str); 4] = [
        (MOD_WIN | MOD_CONTROL, 'R', "Win+Ctrl+R"),
        (MOD_WIN | MOD_ALT, 'Y', "Win+Alt+Y"),
        (MOD_CONTROL | MOD_ALT | MOD_SHIFT, 'R', "Ctrl+Alt+Shift+R"),
        (MOD_CONTROL | MOD_ALT, ' ', "Ctrl+Alt+Space"),
    ];
    static TAKEN: AtomicUsize = AtomicUsize::new(usize::MAX);
    pub fn shortcut() -> Option<&'static str> {
        SHORTCUTS.get(TAKEN.load(Relaxed)).map(|k| k.2)
    }
    pub fn names() -> Vec<&'static str> {
        SHORTCUTS.iter().map(|k| k.2).collect()
    }
    /// From the server thread: the tray thread owns the hotkey, so it is changed there (SendMessage waits for the answer).
    pub fn set_shortcut(i: usize) -> bool {
        let h = WINDOW.load(Relaxed);
        !h.is_null() && unsafe { SendMessageW(h, WM_SHORTCUT, i, 0) } != 0
    }
    /// Replaces the global shortcut; if the new one is used by another app the old one is registered again.
    unsafe fn assign_shortcut(h: HWND, i: usize) -> bool {
        let register = |i: usize| SHORTCUTS.get(i).is_some_and(|&(m, k, _)| RegisterHotKey(h, 1, m | MOD_NOREPEAT, k as u32) != 0);
        let old = TAKEN.load(Relaxed);
        UnregisterHotKey(h, 1);
        let ok = i == usize::MAX || register(i);
        if ok {
            TAKEN.store(i, Relaxed);
        } else {
            register(old);
        }
        update_tooltip(h);
        ok
    }

    pub fn w(s: &str) -> Vec<u16> {
        s.encode_utf16().chain(Some(0)).collect()
    }

    unsafe fn icon_data(h: HWND) -> NOTIFYICONDATAW {
        let mut d: NOTIFYICONDATAW = std::mem::zeroed();
        d.cbSize = size_of::<NOTIFYICONDATAW>() as u32;
        d.hWnd = h;
        d.uID = 1;
        d
    }

    fn write_tooltip(d: &mut NOTIFYICONDATAW) {
        let tip = w(&shortcut().map_or("RYOCS".into(), |k| format!("RYOCS ({k})")));
        d.szTip[..tip.len()].copy_from_slice(&tip);
    }

    unsafe fn add_icon(h: HWND) {
        let mut d = icon_data(h);
        d.uFlags = NIF_ICON | NIF_MESSAGE | NIF_TIP;
        d.uCallbackMessage = WM_TRAY;
        d.hIcon = LoadImageW(GetModuleHandleW(null()), 1 as _, IMAGE_ICON, GetSystemMetrics(SM_CXSMICON), GetSystemMetrics(SM_CYSMICON), LR_DEFAULTCOLOR);
        write_tooltip(&mut d);
        Shell_NotifyIconW(NIM_ADD, &d);
    }

    /// The tooltip shows the current shortcut.
    unsafe fn update_tooltip(h: HWND) {
        let mut d = icon_data(h);
        d.uFlags = NIF_TIP;
        write_tooltip(&mut d);
        Shell_NotifyIconW(NIM_MODIFY, &d);
    }

    pub fn remove_icon() {
        let h = WINDOW.load(Relaxed);
        if !h.is_null() {
            unsafe { Shell_NotifyIconW(NIM_DELETE, &icon_data(h)) };
        }
    }

    unsafe extern "system" fn proc(h: HWND, m: u32, wp: WPARAM, lp: LPARAM) -> LRESULT {
        match m {
            WM_HOTKEY => post_event(AppEvent::Toggle),
            WM_SHORTCUT => return assign_shortcut(h, wp) as LRESULT,
            WM_TRAY => match lp as u32 {
                WM_LBUTTONUP => post_event(AppEvent::Show(true)),
                WM_RBUTTONUP => {
                    let menu = CreatePopupMenu();
                    AppendMenuW(menu, MF_STRING, MENU_OPEN as usize, w(crate::l("Open RYOCS")).as_ptr());
                    AppendMenuW(menu, MF_SEPARATOR, 0, null());
                    AppendMenuW(menu, MF_STRING, MENU_EXIT as usize, w(crate::l("Exit")).as_ptr());
                    let mut p = POINT { x: 0, y: 0 };
                    GetCursorPos(&mut p);
                    SetForegroundWindow(h); // otherwise it does not close on a click outside the menu
                    let choice = TrackPopupMenu(menu, TPM_RETURNCMD | TPM_RIGHTBUTTON, p.x, p.y, 0, h, null());
                    DestroyMenu(menu);
                    match choice {
                        MENU_OPEN => post_event(AppEvent::Show(true)),
                        MENU_EXIT => post_event(AppEvent::Quit),
                        _ => {}
                    }
                }
                _ => {}
            },
            _ if m != 0 && m == TASKBAR.load(Relaxed) => add_icon(h), // Explorer restarted: the icon must not disappear
            _ => return DefWindowProcW(h, m, wp, lp),
        }
        0
    }

    pub fn start() {
        std::thread::spawn(|| unsafe {
            let inst = GetModuleHandleW(null());
            let cls = w("RYOCS_tray");
            let mut wc: WNDCLASSW = std::mem::zeroed();
            wc.lpfnWndProc = Some(proc);
            wc.hInstance = inst;
            wc.lpszClassName = cls.as_ptr();
            RegisterClassW(&wc);
            TASKBAR.store(RegisterWindowMessageW(w("TaskbarCreated").as_ptr()), Relaxed);
            // invisible top-level window (a message-only window does not get the "TaskbarCreated" broadcast)
            let h = CreateWindowExW(0, cls.as_ptr(), cls.as_ptr(), 0, 0, 0, 0, 0, null_mut(), null_mut(), inst, null());
            WINDOW.store(h, Relaxed);
            let preference = super::read_json(stored::file::DATA)[stored::data::SETTINGS][stored::data::SHORTCUT].clone();
            if preference != stored::data::SHORTCUT_OFF {
                let first = preference.as_u64().map(|i| i as usize).filter(|&i| i < SHORTCUTS.len());
                for i in first.into_iter().chain((0..SHORTCUTS.len()).filter(|&i| Some(i) != first)) {
                    let (m, k, _) = SHORTCUTS[i];
                    if RegisterHotKey(h, 1, m | MOD_NOREPEAT, k as u32) != 0 {
                        TAKEN.store(i, Relaxed);
                        break;
                    }
                }
            }
            add_icon(h);
            let mut msg: MSG = std::mem::zeroed();
            while GetMessageW(&mut msg, null_mut(), 0, 0) > 0 {
                TranslateMessage(&msg);
                DispatchMessageW(&msg);
            }
        });
    }
}

/// Saved window rectangle (physical px) if its top edge is still on a screen (a monitor may have been removed).
fn window_place(v: &Value, screens: &[(i32, i32, i32, i32)]) -> Option<(i32, i32, u32, u32)> {
    let g = |k: &str| v[k].as_i64().and_then(|x| i32::try_from(x).ok());
    use stored::window::{H, W, X, Y};
    let (x, y, w, h) = (g(X)?, g(Y)?, g(W)?, g(H)?);
    if w < 200 || h < 200 {
        return None;
    }
    // at least 100 px of the title bar row must be on a screen, so the window can be grabbed
    screens.iter().any(|&(ex, ey, ew, eh)| x + w - 100 > ex && x + 100 < ex + ew && y >= ey - 10 && y + 40 < ey + eh).then_some((x, y, w as u32, h as u32))
}

/// Whether a minimized window comes back maximized (tao forgets that it was).
fn returns_maximized(w: windows_sys::Win32::Foundation::HWND) -> bool {
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetWindowPlacement, WINDOWPLACEMENT, WPF_RESTORETOMAXIMIZED};
    let mut p = WINDOWPLACEMENT { length: size_of::<WINDOWPLACEMENT>() as u32, ..Default::default() };
    unsafe { GetWindowPlacement(w, &mut p) != 0 && p.flags & WPF_RESTORETOMAXIMIZED != 0 }
}

/// Remembers maximized or not, and the normal size and position (only when the window is in its normal state).
fn save_window(w: &tao::window::Window) {
    let mut v = read_json(stored::file::WINDOW);
    use tao::platform::windows::WindowExtWindows;
    v[stored::window::MAXIMIZED] = json!(w.is_maximized() || w.is_minimized() && returns_maximized(w.hwnd() as _));
    if !w.is_maximized() && !w.is_minimized() {
        if let Ok(p) = w.outer_position() {
            let s = w.inner_size();
            use stored::window::{H, W, X, Y};
            (v[X], v[Y], v[W], v[H]) = (json!(p.x), json!(p.y), json!(s.width), json!(s.height));
        }
    }
    write_json(stored::file::WINDOW, &v).ok();
}

fn main() {
    std::panic::set_hook(Box::new(|info| {
        let place = info.location().map(|l| format!("{}:{}", l.file(), l.line())).unwrap_or_default();
        let thread_name = thread::current().name().unwrap_or("?").to_string();
        log_error(&format!("PANIC [{thread_name}] {place}: {}\n{}", info.payload_as_str().unwrap_or("?"), std::backtrace::Backtrace::force_capture()));
    }));
    let cfg = dir().join(stored::file::CONFIG);
    if !cfg.exists() {
        fs::write(&cfg, stored::config::TEMPLATE.replace("Istanbul", default_city())).ok();
    }
    // If the port is taken the app is already running: bring the existing window to front instead of a second one.
    let server = match Server::http(ADDR) {
        Ok(s) => s,
        // only if RYOCS answers: another program holding the port would otherwise keep RYOCS from starting without a word
        Err(_) if AGENT.post(&format!("{ORIGIN}/api/show")).send_string("").ok().and_then(|r| r.into_string().ok()).is_some_and(|b| is_ryocs_reply(&b)) => return,
        Err(e) => {
            // another program holds the port: say so instead of an empty window (the port is fixed: OAuth redirect addresses use it)
            log_error(&format!("port {ADDR} busy: {e}"));
            let m = tray::w(&format!("{}\n\n{ADDR}", l("RYOCS could not start: another program is using the network port it needs. Close that program and start RYOCS again.")));
            unsafe {
                use windows_sys::Win32::UI::WindowsAndMessaging::{MessageBoxW, MB_ICONERROR};
                MessageBoxW(std::ptr::null_mut(), m.as_ptr(), tray::w("RYOCS").as_ptr(), MB_ICONERROR);
            }
            return;
        }
    };

    // only the instance that owns the port encrypts older files: two at once would write the same temporary files (the write lock is per process)
    encrypt_old_files();
    // installers left in %TEMP% by one-click updates: the update is done once RYOCS runs again (a file still in use goes next time)
    for e in fs::read_dir(std::env::temp_dir()).into_iter().flatten().flatten() {
        if e.file_name().to_str().is_some_and(|n| n.starts_with("RYOCS-Setup-") && n.ends_with(".exe")) {
            fs::remove_file(e.path()).ok();
        }
    }

    use tao::event::{Event, WindowEvent};
    use tao::event_loop::{ControlFlow, EventLoopBuilder};
    use tao::platform::windows::{IconExtWindows, WindowBuilderExtWindows};
    use wry::WebViewBuilderExtWindows;
    let event_loop = EventLoopBuilder::<AppEvent>::with_user_event().build();
    *lock(&PROXY) = Some(event_loop.create_proxy());
    // [::1]:8765 too: the browser may send the Microsoft sign-in back there ("localhost"). Held by RYOCS, no other program can
    // take it and show its own page; handle() answers it only for that sign-in (its Host is localhost:8765).
    let v6 = Server::http("[::1]:8765").map_err(|e| log_error(&format!("[::1]:8765 busy: {e}"))).ok();
    // no IPv6 loopback on this PC (any port fails too): the browser cannot use [::1] either, so nothing can catch the sign-in there
    MS_V6.store(v6.is_some() || std::net::TcpListener::bind("[::1]:0").is_err(), std::sync::atomic::Ordering::Relaxed);
    for server in std::iter::once(server).chain(v6) {
        thread::spawn(move || {
            for req in server.incoming_requests() {
                thread::spawn(move || {
                    // the panic hook writes details to hata.log; here it is enough that the thread dies
                    std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| handle(req))).ok();
                });
            }
        });
    }
    // Same ID as the Start menu shortcut: taskbar grouping and notifications under the RYOCS name
    unsafe { windows_sys::Win32::UI::Shell::SetCurrentProcessExplicitAppUserModelID(tray::w(AUMID).as_ptr()) };
    let start_hidden = std::env::args().any(|a| a == stored::START_HIDDEN); // at Windows startup: start in the tray only
    tray::start();
    *lock(&CLIPBOARD) = load_pins();
    thread::spawn(watch_clipboard);
    thread::spawn(watch_screen);
    thread::spawn(|| {
        register_aumid();
        thread::sleep(Duration::from_secs(3));
        post_event(AppEvent::Show(false)); // the window must not stay hidden even if the page could not say "ready"
    });
    // last size and position (pencere.json); maximized the first time or when the saved place is off every screen
    let place = read_json(stored::file::WINDOW);
    let screens: Vec<_> = event_loop.available_monitors().map(|m| (m.position().x, m.position().y, m.size().width as i32, m.size().height as i32)).collect();
    let normal = window_place(&place, &screens);
    let mut wb = tao::window::WindowBuilder::new()
        .with_title("RYOCS")
        .with_visible(false) // shown once the UI is ready: no white flash and no theme jump
        .with_maximized(normal.is_none() || place[stored::window::MAXIMIZED].as_bool() != Some(false))
        .with_window_icon(tao::window::Icon::from_resource(1, None).ok())
        .with_taskbar_icon(tao::window::Icon::from_resource(1, None).ok())
        .with_inner_size(tao::dpi::LogicalSize::new(1180.0, 720.0))
        .with_min_inner_size(tao::dpi::LogicalSize::new(1060.0, 680.0)) // cards do not fit in anything smaller
        .with_decorations(false) // the page draws the title bar (neumorphic / glass)
        .with_undecorated_shadow(true);
    if let Some((x, y, w, h)) = normal {
        wb = wb.with_position(tao::dpi::PhysicalPosition::new(x, y)).with_inner_size(tao::dpi::PhysicalSize::new(w, h));
    }
    let window = wb.build(&event_loop).expect("window");
    unsafe {
        // Windows 11: rounded corners for the borderless window too (no effect on Windows 10)
        use tao::platform::windows::WindowExtWindows;
        use windows_sys::Win32::Graphics::Dwm::{DwmSetWindowAttribute, DWMWA_WINDOW_CORNER_PREFERENCE, DWMWCP_ROUND};
        DwmSetWindowAttribute(window.hwnd() as _, DWMWA_WINDOW_CORNER_PREFERENCE as u32, &DWMWCP_ROUND as *const i32 as _, 4);
    }
    let webview = wry::WebViewBuilder::new()
        .with_initialization_script(format!("window.RYOCS_KEY={};", json!(*API_KEY)))
        .with_url(ORIGIN)
        .with_navigation_handler(|u| {
            let ok = navigation_allowed(&u);
            if !ok { log_error(&format!("navigation blocked: {}", u.chars().take(200).collect::<String>())); } // a blank window can be traced
            ok
        })
        .with_background_color((233, 234, 236, 255))
        .with_browser_accelerator_keys(false) // browser shortcuts such as F5, Ctrl+P, Ctrl+F do not belong to the app
        .with_hotkeys_zoom(false)
        // wry's defaults, plus: a hidden page (tray, minimized) keeps its 1 s timers, so reminders and focus rounds stay on time.
        // Without this Chromium wakes chained timers only once a minute after 5 minutes hidden.
        .with_additional_browser_args("--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection,IntensiveWakeUpThrottling --disable-background-timer-throttling")
        .with_ipc_handler(|r| match r.body().as_str() {
            "ready" => post_event(AppEvent::Show(false)),
            "dark" => post_event(AppEvent::Dark(true)),
            "light" => post_event(AppEvent::Dark(false)),
            m if m.len() < 20 => post_event(AppEvent::Window(m.into())),
            _ => {}
        })
        .build(&window);
    let webview = match webview {
        Ok(w) => w,
        Err(e) => {
            // usually the WebView2 Runtime is missing (some Windows 10 LTSC / N installs): say so instead of closing silently
            log_error(&format!("WebView2: {e}"));
            let m = tray::w(l("RYOCS could not start: Microsoft Edge WebView2 Runtime is required.\n\nPress OK to open the download page; start RYOCS again after installing it."));
            unsafe {
                use windows_sys::Win32::UI::WindowsAndMessaging::{MessageBoxW, MB_ICONERROR};
                MessageBoxW(std::ptr::null_mut(), m.as_ptr(), tray::w("RYOCS").as_ptr(), MB_ICONERROR);
            }
            open_url("https://developer.microsoft.com/microsoft-edge/webview2/").ok();
            return;
        }
    };
    let mut quitting = false;
    let mut opened = false; // the window has been opened by "ready" or by the user
    let mut minimized = false; // minimized: the web view is hidden too
    event_loop.run(move |event, _, control_flow| {
        *control_flow = ControlFlow::Wait;
        // Hidden window: WebView2 is told too (IsVisible), so it stops drawing and compositing; hiding only the window does not.
        let hide = || {
            window.set_visible(false);
            webview.set_visible(false).ok();
        };
        let show = || {
            webview.set_visible(true).ok(); // before the window: no frame with an empty web view
            window.set_visible(true);
            window.set_minimized(false);
            window.set_focus();
            webview.focus().ok(); // the web view was hidden: keyboard input goes to the page again
            webview.evaluate_script("window.hiddenChanged&&hiddenChanged(false)").ok(); // the page redraws and polls again
        };
        match event {
            // Close button: hides to the tray; reminders and the focus timer keep running.
            Event::WindowEvent { event: WindowEvent::CloseRequested, .. } => {
                log_error("info: close request → hidden to the tray");
                save_window(&window);
                hide();
                webview.evaluate_script("windowClosed()").ok();
            }
            // Real exit: flush the pending save, give the save request time, then exit.
            Event::UserEvent(AppEvent::Quit) if !quitting => {
                quitting = true;
                webview.evaluate_script("saveNow()").ok();
                save_window(&window);
                window.set_visible(false);
                thread::spawn(|| {
                    thread::sleep(Duration::from_millis(400)); // the UI's last save starts
                    save_screen();
                    wait_for_saves();
                    post_event(AppEvent::Exit);
                });
            }
            Event::UserEvent(AppEvent::Exit) => {
                tray::remove_icon();
                *control_flow = ControlFlow::Exit;
            }
            Event::UserEvent(AppEvent::Show(true)) if !quitting => {
                opened = true;
                show();
            }
            Event::UserEvent(AppEvent::Show(false)) if !quitting && opens_when_ready(&mut opened, start_hidden) => show(),
            // started in the tray (`stored::START_HIDDEN`), or the page reloaded there after a sync: it is told that it is hidden,
            // or it polls and animates (and does not sync) until the window is opened
            Event::UserEvent(AppEvent::Show(false)) if !window.is_visible() => {
                webview.set_visible(false).ok();
                webview.evaluate_script("window.hiddenChanged&&hiddenChanged(true)").ok();
            }
            Event::UserEvent(AppEvent::Toggle) if !quitting => {
                if window.is_visible() && window.is_focused() && !window.is_minimized() {
                    log_error("info: hidden by the shortcut");
                    hide();
                    webview.evaluate_script("window.hiddenChanged&&hiddenChanged(true)").ok();
                } else {
                    show();
                }
            }
            Event::UserEvent(AppEvent::Dark(k)) => {
                window.set_theme(Some(if k { tao::window::Theme::Dark } else { tao::window::Theme::Light }));
            }
            Event::UserEvent(AppEvent::Window(k)) => {
                use tao::window::ResizeDirection as Y;
                match k.as_str() {
                    "drag" => drop(window.drag_window()),
                    "minimize" => window.set_minimized(true),
                    "maximize" => window.set_maximized(!window.is_maximized()),
                    "close" => {
                        save_window(&window);
                        hide();
                        webview.evaluate_script("windowClosed()").ok();
                    }
                    b if !window.is_maximized() => {
                        let y = match b.strip_prefix("resize:") {
                            Some("n") => Y::North, Some("s") => Y::South, Some("e") => Y::East, Some("w") => Y::West,
                            Some("ne") => Y::NorthEast, Some("nw") => Y::NorthWest, Some("se") => Y::SouthEast, Some("sw") => Y::SouthWest,
                            _ => return,
                        };
                        window.drag_resize_window(y).ok();
                    }
                    _ => {}
                }
            }
            // the maximize icon and edge cursors follow the window state
            Event::WindowEvent { event: WindowEvent::Resized(_), .. } => {
                // minimized ↔ restored: WebView2 does not stop drawing for a minimized window by itself
                if window.is_minimized() != minimized {
                    minimized = !minimized;
                    webview.set_visible(!minimized).ok();
                    if !minimized {
                        webview.focus().ok();
                        webview.evaluate_script("window.hiddenChanged&&hiddenChanged(false)").ok(); // the page redraws and polls again
                    }
                }
                webview.evaluate_script(&format!("window.windowState&&windowState({})", window.is_maximized())).ok();
            }
            _ => {}
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn look_files_have_safe_names() {
        assert_eq!(look_file_name("Night city"), "RYOCS look - Night city.json");
        assert_eq!(look_file_name("..\\..\\x"), "RYOCS look - x.json");
        assert_eq!(look_file_name("a/b:c*"), "RYOCS look - abc.json");
        assert_eq!(look_file_name("CON"), "RYOCS look - CON.json");
        assert_eq!(look_file_name("★★★"), "RYOCS look - ★★★.json");
        for empty in ["", " . ", "\"", "\n\u{0}"] { assert_eq!(look_file_name(empty), "RYOCS look.json", "{empty:?}"); }
        assert!(look_file_name(&"x".repeat(5000)).len() < 100);
    }

    #[test]
    fn a_look_file_is_checked_and_never_overwrites() {
        let folder = std::env::temp_dir().join(format!("ryocs-look-{}", std::process::id()));
        fs::create_dir_all(&folder).unwrap();
        let b = r#"{"name":"A","data":{"ryocsLook":1}}"#;
        let (first, second) = (save_look(&folder, b).unwrap(), save_look(&folder, b).unwrap());
        assert_eq!([&first, &second].map(|p| p.file_name().unwrap().to_str().unwrap().to_string()), ["RYOCS look - A.json", "RYOCS look - A (2).json"]);
        assert_eq!(serde_json::from_str::<Value>(&fs::read_to_string(&first).unwrap()).unwrap(), json!({"ryocsLook": 1}));
        let big = json!({"name": "A", "data": {"x": "x".repeat(65536)}}).to_string();
        for bad in [r#"{"name":"A","data":[1]}"#, r#"{"name":"A"}"#, "x", &big] { assert!(save_look(&folder, bad).is_err()); }
        assert_eq!(fs::read_dir(&folder).unwrap().count(), 2);
        fs::remove_dir_all(&folder).unwrap();
    }

    #[test]
    fn fonts_are_embedded() {
        let ui = include_str!("ui.gen.html");
        for (name, b) in FONTS {
            assert!(b.starts_with(b"wOF2") && ui.contains(&format!("/fonts/{name}")), "{name}");
        }
        assert_eq!(ui.matches("url(/fonts/").count(), FONTS.len());
    }

    #[test]
    fn revoked_token() {
        assert!(is_revoked("400: {\n  \"error\": \"invalid_grant\",\n  \"error_description\": \"Token has been expired or revoked.\"\n}"));
        assert!(!is_revoked("400: {\"error\": \"invalid_client\"}") && !is_revoked(OFFLINE) && !is_revoked("500: invalid_grant"));
    }

    #[test]
    fn port_holder_must_be_ryocs() {
        // a second start brings the running RYOCS forward only if RYOCS answers; any other program on the port gets the "busy" message
        assert!(is_ryocs_reply(r#"{"status":"ok","data":null}"#));
        assert!(!is_ryocs_reply("") && !is_ryocs_reply("<html>ok</html>") && !is_ryocs_reply(r#"{"status":"forbidden"}"#));
    }

    #[test]
    fn outlook_needs_both_loopback_addresses() {
        let (_k, root) = test_folder("loopback"); // the message is in the language of data.json, which other tests change meanwhile
        // the browser may send the Microsoft sign-in back to [::1]:8765: without that address held by RYOCS, another program could take it
        MS_V6.store(false, std::sync::atomic::Ordering::Relaxed);
        assert_eq!(connect(&provider("microsoft").unwrap()).unwrap_err(), l("Outlook cannot be connected: another program uses [::1]:8765. Restart RYOCS."));
        fs::remove_dir_all(&root).ok();
    }

    #[test]
    fn late_refresh_keeps_a_new_connection() {
        let (_k, root) = test_folder("late-refresh");
        write_tokens(&json!({ "google": { "refresh_token": "new" } })).unwrap();
        forget_token("google", Some("old")).unwrap(); // a refresh that started with the old token came back revoked
        assert_eq!(read_tokens()["google"]["refresh_token"], "new");
        forget_token("google", Some("new")).unwrap();
        assert!(read_tokens()["google"].is_null());
        fs::remove_dir_all(&root).ok();
    }

    #[test]
    fn api_is_closed_without_key() {
        assert!(needs_key("/api/state") && needs_key("/api/apps/open") && needs_key("/api/favicon"));
        assert!(!needs_key("/") && !needs_key("/callback/google") && !needs_key("/api/show"));
        assert!(API_KEY.len() >= 40 && !include_str!("ui.gen.html").contains(API_KEY.as_str()));
    }

    #[test]
    fn data_is_empty_only_without_a_file() {
        use std::io::{Error, ErrorKind};
        assert_eq!(parse_data(Err(Error::from(ErrorKind::NotFound))), Ok(json!({})));
        assert!(parse_data(Err(Error::from(ErrorKind::PermissionDenied))).is_err()); // locked: never "empty"
        assert!(parse_data(Ok("[1]".into())).is_err());
        assert_eq!(parse_data(Ok("\u{feff}{\"a\":1}".into())), Ok(json!({"a": 1})));
    }

    #[test]
    fn favicon_link() {
        assert_eq!(icon_href(r#"<head><link rel="stylesheet" href="a.css"><LINK REL="Shortcut Icon" HREF="/Img/Fav.png"></head>"#).as_deref(), Some("/Img/Fav.png"));
        assert_eq!(icon_href("<link rel=icon href=/f.ico>").as_deref(), Some("/f.ico"));
        assert_eq!(icon_href("<link rel='apple-touch-icon' href='t.png'/>").as_deref(), Some("t.png"));
        assert_eq!(icon_href("<link rel=stylesheet href=x.css>"), None);
        assert_eq!(icon_type("application/octet-stream", &[0, 0, 1, 0, 1]).as_deref(), Some("image/x-icon"));
        assert_eq!(icon_type("text/html", b"<html>"), None);
        assert!(favicon("file:///C:/x").is_err() && favicon("javascript:alert(1)").is_err());
    }

    #[test]
    fn window_opens_only_its_own_page() {
        for u in [ORIGIN, "http://127.0.0.1:8765/", "http://127.0.0.1:8765/?x=1", "http://127.0.0.1:8765#a"] { assert!(navigation_allowed(u), "{u}"); }
        for u in ["https://example.com/", "http://127.0.0.1:87650/", "http://127.0.0.1:8765.evil.com/", "file:///C:/a.png", "data:text/html,x"] { assert!(!navigation_allowed(u), "{u}"); }
    }

    #[test]
    fn region_is_a_country_code() {
        assert_eq!([region_code("TR"), region_code("001"), region_code("tr"), region_code("")], ["TR", "", "", ""]);
        assert!(region().is_empty() || region().len() == 2); // the real Windows setting
        assert!(include_str!("ui.gen.html").matches("__REGION__").count() == 1); // exactly one placeholder is replaced
        assert!(include_str!("ui.gen.html").matches("__DICT__").count() == 1);
        for d in ["tr", "pl", "es"] { assert!(DICT[d].is_object(), "src/lang/{d}.json is not a JSON object"); }
        assert!(!dict_js().contains("</"));
    }

    #[test]
    fn texts_by_language_and_context() {
        let t = |en| ["en", "tr", "pl", "es"].map(|d| translate(d, en));
        assert_eq!(t("Place not found"), ["Place not found", "Yer bulunamadı", DICT["pl"]["Place not found"].as_str().unwrap(), DICT["es"]["Place not found"].as_str().unwrap()]);
        assert_eq!(t("connected")[..2], ["connected", "bağlı"]);
        assert_eq!(t("connected@done")[..2], ["connected", "bağlandı"]);
        assert_eq!(t("connected@done")[2..], t("connected")[2..]);
        assert_eq!(t("No such text@sky"), ["No such text"; 4]); // missing: English, without the context
        for x in ["name@example.com", "a @ b", "x@", "x@Y"] { assert_eq!(t(x), [x; 4]); } // not a context
        // a text with line breaks finds its key
        assert!(translate("tr", "RYOCS could not start: Microsoft Edge WebView2 Runtime is required.\n\nPress OK to open the download page; start RYOCS again after installing it.").contains("gerekli"));
    }

    #[test]
    fn system_info_real_values() {
        let v = system_info();
        assert!(v["memory"]["total"].as_u64().unwrap() > v["memory"]["free"].as_u64().unwrap());
        let d = &v["disks"][0];
        assert!(d["total"].as_u64().unwrap() >= d["free"].as_u64().unwrap());
        assert_eq!(d["name"].as_str().map(String::from), std::env::var("SystemDrive").ok().map(|d| d.to_ascii_uppercase())); // system drive first
        assert!(v["disks"].as_array().is_some_and(|d| d.len() <= 4) && v["uptime"].as_u64().is_some_and(|s| s > 0));
        thread::sleep(Duration::from_millis(120));
        let c = system_info()["cpu"].as_f64().unwrap(); // second reading: a percent comes
        assert!((0.0..=100.0).contains(&c));
        // a reading a minute old is not used (one test: the CPU state is shared; skipped on a machine up for less than a minute)
        if let Some(old) = std::time::Instant::now().checked_sub(Duration::from_secs(60)) {
            *lock(&CPU_PREVIOUS) = Some(((0, 0), old));
            assert_eq!(system_info()["cpu"], Value::Null);
        }
        let _ = read_clipboard(); // must return without crashing (whatever the content)
    }

    /// Tests that use files point APPDATA at their own folder: they run one at a time, holding this lock.
    static FILE_TEST: Mutex<()> = Mutex::new(());
    pub(crate) fn test_folder(name: &str) -> (std::sync::MutexGuard<'static, ()>, PathBuf) {
        let k = lock(&FILE_TEST);
        let root = std::env::temp_dir().join(format!("ryocs-test-{name}-{}", now_ms()));
        fs::create_dir_all(root.join("RYOCS")).unwrap();
        unsafe { std::env::set_var("APPDATA", &root) }; // dir() reads from here
        (k, root)
    }

    /// These names are in the files of every RYOCS user and in their Google Calendar: a changed value loses their data.
    #[test]
    fn stored_names_never_change() {
        use stored::*;
        assert_eq!([DPAPI_PREFIX, PASSWORD_PREFIX, START_HIDDEN, NEWS_BREAKING, NEWS_DEFAULT], ["RYOCS-DPAPI1:", "RYOCS-PAROLA1:", "--gizli", "sondakika", "gundem"]);
        assert_eq!(NEWS_CATEGORIES[..6], ["sondakika", "gundem", "bilim", "finans", "yasam", "spor"]);
        assert_eq!([file::DATA, file::CONFIG, file::TOKENS, file::CACHE, file::SYNC, file::PINS, file::SCREEN, file::WINDOW, file::LOG],
            ["data.json", "config.json", "tokens.json", "onbellek.json", "esitle.json", "pano.json", "ekran.json", "pencere.json", "hata.log"]);
        assert_eq!([file::DAMAGED, file::BACKUPS, file::UNDO_BACKUP, file::ONEDRIVE_BACKUP, file::EXPORT], ["bozuk.json", "yedekler", "data-geri-alma.json", "data-onedrive.json", "RYOCS-yedek-"]);
        assert_eq!([data::SETTINGS, data::LANGUAGE, data::SHORTCUT, data::SHORTCUT_OFF], ["ayar", "dil", "kisayol", "yok"]);
        assert_eq!([config::CITY, config::PLACE, config::NAME, config::REGION], ["sehir", "konum", "ad", "bolge"]);
        assert_eq!([config::LINKS, config::LINK_ID, config::LINK_NAME, config::LINK_COLOR, config::LINK_URL], ["calendar_links", "id", "name", "color", "url"]);
        assert_eq!(serde_json::from_str::<Value>(config::TEMPLATE).unwrap(), json!({ "sehir": "Istanbul", "google": { "client_id": "", "client_secret": "" }, "spotify": { "client_id": "", "client_secret": "" } }));
        assert_eq!([tokens::MAIL, tokens::KIND, tokens::ADDED, tokens::EMAIL], ["posta", "tur", "eklendi", "eposta"]);
        assert_eq!([sync::ON, sync::FOLDER, sync::FINGERPRINT, sync::PASSWORD], ["acik", "klasor", "oz", "parola"]);
        assert_eq!([pins::TEXT, pins::TIME, screen::DAYS], ["m", "t", "g"]);
        assert_eq!([window::MAXIMIZED, window::X, window::Y, window::W, window::H], ["maks", "x", "y", "w", "h"]);
        assert_eq!([event::KIND, event::YEAR, event::KINDS[0], event::KINDS[1], event::KINDS[2]], ["ryocs", "yil", "dogum", "yildonumu", "onemli"]);
    }

    /// A file of each kind as 1.2.5 writes it (plus a field this version does not know) is understood and written back with the same names.
    #[test]
    fn files_of_1_2_5_are_read_and_kept() {
        let (_k, root) = test_folder("stored");
        let put = |name: &str, text: &str| fs::write(root.join("RYOCS").join(name), text).unwrap();
        let on_disk = |name: &str| serde_json::from_str::<Value>(&dpapi_decrypt(&fs::read_to_string(root.join("RYOCS").join(name)).unwrap()).unwrap()).unwrap();
        // data.json and onbellek.json: never looked into by the server, except the language and the shortcut
        let data = r#"{"surum":1,"ayar":{"dil":"pl","kisayol":"yok"},"todos":[{"t":"a","tek":"gun"}],"future":1}"#;
        put("data.json", data);
        LANG.store(0, std::sync::atomic::Ordering::Relaxed);
        assert_eq!(lang(), "pl");
        write_json("data.json", &read_data().unwrap()).unwrap();
        assert_eq!(on_disk("data.json"), serde_json::from_str::<Value>(data).unwrap());
        let cache = json!({ "ileri": [], "tCache": [["k", { "durum": "ok", "veri": { "takvimler": [] } }]], "bekleyen": ["x"], "hava": { "t": 1, "v": { "sehir": "Muğla" } }, "sp": { "durum": "ok", "veri": null }, "ad": "Ali" });
        put("onbellek.json", &cache.to_string());
        write_json("onbellek.json", &read_json("onbellek.json")).unwrap();
        assert_eq!(on_disk("onbellek.json"), cache);
        // config.json: a new place replaces the old one, the rest stays
        put("config.json", r#"{"sehir":"Eski","konum":{"ad":"Eski","bolge":"B","lat":1.0,"lon":2.0},"google":{"client_id":"x.apps.googleusercontent.com","client_secret":"s"},"future":1}"#);
        assert_eq!(place_from_stored(&read_json("config.json")["konum"]).unwrap(), json!({ "name": "Eski", "region": "B", "lat": 1.0, "lon": 2.0 }));
        assert!(place_from_stored(&json!({ "name": "Eski", "lat": 1.0, "lon": 2.0 })).is_err());
        assert_eq!(creds("google").unwrap().1, "s");
        config_set(r#"{"place":{"name":"Yeni","region":"C","country":"X","lat":3.0,"lon":4.0}}"#).unwrap();
        assert_eq!(on_disk("config.json"), json!({ "sehir": "Yeni", "konum": { "ad": "Yeni", "bolge": "C", "lat": 3.0, "lon": 4.0 }, "google": { "client_id": "x.apps.googleusercontent.com", "client_secret": "s" }, "future": 1 }));
        // tokens.json: a renewed token keeps the account's address, kind and date
        put("tokens.json", r#"{"google":{"access_token":"a","refresh_token":"r","eposta":"ben@gmail.com","scope":"s","expires_at":1},"posta":{"is@outlook.com":{"refresh_token":"m","tur":"microsoft","eklendi":100}},"future":1}"#);
        assert_eq!(main_email("").as_deref(), Some("ben@gmail.com"));
        save_token("google", json!({ "access_token": "b" }), Some("r"));
        save_mail_account("is@outlook.com", Some(json!({ "access_token": "c" })), Some("m"));
        let t = on_disk("tokens.json");
        assert_eq!((&t["google"]["eposta"], &t["google"]["refresh_token"], &t["google"]["access_token"], &t["future"]), (&json!("ben@gmail.com"), &json!("r"), &json!("b"), &json!(1)));
        let m = &t["posta"]["is@outlook.com"];
        assert_eq!((&m["tur"], &m["eklendi"], &m["refresh_token"], &m["access_token"]), (&json!("microsoft"), &json!(100), &json!("m"), &json!("c")));
        // esitle.json
        let od = root.join("od");
        fs::create_dir_all(&od).unwrap();
        put("esitle.json", &json!({ "acik": true, "klasor": od, "oz": "eski", "parola": dpapi_encrypt("uzun-parola").unwrap(), "future": 1 }).to_string());
        assert_eq!((onedrive(), onedrive_password().as_deref()), (Some(od.clone()), Some("uzun-parola")));
        sync_push();
        let e = on_disk("esitle.json");
        assert_eq!((&e["acik"], &e["klasor"], &e["future"], dpapi_try_decrypt(e["parola"].as_str().unwrap()).as_deref()), (&json!(true), &json!(od), &json!(1), Some("uzun-parola")));
        assert_eq!(e["oz"], json!(fingerprint(local_text().unwrap().as_bytes())));
        // pano.json
        put("pano.json", r#"[{"m":"iki","t":7}]"#);
        save_pins(&load_pins());
        assert_eq!(on_disk("pano.json"), json!([{ "m": "iki", "t": 7 }]));
        // ekran.json
        put("ekran.json", r#"{"g":{"2026-11-01":{"A":5}},"future":1}"#);
        let mut v = load_screen().unwrap();
        screen_add(&mut v, "2026-11-01", "A", 5);
        write_json("ekran.json", &v).unwrap();
        assert_eq!(on_disk("ekran.json"), json!({ "g": { "2026-11-01": { "A": 10 } }, "future": 1 }));
        // pencere.json
        put("pencere.json", r#"{"maks":false,"x":10,"y":20,"w":1200,"h":800}"#);
        assert_eq!(window_place(&read_json("pencere.json"), &[(0, 0, 1920, 1080)]), Some((10, 20, 1200, 800)));
        // backups: the names 1.2.5 gave them are listed
        fs::create_dir_all(root.join("RYOCS").join("yedekler")).unwrap();
        for n in ["data-2026-11-14.json", "data-geri-alma.json", "data-onedrive.json"] { put(&format!("yedekler/{n}"), "{}"); }
        assert_eq!(backup_list(), json!(["data-onedrive.json", "data-geri-alma.json", "data-2026-11-14.json"]));
        fs::remove_dir_all(&root).ok();
        LANG.store(0, std::sync::atomic::Ordering::Relaxed);
    }

    #[test]
    fn extra_gmail_accounts() {
        let (_k, root) = test_folder("posta");
        fs::write(root.join("RYOCS").join("config.json"), r#"{"google":{"client_id":"x.apps.googleusercontent.com","client_secret":"gizli"}}"#).unwrap();
        assert_eq!(creds("gmail").unwrap(), creds("google").unwrap()); // the main Google client
        save_mail_account("is@gmail.com", Some(json!({ "access_token": "a", "refresh_token": "r", "expires_in": 3600 })), None);
        assert_eq!(mail_token("is@gmail.com").unwrap(), "a"); // still valid: no refresh
        save_mail_account("is@gmail.com", Some(json!({ "access_token": "b", "expires_in": 3600 })), None);
        assert_eq!(read_tokens()["posta"]["is@gmail.com"]["refresh_token"], "r"); // a refresh without a new refresh token keeps the old one
        save_mail_account("is@gmail.com", None, None); // revoked: listed, to reconnect
        assert_eq!(config_get()["mail_accounts"], json!([{ "email": "is@gmail.com", "type": "gmail", "added": 0, "status": "not_connected" }]));
        assert_eq!(mail_token("is@gmail.com"), Err("not_connected".into()));
        // the main account's address survives a token refresh, a new sign-in drops it
        save_token("google", json!({ "access_token": "x", "refresh_token": "r", "expires_in": 3600 }), None);
        let mut all = read_tokens(); all["google"]["eposta"] = json!("ben@gmail.com"); write_tokens(&all).unwrap();
        save_token("google", json!({ "access_token": "y", "expires_in": 3600 }), None);
        assert_eq!(read_tokens()["google"]["eposta"], "ben@gmail.com");
        save_token("google", json!({ "access_token": "z", "refresh_token": "r2", "expires_in": 3600 }), None);
        assert!(read_tokens()["google"]["eposta"].is_null());
        remove_mail_account(r#"{"email":"is@gmail.com"}"#).unwrap();
        assert_eq!(config_get()["mail_accounts"], json!([]));
        // a renewal that was running while the account was removed or disconnected does not bring it back
        save_mail_account("is@gmail.com", Some(json!({ "access_token": "c" })), Some("r"));
        assert_eq!(config_get()["mail_accounts"], json!([]));
        disconnect(&provider("google").unwrap()).unwrap();
        save_token("google", json!({ "access_token": "w" }), Some("r2"));
        assert!(read_tokens()["google"].is_null());
        assert!(fs::read_to_string(root.join("RYOCS").join("tokens.json")).unwrap().starts_with(DPAPI_PREFIX));
        fs::remove_dir_all(&root).ok();
    }

    #[test]
    fn unreadable_file_is_not_empty() {
        let (_k, root) = test_folder("okunamayan");
        let r = root.join("RYOCS");
        // a folder in the file's place: every read fails, and not with "not found"
        for name in ["tokens.json", "esitle.json", "pano.json"] { fs::create_dir(r.join(name)).unwrap(); }
        assert!(disconnect(&provider("google").unwrap()).is_err());
        assert!(sync_request(r#"{"on":true}"#).unwrap_err().contains("esitle.json"));
        // tokens that do not open in this Windows account: kept aside, so the user can connect again
        fs::remove_dir(r.join("tokens.json")).unwrap();
        fs::write(r.join("tokens.json"), format!("{DPAPI_PREFIX}AAAA")).unwrap();
        save_token("google", json!({ "access_token": "x", "refresh_token": "r" }), None);
        assert_eq!(read_tokens()["google"]["refresh_token"], "r");
        assert!(r.join("tokens.bozuk.json").exists());
        fs::remove_dir_all(&root).ok();
    }

    #[test]
    fn no_restore_without_the_safety_copy() {
        let (_k, root) = test_folder("geri");
        replace_data(json!({ "a": 1 })).unwrap(); // no data yet: nothing to keep
        fs::create_dir_all(root.join("RYOCS").join("yedekler").join("data-geri-alma.json")).unwrap(); // the safety copy cannot be written
        assert!(replace_data(json!({ "a": 2 })).is_err());
        assert_eq!(read_data().unwrap()["a"], 1);
        fs::remove_dir_all(&root).ok();
    }

    #[test]
    fn outlook_accounts() {
        // Graph time → ms, checked against the reverse direction used for backups
        let t = iso_ms("2026-11-23T10:05:07Z").unwrap();
        assert_eq!((ymd(t / 86_400_000), t % 86_400_000), ("2026-11-23".to_string(), (10 * 3600 + 5 * 60 + 7) * 1000));
        assert_eq!(iso_ms("1970-01-01T00:00:00Z"), Some(0));
        assert_eq!(iso_ms("bozuk"), None);
        assert!(is_outlook_id("AQMkADAwATM0MDAAMS1h_YjI0-LTAwAi0wMAoARgAAA+/w==") && !is_outlook_id("../x") && !is_outlook_id(""));
        assert!(check_credentials("microsoft", "0a1b2c3d-4e5f-6789-abcd-ef0123456789", "").is_ok());
        assert!(check_credentials("microsoft", "0a1b2c3d4e5f6789abcdef0123456789", "").is_err());
        assert_eq!(redirect("microsoft"), "http://localhost:8765/callback/microsoft");
        // the account type survives a refresh and a revoke; entries from before Outlook count as Gmail
        let (_k, root) = test_folder("outlook");
        save_mail_account("ben@outlook.com", Some(json!({ "access_token": "a", "refresh_token": "r", "tur": "microsoft", "eklendi": 100 })), None);
        save_mail_account("ben@outlook.com", Some(json!({ "access_token": "b", "refresh_token": "r2" })), None);
        assert_eq!(mail_kind(&read_tokens()["posta"]["ben@outlook.com"]), "microsoft");
        assert_eq!(read_tokens()["posta"]["ben@outlook.com"]["eklendi"], 100); // a refresh is not a new account for the settings dialog
        save_mail_account("ben@outlook.com", None, None);
        assert_eq!(mail_kind(&read_tokens()["posta"]["ben@outlook.com"]), "microsoft");
        assert_eq!(mail_kind(&json!({ "refresh_token": "r" })), "gmail");
        fs::remove_dir_all(&root).ok();
    }

    #[test]
    fn pins_survive_a_restart() {
        let (_k, root) = test_folder("pano");
        let mut l = Vec::new();
        for (i, m) in ["bir", "iki", "üç"].iter().enumerate() { clipboard_add(&mut l, m.to_string(), i as u64); }
        l.iter_mut().find(|x| x.m == "iki").unwrap().pinned = true;
        save_pins(&l);
        let d = fs::read_to_string(root.join("RYOCS").join("pano.json")).unwrap();
        assert!(d.starts_with(DPAPI_PREFIX) && !d.contains("iki")); // encrypted, like the other files with personal text
        let o = load_pins();
        assert_eq!(o.iter().map(|x| (x.m.as_str(), x.pinned)).collect::<Vec<_>>(), [("iki", true)]); // only the pinned one comes back
        save_pins(&[]);
        assert!(load_pins().is_empty());
        fs::remove_dir_all(&root).ok();
    }

    #[test]
    fn calendar_list_gets_older_while_it_is_used() {
        *lock(&CALENDAR_LIST) = None;
        assert!(calendar_list(|| Err("offline".into())).is_err());
        assert!(lock(&CALENDAR_LIST).is_none());
        assert_eq!(calendar_list(|| Ok(json!(1))), Ok(json!(1)));
        let fetched = lock(&CALENDAR_LIST).as_ref().unwrap().0;
        assert_eq!(calendar_list(|| panic!("fetched again")), Ok(json!(1)));
        assert_eq!(lock(&CALENDAR_LIST).as_ref().unwrap().0, fetched); // reading it does not make it younger
        *lock(&CALENDAR_LIST) = None;
    }

    #[test]
    fn a_reloaded_page_does_not_open_the_window() {
        let mut opened = false;
        assert!(opens_when_ready(&mut opened, false)); // started by hand: opens once
        assert!(!opens_when_ready(&mut opened, false)); // the page reloaded
        let mut opened = false;
        assert!(!opens_when_ready(&mut opened, true)); // started in the tray
        assert!(!opens_when_ready(&mut opened, true));
    }

    #[test]
    fn pin_reset_is_used_once() {
        let (_k, root) = test_folder("pin");
        let p = root.join("RYOCS").join("config.json");
        fs::write(&p, r#"{"sehir":"X","pinReset":true}"#).unwrap();
        assert_eq!(config_get()["pin_reset"], true);
        config_set(r#"{"pin_reset":false}"#).unwrap();
        assert_eq!(config_get()["pin_reset"], false);
        assert_eq!(serde_json::from_str::<Value>(&fs::read_to_string(&p).unwrap()).unwrap(), json!({ "sehir": "X" }));
        fs::remove_dir_all(&root).ok();
    }

    #[test]
    fn screen_file_that_does_not_open_is_kept() {
        let (_k, root) = test_folder("ekran");
        let r = root.join("RYOCS");
        assert_eq!(load_screen(), Ok(json!({}))); // no file: empty, nothing renamed
        write_json("ekran.json", &json!({ "g": { "2026-11-01": { "A": 5 } } })).unwrap();
        assert_eq!(load_screen().unwrap()["g"]["2026-11-01"]["A"], 5);
        fs::write(r.join("ekran.json"), format!("{DPAPI_PREFIX}AAAA")).unwrap(); // encrypted elsewhere
        assert_eq!(load_screen(), Ok(json!({})));
        assert!(!r.join("ekran.json").exists() && r.join("ekran.bozuk.json").exists());
        fs::create_dir(r.join("ekran.json")).unwrap(); // cannot be read now (like a file antivirus holds): not "empty", nothing is written over it
        assert!(load_screen().is_err());
        *lock(&SCREEN) = None;
        SCREEN_DIRTY.store(true, std::sync::atomic::Ordering::Relaxed);
        save_screen();
        assert!(lock(&SCREEN).is_none() && SCREEN_DIRTY.load(std::sync::atomic::Ordering::Relaxed)); // tried again later
        assert!(screen_time("{}")["days"].as_object().unwrap().is_empty());
        assert!(lock(&SCREEN).is_none()); // asking does not turn it into an empty history
        fs::remove_dir(r.join("ekran.json")).unwrap();
        write_json("ekran.json", &json!({ "g": { "2026-11-01": { "A": 5 } } })).unwrap();
        assert_eq!(screen_time("{}")["days"]["2026-11-01"]["A"], 5); // readable again: the history is there
        *lock(&SCREEN) = None;
        SCREEN_DIRTY.store(false, std::sync::atomic::Ordering::Relaxed);
        fs::remove_dir_all(&root).ok();
    }

    #[test]
    fn old_files_get_encrypted() {
        let (_k, root) = test_folder("goc");
        let r = root.join("RYOCS");
        fs::create_dir_all(r.join("yedekler")).unwrap();
        fs::write(r.join("data.json"), "\u{feff}{\"todos\":[{\"t\":\"süt\"}]}").unwrap();
        fs::write(r.join("yedekler").join("data-2026-01-01.json"), r#"{"a":1}"#).unwrap();
        fs::write(r.join("yedekler").join("data-2026-01-02.json"), "bozuk").unwrap();
        fs::write(r.join("config.json"), r#"{"google":{"client_id":"x.apps.googleusercontent.com","client_secret":"gizli1"},"spotify":{"client_id":"","client_secret":""}}"#).unwrap();
        use base64::Engine;
        let old_tokens = base64::engine::general_purpose::STANDARD.encode(dpapi(br#"{"google":{"refresh_token":"r"}}"#, true).unwrap());
        fs::write(r.join("tokens.json"), old_tokens).unwrap(); // 1.0.7 format: no prefix
        encrypt_old_files();
        let load = |p: &str| fs::read_to_string(r.join(p)).unwrap();
        assert!(load("data.json").starts_with(DPAPI_PREFIX) && load("yedekler/data-2026-01-01.json").starts_with(DPAPI_PREFIX) && load("tokens.json").starts_with(DPAPI_PREFIX));
        assert_eq!(read_data().unwrap()["todos"][0]["t"], "süt");
        assert_eq!(load("yedekler/data-2026-01-02.json"), "bozuk"); // damaged: left alone
        assert_eq!(read_tokens()["google"]["refresh_token"], "r");
        assert!(load("config.json").contains(DPAPI_PREFIX) && !load("config.json").contains("gizli1"));
        assert_eq!(creds("google").unwrap().1, "gizli1");
        assert_eq!(creds("spotify"), Err("no_credentials".into()));
        let previous = load("data.json");
        encrypt_old_files(); // second start: nothing to do
        assert_eq!(load("data.json"), previous);
        fs::remove_dir_all(&root).ok();
    }

    #[test]
    fn sync_end_to_end() {
        let (_k, root) = test_folder("esitle");
        let (od, local) = (root.join("od"), root.join("RYOCS").join("data.json"));
        fs::create_dir_all(&od).unwrap();
        let remote = od.join("RYOCS").join("data.json");
        let d = |b: &str| sync_request(b).unwrap()["status"].as_str().unwrap().to_string();
        let plain = || dpapi_decrypt(&fs::read_to_string(&local).unwrap()).unwrap();
        write_json("data.json", &json!({"a": 1})).unwrap();
        assert!(fs::read_to_string(&local).unwrap().starts_with(DPAPI_PREFIX)); // encrypted on disk
        assert_eq!(d("{}"), "off");
        assert!(sync_request(&json!({"on": true, "folder": root.join("yok")}).to_string()).is_err());
        assert_eq!(d(&json!({"on": true, "folder": od}).to_string()), "ok"); // first start: no remote, send
        assert_eq!(fs::read_to_string(&remote).unwrap(), plain()); // no password: plain copy as before
        // nothing changed: the copy is not written again (OneDrive would upload it every 5 minutes)
        let written = || fs::metadata(&remote).unwrap().modified().unwrap();
        let before = written();
        thread::sleep(Duration::from_millis(30));
        assert_eq!(d("{}"), "ok");
        assert_eq!(written(), before);
        fs::write(&remote, r#"{"a":2}"#).unwrap(); // another computer wrote, local unchanged
        assert_eq!(d("{}"), "remote_newer"); // not pulled without asking
        assert_eq!(d(r#"{"startup":true}"#), "updated");
        assert_eq!(read_data().unwrap()["a"], 2);
        fs::write(&remote, r#"{"a": 22}"#).unwrap(); // after a pull the remote changed again with local unchanged: not a conflict
        assert_eq!(d(r#"{"startup":true}"#), "updated");
        assert_eq!(read_data().unwrap()["a"], 22);
        assert!(dir().join("yedekler").join("data-geri-alma.json").exists()); // the old local data is in the backups
        write_json("data.json", &json!({"a": 3})).unwrap();
        fs::write(&remote, r#"{"a":4}"#).unwrap(); // both sides changed
        assert_eq!(d(r#"{"startup":true}"#), "conflict");
        sync_push(); // does not overwrite on conflict
        assert_eq!(fs::read_to_string(&remote).unwrap(), r#"{"a":4}"#);
        assert_eq!(d(r#"{"keep":"local"}"#), "ok");
        assert_eq!(fs::read_to_string(&remote).unwrap(), plain());
        assert_eq!(dpapi_decrypt(&fs::read_to_string(dir().join("yedekler").join("data-onedrive.json")).unwrap()).unwrap(), r#"{"a":4}"#);
        // password: the copy is encrypted, nothing changes for the sync decision, the other PC needs the same password
        assert!(sync_request(r#"{"password":"kisa"}"#).is_err());
        let plain_now = fs::read_to_string(&remote).unwrap();
        fs::write(&remote, r#"{"a":5}"#).unwrap(); // the other PC wrote: not in step
        assert!(sync_request(r#"{"password":"uzun-parola-1"}"#).is_err());
        assert!(read_json("esitle.json")["parola"].is_null()); // nothing was set
        fs::write(&remote, plain_now).unwrap();
        assert_eq!(d(r#"{"password":"uzun-parola-1"}"#), "ok");
        assert!(fs::read_to_string(&remote).unwrap().starts_with(PASSWORD_PREFIX));
        let encrypted = fs::read(&remote).unwrap();
        assert_eq!(d("{}"), "ok"); // same plain text: no conflict
        assert_eq!(fs::read(&remote).unwrap(), encrypted); // nor encrypted anew
        assert_eq!(d(r#"{"password":"yeni-parola-22"}"#), "ok"); // change: the copy is written again with the new one
        assert!(password_decrypt("yeni-parola-22", &fs::read_to_string(&remote).unwrap()).is_some());
        let mut e = read_json("esitle.json");
        e.as_object_mut().unwrap().remove("parola"); // like a second PC that has no password yet
        write_json("esitle.json", &e).unwrap();
        assert_eq!(d("{}"), "password"); // no password on this PC: neither sends nor pulls
        assert!(sync_request(r#"{"password":""}"#).is_err()); // cannot remove what it cannot open
        assert!(sync_request(r#"{"password":"yanlis-parola"}"#).is_err()); // does not open the copy: refused
        assert_eq!(d(r#"{"password":"yeni-parola-22"}"#), "ok");
        let v = sync_request(r#"{"password":""}"#).unwrap(); // removed: the copy is plain again and sync goes on
        assert_eq!((v["status"].as_str(), v["password"].as_bool()), (Some("ok"), Some(false)));
        assert_eq!(fs::read_to_string(&remote).unwrap(), plain());
        assert_eq!(d(r#"{"password":"uzun-parola-1"}"#), "ok");
        // a password is set here: a plain copy is never taken (whoever can write to OneDrive could put any data there)
        fs::write(&remote, r#"{"a":99}"#).unwrap();
        assert_eq!(d(r#"{"startup":true}"#), "plain"); // its own state: the UI says another PC removed the password
        fs::write(&remote, "bozuk").unwrap();
        assert_eq!(d(r#"{"startup":true}"#), "plain");
        assert_eq!(read_data().unwrap()["a"], 3);
        // the copy is there but cannot be read (here: a folder; in real life an online-only file without internet): not "no copy"
        fs::remove_file(&remote).unwrap();
        fs::create_dir(&remote).unwrap();
        assert_eq!(d("{}"), "unreadable");
        assert!(sync_request(r#"{"password":"uzun-parola-3"}"#).is_err());
        fs::remove_dir(&remote).unwrap();
        assert_eq!(d("{}"), "ok"); // really missing: sent again
        assert!(remote.is_file());
        fs::remove_dir_all(&root).ok();
    }

    #[test]
    fn quitting_waits_for_saves() {
        let k = SaveRunning::begin();
        let t = thread::spawn(|| { let b = now_ms(); wait_for_saves(); now_ms() - b });
        thread::sleep(Duration::from_millis(300));
        drop(k); // the save ends; quitting still waits 400 ms for a queued one
        let elapsed = t.join().unwrap();
        assert!((650..3000).contains(&elapsed), "{elapsed} ms");
        thread::sleep(Duration::from_millis(450));
        let b = now_ms();
        wait_for_saves(); // nothing saving: returns at once
        assert!(now_ms() - b < 200);
    }

    #[test]
    fn spotify_values() {
        assert_eq!(spotify_value("seek", r#"{"ms":61000}"#), Ok("61000".into()));
        assert!(spotify_value("seek", r#"{"ms":-1}"#).is_err() && spotify_value("volume", r#"{"v":101}"#).is_err());
        assert_eq!(spotify_value("shuffle", r#"{"on":true}"#), Ok("true".into()));
        assert_eq!(spotify_value("repeat", r#"{"mode":"track"}"#), Ok("track".into()));
        assert!(spotify_value("repeat", r#"{"mode":"all&x=1"}"#).is_err());
        assert!(spotify_value("transfer", r#"{"id":"a1b2"}"#).is_ok() && spotify_value("transfer", r#"{"id":"../x"}"#).is_err());
        assert_eq!(spotify_value("like", r#"{"uri":"spotify:track:7a3LWj5xSFhFRYmztS8wgK"}"#), Ok("spotify:track:7a3LWj5xSFhFRYmztS8wgK".into()));
        assert!(spotify_value("liked", r#"{"uri":"spotify:episode:0Q86acNRm6V9GYx55SXKwf"}"#).is_ok());
        for u in ["spotify:track:", "spotify:track:a&uris=spotify:track:b", "spotify:playlist:abc", "https://open.spotify.com/track/abc"] {
            assert!(spotify_value("unlike", &json!({ "uri": u }).to_string()).is_err(), "{u}");
        }
    }

    #[test]
    fn yesterday_is_split_off() {
        let hours: Vec<String> = (0..48).map(|h| format!("2026-11-{}T{:02}:00", 20 + h / 24, h % 24)).collect();
        let mut w = json!({"current": {"time": "2026-11-21T14:15"},
            "hourly": {"time": hours, "temperature_2m": (0..48).collect::<Vec<_>>()},
            "daily": {"time": ["2026-11-20", "2026-11-21"], "temperature_2m_max": [9, 12]}, "daily_units": {"time": "iso8601"}});
        split_yesterday(&mut w);
        assert_eq!(w["yesterday"], json!(14)); // yesterday 14:00
        assert_eq!((w["hourly"]["time"][0].as_str(), w["hourly"]["temperature_2m"].as_array().map(|a| a.len())), (Some("2026-11-21T00:00"), Some(24)));
        assert_eq!(w["daily"], json!({"time": ["2026-11-21"], "temperature_2m_max": [12]}));
        let mut old = json!({"current": {"time": "2026-11-21T01:00"}, "hourly": {"time": ["2026-11-21T01:00"]}});
        split_yesterday(&mut old); // no yesterday in the data: no "yesterday", nothing breaks
        assert_eq!(old["yesterday"], Value::Null);
    }

    #[test]
    fn mail_cache() {
        let _k = lock(&FILE_TEST); // another test changes the language meanwhile
        let mut o = HashMap::new();
        let ids = |l: &[&str]| l.iter().map(|s| s.to_string()).collect::<Vec<_>>();
        let r = merge_mail(&mut o, vec![json!({"id": "a"}), json!({"id": "b"})], &ids(&["b", "a"]));
        assert_eq!(r, vec![json!({"id": "b"}), json!({"id": "a"})]); // Gmail's order, not the fetch order
        let r = merge_mail(&mut o, vec![json!({"id": "c"})], &ids(&["c", "a"])); // b was read: gone from memory too
        assert_eq!(r, vec![json!({"id": "c"}), json!({"id": "a"})]);
        assert!(is_mail_id("18c2ab9F") && !is_mail_id("") && !is_mail_id("a/../b") && !is_mail_id(&"a".repeat(65)));
        assert!(mail_action(r#"{"id":"../labels"}"#).is_err_and(|e| e == l("invalid id"))); // refused before any request
        assert!(mail_action(r#"{"id":"abc","action":"delete"}"#).is_err_and(|e| e == l("invalid action"))); // nothing else, deleting least of all
        assert_eq!(o.len(), 2);
    }

    #[test]
    fn encrypted_files() {
        let s = dpapi_encrypt(r#"{"not":"gizli"}"#).unwrap();
        assert!(s.starts_with(DPAPI_PREFIX) && !s.contains("gizli"));
        assert_eq!(dpapi_decrypt(&s).unwrap(), r#"{"not":"gizli"}"#);
        assert_eq!(dpapi_decrypt("\u{feff}{\"a\":1}\n").unwrap(), r#"{"a":1}"#); // plain file of an older version
        assert!(dpapi_decrypt(&format!("{DPAPI_PREFIX}AAAA")).is_err()); // another account's file: an error, never empty data
        assert!(parse_data(Ok(format!("{DPAPI_PREFIX}AAAA"))).is_err());
        assert_eq!(parse_data(Ok(s)).unwrap()["not"], "gizli");
        assert!(is_encrypted_file("data.json") && is_encrypted_file("yedekler/data-2026-01-01.json") && !is_encrypted_file("config.json") && !is_encrypted_file("esitle.json"));
        let p = password_encrypt("doğru parola", "{\"ş\":1}").unwrap();
        assert!(p.starts_with(PASSWORD_PREFIX) && p != password_encrypt("doğru parola", "{\"ş\":1}").unwrap()); // new nonce each time
        assert_eq!(password_decrypt("doğru parola", &p).as_deref(), Some("{\"ş\":1}"));
        assert!(password_decrypt("yanlış", &p).is_none());
        let mut b = p.clone().into_bytes();
        let n = b.len() - 3;
        b[n] = if b[n] == b'A' { b'B' } else { b'A' }; // a changed byte fails the GCM tag
        assert!(password_decrypt("doğru parola", &String::from_utf8(b).unwrap()).is_none());
    }

    #[test]
    fn dpapi_round_trip() {
        let s = dpapi(br#"{"google":{"refresh_token":"x"}}"#, true).unwrap();
        assert!(!s.windows(13).any(|w| w == b"refresh_token")); // not plain text on disk
        assert_eq!(dpapi(&s, false).unwrap(), br#"{"google":{"refresh_token":"x"}}"#);
        assert!(dpapi(b"bozuk", false).is_none()); // a damaged file means "not connected", not a crash
    }

    #[test]
    fn cpu_from_two_readings() {
        assert_eq!(cpu_percent(None, (10, 100)), None); // first reading
        assert_eq!(cpu_percent(Some((10, 100)), (10, 100)), None); // time has not passed
        assert_eq!(cpu_percent(Some((0, 0)), (75, 100)), Some(25.0));
        assert_eq!(cpu_percent(Some((50, 100)), (40, 200)), None); // the counter went backwards
    }

    #[test]
    fn screen_time_adds_up() {
        let mut v = json!({});
        for p in ["msedge", "msedge", "Code"] { screen_add(&mut v, "2026-11-01", p, 5); }
        assert_eq!(v["g"]["2026-11-01"], json!({ "msedge": 10, "Code": 5 }));
        for d in 2..=31 { screen_add(&mut v, &format!("2026-11-{d:02}"), "x", 1); }
        let g = v["g"].as_object().unwrap();
        assert_eq!((g.len(), g.contains_key("2026-11-01"), g.contains_key("2026-11-31")), (30, false, true)); // the oldest day goes
        // a broken shape is replaced, not a panic
        let mut b = json!({ "g": { "2026-11-01": 5 } });
        screen_add(&mut b, "2026-11-01", "a", 5);
        let mut c = json!([1]);
        screen_add(&mut c, "2026-11-01", "a", 5);
        assert_eq!((b["g"]["2026-11-01"]["a"].as_u64(), is_encrypted_file("ekran.json")), (Some(5), true));
        // readable names from version info
        let t = ["Steam Client WebHelper", "Battle.net Helper", "Microsoft® Windows® Operating System", "Adobe® Photoshop™", "Helper", "Windows Explorer", "Electron"].map(clean_name);
        assert_eq!(t, ["Steam", "Battle.net", "", "Adobe Photoshop", "Helper", "Windows Explorer", ""]);
        let explorer = std::env::var("SystemRoot").unwrap_or("C:\\Windows".into()) + "\\explorer.exe";
        assert!(!program_name(&explorer).eq_ignore_ascii_case("explorer"), "explorer.exe has a description"); // reads the real version resource
        assert_eq!(program_name("C:\\yok\\benim-oyunum.exe"), "Benim-oyunum"); // no file: the file name
        // Spotify gives its string lengths in bytes: only checked where Spotify is installed
        let sp = std::env::var("APPDATA").unwrap_or_default() + "\\Spotify\\Spotify.exe";
        if std::path::Path::new(&sp).exists() { assert_eq!(program_name(&sp), "Spotify"); }
    }

    #[test]
    fn clipboard_keeps_twenty_without_repeats() {
        let mut l = Vec::new();
        for i in 0..25 { clipboard_add(&mut l, format!("m{i}"), i); }
        assert_eq!((l.len(), l[0].m.as_str(), l[19].m.as_str()), (20, "m24", "m5"));
        assert!(clipboard_add(&mut l, "m10".into(), 99)); // a re-copied item moves to the top, no duplicates
        assert_eq!((l.len(), l[0].m.as_str(), l[0].t), (20, "m10", 99));
        assert!(!clipboard_add(&mut l, "   ".into(), 1) && !clipboard_add(&mut l, "x".repeat(5001), 1));
        assert_eq!(l[0].m, "m10");
        // pinned: stays on top, never drops off, keeps its pin when copied again
        l[5].pinned = true;
        let s = l.remove(5);
        l.insert(0, s);
        for i in 0..30 { clipboard_add(&mut l, format!("y{i}"), 200 + i); }
        assert_eq!((l.len(), l[0].pinned, l[1].m.as_str()), (21, true, "y29"));
        let m = l[0].m.clone();
        clipboard_add(&mut l, m.clone(), 300);
        assert_eq!((l[0].m.as_str(), l[0].pinned), (m.as_str(), true));
    }

    #[test]
    fn sync_decisions() {
        assert_eq!(sync_decision(Some("a"), None, None), "ok"); // no file remotely: send
        assert_eq!(sync_decision(Some("a"), Some("a"), None), "ok"); // same content
        assert_eq!(sync_decision(Some("b"), Some("a"), Some("a")), "ok"); // only local changed
        assert_eq!(sync_decision(Some("a"), Some("b"), Some("a")), "remote_newer"); // only remote changed
        assert_eq!(sync_decision(None, Some("b"), None), "remote_newer"); // new computer, no local data
        assert_eq!(sync_decision(Some("c"), Some("b"), Some("a")), "conflict"); // both changed
        assert_eq!(sync_decision(Some("a"), Some("b"), None), "conflict"); // first start, two different data sets
    }

    #[test]
    fn news_category_from_the_allow_list() {
        assert_eq!(news_category(r#"{"category":"spor"}"#), "spor");
        assert_eq!(news_category(r#"{"category":"sondakika"}"#), "sondakika");
        assert_eq!(news_category(r#"{"category":"../api/x"}"#), "gundem");
        assert_eq!(news_category(r#"{"category":"en_tech"}"#), "en_tech");
        assert_eq!(news_category("bozuk"), "gundem");
    }

    #[test]
    fn breaking_news_sources() {
        // every address is https and fixed; one failing feed does not stop the others; all failing gives the error
        assert!(BREAKING_NEWS.iter().all(|(_, u)| u.starts_with("https://")));
        let r = breaking_news(|u| if u.contains("sabah") { Err("500".into()) } else { Ok(format!("<rss>{u}</rss>")) }).unwrap();
        let l = r.as_array().unwrap();
        assert_eq!(l.len(), 6);
        assert!(l.iter().any(|x| x["k"] == "TRT Haber" && x["x"].as_str().unwrap().contains("trthaber")) && !l.iter().any(|x| x["k"] == "Sabah"));
        assert_eq!(breaking_news(|_| Err(OFFLINE.into())), Err(OFFLINE.into()));
    }

    #[test]
    fn only_our_own_origin() {
        assert!(allowed(Some(ADDR), None));
        assert!(allowed(Some(ADDR), Some(ORIGIN)));
        assert!(!allowed(Some(ADDR), Some("https://kotu.example")));
        assert!(!allowed(Some("kotu.example:8765"), None));
        assert!(!allowed(None, None));
        // the Microsoft sign-in comes back to localhost: that page only, a plain GET, no Origin
        assert!(is_ms_return(Some("localhost:8765"), None, "/callback/microsoft?code=x&state=y", true));
        assert!(!is_ms_return(Some("localhost:8765"), None, "/api/state", true));
        assert!(!is_ms_return(Some("localhost:8765"), None, "/callback/google?code=x", true));
        assert!(!is_ms_return(Some("localhost:8765"), Some("https://kotu.example"), "/callback/microsoft", true));
        assert!(!is_ms_return(Some("localhost:8765"), None, "/callback/microsoft", false));
    }

    #[test]
    fn empty_city_is_refused() {
        // validation happens before touching the file and the network
        assert!(config_set(r#"{"city":"  "}"#).is_err());
        assert!(config_set("{}").is_err());
    }

    #[test]
    fn backup_names() {
        assert!(is_backup_name("data-2026-11-14.json"));
        assert!(is_backup_name("data-geri-alma.json"));
        assert!(!is_backup_name("../data.json"));
        assert!(!is_backup_name("data-2026-11-1x.json"));
        assert!(!is_backup_name("data-2026/11/14.json"));
        assert!(is_event_id("abc_123"));
        assert!(!is_event_id("a/../b"));
        assert!(!is_event_id(""));
    }

    #[test]
    fn pkce_rfc7636() {
        // RFC 7636 Appendix B example
        assert_eq!(pkce("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"), "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");
        let (a, b) = (random_token(), random_token());
        assert_eq!(a.len(), 43);
        assert_ne!(a, b);
    }

    #[test]
    fn credentials_format() {
        assert!(check_credentials("google", "123-abc.apps.googleusercontent.com", "GOCSPX-x").is_ok());
        assert!(check_credentials("google", "GOCSPX-yanlis-alan", "x").is_err());
        assert!(check_credentials("spotify", "0123456789abcdef0123456789ABCDEF", "").is_ok());
        assert!(check_credentials("spotify", "0123", "").is_err());
        assert!(check_credentials("google", "1.apps.googleusercontent.com", "bosluk var").is_err());
    }

    #[test]
    fn yearly_events() {
        assert_eq!(yearly_rule(&json!({ "date": "2024-02-28" })), "RRULE:FREQ=YEARLY");
        assert_eq!(yearly_rule(&json!({ "date": "2024-02-29" })), "RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=-1"); // 28 February in other years
        assert_eq!(yearly_rule(&json!({ "dateTime": "x" })), "RRULE:FREQ=YEARLY");
    }

    /// A maximized window that is minimized comes back maximized: that is what must be remembered.
    #[test]
    fn maximized_behind_minimized() {
        use windows_sys::Win32::UI::WindowsAndMessaging::{CreateWindowExW, DestroyWindow, ShowWindow, SW_MAXIMIZE, SW_MINIMIZE, SW_RESTORE, WS_EX_LAYERED, WS_EX_NOACTIVATE, WS_EX_TOOLWINDOW, WS_OVERLAPPEDWINDOW};
        let class: Vec<u16> = "STATIC\0".encode_utf16().collect();
        unsafe {
            // layered without attributes: Windows never draws it
            let w = CreateWindowExW(WS_EX_LAYERED | WS_EX_NOACTIVATE | WS_EX_TOOLWINDOW, class.as_ptr(), std::ptr::null(), WS_OVERLAPPEDWINDOW, 0, 0, 300, 300, std::ptr::null_mut(), std::ptr::null_mut(), std::ptr::null_mut(), std::ptr::null());
            assert!(!w.is_null());
            let after = |steps: &[i32]| { for s in steps { ShowWindow(w, *s); } returns_maximized(w) };
            assert_eq!([after(&[SW_RESTORE, SW_MINIMIZE]), after(&[SW_RESTORE, SW_MAXIMIZE, SW_MINIMIZE])], [false, true]);
            DestroyWindow(w);
        }
    }

    #[test]
    fn calendar_address() {
        assert_eq!(
            calendar_url(TR_HOLIDAYS, &["events"]).unwrap().as_str(),
            "https://www.googleapis.com/calendar/v3/calendars/tr.turkish%23holiday@group.v.calendar.google.com/events"
        );
        assert!(is_calendar_id("ad.soyad@gmail.com") && is_calendar_id(TR_HOLIDAYS) && is_calendar_id("primary"));
        assert!(!is_calendar_id("../users/me") && !is_calendar_id("a?b") && !is_calendar_id(""));
    }

    #[test]
    fn broken_token_does_not_panic() {
        save_token("deneme_yok", json!("text only"), None); // not an object: silently ignored
    }

    #[test]
    fn dates() {
        assert!(is_backup_name(&format!("data-{}.json", today())));
        assert_eq!(ymd(0), "1970-01-01");
        assert_eq!(ymd(11017), "2000-03-01");
        assert_eq!(ymd(19782), "2024-02-29");
    }

    #[test]
    fn launcher_opens_only_apps() {
        assert!(check_app("steam://rungameid/1091500").is_ok());
        assert!(check_app("https://ornek.com").is_err());
        assert!(check_app("C:/Windows/System32/cmd.bat").is_err());
        assert!(check_app("notepad.exe").is_err()); // relative path
        assert!(check_app("C:/Windows/notepad.exe").is_ok());
        assert!(check_app("C:/yok/yok.exe").is_err());
    }

    #[test]
    fn place_format_and_check() {
        let y = place(&json!({"name": "Yeşilova", "admin1": "Burdur", "admin2": "Yeşilova İlçesi", "country": "Türkiye", "latitude": 37.5, "longitude": 29.75}));
        assert_eq!((y["name"].as_str(), y["region"].as_str()), (Some("Yeşilova"), Some("Burdur")));
        let y = place(&json!({"name": "Yeşilova", "admin1": "Adana", "admin2": "Tufanbeyli İlçesi", "latitude": 38.2, "longitude": 36.2}));
        assert_eq!(y["region"], "Tufanbeyli, Adana");
        assert!(check_place(&json!({"name": "X", "lat": 91.0, "lon": 0.0})).is_err());
        assert!(check_place(&json!({"name": " ", "lat": 1.0, "lon": 1.0})).is_err());
        assert!(check_place(&json!({"name": "X", "lat": "1", "lon": 1.0})).is_err());
        assert_eq!(check_place(&json!({"name": " X ", "region": "B", "lat": 1.5, "lon": -2.0, "fazla": 1})).unwrap(), json!({"name": "X", "region": "B", "lat": 1.5, "lon": -2.0}));
        assert!(search_city("  ").is_err());
    }

    #[test]
    fn place_list_tr_mugla() {
        let provinces = place_list("TR", None);
        assert!(provinces.as_array().unwrap().iter().any(|y| y["name"] == "Muğla" && y["code"] == "48"));
        let districts = place_list("TR", Some("48"));
        assert!(districts.as_array().unwrap().iter().any(|y| y["name"] == "Köyceğiz" && y["id"] == "8631961"));
        assert_eq!(place_list("XX", None), json!([]));
        assert!(countries().as_array().unwrap().iter().any(|u| u == "TR"));
        assert!(fetch_place("12a").is_err() && fetch_place("").is_err() && fetch_place("12345678901").is_err());
        let a: Vec<&str> = districts.as_array().unwrap().iter().filter_map(|y| y["name"].as_str()).collect();
        assert!(a.iter().position(|x| *x == "Bodrum") < a.iter().position(|x| *x == "Köyceğiz")); // sorted by name
        assert!(provinces.as_array().unwrap().iter().all(|y| y["code"] != "")); // provinces only
    }

    #[test]
    fn district_seat_comes_first() {
        let mut r = vec![
            json!({"name": "Köyceğiz", "admin1": "Şırnak", "admin2": "İdil İlçesi", "population": 714}),
            json!({"name": "Köyceğiz", "admin1": "Amasya", "admin2": "Amasya", "population": 122}),
            json!({"name": "Köyceğiz", "admin1": "Muğla", "admin2": "Köyceğiz İlçesi"}),
        ];
        sort_places(&mut r, "KÖYCEĞİZ");
        assert_eq!(r[0]["admin1"], "Muğla");
        assert_eq!(r[1]["admin1"], "Şırnak"); // then population
        let mut r = vec![json!({"name": "İdil"}), json!({"name": "İdil", "admin2": "İdil District"})];
        sort_places(&mut r, "idil");
        assert_eq!(r[0]["admin2"], "İdil District");
        let mut r = vec![json!({"name": "Istanbul", "population": 5}), json!({"name": "Istanbul", "admin2": "İstanbul"})];
        sort_places(&mut r, "Istanbul"); // typed without the Turkish dot
        assert_eq!(r[0]["admin2"], "İstanbul");
    }

    #[test]
    fn window_place_must_be_on_a_screen() {
        let screens = [(0, 0, 1920, 1080)];
        let v = |x: i32, y: i32| json!({"x": x, "y": y, "w": 1200, "h": 800, "maks": false});
        assert_eq!(window_place(&v(100, 50), &screens), Some((100, 50, 1200, 800)));
        assert_eq!(window_place(&v(2500, 50), &screens), None); // the second monitor was removed
        assert_eq!(window_place(&v(100, -400), &screens), None); // title bar above the screen
        assert_eq!(window_place(&v(-1150, 50), &screens), None); // only 50 px visible
        assert!(window_place(&v(2500, 50), &[(0, 0, 1920, 1080), (1920, 0, 2560, 1440)]).is_some());
        assert_eq!(window_place(&json!({}), &screens), None);
        assert_eq!(window_place(&json!({"x": 0, "y": 0, "w": 50, "h": 50}), &screens), None);
    }

    #[test]
    fn event_edit_check() {
        // rejected before any network call
        assert!(calendar_edit(r#"{"id":"a/b","summary":"x"}"#).is_err());
        assert!(calendar_edit(r#"{"id":"abc","calendar":"x y","summary":"x"}"#).is_err());
        assert!(calendar_edit(r#"{"id":"abc","summary":"   "}"#).is_err());
        assert!(calendar_edit(r#"{"id":"abc"}"#).is_err());
        assert!(calendar_edit(r#"{"id":"abc","start":{"date":"2026-01-01"}}"#).is_err()); // start without end
    }

    #[test]
    fn page_scripts_carry_the_nonce() {
        let p = page("n0nce");
        assert!(!p.contains("__NONCE__") && !p.contains("<script>"));
        assert_eq!(p.matches("<script nonce=\"n0nce\">").count(), 3);
        assert!(p.contains("script-src 'nonce-n0nce'"));
        assert_ne!(*PAGE_NONCE, *API_KEY); // a separate value: the nonce is in the page, the key never is
    }

    #[test]
    fn update_signature() {
        // a throwaway test key (not the release key) and its signature over a SHA256SUMS text
        let key = "RUNTMSAAAADSBwIlem8zfuING1GXCaAMgm75sQ5lu3oPCSPDuMPZZpWF1H/RJVYvFXJLyZxxAORDE40R3zcf5prEs4SfIKCU";
        let sums = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef  RYOCS-Setup-9.9.9.exe
";
        let sig = "7LyCoTjivmfOflXqZ1+c8D1qS4CwxYR02ou1IC+rYWscKnroWFtaYGmTrlOFotqI6kdMqU2dM7CP10hYPJqHnw==";
        assert!(signed_by(key, sums.as_bytes(), sig));
        assert!(!signed_by(key, sums.replace("9.9.9", "9.9.8").as_bytes(), sig)); // another file list
        assert!(!signed_by(key, sums.as_bytes(), &sig.replace('7', "8"))); // another signature
        assert!(!signed_by(key, sums.as_bytes(), "not base64")); // garbage
        assert!(!signed_by("", sums.as_bytes(), sig)); // no key
        assert!(!signed_by(RELEASE_KEY, sums.as_bytes(), sig)); // the release key did not sign it
    }

    #[test]
    fn version_comparison() {
        assert_eq!(version_numbers("v0.3.10"), Some((0, 3, 10)));
        assert!(version_numbers("v0.3.10") > version_numbers("0.3.9"));
        assert!(version_numbers("v1.0.0") > version_numbers("0.9.9"));
        assert_eq!(version_numbers("v1.2"), None);
        let h = "ab".repeat(32);
        let t = format!("{}  RYOCS-Setup-1.2.0.exe\n{h}  RYOCS-Setup-1.1.0.exe\r\nxyz  RYOCS-Setup-1.3.0.exe\n", "CD".repeat(32));
        assert_eq!(sha_from_sums(&t, "RYOCS-Setup-1.2.0.exe"), Some("cd".repeat(32)));
        assert_eq!(sha_from_sums(&t, "RYOCS-Setup-1.1.0.exe"), Some(h));
        assert_eq!(sha_from_sums(&t, "RYOCS-Setup-1.3.0.exe"), None); // not a hash
        assert_eq!(sha_from_sums(&t, "RYOCS-Setup-1.0.0.exe"), None);
        assert_eq!(hex(&[0, 255, 16]), "00ff10");
        assert_eq!(version_numbers("v1.2.3.4"), None);
        assert_eq!(version_numbers("v1.2.0-beta"), None);
    }

    #[test]
    fn only_web_addresses_open() {
        assert!(open_url("file:///C:/Windows/notepad.exe").is_err());
        assert!(open_url("calc").is_err());
    }
}
