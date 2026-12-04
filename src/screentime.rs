// Screen time: seconds per program per day, measured while the card is open.
use super::*;

/// Screen time: seconds per program per local day ({"g": {"2026-11-22": {"msedge": 3600}}}), the 30 newest days, in ekran.json (DPAPI).
/// Counted only while the card is open (SCREEN_ON, set by the UI like the clipboard); stays on this PC, not synced.
pub(crate) static SCREEN: Mutex<Option<Value>> = Mutex::new(None);
pub(crate) static SCREEN_ON: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
pub(crate) static SCREEN_DIRTY: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
pub(crate) fn screen_add(v: &mut Value, day: &str, exe: &str, secs: u64) {
    use stored::screen::DAYS;
    if !v.is_object() { *v = json!({}); }
    if !v[DAYS].is_object() { v[DAYS] = json!({}); }
    let g = v[DAYS].as_object_mut().expect("object");
    let d = g.entry(day).or_insert_with(|| json!({}));
    if !d.is_object() { *d = json!({}); }
    d[exe] = json!(d[exe].as_u64().unwrap_or(0) + secs);
    while g.len() > 30 {
        let old = g.keys().min().cloned().expect("not empty");
        g.remove(&old);
    }
}
pub(crate) fn screen_data() -> std::sync::MutexGuard<'static, Option<Value>> {
    let mut e = lock(&SCREEN);
    if e.is_none() { *e = Some(load_screen()); }
    e
}
/// ekran.json, or empty when there is none. A file that does not open here (another Windows account, damaged) is kept aside
/// as ekran.bozuk.json, not overwritten by the next save.
pub(crate) fn load_screen() -> Value {
    let p = dir().join(stored::file::SCREEN);
    // only "not found" is empty; any other read error (locked by antivirus or OneDrive) also keeps the file aside
    let v = match fs::read_to_string(&p) {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return json!({}),
        r => r.ok().and_then(|s| dpapi_try_decrypt(&s)).and_then(|s| serde_json::from_str::<Value>(&s).ok()).filter(Value::is_object),
    };
    if v.is_none() { fs::rename(&p, p.with_extension(stored::file::DAMAGED)).ok(); }
    v.unwrap_or_else(|| json!({}))
}
pub(crate) fn save_screen() {
    use std::sync::atomic::Ordering::Relaxed;
    if !SCREEN_DIRTY.swap(false, Relaxed) { return; }
    let v = screen_data().clone().unwrap_or_default();
    if write_json(stored::file::SCREEN, &v).is_err() { SCREEN_DIRTY.store(true, Relaxed); }
}
/// The program of the window in front, by its readable name (program_name); None when there is none or the screen is locked.
pub(crate) fn front_program() -> Option<String> {
    use windows_sys::{core::BOOL, Win32::Foundation::{HWND, LPARAM}};
    use windows_sys::Win32::UI::WindowsAndMessaging::{EnumChildWindows, GetForegroundWindow, GetWindowThreadProcessId};
    // a Store app (Settings, Calculator) runs inside ApplicationFrameHost: its own process owns a child window
    unsafe extern "system" fn child(h: HWND, l: LPARAM) -> BOOL {
        let v = unsafe { &mut *(l as *mut (u32, u32)) };
        let mut p = 0;
        unsafe { GetWindowThreadProcessId(h, &mut p) };
        if p != 0 && p != v.0 { v.1 = p; 0 } else { 1 }
    }
    let w = unsafe { GetForegroundWindow() };
    if w.is_null() { return None; }
    let mut pid = 0u32;
    unsafe { GetWindowThreadProcessId(w, &mut pid) };
    if pid == std::process::id() { return Some("RYOCS".into()); }
    let mut path = process_path(pid)?;
    let stem = |y: &str| std::path::Path::new(y).file_stem().map(|s| s.to_string_lossy().to_ascii_lowercase()).unwrap_or_default();
    if stem(&path) == "applicationframehost" {
        let mut v = (pid, 0u32);
        unsafe { EnumChildWindows(w, Some(child), &mut v as *mut _ as LPARAM) };
        path = process_path(v.1).unwrap_or(path);
    }
    (stem(&path) != "lockapp").then(|| program_name(&path))
}
pub(crate) fn process_path(pid: u32) -> Option<String> {
    use windows_sys::Win32::Foundation::CloseHandle;
    use windows_sys::Win32::System::Threading::{OpenProcess, QueryFullProcessImageNameW, PROCESS_QUERY_LIMITED_INFORMATION};
    if pid == 0 { return None; }
    unsafe {
        let h = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
        if h.is_null() { return None; }
        let (mut b, mut n) = ([0u16; 1024], 1024u32);
        let ok = QueryFullProcessImageNameW(h, 0, b.as_mut_ptr(), &mut n) != 0;
        CloseHandle(h);
        ok.then(|| String::from_utf16_lossy(&b[..n as usize]))
    }
}
/// Readable name of an exe: its file description ("Microsoft Edge", "Windows Explorer"), else its product name, else the
/// file name. Cached per path. A helper is named after its program: "Steam Client WebHelper" → "Steam".
pub(crate) fn program_name(path: &str) -> String {
    static NAMES: LazyLock<Mutex<HashMap<String, String>>> = LazyLock::new(Default::default);
    if let Some(a) = lock(&NAMES).get(path) { return a.clone(); }
    let name = ["FileDescription", "ProductName"].iter().filter_map(|a| version_field(path, a)).map(|s| clean_name(&s)).find(|s| !s.is_empty())
        .unwrap_or_else(|| {
            let k = std::path::Path::new(path).file_stem().map(|s| s.to_string_lossy().into_owned()).unwrap_or_default();
            let mut c = k.chars();
            c.next().map(|i| i.to_uppercase().chain(c).collect()).unwrap_or(k)
        });
    lock(&NAMES).insert(path.into(), name.clone());
    name
}
pub(crate) fn clean_name(s: &str) -> String {
    let s = s.replace(['®', '™'], "").replace("(R)", "").replace("(TM)", "");
    let mut k: Vec<&str> = s.split_whitespace().collect();
    if k.len() > 1 && k.last().is_some_and(|x| x.to_ascii_lowercase().ends_with("helper")) {
        k.pop();
        if k.len() > 1 && k.last().is_some_and(|x| x.eq_ignore_ascii_case("client")) { k.pop(); }
    }
    let s = k.join(" ");
    // Windows files' product name and the runtime that Electron apps ship unchanged: not a program name
    if s.contains("Operating System") || s.eq_ignore_ascii_case("electron") { String::new() } else { s }
}
/// A string from an exe's version resource, in the file's first language.
pub(crate) fn version_field(path: &str, field: &str) -> Option<String> {
    use windows_sys::Win32::Storage::FileSystem::{GetFileVersionInfoSizeW, GetFileVersionInfoW, VerQueryValueW};
    let w: Vec<u16> = path.encode_utf16().chain([0]).collect();
    unsafe {
        let n = GetFileVersionInfoSizeW(w.as_ptr(), std::ptr::null_mut());
        if n == 0 { return None; }
        let mut b = vec![0u8; n as usize];
        if GetFileVersionInfoW(w.as_ptr(), 0, n, b.as_mut_ptr().cast()) == 0 { return None; }
        let query = |s: &str| {
            let q: Vec<u16> = s.encode_utf16().chain([0]).collect();
            let (mut p, mut l) = (std::ptr::null_mut(), 0u32);
            (VerQueryValueW(b.as_ptr().cast(), q.as_ptr(), &mut p, &mut l) != 0 && l > 0 && !p.is_null()).then_some((p as *const u16, l))
        };
        let (lang, code) = query("\\VarFileInfo\\Translation").map(|(p, _)| (*p, *p.add(1))).unwrap_or((0x0409, 0x04B0));
        let (p, l) = query(&format!("\\StringFileInfo\\{lang:04x}{code:04x}\\{field}"))?;
        // some exes (Spotify) give the length in bytes, not characters: stay inside the buffer and stop at the first NUL
        let room = (b.as_ptr().add(b.len()) as usize).saturating_sub(p as usize) / 2;
        let s = std::slice::from_raw_parts(p, (l as usize).min(room));
        let s = &s[..s.iter().position(|&c| c == 0).unwrap_or(s.len())];
        Some(String::from_utf16_lossy(s).trim().to_string())
    }
}
/// Away from the PC: no input for 2 minutes, unless something runs full screen (a video, a game, a presentation);
/// also away while the screen is locked or the screen saver runs.
pub(crate) fn is_away() -> bool {
    use windows_sys::Win32::System::SystemInformation::GetTickCount;
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::{GetLastInputInfo, LASTINPUTINFO};
    use windows_sys::Win32::UI::Shell::SHQueryUserNotificationState;
    let mut q = 0;
    let state = if unsafe { SHQueryUserNotificationState(&mut q) } == 0 { q } else { 0 };
    if state == 1 { return true; } // QUNS_NOT_PRESENT: locked, screen saver, fast user switching
    if matches!(state, 2..=4) { return false; } // busy / full-screen D3D / presentation mode
    let mut l = LASTINPUTINFO { cbSize: size_of::<LASTINPUTINFO>() as u32, dwTime: 0 };
    unsafe { GetLastInputInfo(&mut l) != 0 && GetTickCount().wrapping_sub(l.dwTime) > 120_000 }
}
pub(crate) fn watch_screen() {
    use std::sync::atomic::Ordering::Relaxed;
    let mut last_write = std::time::Instant::now();
    loop {
        thread::sleep(Duration::from_secs(5));
        if SCREEN_ON.load(Relaxed) && !is_away() {
            if let Some(p) = front_program() {
                screen_add(screen_data().get_or_insert_with(|| json!({})), &today(), &p, 5);
                SCREEN_DIRTY.store(true, Relaxed);
            }
        }
        if last_write.elapsed() >= Duration::from_secs(60) {
            save_screen();
            last_write = std::time::Instant::now();
        }
    }
}
/// {on, delete: true} → {on, today, days: {day: {program: seconds}}} (the 14 newest days)
pub(crate) fn screen_time(b: &str) -> Value {
    use std::sync::atomic::Ordering::Relaxed;
    let r: Value = serde_json::from_str(b).unwrap_or_default();
    if let Some(a) = r["on"].as_bool() { SCREEN_ON.store(a, Relaxed); }
    let mut e = screen_data();
    let v = e.get_or_insert_with(|| json!({}));
    if r["delete"] == true {
        *v = json!({});
        SCREEN_DIRTY.store(true, Relaxed);
    }
    let mut days = serde_json::Map::new();
    if let Some(g) = v[stored::screen::DAYS].as_object() {
        let mut k: Vec<&String> = g.keys().collect();
        k.sort();
        for d in k.into_iter().rev().take(14) { days.insert(d.clone(), g[d].clone()); } // 14: the weekly summary compares with the week before
    }
    drop(e);
    if r["delete"] == true { save_screen(); } // deleted data leaves the disk now, not a minute later
    json!({ "on": SCREEN_ON.load(Relaxed), "today": today(), "days": days })
}
