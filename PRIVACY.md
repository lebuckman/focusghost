# Privacy

FocusGhost has no accounts, no analytics, and no server of its own. What it reads stays on your computer, unless you add your own Gemini key.

## What it reads

Only during a session:

- **The app you're in:** its name, its icon, and the title of its window. In a browser, the title is usually the name of the page.
- **How long the mouse and keyboard have been idle.** Never what you type in other apps.

It doesn't take screenshots or read what's inside a window.

On macOS, this needs the Screen Recording permission. Without it, FocusGhost can't see which app you're in. It doesn't need Accessibility.

## What stays on your computer

- **Your settings**
- **Your last 50 recaps:** the task, the totals, the insight, and the apps and sites you used, with their window titles and times.
- **The session in progress,** including your chat. It's removed once its recap is saved. If you quit in the middle of a session, it stays until you start another one.
- **Your Gemini key,** if you add one. It's encrypted. "remove" in settings deletes it.
- **A random ID** made the first time the app opens. It isn't sent anywhere.

Except for the key, these are saved as plain text in `config.json`. To delete everything, quit FocusGhost and delete its folder:

- macOS: `~/Library/Application Support/focusghost`
- Windows: `%APPDATA%\focusghost`

## What leaves your computer

**With your own Gemini key,** FocusGhost sends these to Google:

- **When you send a chat message:** the message, up to 6 recent messages with their times, your task, the current app and whether it counts as drifting, up to 5 recent app names, and the session's times and number of switches.
- **When a session ends:** the task, the planned and actual length, the focus percentage, the number of switches, and the names of the apps you used, in order, with their times and which ones were drifting.
- **When you save a key:** one small request to check it, with nothing about you or your session.

Window titles are never sent, unless you type one into the task or chat yourself. Google's own terms cover what it does with requests made with your key.

**Without a key,** none of that is sent. Chat and the recap insight use built-in text. No build comes with a key.

**On Windows,** two files are downloaded, with or without a key: the installer gets the app's icon from GitHub, and the app gets a spellcheck dictionary from Google. What you type isn't sent for spellcheck.

> 🚧 **Windows is still being verified.** What this page says about Windows comes from the code and Electron's documentation, and hasn't been checked on a Windows computer yet.
