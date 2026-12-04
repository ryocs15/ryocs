// Clipboard history: the clipboard card's list, and its pinned items in pano.json.
use super::*;

/// Clipboard history: kept in memory only, only while the card is open (CLIPBOARD_ON); never written to disk.
/// An item: the text, when it was copied (ms) and whether it is pinned. Pinned items stay on top and do not drop off the end.
pub(crate) struct ClipItem {
    pub(crate) m: String,
    pub(crate) t: u64,
    pub(crate) pinned: bool,
}
pub(crate) static CLIPBOARD: Mutex<Vec<ClipItem>> = Mutex::new(Vec::new());
pub(crate) static CLIPBOARD_ON: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
/// Raised on every change: the card polls every 2 s and gets the list only when this differs from what it has.
pub(crate) static CLIPBOARD_VERSION: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(1);
pub(crate) fn clipboard_add(l: &mut Vec<ClipItem>, m: String, t: u64) -> bool {
    if m.trim().is_empty() || m.chars().count() > 5000 {
        return false; // empty or very long text (file dumps etc.) is not kept
    }
    let pinned = l.iter().any(|x| x.m == m && x.pinned);
    l.retain(|x| x.m != m);
    // newest on top of its group: pinned ones first, then the others (at most 20 unpinned)
    let i = if pinned { 0 } else { l.iter().take_while(|x| x.pinned).count() };
    l.insert(i, ClipItem { m, t, pinned });
    let mut unpinned = 0;
    l.retain(|x| x.pinned || { unpinned += 1; unpinned <= 20 });
    true
}
/// Reads plain text from the clipboard. Content carrying password managers' "exclude from history" markers is skipped.
pub(crate) fn read_clipboard() -> Option<String> {
    use windows_sys::Win32::System::DataExchange::{CloseClipboard, GetClipboardData, IsClipboardFormatAvailable, OpenClipboard, RegisterClipboardFormatW};
    use windows_sys::Win32::System::Memory::{GlobalLock, GlobalSize, GlobalUnlock};
    let fmt = |name: &str| unsafe { RegisterClipboardFormatW(name.encode_utf16().chain([0]).collect::<Vec<u16>>().as_ptr()) };
    unsafe {
        // the clipboard may be open in another app at that moment: try a few times
        if !(0..5).any(|i| { if i > 0 { thread::sleep(Duration::from_millis(40)); } OpenClipboard(std::ptr::null_mut()) != 0 }) {
            return None;
        }
        let mut text = None;
        let history_format = fmt("CanIncludeInClipboardHistory");
        // CanIncludeInClipboardHistory: do not keep if the DWORD is 0; also do not keep if the format exists but its value cannot be read
        let excluded = IsClipboardFormatAvailable(fmt("ExcludeClipboardContentFromMonitorProcessing")) != 0
            || (IsClipboardFormatAvailable(history_format) != 0 && {
                let h = GetClipboardData(history_format);
                let p = GlobalLock(h) as *const u32;
                let zero = p.is_null() || GlobalSize(h) < 4 || *p == 0;
                if !p.is_null() { GlobalUnlock(h); }
                zero
            });
        if !excluded {
            let h = GetClipboardData(13); // CF_UNICODETEXT
            let p = GlobalLock(h) as *const u16;
            if !p.is_null() {
                let n = GlobalSize(h) / 2;
                let d = std::slice::from_raw_parts(p, n);
                text = Some(String::from_utf16_lossy(&d[..d.iter().position(|c| *c == 0).unwrap_or(n)]));
                GlobalUnlock(h);
            }
        }
        CloseClipboard();
        text
    }
}
pub(crate) fn watch_clipboard() {
    use std::sync::atomic::Ordering::Relaxed;
    use windows_sys::Win32::System::DataExchange::GetClipboardSequenceNumber;
    let mut last = unsafe { GetClipboardSequenceNumber() };
    loop {
        thread::sleep(Duration::from_millis(700));
        let n = unsafe { GetClipboardSequenceNumber() };
        if n == last { continue; }
        last = n;
        if !CLIPBOARD_ON.load(Relaxed) { continue; } // copies made while it was off are not picked up later
        if let Some(m) = read_clipboard() {
            let t = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0);
            if clipboard_add(&mut lock(&CLIPBOARD), m, t) {
                CLIPBOARD_VERSION.fetch_add(1, Relaxed);
            }
        }
    }
}
/// Pinned items survive a restart: pano.json (DPAPI) holds them, [{m, t}]. Unpinned copies stay in memory only.
pub(crate) fn save_pins(l: &[ClipItem]) {
    // not read at startup (locked then): the stored pins are not in the list, so it must not replace them
    if !PINS_READ.load(std::sync::atomic::Ordering::Relaxed) { return log_error(&format!("{} was not read at startup: not saved", stored::file::PINS)); }
    let s: Vec<Value> = l.iter().filter(|x| x.pinned).map(|x| json!({ (stored::pins::TEXT): x.m, (stored::pins::TIME): x.t })).collect();
    if let Err(e) = write_json(stored::file::PINS, &json!(s)) { log_error(&format!("{}: {e}", stored::file::PINS)); }
}
pub(crate) static PINS_READ: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(true);
pub(crate) fn load_pins() -> Vec<ClipItem> {
    let r = read_for_update(stored::file::PINS);
    PINS_READ.store(r.is_ok(), std::sync::atomic::Ordering::Relaxed);
    r.unwrap_or_default().as_array().into_iter().flatten()
        .filter_map(|x| Some(ClipItem { m: x[stored::pins::TEXT].as_str().filter(|m| !m.trim().is_empty())?.to_string(), t: x[stored::pins::TIME].as_u64().unwrap_or(0), pinned: true }))
        .take(200).collect()
}
/// {on, clear: true (the unpinned ones; also when the card closes), delete: text, pin: {m, on}, version}
pub(crate) fn clipboard(b: &str) -> Value {
    use std::sync::atomic::Ordering::Relaxed;
    let r: Value = serde_json::from_str(b).unwrap_or_default();
    if let Some(a) = r["on"].as_bool() { CLIPBOARD_ON.store(a, Relaxed); }
    let mut l = lock(&CLIPBOARD);
    let n = l.len();
    let count_pinned = |l: &Vec<ClipItem>| l.iter().filter(|x| x.pinned).count();
    let s0 = count_pinned(&l);
    if r["clear"] == true { l.retain(|x| x.pinned); }
    if let Some(m) = r["delete"].as_str() { l.retain(|x| x.m != m); }
    let mut changed = l.len() != n;
    let mut pins_changed = count_pinned(&l) != s0;
    if let (Some(m), Some(on)) = (r["pin"]["m"].as_str(), r["pin"]["on"].as_bool()) {
        if let Some(i) = l.iter().position(|x| x.m == m && x.pinned != on) {
            let mut o = l.remove(i);
            o.pinned = on;
            let j = if on { 0 } else { l.iter().take_while(|x| x.pinned).count() };
            l.insert(j, o);
            changed = true;
            pins_changed = true;
        }
    }
    if pins_changed { save_pins(&l); }
    if changed { CLIPBOARD_VERSION.fetch_add(1, Relaxed); }
    let version = CLIPBOARD_VERSION.load(Relaxed);
    let mut v = json!({ "on": CLIPBOARD_ON.load(Relaxed), "version": version });
    if r["version"].as_u64() != Some(version) {
        v["list"] = l.iter().map(|x| json!({ "m": x.m, "t": x.t, "s": x.pinned })).collect();
    }
    v
}
