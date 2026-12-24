// What Windows plays: the player shown on the Music card without a Spotify sign-in (Windows' media sessions, 1809 or newer), and
// its buttons. Titles only go to the page: they are not stored, logged or sent.
use super::*;
use std::sync::atomic::{AtomicBool, Ordering};
use windows::Media::Control::{
    GlobalSystemMediaTransportControlsSession as Session, GlobalSystemMediaTransportControlsSessionManager as Manager,
    GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status,
};
use windows::Media::MediaPlaybackAutoRepeatMode as Repeat;
use windows::Storage::Streams::DataReader;

/// This Windows has no media sessions: the page offers the Spotify connection instead.
const NO_MEDIA: &str = "no_media";
const MAX_COVER: u64 = 2 << 20;

struct Player {
    id: String,
    title: String,
    playing: bool,
}
fn is_spotify(id: &str) -> bool {
    id.to_ascii_lowercase().starts_with("spotify")
}
/// Spotify while it plays, then whatever plays, then Spotify, then the first with something to show.
fn pick(l: &[Player], only_spotify: bool) -> Option<usize> {
    let find = |f: &dyn Fn(&Player) -> bool| l.iter().position(|p| !p.title.trim().is_empty() && (!only_spotify || is_spotify(&p.id)) && f(p));
    find(&|p| p.playing && is_spotify(&p.id)).or_else(|| find(&|p| p.playing)).or_else(|| find(&|p| is_spotify(&p.id))).or_else(|| find(&|_| true))
}
/// The name of a player from Windows' id for it: "Spotify.exe", "MSEdge", "Microsoft.ZuneMusic_8wekyb3d8bbwe!Microsoft.ZuneMusic".
fn app_name(id: &str) -> String {
    let low = id.to_ascii_lowercase();
    let known = [("spotify", "Spotify"), ("msedge", "Microsoft Edge"), ("microsoft.microsoftedge", "Microsoft Edge"), ("chrome", "Chrome"), ("308046b0af4a39cb", "Firefox"),
        ("firefox", "Firefox"), ("brave", "Brave"), ("opera", "Opera"), ("vlc", "VLC"), ("microsoft.zunemusic", "Media Player"), ("appleinc.applemusic", "Apple Music")];
    if let Some((_, n)) = known.iter().find(|(k, _)| low.starts_with(k)) { return n.to_string(); }
    let last = id.rsplit(['!', '\\', '/']).next().unwrap_or(id);
    let last = if low.ends_with(".exe") { &last[..last.len() - 4] } else { last.rsplit('.').next().unwrap_or(last) };
    let mut c = last.chars().take(40);
    c.next().map(|f| f.to_uppercase().chain(c).collect()).unwrap_or_default()
}
/// Where the track is now: Windows gives the position at the time the player last said it (all in ms; not above 0: it never said when).
fn position_now(position: i64, duration: i64, said: i64, now: i64, playing: bool) -> i64 {
    let p = if playing && said > 0 { position + (now - said).clamp(0, 24 * 3_600_000) } else { position };
    p.clamp(0, duration.max(0))
}
fn cover_type(b: &[u8]) -> Option<&'static str> {
    match b {
        [0x89, b'P', b'N', b'G', ..] => Some("image/png"),
        [0xff, 0xd8, 0xff, ..] => Some("image/jpeg"),
        [b'R', b'I', b'F', b'F', _, _, _, _, b'W', b'E', b'B', b'P', ..] => Some("image/webp"),
        _ => None,
    }
}
fn cover(b: &[u8]) -> Option<String> {
    use base64::Engine;
    if b.len() as u64 > MAX_COVER { return None; }
    Some(format!("data:{};base64,{}", cover_type(b)?, base64::engine::general_purpose::STANDARD.encode(b)))
}

/// Windows answers these calls from the player's own process, which may hang: at most 3 s, and one at a time.
fn with_limit<T: Send + 'static>(f: impl FnOnce() -> Result<T, String> + Send + 'static) -> Result<T, String> {
    static BUSY: AtomicBool = AtomicBool::new(false);
    static ONE: Mutex<()> = Mutex::new(());
    let _k = lock(&ONE);
    if BUSY.swap(true, Ordering::SeqCst) { return Err(l("The player does not answer").into()); } // the last one still hangs
    let (tx, rx) = std::sync::mpsc::channel();
    thread::spawn(move || {
        let r = std::panic::catch_unwind(std::panic::AssertUnwindSafe(f)).unwrap_or(Err(String::new()));
        BUSY.store(false, Ordering::SeqCst);
        tx.send(r).ok();
    });
    rx.recv_timeout(Duration::from_secs(3)).unwrap_or_else(|_| Err(l("The player does not answer").into()))
}
fn sessions() -> Result<Vec<(Player, Session)>, String> {
    let m = Manager::RequestAsync().and_then(|o| o.get()).map_err(|_| NO_MEDIA.to_string())?;
    Ok(m.GetSessions().into_iter().flatten().filter_map(|s| {
        let id = s.SourceAppUserModelId().ok()?.to_string();
        let title = s.TryGetMediaPropertiesAsync().and_then(|o| o.get()).and_then(|p| p.Title()).map(|t| t.to_string()).unwrap_or_default();
        let playing = s.GetPlaybackInfo().and_then(|i| i.PlaybackStatus()).is_ok_and(|x| x == Status::Playing);
        Some((Player { id, title, playing }, s))
    }).collect())
}
fn read_cover(s: &Session) -> Option<String> {
    let stream = s.TryGetMediaPropertiesAsync().ok()?.get().ok()?.Thumbnail().ok()?.OpenReadAsync().ok()?.get().ok()?;
    let n = stream.Size().ok().filter(|n| *n > 0 && *n <= MAX_COVER)?;
    let r = DataReader::CreateDataReader(&stream).ok()?;
    let mut b = vec![0u8; r.LoadAsync(n as u32).ok()?.get().ok()? as usize];
    r.ReadBytes(&mut b).ok()?;
    cover(&b)
}

/// What plays now, or null. only_spotify: other players are switched off in the card's settings. have: the key of the cover the page shows; the cover is only sent for another one.
pub(crate) fn media(have: &str, only_spotify: bool) -> Result<Value, String> {
    let have = have.to_string();
    with_limit(move || {
        let l0 = sessions()?;
        let players: Vec<Player> = l0.iter().map(|(p, _)| Player { id: p.id.clone(), title: p.title.clone(), playing: p.playing }).collect();
        let Some((p, s)) = pick(&players, only_spotify).and_then(|i| l0.get(i)) else { return Ok(Value::Null) };
        let error = |e: windows::core::Error| e.code().to_string();
        let info = s.TryGetMediaPropertiesAsync().and_then(|o| o.get()).map_err(error)?;
        let (artist, album) = (info.Artist().unwrap_or_default().to_string(), info.AlbumTitle().unwrap_or_default().to_string());
        let playback = s.GetPlaybackInfo().map_err(error)?;
        let (duration, position) = s.GetTimelineProperties().map(|t| {
            let ms = |d: windows::core::Result<windows::Foundation::TimeSpan>| d.map(|d| d.Duration / 10_000).unwrap_or(0);
            let start = ms(t.StartTime());
            let duration = ms(t.EndTime()) - start;
            // Windows counts from 1601
            let said = t.LastUpdatedTime().map(|d| d.UniversalTime / 10_000 - 11_644_473_600_000).unwrap_or(0);
            (duration.max(0), position_now(ms(t.Position()) - start, duration, said, now_ms() as i64, p.playing))
        }).unwrap_or((0, 0));
        let c = playback.Controls().map_err(error)?;
        let on = |r: windows::core::Result<bool>| r.unwrap_or(false);
        let key = b64(&<sha2::Sha256 as sha2::Digest>::digest(format!("{}\n{}\n{artist}\n{album}", p.id, p.title)))[..16].to_string();
        let mut v = json!({
            "id": p.id, "app": app_name(&p.id), "key": key, "title": p.title, "artist": artist, "album": album,
            "playing": p.playing, "position": position, "duration": duration,
            "can": { "play": on(c.IsPlayEnabled()) || on(c.IsPlayPauseToggleEnabled()), "pause": on(c.IsPauseEnabled()) || on(c.IsPlayPauseToggleEnabled()),
                "next": on(c.IsNextEnabled()), "previous": on(c.IsPreviousEnabled()), "seek": on(c.IsPlaybackPositionEnabled()) && duration > 0,
                "shuffle": on(c.IsShuffleEnabled()), "repeat": on(c.IsRepeatEnabled()) },
            "shuffle": playback.IsShuffleActive().and_then(|x| x.Value()).unwrap_or(false),
            "repeat": match playback.AutoRepeatMode().and_then(|x| x.Value()) { Ok(Repeat::Track) => "track", Ok(Repeat::List) => "context", _ => "off" },
        });
        if have != key { v["cover"] = json!(read_cover(s)); }
        Ok(v)
    })
}

/// A button of the player shown (its id comes with the request: another one may have started meanwhile).
pub(crate) fn media_command(cmd: &str, b: &str) -> Result<Value, String> {
    if !["play", "pause", "next", "previous", "seek", "shuffle", "repeat"].contains(&cmd) { return Err("unknown command".into()); }
    let value = spotify_value(cmd, b)?;
    let v: Value = serde_json::from_str(b).unwrap_or_default();
    let (cmd, id) = (cmd.to_string(), v["id"].as_str().unwrap_or("").to_string());
    with_limit(move || {
        let gone = || l("This player is no longer open").to_string();
        let (_, s) = sessions()?.into_iter().find(|(p, _)| p.id == id).ok_or_else(gone)?;
        let done = match cmd.as_str() {
            "play" => s.TryPlayAsync(),
            "pause" => s.TryPauseAsync(),
            "next" => s.TrySkipNextAsync(),
            "previous" => s.TrySkipPreviousAsync(),
            "seek" => {
                let start = s.GetTimelineProperties().and_then(|t| t.StartTime()).map(|d| d.Duration).unwrap_or(0);
                s.TryChangePlaybackPositionAsync(start + value.parse::<i64>().unwrap_or(0) * 10_000)
            }
            "shuffle" => s.TryChangeShuffleActiveAsync(value == "true"),
            _ => s.TryChangeAutoRepeatModeAsync(match value.as_str() { "track" => Repeat::Track, "context" => Repeat::List, _ => Repeat::None }),
        }.and_then(|o| o.get()).map_err(|_| gone())?;
        if done { Ok(Value::Null) } else { Err(l("The player refused this").into()) }
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_player_to_show() {
        let p = |id: &str, title: &str, playing| Player { id: id.into(), title: title.into(), playing };
        assert_eq!(pick(&[], false), None);
        assert_eq!(pick(&[p("MSEdge", "", true), p("Spotify.exe", " ", true)], false), None);
        assert_eq!(pick(&[p("MSEdge", "video", true), p("Spotify.exe", "song", true)], false), Some(1));
        assert_eq!(pick(&[p("Spotify.exe", "song", false), p("MSEdge", "video", true)], false), Some(1));
        assert_eq!(pick(&[p("MSEdge", "video", false), p("SpotifyAB.SpotifyMusic_x!Spotify", "song", false)], false), Some(1));
        assert_eq!(pick(&[p("a", "", false), p("vlc.exe", "film", false), p("MSEdge", "video", false)], false), Some(1));
    }

    #[test]
    fn only_spotify() {
        let p = |id: &str, playing| Player { id: id.into(), title: "t".into(), playing };
        assert_eq!(pick(&[p("MSEdge", true), p("Spotify.exe", false)], true), Some(1));
        assert_eq!(pick(&[p("MSEdge", true)], true), None);
    }

    #[test]
    fn player_names() {
        for (id, name) in [("Spotify.exe", "Spotify"), ("SpotifyAB.SpotifyMusic_zpdnekdrzrea0!Spotify", "Spotify"), ("MSEdge", "Microsoft Edge"), ("Chrome", "Chrome"),
            ("308046B0AF4A39CB", "Firefox"), ("vlc.exe", "VLC"), ("Microsoft.ZuneMusic_8wekyb3d8bbwe!Microsoft.ZuneMusic", "Media Player"),
            ("foobar2000.exe", "Foobar2000"), ("C:\\Apps\\élan.EXE", "Élan"), ("Some.Company.Tidal", "Tidal"), ("", "")] {
            assert_eq!(app_name(id), name, "{id}");
        }
    }

    #[test]
    fn positions_and_covers() {
        assert_eq!(position_now(10_000, 60_000, 1_000, 6_000, true), 15_000);
        assert_eq!(position_now(10_000, 60_000, 1_000, 6_000, false), 10_000);
        assert_eq!(position_now(50_000, 60_000, 1, i64::MAX / 2, true), 60_000); // long ago: the end at most
        for never in [0, -11_644_473_600_000] { assert_eq!(position_now(10_000, 60_000, never, 6_000, true), 10_000); } // the player never said when
        assert_eq!(position_now(-5, 0, 0, 0, true), 0);
        assert_eq!(cover(&[0x89, b'P', b'N', b'G', 1]).unwrap(), "data:image/png;base64,iVBORwE=");
        assert!(cover(b"<svg onload=x>").is_none() && cover(&[]).is_none());
        assert!(cover(&[&[0xff, 0xd8, 0xff][..], &vec![0; 2 << 20]].concat()).is_none());
    }

    #[test]
    fn commands_are_checked() {
        for (c, b) in [("volume", r#"{"v":5}"#), ("transfer", "{}"), ("", "{}"), ("seek", r#"{"ms":-1}"#), ("shuffle", "{}"), ("repeat", r#"{"mode":"x"}"#)] {
            assert!(media_command(c, b).is_err(), "{c}");
        }
    }

    #[test]
    fn a_player_that_hangs() {
        let t = std::time::Instant::now();
        assert!(with_limit(|| { thread::sleep(Duration::from_secs(4)); Ok(()) }).is_err());
        assert!(with_limit(|| Ok(())).is_err()); // still hanging: no second thread
        assert!(t.elapsed() < Duration::from_millis(3900));
        thread::sleep(Duration::from_millis(1400));
        assert!(with_limit(|| Ok(())).is_ok());
    }

    /// By hand: cargo test --release reads_this_pc -- --ignored --nocapture. Prints which fields are filled, never the title.
    #[test]
    #[ignore]
    fn reads_this_pc() {
        let v = media("", false).unwrap();
        let filled = |k: &str| v[k].as_str().is_some_and(|s| !s.is_empty());
        println!("player {} title {} artist {} cover {} length {} can {}", v["app"], filled("title"), filled("artist"), filled("cover"), v["duration"].as_i64() > Some(0), v["can"]);
        let again = media(v["key"].as_str().unwrap_or(""), false).unwrap();
        println!("cover sent again: {}", again.get("cover").is_some());
    }
}
