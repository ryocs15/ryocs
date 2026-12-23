// Calendar links: calendars shown from a private address (Google's "secret address in iCal format", Outlook, Apple …), read only.
// Whoever has the address can read the calendar: it is stored encrypted and never goes into an answer, a message or the log.
use super::*;
use stored::config::{LINKS, LINK_COLOR, LINK_ID, LINK_NAME, LINK_URL};

const MAX_LINKS: usize = 5;
const MAX_BYTES: u64 = 5 << 20;
const FRESH: Duration = Duration::from_secs(300);
/// The files fetched last, by address: every month the user opens asks for them.
static FILES: LazyLock<Mutex<HashMap<String, (std::time::Instant, String)>>> = LazyLock::new(Default::default);
/// Redirects are followed by hand: each step is checked.
static LINK_AGENT: LazyLock<ureq::Agent> = LazyLock::new(|| {
    ureq::AgentBuilder::new()
        .tls_connector(Arc::new(native_tls::TlsConnector::new().expect("TLS")))
        .timeout(Duration::from_secs(20))
        .redirects(0)
        .build()
});

/// The address to fetch: https only (webcal: is the same under another name), nothing that carries a sign-in.
pub(crate) fn link_url(text: &str) -> Result<url::Url, String> {
    let error = || l("This is not a calendar link. It starts with https:// or webcal://").to_string();
    let t = text.trim();
    if t.len() > 2000 { return Err(error()); }
    let https = match t.get(..9) { Some(w) if w.eq_ignore_ascii_case("webcal://") => format!("https://{}", &t[9..]), _ => t.to_string() };
    url::Url::parse(&https).ok()
        .filter(|u| u.scheme() == "https" && u.host_str().is_some() && u.username().is_empty() && u.password().is_none())
        .ok_or_else(error)
}

fn is_google(u: &url::Url) -> bool {
    u.host_str() == Some("calendar.google.com")
}

/// The calendar file. Errors never name the address.
fn fetch_calendar(u: &url::Url) -> Result<String, String> {
    let mut u = u.clone();
    for _ in 0..6 {
        let r = match LINK_AGENT.get(u.as_str()).call() {
            Ok(r) => r,
            Err(ureq::Error::Status(c, _)) => return Err(format!("{} ({c})", l("The calendar did not answer"))),
            Err(ureq::Error::Transport(_)) => return Err(OFFLINE.into()),
        };
        if (300..400).contains(&r.status()) {
            u = r.header("location").and_then(|a| u.join(a).ok()).ok_or_else(|| l("The calendar did not answer").to_string()).and_then(|n| link_url(n.as_str()))?;
            continue;
        }
        let mut b = Vec::new();
        r.into_reader().take(MAX_BYTES + 1).read_to_end(&mut b).map_err(|_| OFFLINE.to_string())?;
        return check_calendar(b);
    }
    Err(l("The calendar did not answer").into())
}

fn check_calendar(b: Vec<u8>) -> Result<String, String> {
    if b.len() as u64 > MAX_BYTES { return Err(l("This calendar is too big (over 5 MB)").into()); }
    let t = String::from_utf8_lossy(&b);
    let t = t.trim_start_matches('\u{feff}').trim_start();
    if t.get(..15).is_some_and(|s| s.eq_ignore_ascii_case("BEGIN:VCALENDAR")) { Ok(t.into()) } else { Err(l("There is no calendar at this address").into()) }
}

/// The name the calendar gives itself.
fn calendar_name(text: &str) -> Option<String> {
    let n = text.lines().take(50).find_map(|z| z.strip_prefix("X-WR-CALNAME:"))?;
    Some(n.trim().replace("\\,", ",").replace("\\;", ";").replace("\\\\", "\\")).filter(|n| !n.is_empty())
}

fn clean_name(n: &str) -> String {
    n.trim().chars().take(60).collect()
}
fn clean_color(c: &str) -> &str {
    if c.len() == 7 && c.starts_with('#') && c[1..].bytes().all(|b| b.is_ascii_hexdigit()) { c } else { "#8fb996" }
}

fn saved(c: &Value) -> Vec<Value> {
    c[LINKS].as_array().cloned().unwrap_or_default().into_iter().filter(|x| x[LINK_ID].is_string() && x[LINK_URL].is_string()).collect()
}
fn address(x: &Value) -> Option<url::Url> {
    dpapi_try_decrypt(x[LINK_URL].as_str()?).and_then(|a| link_url(&a).ok())
}

/// For the settings: everything but the address.
pub(crate) fn link_list(c: &Value) -> Value {
    saved(c).iter().map(|x| json!({
        "id": x[LINK_ID], "name": x[LINK_NAME], "color": x[LINK_COLOR], "google": address(x).is_some_and(|u| is_google(&u)),
    })).collect()
}

pub(crate) fn link_add(b: &str) -> Result<Value, String> {
    add_with(b, fetch_calendar)
}
fn add_with(b: &str, fetch: impl Fn(&url::Url) -> Result<String, String>) -> Result<Value, String> {
    let r: Value = serde_json::from_str(b).map_err(|e| e.to_string())?;
    let u = link_url(r["url"].as_str().unwrap_or(""))?;
    let check = |c: &Value| {
        let l0 = saved(c);
        if l0.len() >= MAX_LINKS { return Err(l("5 calendar links are saved already. Remove one first.").to_string()); }
        if l0.iter().filter_map(address).any(|a| a == u) { return Err(l("This calendar link is saved already").to_string()); }
        Ok(l0)
    };
    check(&read_config()?)?;
    let text = fetch(&u).map_err(|e| if e == OFFLINE { l("This address could not be reached. Check the link and your internet connection.").into() } else { e })?;
    let given = clean_name(r["name"].as_str().unwrap_or(""));
    let name = if given.is_empty() { clean_name(&calendar_name(&text).unwrap_or(l("Calendar").into())) } else { given };
    let mut c = read_config()?; // read again: fetching took a while
    let mut l0 = check(&c)?;
    let id: String = random_token().to_ascii_lowercase().chars().filter(char::is_ascii_alphanumeric).take(8).collect();
    l0.push(json!({ LINK_ID: id, LINK_NAME: name, LINK_COLOR: clean_color(r["color"].as_str().unwrap_or("")), LINK_URL: dpapi_encrypt(u.as_str())? }));
    c[LINKS] = json!(l0);
    write_config(&c)?;
    lock(&FILES).insert(u.into(), (std::time::Instant::now(), text));
    Ok(json!({ "id": id, "name": name }))
}

/// Removes a link, or gives it another name and colour.
pub(crate) fn link_change(b: &str) -> Result<Value, String> {
    let r: Value = serde_json::from_str(b).map_err(|e| e.to_string())?;
    let mut c = read_config()?;
    let mut l0 = saved(&c);
    let i = l0.iter().position(|x| x[LINK_ID] == r["id"]).ok_or(l("This calendar link is gone"))?;
    if r["remove"] == true {
        if let Some(a) = address(&l0.remove(i)) { lock(&FILES).remove(a.as_str()); }
    } else {
        let name = clean_name(r["name"].as_str().unwrap_or(""));
        if !name.is_empty() { l0[i][LINK_NAME] = json!(name); }
        l0[i][LINK_COLOR] = json!(clean_color(r["color"].as_str().unwrap_or("")));
    }
    c[LINKS] = json!(l0);
    write_config(&c).map(|_| Value::Null)
}

/// The calendar files the page reads: the links, and without a Google connection the public holidays. While Google is connected its
/// own answer has the holidays and the user's calendars: Google links would show every event twice.
pub(crate) fn link_files(b: &str) -> Result<Value, String> {
    let connected = creds("google").is_ok() && read_tokens()["google"]["refresh_token"].is_string();
    Ok(json!({ "connected": connected, "files": files_with(b, connected, fetch_calendar) }))
}
fn files_with(b: &str, google_connected: bool, fetch: impl Fn(&url::Url) -> Result<String, String> + Sync) -> Value {
    let r: Value = serde_json::from_str(b).unwrap_or_default();
    let mut l0: Vec<(Value, Option<url::Url>)> = saved(&read_json(stored::file::CONFIG)).into_iter()
        .map(|x| { let a = address(&x); (json!({ "id": x[LINK_ID], "name": x[LINK_NAME], "color": x[LINK_COLOR] }), a) })
        .filter(|(_, a)| !(google_connected && a.as_ref().is_some_and(is_google)))
        .collect();
    if let Some(h) = r["holidays"].as_str().filter(|h| !google_connected && is_calendar_id(h) && h.ends_with("#holiday@group.v.calendar.google.com")) {
        let mut u = url::Url::parse("https://calendar.google.com/calendar/ical").expect("address");
        if let Ok(mut p) = u.path_segments_mut() { p.extend([h, "public", "basic.ics"]); }
        l0.push((json!({ "id": h, "name": if h == TR_HOLIDAYS { l("Holidays in Turkey") } else { l("Holidays") }, "color": "#e9a25b" }), Some(u)));
    }
    let force = r["force"] == true;
    thread::scope(|k| {
        let jobs: Vec<_> = l0.iter().map(|(_, a)| {
            let fetch = &fetch;
            k.spawn(move || {
                let a = a.as_ref().ok_or(String::new())?;
                let old = lock(&FILES).get(a.as_str()).cloned();
                if let Some((t, text)) = &old {
                    if !force && t.elapsed() < FRESH { return Ok((text.clone(), false)); }
                }
                match (fetch(a), old) {
                    (Ok(text), _) => { lock(&FILES).insert(a.to_string(), (std::time::Instant::now(), text.clone())); Ok((text, false)) }
                    (Err(_), Some((_, text))) => Ok((text, true)), // the last known file, and that it is old
                    (Err(e), None) => Err(e),
                }
            })
        }).collect();
        l0.iter().zip(jobs).map(|((x, _), j)| {
            let mut x = x.clone();
            match j.join().unwrap_or(Err(String::new())) {
                Ok((text, failed)) => { x["text"] = json!(text); x["failed"] = json!(failed); }
                Err(_) => x["failed"] = json!(true),
            }
            x
        }).collect()
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    const SECRET: &str = "https://calendar.google.com/calendar/ical/me%40example.com/private-0123456789abcdef/basic.ics";
    const ICS: &str = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nX-WR-CALNAME:Work\\, home\r\nEND:VCALENDAR\r\n";
    const HOLIDAYS: &str = "en.uk#holiday@group.v.calendar.google.com";

    fn folder(name: &str) -> (std::sync::MutexGuard<'static, ()>, PathBuf) {
        let (k, root) = crate::tests::test_folder(name);
        fs::write(root.join("RYOCS").join("config.json"), json!({ stored::config::CITY: "A", "future": 1 }).to_string()).unwrap();
        lock(&FILES).clear();
        (k, root)
    }

    #[test]
    fn link_addresses() {
        assert_eq!(link_url(&format!(" {SECRET} ")).unwrap().as_str(), SECRET);
        assert_eq!(link_url("WebCal://p01.example.com/a?b=c").unwrap().as_str(), "https://p01.example.com/a?b=c");
        for bad in ["http://example.com/a.ics", "file:///C:/a.ics", "https://me:pw@example.com/a.ics", "https://me@example.com/a.ics", "hello", "", "https://", "ééééééééé"] {
            assert!(link_url(bad).is_err(), "{bad}");
        }
        assert!(link_url(&format!("https://example.com/{}", "a".repeat(2000))).is_err());
    }

    #[test]
    fn calendar_files_are_checked() {
        assert_eq!(check_calendar(format!("\u{feff}{ICS}").into_bytes()).unwrap(), ICS);
        assert!(check_calendar(b"<!doctype html>".to_vec()).is_err() && check_calendar(vec![]).is_err() && check_calendar("BEGIN:VCALENDAé".into()).is_err());
        assert!(check_calendar([ICS.as_bytes(), &vec![b' '; 5 << 20]].concat()).is_err());
        assert_eq!(calendar_name(ICS).unwrap(), "Work, home");
        assert_eq!(calendar_name("BEGIN:VCALENDAR\nX-WR-CALNAME:\n"), None);
    }

    #[test]
    fn links_are_kept_secret() {
        let (_k, root) = folder("links");
        let on_disk = || fs::read_to_string(root.join("RYOCS").join("config.json")).unwrap();
        assert_eq!(link_list(&read_config().unwrap()), json!([])); // a config of 1.3.0
        let add = |u: &str, n: &str, c: &str| add_with(&json!({ "url": u, "name": n, "color": c }).to_string(), |_| Ok(ICS.into()));
        let a = add(SECRET, "", "red").unwrap();
        assert_eq!(a["name"], "Work, home");
        assert!(on_disk().contains(DPAPI_PREFIX) && on_disk().contains("\"future\": 1"));
        let l0 = link_list(&read_config().unwrap());
        assert_eq!(l0, json!([{ "id": a["id"], "name": "Work, home", "color": "#8fb996", "google": true }]));
        // refused: twice the same, a failing address, a sixth
        let twice = add(&SECRET.replace("https", "webcal"), "", "").unwrap_err();
        let failed = add_with(&json!({ "url": "https://example.com/private-0123456789abcdef" }).to_string(), |_| Err(OFFLINE.into())).unwrap_err();
        assert_ne!(failed, OFFLINE); // a wrong address is the likely reason
        for i in 0..4 { add(&format!("https://example.com/{i}"), &"n".repeat(99), "#a1B2c3").unwrap(); }
        let sixth = add("https://example.com/9", "", "").unwrap_err();
        assert_eq!(link_list(&read_config().unwrap())[4], json!({ "id": link_list(&read_config().unwrap())[4]["id"], "name": "n".repeat(60), "color": "#a1B2c3", "google": false }));
        for text in [on_disk(), l0.to_string(), a.to_string(), twice, failed, sixth, config_get().to_string()] {
            assert!(!text.contains("0123456789abcdef"), "{text}");
        }
        // name and colour, then gone
        link_change(&json!({ "id": a["id"], "name": "Me", "color": "#000000" }).to_string()).unwrap();
        assert_eq!(link_list(&read_config().unwrap())[0]["name"], "Me");
        link_change(&json!({ "id": a["id"], "remove": true }).to_string()).unwrap();
        assert_eq!(link_list(&read_config().unwrap()).as_array().unwrap().len(), 4);
        assert!(link_change(&json!({ "id": a["id"], "remove": true }).to_string()).is_err());
        fs::remove_dir_all(root).ok();
    }

    #[test]
    fn files_for_the_page() {
        let (_k, root) = folder("linkfiles");
        let add = |u: &str, n: &str| add_with(&json!({ "url": u, "name": n }).to_string(), |_| Ok(ICS.into())).unwrap();
        add(SECRET, "Google");
        add("https://example.com/work", "Work");
        let asked = Mutex::new(vec![]);
        let get = |b: Value, connected: bool, up: bool| {
            lock(&asked).clear();
            files_with(&b.to_string(), connected, |u| { lock(&asked).push(u.to_string()); if up { Ok(ICS.replace("2.0", "3.0")) } else { Err("x".into()) } })
        };
        let names = |v: &Value| v.as_array().unwrap().iter().map(|x| x["name"].as_str().unwrap().to_string()).collect::<Vec<_>>();
        // just added: nothing is fetched but the holidays
        let v = get(json!({ "holidays": HOLIDAYS }), false, true);
        assert_eq!(names(&v), ["Google", "Work", "Holidays"]);
        assert_eq!(*lock(&asked), ["https://calendar.google.com/calendar/ical/en.uk%23holiday@group.v.calendar.google.com/public/basic.ics"]);
        assert_eq!((&v[0]["text"], &v[0]["failed"], &v[2]["id"]), (&json!(ICS), &json!(false), &json!(HOLIDAYS)));
        // connected: no Google link, no holidays
        assert_eq!(names(&get(json!({ "holidays": HOLIDAYS }), true, true)), ["Work"]);
        // no or odd holidays: not fetched
        for h in [json!("none"), Value::Null, json!("../x#holiday@group.v.calendar.google.com")] { assert_eq!(names(&get(json!({ "holidays": h }), false, true)), ["Google", "Work"]); }
        // refresh asks again; a failure keeps the last file and says so
        let v = get(json!({ "force": true }), false, true);
        assert!(lock(&asked).len() == 2 && v[1]["text"].as_str().unwrap().contains("3.0"));
        let v = get(json!({ "force": true }), false, false);
        assert!(v[1]["text"].as_str().unwrap().contains("3.0") && v[1]["failed"] == true);
        lock(&FILES).clear();
        let v = get(json!({}), false, false);
        assert_eq!((v[1].get("text"), &v[1]["failed"]), (None, &json!(true)));
        assert!(!v.to_string().contains("0123456789abcdef"));
        fs::remove_dir_all(root).ok();
    }
}
