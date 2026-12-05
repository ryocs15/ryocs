// Accounts: credentials in config.json, sign-in (OAuth with PKCE), tokens in tokens.json and the extra mail accounts.
use super::*;

pub(crate) fn b64(b: &[u8]) -> String {
    use base64::Engine;
    base64::engine::general_purpose::URL_SAFE_NO_PAD.encode(b)
}

/// 256-bit random string safe to carry in a URL (state and PKCE verifier).
pub(crate) fn random_token() -> String {
    let mut b = [0u8; 32];
    getrandom::getrandom(&mut b).expect("random number generator");
    b64(&b)
}

/// PKCE S256: base64url(sha256(verifier))
pub(crate) fn pkce(verifier: &str) -> String {
    use sha2::Digest;
    b64(&sha2::Sha256::digest(verifier.as_bytes()))
}

/// Without a secret (Spotify PKCE) the field is not sent at all.
pub(crate) fn add_secret<'a>(mut f: Vec<(&'a str, &'a str)>, secret: &'a str) -> Vec<(&'a str, &'a str)> {
    if !secret.is_empty() {
        f.push(("client_secret", secret));
    }
    f
}

/// Format of the credentials from the setup dialog (catches pasting the wrong field early).
pub(crate) fn check_credentials(p: &str, id: &str, secret: &str) -> Result<(), String> {
    let plain = |s: &str| s.len() <= 200 && s.bytes().all(|c| c.is_ascii_graphic());
    match p {
        "google" if !(id.ends_with(".apps.googleusercontent.com") && plain(id)) =>
            Err(l("A Google client ID ends with \".apps.googleusercontent.com\"").into()),
        "microsoft" if !(id.len() == 36 && id.bytes().enumerate().all(|(i, c)| if [8, 13, 18, 23].contains(&i) { c == b'-' } else { c.is_ascii_hexdigit() })) =>
            Err(l("An Application (client) ID looks like 8-4-4-4-12 hex characters").into()),
        "spotify" if !(id.len() == 32 && id.bytes().all(|c| c.is_ascii_hexdigit())) =>
            Err(l("A Spotify Client ID is a 32-character code (0-9, a-f)").into()),
        _ if !plain(secret) => Err(l("The client secret cannot contain spaces or special characters").into()),
        _ => Ok(()),
    }
}

/// Reads config.json; if it is corrupt returns an error so it is not overwritten (the credentials the user entered are not lost).
pub(crate) fn creds_set(p: &Provider, b: &str) -> Result<Value, String> {
    let r: Value = serde_json::from_str(b).map_err(|e| e.to_string())?;
    let id = r["client_id"].as_str().unwrap_or("").trim();
    let new_secret = r["client_secret"].as_str().unwrap_or("").trim();
    check_credentials(p.name, id, new_secret)?;
    let mut c = read_config()?;
    // saved again unchanged (the dialog reopened): the connections stay
    let unchanged = c[p.name]["client_id"].as_str() == Some(id) && new_secret.is_empty();
    if !c[p.name].is_object() {
        c[p.name] = json!({});
    }
    // a secret encrypted on another PC (config.json copied over) cannot be kept: without a new one Google asks for it below
    if c[p.name]["client_secret"].as_str().is_some_and(|g| dpapi_try_decrypt(g).is_none()) {
        c[p.name]["client_secret"] = json!("");
    }
    c[p.name]["client_id"] = json!(id);
    if !new_secret.is_empty() {
        c[p.name]["client_secret"] = json!(dpapi_encrypt(new_secret)?); // if left empty the old one is kept
    }
    if p.name == "google" && c["google"]["client_secret"].as_str().unwrap_or("").is_empty() {
        return Err(l("Google also needs the client secret").into());
    }
    write_config(&c)?;
    if !unchanged {
        disconnect(p)?; // old tokens do not work with new credentials; whoever redoes the setup is reconnecting anyway
        // the extra mail accounts signed in with the old client stop working too: they stay listed, to reconnect
        let kind = if p.name == "google" { "gmail" } else { p.name };
        let e: Vec<String> = read_tokens()[stored::tokens::MAIL].as_object().map(|o| o.iter().filter(|(_, v)| mail_kind(v) == kind).map(|(k, _)| k.clone()).collect()).unwrap_or_default();
        for x in e { save_mail_account(&x, None, None); }
    }
    connect(p)
}

pub(crate) fn creds(p: &str) -> Result<(String, String), String> {
    let p = if p == "gmail" { "google" } else { p }; // extra Gmail accounts sign in with the main Google client
    let c = read_json(stored::file::CONFIG);
    let id = c[p]["client_id"].as_str().unwrap_or("").trim();
    if id.is_empty() {
        return Err("no_credentials".into());
    }
    // DPAPI-encrypted by RYOCS, or plain as the user typed it into the file (encrypted at the next start)
    Ok((id.into(), dpapi_decrypt(c[p]["client_secret"].as_str().unwrap_or(""))?))
}

pub(crate) fn disconnect(p: &Provider) -> Result<Value, String> {
    forget_token(p.name, None)?;
    Ok(Value::Null)
}
/// Removes a service's tokens. old: only if its refresh token is still this one (a refresh that started before the user connected
/// again and came back revoked must not delete the new connection).
pub(crate) fn forget_token(name: &str, old: Option<&str>) -> Result<(), String> {
    *lock(&CALENDAR_LIST) = None;
    update_tokens(|all| {
        if old.is_none() || all[name]["refresh_token"].as_str() == old {
            all.as_object_mut().map(|o| o.remove(name));
        }
    })
}
/// Whether the Microsoft sign-in can only come back to RYOCS: it holds [::1]:8765 too, or the PC has no IPv6 loopback (set at start).
pub(crate) static MS_V6: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

pub(crate) fn redirect(p: &str) -> String {
    // Microsoft lets an app registration take "localhost" in the portal (127.0.0.1 only by editing the manifest); see allowed()
    if p == "microsoft" { return format!("http://{MS_HOST}/callback/microsoft"); }
    format!("{ORIGIN}/callback/{p}")
}
pub(crate) const MS_HOST: &str = "localhost:8765";

/// old: the refresh token a renewal started from. If the stored one is different by now (disconnected or connected again
/// while the renewal ran), the renewal's answer is not saved: it would bring the old connection back.
pub(crate) fn save_token(p: &str, mut t: Value, old: Option<&str>) {
    if !t.is_object() {
        return; // unexpected response: the old token is kept
    }
    let r = update_tokens(|all| {
        if old.is_some() && all[p]["refresh_token"].as_str() != old { return; }
        if t["refresh_token"].is_null() {
            t["refresh_token"] = all[p]["refresh_token"].clone(); // a renewal may come without a new refresh token
            t[stored::tokens::EMAIL] = all[p][stored::tokens::EMAIL].clone(); // a refresh is the same account: its address stays (a new sign-in reads it again)
        }
        t["expires_at"] = json!(now() + t["expires_in"].as_u64().unwrap_or(3600));
        all[p] = t;
    });
    if let Err(e) = r {
        log_error(&format!("tokens.json write failed: {e}"));
    }
}

/// Valid access token; refreshes if needed. Error: "no_credentials" | "not_connected" | message.
pub(crate) fn token(p: &Provider) -> Result<String, String> {
    let (id, secret) = creds(p.name)?;
    let _one = lock(&REFRESH_LOCKS[(p.name == "spotify") as usize]); // if another request is refreshing, wait for it and use its result
    let t = read_tokens()[p.name].clone();
    match refresh(p, &t, &id, &secret)? {
        Refresh::Valid(a) => Ok(a),
        Refresh::Renewed(n) => { save_token(p.name, n.clone(), t["refresh_token"].as_str()); n["access_token"].as_str().map(String::from).ok_or("not_connected".into()) }
        Refresh::Revoked => { forget_token(p.name, t["refresh_token"].as_str()).ok(); Err("not_connected".into()) }
    }
}
pub(crate) enum Refresh { Valid(String), Renewed(Value), Revoked }
/// The stored access token if it is still good, otherwise a refreshed one; Revoked when the refresh token was revoked or expired
/// (a Google project in "Testing" mode: after 7 days): retrying never helps, so the card offers to reconnect.
pub(crate) fn refresh(p: &Provider, t: &Value, id: &str, secret: &str) -> Result<Refresh, String> {
    if t["expires_at"].as_u64().unwrap_or(0) > now() + 60 {
        if let Some(a) = t["access_token"].as_str() { return Ok(Refresh::Valid(a.into())); }
    }
    let rt = t["refresh_token"].as_str().ok_or("not_connected")?;
    match body(AGENT.post(p.token).send_form(&add_secret(vec![("grant_type", "refresh_token"), ("refresh_token", rt), ("client_id", id)], secret))) {
        Err(e) if is_revoked(&e) => Ok(Refresh::Revoked),
        r => Ok(Refresh::Renewed(r?)),
    }
}

/// Extra Gmail accounts (mail only): tokens.json `stored::tokens::MAIL`: {address: {access_token, refresh_token, expires_at, scope}}.
/// A revoked one stays listed without tokens, so the card can offer to reconnect it.
/// "gmail" or "microsoft" (entries from before Outlook have no type: Gmail)
pub(crate) fn mail_kind(v: &Value) -> &str {
    v[stored::tokens::KIND].as_str().filter(|t| *t == "microsoft").unwrap_or("gmail")
}
pub(crate) fn mail_token(email: &str) -> Result<String, String> {
    let t = read_tokens()[stored::tokens::MAIL][email].clone();
    let p = provider(mail_kind(&t))?;
    let (id, secret) = creds(p.name)?;
    let _one = lock(&REFRESH_LOCKS[0]);
    let t = read_tokens()[stored::tokens::MAIL][email].clone();
    let old = t["refresh_token"].as_str();
    match refresh(&p, &t, &id, &secret)? {
        Refresh::Valid(a) => Ok(a),
        Refresh::Renewed(n) => { save_mail_account(email, Some(n.clone()), old); n["access_token"].as_str().map(String::from).ok_or("not_connected".into()) }
        Refresh::Revoked => { save_mail_account(email, None, old); Err("not_connected".into()) }
    }
}
/// Writes an extra account's token (None: revoked, the address stays without tokens). old: as in save_token.
pub(crate) fn save_mail_account(email: &str, t: Option<Value>, old: Option<&str>) {
    let r = update_tokens(|all| {
        if !all[stored::tokens::MAIL].is_object() { all[stored::tokens::MAIL] = json!({}); }
        let previous = all[stored::tokens::MAIL].get(email).cloned().unwrap_or_default();
        if old.is_some() && previous["refresh_token"].as_str() != old { return; }
        let mut v = match t {
            Some(mut t) if t.is_object() => {
                if t["refresh_token"].is_null() { t["refresh_token"] = previous["refresh_token"].clone(); }
                t["expires_at"] = json!(now() + t["expires_in"].as_u64().unwrap_or(3600));
                t
            }
            _ => json!({}),
        };
        // a refresh (or a revoke) keeps whether it is Gmail or Outlook and when it was added
        for k in [stored::tokens::KIND, stored::tokens::ADDED] { if v[k].is_null() && !previous[k].is_null() { v[k] = previous[k].clone(); } }
        all[stored::tokens::MAIL][email] = v;
    });
    if let Err(e) = r { log_error(&format!("tokens.json write failed: {e}")); }
}
/// The Gmail address behind an access token.
pub(crate) fn gmail_address(auth: &str) -> Result<String, String> {
    let r = body(AGENT.get("https://gmail.googleapis.com/gmail/v1/users/me/profile").query("fields", "emailAddress").set("Authorization", auth).call())?;
    r["emailAddress"].as_str().filter(|e| e.contains('@')).map(|e| e.to_lowercase()).ok_or(l("could not read the profile").into())
}
/// The main Google account's address, read once and kept with its token.
pub(crate) fn main_email(auth: &str) -> Option<String> {
    if let Some(e) = read_tokens()["google"][stored::tokens::EMAIL].as_str() { return Some(e.into()); }
    let e = gmail_address(auth).ok()?;
    update_tokens(|all| if all["google"].is_object() { all["google"][stored::tokens::EMAIL] = json!(e); }).ok();
    Some(e)
}
/// The Outlook address behind an access token (mail, else the sign-in name, which is the address for personal accounts).
pub(crate) fn outlook_address(auth: &str) -> Result<String, String> {
    let r = body(AGENT.get("https://graph.microsoft.com/v1.0/me").query("$select", "mail,userPrincipalName").set("Authorization", auth).call())?;
    r["mail"].as_str().or(r["userPrincipalName"].as_str()).filter(|e| e.contains('@')).map(|e| e.to_lowercase()).ok_or(l("could not read the profile").into())
}
/// After signing in an extra account (kind: "gmail" | "microsoft"): its address is read and the token stored under it.
/// The main Google account is not added twice.
pub(crate) fn add_mail_account(kind: &str, mut t: Value) -> Result<(), String> {
    let a = t["access_token"].as_str().ok_or("not_connected")?;
    let auth = format!("Bearer {a}");
    let e = if kind == "microsoft" { outlook_address(&auth)? } else { gmail_address(&auth)? };
    let main_address = token(&provider("google")?).ok().and_then(|x| main_email(&format!("Bearer {x}")));
    if main_address.as_deref() == Some(e.as_str()) {
        return Err(l("This is already your main Google account; choose another one.").into());
    }
    t[stored::tokens::KIND] = json!(kind);
    t[stored::tokens::ADDED] = json!(now()); // the settings dialog waits for an account added after it opened
    save_mail_account(&e, Some(t), None);
    Ok(())
}
pub(crate) fn remove_mail_account(b: &str) -> Result<Value, String> {
    let e = serde_json::from_str::<Value>(b).ok().and_then(|v| v["email"].as_str().map(String::from)).ok_or("no address")?;
    update_tokens(|all| { all[stored::tokens::MAIL].as_object_mut().map(|o| o.remove(&e)); })?;
    Ok(Value::Null)
}

/// Token endpoint answer for a refresh token that no longer works (Google and Spotify: 400 invalid_grant).
pub(crate) fn is_revoked(error: &str) -> bool {
    error.starts_with("400:") && error.contains("invalid_grant")
}

pub(crate) fn connect(p: &Provider) -> Result<Value, String> {
    if p.name == "microsoft" && !MS_V6.load(std::sync::atomic::Ordering::Relaxed) {
        return Err(l("Outlook cannot be connected: another program uses [::1]:8765. Restart RYOCS.").into());
    }
    let (id, _) = creds(p.name)?;
    let (st, verifier) = (random_token(), random_token());
    let challenge = pkce(&verifier);
    lock(&OAUTH_STATE).insert(p.name, (st.clone(), verifier));
    let red = redirect(p.name);
    let mut q = vec![
        ("client_id", id.as_str()), ("response_type", "code"),
        ("redirect_uri", &red), ("scope", p.scope), ("state", &st),
        ("code_challenge", &challenge), ("code_challenge_method", "S256"),
    ];
    q.extend_from_slice(p.extra);
    let url = url::Url::parse_with_params(p.auth, &q).map_err(|e| e.to_string())?;
    open_url(url.as_str())
}

/// Connection result page shown in the browser; says what to do for common errors.
pub(crate) fn result_page(service: &str, outcome: Result<(), String>) -> String {
    let (ok, title, text) = match outcome {
        Ok(()) => (true, format!("{service} {}", l("connected@done")), l("You can close this tab and return to RYOCS.").to_string()),
        Err(e) => {
            let hint = if e.contains("access_denied") {
                l("Permission was not granted. If Google said \"access blocked\", add your Google account to the test users on the consent screen.").to_string()
            } else if e.contains("invalid_client") || e.contains("unauthorized_client") {
                l("The client ID or secret is wrong. Fix it in RYOCS under Settings → Accounts.").to_string()
            } else {
                e.replace('&', "&amp;").replace('<', "&lt;")
            };
            (false, format!("{service} {}", l("could not connect")), hint)
        }
    };
    const PAGE: &str = r#"<!doctype html><meta charset=utf-8><title>RYOCS</title><style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#e9eaec;color:#4a4d55;font:15px "Segoe UI",sans-serif}
main{padding:40px 48px;border-radius:28px;box-shadow:8px 8px 18px #c5c7cc,-8px -8px 18px #fff;max-width:440px;text-align:center}
i{display:grid;place-items:center;width:64px;height:64px;margin:0 auto 18px;border-radius:50%;font:normal 30px "Segoe UI";color:#fff;background:$COLOR}
h1{font-weight:400;font-size:20px;margin:0 0 8px}p{color:#747780;line-height:1.5;margin:0}small{display:block;margin-top:22px;letter-spacing:4px;color:#a0a3aa}
</style><main><i>$ICON</i><h1>$TITLE</h1><p>$TEXT</p><small>RYOCS</small></main>"#;
    PAGE.replace("$COLOR", if ok { "#8fb996" } else { "#e9a25b" }).replace("$ICON", if ok { "✓" } else { "!" })
        .replace("$TITLE", &title).replace("$TEXT", &text)
}

pub(crate) fn callback(p: &Provider, path_and_query: &str) -> Result<(), String> {
    let u = url::Url::parse(&format!("{ORIGIN}{path_and_query}")).map_err(|e| e.to_string())?;
    let q: HashMap<String, String> = u.query_pairs().into_owned().collect();
    // removed only when the state matches: a stray /callback from a web page must not cancel a sign-in in progress
    let (st, verifier) = {
        let mut s = lock(&OAUTH_STATE);
        if s.get(p.name).is_some_and(|(st, _)| q.get("state") == Some(st)) { s.remove(p.name).unwrap_or_default() } else { Default::default() }
    };
    if st.is_empty() {
        return Err(l("Invalid request (state mismatch). Connect again from the app.").into());
    }
    let code = q.get("code").ok_or_else(|| format!("{} {}", l("Permission denied:"), q.get("error").map_or("", |s| s)))?;
    let (id, secret) = creds(p.name)?;
    let red = redirect(p.name);
    let t = body(AGENT.post(p.token).send_form(&add_secret(vec![
        ("grant_type", "authorization_code"), ("code", code), ("redirect_uri", &red),
        ("client_id", &id), ("code_verifier", &verifier),
    ], &secret)))?;
    if p.name == "gmail" || p.name == "microsoft" { return add_mail_account(p.name, t); }
    save_token(p.name, t, None);
    Ok(())
}
