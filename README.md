<div align="center">

<img src="assets/icon/mac.svg" width="128" alt="FocusGhost app icon">

# FocusGhost

A focus companion that knows what you set out to do and shows you where you drifted.

![macOS and Windows](https://img.shields.io/badge/macOS%20%7C%20Windows-26262b)
![Electron](https://img.shields.io/badge/Electron-26262b?logo=electron)
![React](https://img.shields.io/badge/React-26262b?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-26262b?logo=typescript)

FocusGhost started at BroncoHacks 2026 and is being wrapped up for its 1.0 production release.

<img src="assets/readme/session-and-nudge.png" width="480" alt="An active session, with the nudge that shows when you drift on top">

</div>

## What it does

Blockers only know a list and timers only know the clock. FocusGhost starts from your task.

- **Say what you're working on.** A small window keeps you company while you do it.
- **Get nudged, not blocked.** Drift for a while and a small nudge points it out. Games get a card over a dimmed screen, and going idle pauses the session.
- **Talk to the ghost** when you're stuck.
- **See where it went.** The recap shows your focus time and a trail of where you drifted.

## Run it

> 🚧 **Windows is still being verified.** The latest changes were tested on macOS first. [#44](https://github.com/lebuckman/focusghost/issues/44) tracks what's left to check on Windows.

You need Node 22.12 or newer and npm 11. Node 24 comes with npm 11.

```bash
git clone https://github.com/lebuckman/focusghost.git
cd focusghost
npm install
npm start
```

On Windows, `npm install` may also need [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/).

`npm run make` builds the app for the system it runs on and puts it in `out/make`.

## Gemini key (optional)

Ghost chat and the recap insight use Gemini with your own key. Without one, everything else works the same and those two use built-in text. Get a key at [aistudio.google.com](https://aistudio.google.com) and add it in settings, under "ai". 

For development, you can copy `.env.example` to `.env` and put it there instead. Built apps never read `.env`.

## On macOS

- **Screen Recording:** FocusGhost needs it to see which app you're in. With `npm start`, macOS asks for the app you ran it from, such as Terminal.
- **Opening a downloaded build:** the app isn't signed with an Apple certificate, so the first launch is blocked. Go to System Settings > Privacy & Security, choose Open Anyway, and confirm.
- **Opening a new build:** first remove focusghost from the Screen Recording list in Privacy & Security. Otherwise the new build doesn't get the permission.
- **Keychain:** with a Gemini key saved, macOS asks about the keychain when a new build first opens. "Always Allow" stops it until the next build. "Deny" keeps the key, but the AI uses built-in text until you open the app again and allow it.

## Known limits

- An app FocusGhost doesn't recognize counts as focused.
- Watching a video without touching the mouse or keyboard counts as idle.
- A wrongly blocked game can't be exempted. To stop its card, end the session or turn off "all nudges" in settings.

## Privacy

Window titles stay on your computer, and nothing about your session is sent anywhere without your own Gemini key. [PRIVACY.md](PRIVACY.md) has the details.
