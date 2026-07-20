# Chrome Web Store — Privacy Practices tab (copy-paste)

Fill these on the **Privacy practices** tab, then **Save Draft**.

## Single purpose (required)
Save and restore browser tab sessions. Mooru lets the user save all open tabs
in the current window as a named session with one click, then restore that
session later — a reliable tab & session manager.

## Permission justifications

### tabs
Mooru reads the URL and title of the tabs in the current window when the user
clicks Save (or presses the keyboard shortcut) so it can store them as a
session, and re-opens those URLs when the user restores a session. Tab data is
only accessed at the moment the user explicitly saves or restores.

### storage
Used to save the user's sessions locally in the browser via
`chrome.storage.local` so they persist across browser restarts. All data stays
on the user's device; nothing is transmitted to a server.

### alarms
Used to reliably reset the toolbar action badge a few seconds after a save
completes, even when the browser puts the extension's service worker to sleep.
It collects no data and is not used for tracking.

### Remote code
Select **"No, I am not using remote code."**
(All JavaScript is bundled in the package; the extension does not fetch, eval,
or execute any remotely-hosted code.)

## Data usage certification (tick all three)
- [x] I do not sell or transfer user data to third parties, outside of the approved use cases.
- [x] I do not use or transfer user data for purposes unrelated to my item's single purpose.
- [x] I do not use or transfer user data to determine creditworthiness or for lending purposes.

(Mooru stores everything locally and transmits nothing, so no data-collection
categories need to be disclosed.)

## Settings page
- Publisher contact email: **dangkhoa2520ss@gmail.com**
- Then click **verify** and confirm via the email Google sends.
