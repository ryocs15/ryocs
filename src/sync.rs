// OneDrive sync of data.json, and the password encryption of the OneDrive copy.
use super::*;

/// OneDrive copy with a password: AES-256-GCM, key from PBKDF2-HMAC-SHA256, both from Windows CNG (no extra crate).
/// File: prefix + base64(salt 16 | nonce 12 | tag 16 | ciphertext). Opens on any PC that knows the password.
pub(crate) fn aes_gcm(key: &[u8; 32], nonce: &mut [u8; 12], tag: &mut [u8; 16], input: &[u8], encrypt: bool) -> Option<Vec<u8>> {
    use windows_sys::Win32::Security::Cryptography::*;
    let mut h = std::ptr::null_mut();
    unsafe {
        if BCryptGenerateSymmetricKey(BCRYPT_AES_GCM_ALG_HANDLE, &mut h, std::ptr::null_mut(), 0, key.as_ptr(), 32, 0) != 0 {
            return None;
        }
        let info = BCRYPT_AUTHENTICATED_CIPHER_MODE_INFO {
            cbSize: size_of::<BCRYPT_AUTHENTICATED_CIPHER_MODE_INFO>() as u32,
            dwInfoVersion: BCRYPT_AUTHENTICATED_CIPHER_MODE_INFO_VERSION,
            pbNonce: nonce.as_mut_ptr(),
            cbNonce: 12,
            pbTag: tag.as_mut_ptr(),
            cbTag: 16,
            ..Default::default()
        };
        let (mut output, mut n) = (vec![0u8; input.len()], 0u32);
        let bp = &info as *const _ as *const core::ffi::c_void;
        let r = if encrypt {
            BCryptEncrypt(h, input.as_ptr(), input.len() as u32, bp, std::ptr::null_mut(), 0, output.as_mut_ptr(), output.len() as u32, &mut n, 0)
        } else {
            BCryptDecrypt(h, input.as_ptr(), input.len() as u32, bp, std::ptr::null_mut(), 0, output.as_mut_ptr(), output.len() as u32, &mut n, 0)
        };
        BCryptDestroyKey(h);
        (r == 0).then_some(output)
    }
}
pub(crate) fn derive_key(password: &str, salt: &[u8]) -> Option<[u8; 32]> {
    use windows_sys::Win32::Security::Cryptography::{BCryptDeriveKeyPBKDF2, BCRYPT_HMAC_SHA256_ALG_HANDLE};
    let mut k = [0u8; 32];
    let r = unsafe { BCryptDeriveKeyPBKDF2(BCRYPT_HMAC_SHA256_ALG_HANDLE, password.as_ptr(), password.len() as u32, salt.as_ptr(), salt.len() as u32, 310_000, k.as_mut_ptr(), 32, 0) };
    (r == 0).then_some(k)
}
/// PBKDF2 takes a noticeable fraction of a second: the key is derived once per password and salt and kept for the session.
/// Encrypting reuses that salt (the nonce is new every time, which is what AES-GCM needs).
pub(crate) type PasswordKey = (String, [u8; 16], [u8; 32]); // password, salt, key
pub(crate) static PASSWORD_KEY: Mutex<Option<PasswordKey>> = Mutex::new(None);
pub(crate) fn password_key(password: &str, salt: Option<&[u8]>) -> Option<([u8; 16], [u8; 32])> {
    let mut o = lock(&PASSWORD_KEY);
    if let Some((p, t, k)) = o.as_ref() {
        if p == password && salt.is_none_or(|x| x == t) { return Some((*t, *k)); }
    }
    let mut t = [0u8; 16];
    match salt { Some(x) => t.copy_from_slice(x.get(..16)?), None => getrandom::getrandom(&mut t).ok()? }
    let k = derive_key(password, &t)?;
    *o = Some((password.to_string(), t, k));
    Some((t, k))
}
pub(crate) fn password_encrypt(password: &str, text: &str) -> Option<String> {
    use base64::Engine;
    let (mut nonce, mut tag) = ([0u8; 12], [0u8; 16]);
    getrandom::getrandom(&mut nonce).ok()?;
    let (salt, key) = password_key(password, None)?;
    let ct = aes_gcm(&key, &mut nonce.clone(), &mut tag, text.as_bytes(), true)?;
    Some(format!("{PASSWORD_PREFIX}{}", base64::engine::general_purpose::STANDARD.encode([&salt[..], &nonce, &tag, &ct].concat())))
}
/// None: not this format, or a wrong password / damaged file (GCM checks the tag).
pub(crate) fn password_decrypt(password: &str, s: &str) -> Option<String> {
    use base64::Engine;
    let b = base64::engine::general_purpose::STANDARD.decode(s.trim().strip_prefix(PASSWORD_PREFIX)?).ok()?;
    if b.len() < 44 { return None; }
    let (mut nonce, mut tag) = (<[u8; 12]>::try_from(&b[16..28]).ok()?, <[u8; 16]>::try_from(&b[28..44]).ok()?);
    String::from_utf8(aes_gcm(&password_key(password, Some(&b[..16]))?.1, &mut nonce, &mut tag, &b[44..], false)?).ok()
}

/// OneDrive sync: data.json is paired with <OneDrive>\RYOCS\data.json. esitle.json: the fields of `stored::sync`.
/// oz = hash of the last synced remote file; if the remote file differs from it, another computer wrote it.
pub(crate) fn fingerprint(b: &[u8]) -> String {
    use sha2::{Digest, Sha256};
    b64(&Sha256::digest(b))
}
pub(crate) fn onedrive() -> Option<PathBuf> {
    let e = read_json(stored::file::SYNC);
    e[stored::sync::FOLDER].as_str().filter(|s| !s.is_empty()).map(PathBuf::from)
        .or_else(|| ["OneDrive", "OneDriveConsumer", "OneDriveCommercial"].iter().find_map(|k| std::env::var(k).ok()).map(PathBuf::from))
        .or_else(|| std::env::var("USERPROFILE").ok().map(|u| PathBuf::from(u).join("OneDrive")))
        .filter(|p| p.is_dir())
}
/// Pure decision: what to do from the local and remote hashes and the last synced hash.
/// "ok": can be sent · "remote_newer": local unchanged, remote can be pulled · "conflict": both changed, ask the user
pub(crate) fn sync_decision(local: Option<&str>, remote: Option<&str>, last: Option<&str>) -> &'static str {
    match (local, remote) {
        (_, None) => "ok",
        (y, u) if y == u || u == last => "ok",
        (y, _) if y.is_none() || y == last => "remote_newer",
        _ => "conflict",
    }
}
/// Plain JSON text of local data.json (decrypted); None if missing or not openable.
pub(crate) fn local_text() -> Option<String> {
    fs::read_to_string(dir().join(stored::file::DATA)).ok().and_then(|s| dpapi_decrypt(&s).ok())
}
/// Password of the OneDrive copy on this PC (kept DPAPI-encrypted in esitle.json).
pub(crate) fn onedrive_password() -> Option<String> {
    read_json(stored::file::SYNC)[stored::sync::PASSWORD].as_str().and_then(dpapi_try_decrypt).filter(|p| !p.is_empty())
}
/// The OneDrive copy as stored; None only if there is none. Any other read error (locked, online-only without internet) is an error:
/// taken for "no copy", it would be overwritten together with another computer's newer changes.
pub(crate) fn read_remote(k: &std::path::Path) -> Option<std::io::Result<Vec<u8>>> {
    Some(fs::read(k.join("RYOCS").join(stored::file::DATA))).filter(|r| r.as_ref().err().is_none_or(|e| e.kind() != std::io::ErrorKind::NotFound))
}
/// Plain text of the OneDrive copy: None if there is none; Err is the sync state: "unreadable" (cannot be read now), "password"
/// (password-encrypted and the password here is missing or wrong) or "plain" (not encrypted, but this PC has a password).
pub(crate) fn remote_text(k: &std::path::Path) -> Option<Result<String, &'static str>> {
    let Ok(b) = read_remote(k)? else { return Some(Err("unreadable")) };
    let s = String::from_utf8_lossy(b.strip_prefix(b"\xef\xbb\xbf").unwrap_or(&b)).into_owned();
    if s.trim_start().starts_with(PASSWORD_PREFIX) {
        return Some(onedrive_password().and_then(|p| password_decrypt(&p, &s)).ok_or("password"));
    }
    // With a password set here, only an encrypted copy counts: anyone who can write to the OneDrive folder could put a plain file
    // there, and it would replace this PC's data. (A PC that removed the password writes plain: remove it here too.)
    let password_set = read_json(stored::file::SYNC)[stored::sync::PASSWORD].as_str().is_some_and(|p| !p.is_empty());
    Some(if password_set { Err("plain") } else { Ok(s) })
}
/// Hashes are over the plain JSON: encrypted bytes differ at every write. (Older versions hashed the plain file, so old "oz" values still match.)
pub(crate) fn sync_state() -> (&'static str, Option<PathBuf>) {
    let e = read_json(stored::file::SYNC);
    if e[stored::sync::ON] != true { return ("off", onedrive()); }
    let Some(k) = onedrive() else { return ("no_folder", None) };
    let u = match remote_text(&k) {
        None => None,
        Some(Ok(s)) => Some(fingerprint(s.as_bytes())),
        Some(Err(d)) => return (d, Some(k)),
    };
    let y = local_text().map(|s| fingerprint(s.as_bytes()));
    (sync_decision(y.as_deref(), u.as_deref(), e[stored::sync::FINGERPRINT].as_str()), Some(k))
}
pub(crate) fn save_fingerprint(o: &str) {
    let r = read_for_update(stored::file::SYNC).and_then(|mut e| { e[stored::sync::FINGERPRINT] = json!(o); write_json(stored::file::SYNC, &e) });
    if let Err(e) = r { log_error(&format!("{}: {e}", stored::file::SYNC)); }
}
/// Writes local to OneDrive (temp file + rename). On conflict or error it quietly gives up: it does not stop the save flow.
pub(crate) fn sync_push() {
    let (d, Some(k)) = sync_state() else { return };
    if d != "ok" { return; }
    let Some(plain) = local_text() else { return };
    // already there: writing it again would make OneDrive upload it at every check
    if remote_text(&k).is_some_and(|r| r.as_deref() == Ok(plain.as_str())) {
        let o = fingerprint(plain.as_bytes());
        if read_json(stored::file::SYNC)[stored::sync::FINGERPRINT] != o { save_fingerprint(&o); }
        return;
    }
    let target = k.join("RYOCS");
    // with a password the copy is encrypted; without one it stays plain JSON as before (the UI warns about that)
    // a password that is set but cannot be read now must not turn into a plain copy
    let Ok(e) = read_for_update(stored::file::SYNC) else { return };
    let Some(data) = (match e[stored::sync::PASSWORD].as_str().filter(|p| !p.is_empty()) { Some(p) => dpapi_try_decrypt(p).and_then(|p| password_encrypt(&p, &plain)), None => Some(plain.clone()) }) else { return };
    let outcome = fs::create_dir_all(&target).map_err(|e| e.to_string()).and_then(|_| durable_write(&target.join(stored::file::DATA), data.as_bytes()));
    match outcome {
        Ok(()) => save_fingerprint(&fingerprint(plain.as_bytes())),
        Err(e) => log_error(&format!("OneDrive sync write failed: {e}")),
    }
}
/// Replaces local with the remote data; local stays as the "State before restore" backup.
pub(crate) fn sync_pull(k: &std::path::Path) -> Result<(), String> {
    let corrupt = || l("The data file on OneDrive is corrupt").to_string();
    let s = remote_text(k).ok_or_else(corrupt)?.map_err(|d| if d == "password" {
        l("The OneDrive copy needs its password")
    } else {
        l("Could not read the OneDrive copy")
    }.to_string())?;
    if !serde_json::from_str::<Value>(&s).is_ok_and(|v| v.is_object()) { return Err(corrupt()); }
    keep_undo_copy()?;
    // the same plain text is written (encrypted): its hash becomes the last synced hash, so the next remote change is not a "conflict"
    write_text(stored::file::DATA, &s)?;
    save_fingerprint(&fingerprint(s.as_bytes()));
    Ok(())
}
pub(crate) fn sync_request(b: &str) -> Result<Value, String> {
    let r: Value = serde_json::from_str(b).unwrap_or_default();
    if r["on"].is_boolean() || r["folder"].is_string() || r["password"].is_string() {
        let mut e = read_for_update(stored::file::SYNC)?;
        if let Some(a) = r["on"].as_bool() { e[stored::sync::ON] = json!(a); }
        if let Some(p) = r["password"].as_str() {
            if !p.is_empty() && p.chars().count() < 8 { return Err(l("The password needs at least 8 characters").into()); }
            // A copy already password-encrypted on OneDrive is opened with the password this PC has (or the one typed: the first time
            // on a second PC) and written again under the new setting. Otherwise removing or changing the password would leave a copy
            // that this PC can no longer open, and sync would stop. A password that opens nothing is refused (a typo would split the PCs).
            if let Some(k) = onedrive() {
                let path = k.join("RYOCS").join(stored::file::DATA);
                let remote = read_remote(&k).transpose().map_err(|_| l("Could not read the OneDrive copy"))?.unwrap_or_default();
                let remote = String::from_utf8_lossy(&remote);
                if remote.trim_start().starts_with(PASSWORD_PREFIX) {
                    let plain = onedrive_password().and_then(|o| password_decrypt(&o, &remote)).or_else(|| password_decrypt(p, &remote)).ok_or(if p.is_empty() {
                        l("The OneDrive copy uses a password this computer does not know; enter that password first")
                    } else {
                        l("This password does not open the copy on OneDrive")
                    })?;
                    let rewritten = if p.is_empty() { Some(plain) } else { password_encrypt(p, &plain) }.ok_or("AES-GCM")?;
                    durable_write(&path, rewritten.as_bytes())?; // same plain text: the sync fingerprints do not change
                } else if !p.is_empty() && !remote.trim().is_empty() {
                    // turning the password on: the plain copy is replaced by this PC's data, encrypted, so the plain one is never
                    // read again. Only when they are in step ("ok": it is the data this PC last synced, or this PC is the newer
                    // side): otherwise the plain copy would stay, and with the password on this PC would never take it.
                    if sync_state().0 != "ok" {
                        return Err(l("The copy on OneDrive differs from the data here. Bring them in step first, then set the password.").into());
                    }
                    if let Some(plain) = local_text() {
                        durable_write(&path, password_encrypt(p, &plain).ok_or("AES-GCM")?.as_bytes())?;
                        save_fingerprint(&fingerprint(plain.as_bytes()));
                    }
                }
            }
            if p.is_empty() {
                e.as_object_mut().map(|o| o.remove(stored::sync::PASSWORD));
            } else {
                e[stored::sync::PASSWORD] = json!(dpapi_encrypt(p)?);
            }
        }
        if let Some(k) = r["folder"].as_str() {
            if !k.is_empty() && !PathBuf::from(k).is_dir() { return Err(l("Folder not found").into()); }
            e[stored::sync::FOLDER] = json!(k);
        }
        write_json(stored::file::SYNC, &e)?;
    }
    let (mut d, k) = sync_state();
    if let (Some(choice), Some(k)) = (r["keep"].as_str(), k.as_ref()) {
        if d == "conflict" {
            if choice == "remote" {
                sync_pull(k)?;
            } else if choice == "local" {
                // the losing side is backed up, then overwritten
                let remote = remote_text(k).and_then(Result::ok).ok_or(l("Could not read the OneDrive copy"))?;
                fs::create_dir_all(dir().join(stored::file::BACKUPS)).ok();
                write_text(&format!("{}/{}", stored::file::BACKUPS, stored::file::ONEDRIVE_BACKUP), &remote)?;
                save_fingerprint(&fingerprint(remote.as_bytes()));
            }
            d = if choice == "remote" { "updated" } else { "ok" };
        }
    } else if d == "remote_newer" && r["startup"] == true {
        if let Some(k) = k.as_ref() { sync_pull(k)?; d = "updated"; }
    }
    if d == "ok" { sync_push(); }
    Ok(json!({ "status": d, "folder": k, "on": read_json(stored::file::SYNC)[stored::sync::ON] == true, "password": onedrive_password().is_some() }))
}
