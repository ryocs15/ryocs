<div align="center">

<img src="docs/img/icon.png" width="96" alt="RYOCS icon">

# RYOCS

**Your day, on one calm screen.**

A personal dashboard for Windows: clock, calendar, tasks, notes, weather, news, music, mail, a focus timer and more, one click away in the tray.

[![Latest release](https://img.shields.io/github/v/release/ryocs15/ryocs?style=flat-square&color=6c8cff)](https://github.com/ryocs15/ryocs/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/ryocs15/ryocs/total?style=flat-square&color=6c8cff)](https://github.com/ryocs15/ryocs/releases)
[![Checks](https://img.shields.io/github/actions/workflow/status/ryocs15/ryocs/check.yml?branch=main&style=flat-square&label=checks)](https://github.com/ryocs15/ryocs/actions/workflows/check.yml)
![Windows 10 and 11](https://img.shields.io/badge/Windows-10%20%7C%2011-0078d4?style=flat-square)
![Built with Rust](https://img.shields.io/badge/built%20with-Rust-b7410e?style=flat-square)
[![MIT license](https://img.shields.io/github/license/ryocs15/ryocs?style=flat-square)](LICENSE)

**[⬇ Download for Windows](https://github.com/ryocs15/ryocs/releases/latest)** · [Website](https://ryocs15.github.io/ryocs/) · [What's new](CHANGELOG.md) · [Connect accounts](#connecting-accounts) · [Build from source](#build-from-source)

<br>

<img src="docs/img/dashboard.png" alt="The RYOCS dashboard with clock, calendar, apps, tasks, notes, news, weather, My day and Music cards" width="900">

</div>

## Why RYOCS

| | |
| --- | --- |
| 🪶 **Small and native** | A single Rust app with WebView2 that lives in the tray. No sign-up, no cloud of its own. |
| 🔒 **Private by default** | Your data stays in `%APPDATA%\RYOCS`, encrypted with Windows DPAPI. Nothing leaves your PC except the services you connect yourself. |
| 🧩 **Yours to arrange** | Drag cards to move them, drag the gaps to resize, hide what you don't need, save layouts. |
| 🎨 **Easy on the eyes** | Seven styles, 16 themes plus your own, and 11 animated backgrounds or your own picture, with light and dark switching by Windows or by daylight. |
| 🌍 **English, Spanish, Polish and Turkish** | Follows your Windows language and region: 12/24 h clock, first day of the week, °C/°F and public holidays. |

## Screenshots

| Nine ready-made looks | Pick a look, or tune your own |
| --- | --- |
| ![The same dashboard in nine looks: RYOCS, Clean desk, Blueprint, Night city, Northern lights, Newspaper, Console, Comic book and Cabin](docs/img/looks.png) | ![Appearance settings with ready-made looks, your own looks and styles](docs/img/settings.png) |
| **Dark theme** | **Search everything** |
| ![Dark theme with mail, calendar, news, currency, system and clipboard cards](docs/img/dark.png) | ![Search results grouped into commands, tasks, habits, notes and events](docs/img/search.png) |
| **Glass style on a dark theme** | **Weather, made large** |
| ![The Northern lights look: see-through cards over an aurora](docs/img/glass.png) | ![A large weather card with details, a 24-hour curve, air quality and a 7-day forecast](docs/img/weather.png) |
| **Focus timer and screen time** | |
| ![The screen time card under the focus timer](docs/img/screentime.png) | |

*Screenshots use demo data.*

## Features

<details open>
<summary><b>Everything on the dashboard</b></summary>

- **Clock** with 17 dial styles (ten plain ones and seven Win7-style dials: Chrome, Night, Wood, Flower, Station, Glass, Silver), alarms, a second clock (36 cities), sunrise/sunset, countdowns, a free timer you can pause and a stopwatch
- **Calendar**: month and week views and regional holidays without an account; your own calendars from a link (Google, Outlook, Apple …, view only), or a full Google Calendar connection to add, edit and delete events, birthdays and important dates
- **Tasks and habits** with reminders (type "tomorrow 15:00" at the end of a task), snooze, repeats (daily, weekdays, weekly, monthly or specific days), subtasks and streaks
- **My day**: today's or tomorrow's events with the tasks you planned between them; drag a task into a free time, start the focus timer on it, and move what is left over with one click (closed until you open it)
- **Notes** with checklists
- **Weather** from Open-Meteo for up to five cities (switch in the card; when several places share a name you pick the right one, or pick country → province → district from a list): hourly and 7-day forecast (click a day for its hours), when rain starts or stops, the difference from yesterday, air quality and pollen, a morning alert (rain, frost, storms, snow, wind, heat, poor air) and an evening note for tomorrow
- **News**: BBC News in English, El País in Spanish, Polsat News in Polish, Bundle in Turkish, and breaking news from seven Turkish outlets in one list (the same story from several outlets is one row); a small dot marks what came since you last looked; keyword filter, hidden sources, save for later
- **Music**: what is playing on this PC in Spotify, a browser or another player, with its buttons, no sign-in needed; connect Spotify to see what plays on your other devices too, move playback between them, set the volume, see what is up next and add songs to your Liked Songs
- **Focus timer** (pomodoro) with long breaks, skipping a round or adding 5 minutes (right-click), daily goal, streak, your own labels, a *what am I working on* note with a weekly breakdown, and *do not disturb* (notifications wait until the round ends)
- **Mail** (Gmail): the last 15 inbox messages (5 to 50 in the card settings), unread ones in bold, a notification for new mail; right-click to mark as read or unread, or to archive; extra Gmail accounts (Settings → Accounts → Add Gmail) show together or one at a time
- **Currency and gold** with a converter and rate, gold and silver alerts, in your home currency (about 160 currencies; TCMB for TRY, ECB and world rates otherwise), **system** info (CPU with its last minute, memory, every drive, battery time left, uptime), **clipboard history** (pinned items are kept, encrypted; delete)
- **Screen time**: how long you spent in each program today and on each of the last 7 days, a daily average, your own names for programs, hidden programs, a daily limit per program with a notification 10 minutes before and when it is passed, a total daily limit that turns the card orange and then red, and a **weekly summary** of focus, tasks, habits and screen time every Sunday evening (off until you open the card; measured on this PC only)
- Quick search and command palette (Ctrl+F), app and game launcher, quick links with site icons, search in Settings
- Lives in the tray with a global shortcut you can choose; remembers its window size and position
- Drag cards to move them, drag the gaps between them to resize; cards fill the free space or fit their content; save and restore layouts
- Seven styles (Soft, Flat, Line, Glass, Paper, Terminal, Comic) and nine ready-made looks that set style, theme, background and clock face with one click; save your own looks and share them as a file
- Fine-tuning: text size, corners, spacing, accent colour and a colour of its own for each card
- 16 themes and your own (a colour and two sliders), 11 animated backgrounds (lava lamp, snow, fireflies, aurora…), a random one each time or your own picture, PIN lock
- Optional OneDrive sync between two computers, daily backups, JSON export/import
- Update check: a notice when a new version is on GitHub; click **Update** and RYOCS downloads the installer, checks it against the release's SHA-256 file and that file's signature, installs it and starts again (nothing is installed until you click)

</details>

## Install

Download `RYOCS-Setup-x.y.z.exe` from [Releases](https://github.com/ryocs15/ryocs/releases) and run it. It installs for the current user only (no admin rights) and runs on Windows 10 (1709 or later) and 11. Nothing else needs to be installed: the Visual C++ runtime and the Poppins font are inside the app, and the installer adds Microsoft's WebView2 Runtime when the PC lacks it (included in Windows 11; this one step needs an internet connection).

The installer is not code-signed yet, so Windows SmartScreen may warn on first run: choose *More info → Run anyway*.

## Connecting accounts

Weather, news, currency rates, notes, tasks, the focus timer, public holidays and the music playing on this PC work right away.

### Your calendar in a minute: paste a link

To *see* your calendar you need no key and no sign-in:

1. In RYOCS click **Show my calendar** on the calendar card (or **Settings → Accounts → Add link**).
2. On a computer open the [settings of Google Calendar](https://calendar.google.com/calendar/u/0/r/settings) and choose your calendar on the left.
3. Under **Integrate calendar** copy the **Secret address in iCal format**, paste it into RYOCS and click **Add**.

Calendars of Outlook, Apple and others work the same way if they give you a link that starts with `https://` or `webcal://`. You can add five. While Google is connected, a link to a calendar it already shows is left out, so no event appears twice. The events are view only and are fetched again every 10 minutes. Whoever has such a link can read the calendar: RYOCS keeps it encrypted on this PC and never shows it again. If the secret address is missing, your work or school may have turned it off.

The rest of this section is for the full connections: adding and editing **Google Calendar** events, **Gmail**, and **Spotify** on all your devices.

### Why is there a setup step?

RYOCS is a small free app, not a company with its own Google or Spotify account. So instead of signing in through *our* key, you create your **own free key** once. It sounds technical, but it is just filling in a few forms, and it takes about 10 minutes for Google and 3 minutes for Spotify.

A few words you will see:

- **Client ID / Client secret**: a username and password for the *app*, not for you. They tell Google or Spotify that the requests come from your copy of RYOCS.
- **Project / app**: just a folder on Google's or Spotify's website that holds this key.
- **Permission (consent) screen**: the page where Google or Spotify asks *"Do you allow RYOCS to see your calendar?"*. You click **Allow** once.

It is free, it needs no credit card, and the key stays on your computer in `%APPDATA%\RYOCS\config.json`. Nobody else, including the RYOCS developers, can see it.

> 💡 Inside RYOCS, **Settings → Accounts → Set up and connect** opens a window with the same steps and buttons that open the right pages for you. You can follow that window instead of this guide.

<details>
<summary><b>Google Calendar and Gmail</b> (about 10 minutes)</summary>

**Part 1: create your key on Google's website**

1. Open **[console.cloud.google.com](https://console.cloud.google.com)** and sign in with the Google account whose calendar you want to see. If it asks you to accept the terms, accept them.
2. **Create a project.** At the top of the page, click the project picker (next to the *Google Cloud* logo) → **New project**. Name it `RYOCS` → **Create**. Wait a few seconds until the top bar shows *RYOCS*.
3. **Turn on the calendar.** Open **[Google Calendar API](https://console.cloud.google.com/apis/library/calendar-json.googleapis.com)** and click **Enable**.
   For the mail card, also open **[Gmail API](https://console.cloud.google.com/apis/library/gmail.googleapis.com)** and click **Enable**.
4. **Set up the permission screen.** Open **[Google Auth Platform](https://console.cloud.google.com/auth/overview)** → **Get started**:
   - *App name*: `RYOCS`, *User support email*: your e-mail → **Next**
   - *Audience*: choose **External** → **Next**
   - *Contact information*: your e-mail → **Next**
   - Tick the agreement → **Create**
5. **Add yourself as a tester.** In the left menu click **Audience** → under *Test users* click **Add users** → type your own Gmail address → **Save**.
6. **Create the key.** In the left menu click **Clients** → **Create client**:
   - *Application type*: **Desktop app**
   - *Name*: `RYOCS` → **Create**
   - In the window that appears, click **Download JSON**. This file is your key. Keep it; do not share it.

**Part 2: give the key to RYOCS**

7. In RYOCS open **Settings** (the gear icon, or Ctrl+,) → **Accounts** → next to *Google Calendar* click **Set up and connect**.
8. Click **Choose the downloaded JSON file…** and pick the file from step 6. (Or copy the *Client ID* and *Client secret* by hand.) → **Save and connect**.
9. Your browser opens. Choose your Google account.
10. Google shows **"Google hasn't verified this app"**. This is normal: the "app" is the key you made yourself a minute ago. Click **Advanced** → **Go to RYOCS (unsafe)**.
11. Tick all the boxes (calendar, and mail if you want the mail card) → **Continue**.
12. The page says **"Google Calendar connected"**. Close the tab and go back to RYOCS. Your calendar appears within a few seconds.

**Good to know**

- **Signed out after a week?** While the key is in *Testing* mode, Google asks you to sign in again every 7 days. To stop this, go to **Audience** → **Publish app** → **Confirm**. You do not need Google to review anything: you are the only user.
- **Mail card says "Update permission"?** You connected before the mail card existed, or before marking as read was added. Click **Update permission** on the card and allow mail access in the browser.
- **"Access blocked" or "Error 403: access_denied"?** Your address is not in the test users list. Repeat step 5.
- **Mail card says the API is turned off?** Repeat the Gmail part of step 3.
- RYOCS reads your mail and can mark it read or unread and archive it. It cannot send or delete anything.
- **More Gmail accounts:** add each one as a test user (step 5), then **Settings → Accounts → Add Gmail**. They are for mail only; the calendar stays with the main account. Right-click an account's button on the mail card to give it your own colour.

</details>

<details>
<summary><b>Spotify</b> (about 3 minutes, needs Premium)</summary>

The Music card shows and controls what plays on this PC without this. Connect Spotify for your other devices, volume, up next and Liked Songs. Since 2026 Spotify only gives a key to accounts with **Premium**.

1. Open **[developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)** and log in with your normal Spotify account. Accept the terms if asked.
2. Click **Create app** and fill in:
   - *App name*: `RYOCS`, *App description*: anything, for example `My dashboard`
   - *Redirect URI*: copy this exactly, then click **Add**:
     ```
     http://127.0.0.1:8765/callback/spotify
     ```
   - *Which API/SDKs are you planning to use?*: tick **Web API**
   - Tick the agreement → **Save**
3. On the app page click **Settings** and copy the **Client ID** (a 32-character code). You do **not** need the client secret.
4. In RYOCS open **Settings → Accounts** → next to *Spotify* click **Set up and connect**, paste the Client ID → **Save and connect**.
5. Your browser opens: click **Agree**. Close the tab and go back to RYOCS.

Start a song on any device (phone, PC, speaker) and it shows up on the Music card. To see other players too while Spotify is silent, turn on *Show other players* in the card's settings.

</details>

### Outlook

Outlook mail is in the app but hidden: Microsoft no longer lets a personal account register an app unless it has an Azure directory. If you do have one, register an app for work, school and personal accounts, as a public client with the redirect URI `http://localhost:8765/callback/microsoft`, *Allow public client flows* on and the Graph permission `Mail.ReadWrite`. Then close RYOCS from the tray, put the application ID into `%APPDATA%\RYOCS\config.json` as `"microsoft": {"client_id": "…"}` and start RYOCS: **Settings → Accounts** now shows **Add Outlook**.

### Disconnecting

**Settings → Accounts → Disconnect** removes the sign-in from RYOCS. To remove the key completely, also delete the project on Google Cloud or the app on the Spotify dashboard.

Weather, news, currency rates, calendar links and the music of this PC need no account.

## Build from source

Requirements: Windows, [Rust](https://rustup.rs) (stable, MSVC toolchain), [Node.js](https://nodejs.org) 26 to change or test the UI and, for the installer, [Inno Setup 6](https://jrsoftware.org/isinfo.php).

```bash
cargo test --release
cargo build --release
"C:\Program Files (x86)\Inno Setup 6\ISCC.exe" installer\ryocs.iss
```

The app is `target\release\ryocs.exe`; the installer is written to `target\installer\`. The app serves its UI on `127.0.0.1:8765` from one file, `src/ui.gen.html`. That file is generated and committed, so the app builds without Node.js.

The UI source is in `src/ui/` (`index.html`, `styles/*.css` and TypeScript in `ts/`). After changing it, rebuild and commit `src/ui.gen.html` too; a push whose generated file does not match the source fails the checks:

```bash
npm ci
npm run check
npm run format
npm run build
```

`npm run check` checks the types, `npm run format` formats the source.

Tests (they also run on every push; run `npm ci` once first):

```bash
cargo clippy --release -- -D warnings
cargo test --release
npm run format:check
node tests/next.test.ts
node tests/stored.test.ts
node tests/api.test.ts
node tests/icsspeed.test.ts
python tests/ui/run.py
node tools/turkish.mjs
python tools/translations.py
```

`tests/ui/run.py` opens the UI in headless Microsoft Edge with demo data and runs the `tests/ui/*.test.ts` files; `tests/fixtures/` holds saves from older versions that must keep opening. The data files are described in [docs/DATA.md](docs/DATA.md). `python tools/pictures.py` retakes the pictures of this page and the website.

Pushing a tag such as `v0.3.0` builds the installer on GitHub Actions and attaches it to a draft release. Then sign and publish it from the PC that holds the release key: `powershell -File tools\sign-release.ps1 0.3.0`. The app installs an update in one click only when the release's `SHA256SUMS` carries a valid signature by that key (`assets/release-key.pub`); the private key never goes to GitHub, so a taken-over account cannot ship an update. See the top of `tools/sign-release.ps1` for making, backing up and restoring the key.

## Privacy

- Data, credentials and tokens are stored only in `%APPDATA%\RYOCS` ([what is in each file](docs/DATA.md)).
- The local server answers only requests from its own page.
- Without a Google connection the public holidays come from Google's public calendar of your country (no account data is sent; *Public holidays: Off* in the calendar card's settings stops it).
- Calendar links are stored encrypted in `config.json` on this PC, not in the backups or the OneDrive copy. RYOCS never writes them into messages or its log.
- The Music card reads titles from Windows only to show them: they are not saved, logged or sent.
- Screen time is measured only while its card is open, stays in `ekran.json` on this PC (encrypted, not synced) and can be deleted from the card's right-click menu.
- Clipboard history is kept in memory and skips content that password managers mark as private; only the items you pin are stored, in `pano.json` (encrypted).
- `data.json`, its backups and the client secrets are encrypted with Windows DPAPI: only your Windows account on this PC can open them. Use *Settings → Data and backups → Export* for a plain copy (moving to another PC, Windows reinstall).
- The background picture stays on this PC, not encrypted, and is not in the backups or the OneDrive copy.
- The OneDrive copy can be password-encrypted (*Settings → Data and backups → Password…*); without a password it is plain JSON.
- The PIN lock is a privacy screen on top of that, not a key. If you forget the PIN: exit RYOCS from the tray icon, add `"pinReset": true,` after the first `{` in `%APPDATA%\RYOCS\config.json` and start RYOCS again. The PIN is removed, your data stays.

## License

[MIT](LICENSE). The page contains [ical.js](https://github.com/kewisch/ical.js) 2.2.1, unchanged, under the [Mozilla Public License 2.0](https://www.mozilla.org/MPL/2.0/). The bundled Poppins font is under the [SIL Open Font License](assets/fonts/OFL.txt). The country, province and district lists (`data/places.tsv`, built by `tools/places.py`) come from [GeoNames](https://www.geonames.org/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
