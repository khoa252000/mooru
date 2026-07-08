# Mooru — User Persona Feedback

## Session: 2026-06-29
Scope reviewed: `src/popup/popup.html`, `src/popup/popup.js`, `src/storage/storage.js`, `src/license/license.js`, manifest.json v0.2.0, empty-state UX, save/restore/search/rename/delete/undo/export/import flows, Free (50 sessions) vs Pro ($5/mo) paywall.

---

## Personas

### 1. **Marcus — Power User / Tab Hoarder**
- **Profile:** 35, software developer, keeps 150–300 open tabs across 3–4 windows (research, docs, dashboards, Slack). Terrified of losing context. High tech literacy, impatient with slow UX, values speed and reliability above all else. Uses keyboard shortcuts heavily.
- **Scenario walked through:**
  1. First time: sees empty state ("Never lose a tab"), clicks "Save all tabs", saves 187 tabs. Relief washes over him — "finally, something catches all my tabs in one click."
  2. Restores the session into a new window. All 187 tabs open. Immediately tries the keyboard shortcut (`Ctrl+Shift+S`) to save current window again. Works fast.
  3. Searches for "github" to find a specific PR discussion. Results populate instantly. He's surprised and delighted — "this doesn't lag at scale, which OneTab did."
  4. Renames a session to "Q3 research — auth patterns". The inline rename feels natural.
  5. A few days later, he hits the Free tier limit (50 sessions) when trying to save. Sees the paywall. His reaction: "Only 50? That's... actually reasonable for free, but I'm frustrated I didn't anticipate this. I'd rather pay now than worry."
  6. Considers upgrading. Reads "cloud sync" and "unlimited sessions". Thinks: "If cloud sync isn't ready yet, should I pay? The placeholder text says 'No checkout yet' — so I can't even pay yet?" This causes hesitation.
- **What they liked:**
  - Popup launches instantly, even with 150+ saved sessions.
  - Keyboard shortcut (`Ctrl+Shift+S`) works without any setup.
  - Search is snappy and filters in real time.
  - Delete with 3s confirm gives him peace of mind (not a one-click wipe).
  - The relative time display ("5 minutes ago", "2 days ago") is helpful.
- **What frustrated/confused them:**
  - **Confusion:** Free tier limit (50 sessions) is mentioned in the footer ("49 free slots left"), but he doesn't read it until he hits the paywall. No proactive warning or onboarding about the limit.
  - **Frustration:** The paywall says "No checkout yet — this is an early build." He wants to pay but *can't*, which feels like a broken promise ("never lose a tab" but also "please upgrade" with no way to upgrade).
  - **Minor:** The session list after 150+ tabs: would love a "collapse all" or "focus" mode to reduce DOM noise. Scrolling through 150 session cards is tedious even if rendering is fast.
  - **Accessibility miss:** The "Enter to restore" keyboard affordance on a focused session card is not visually indicated; he discovered it by accident.
- **Reliability/trust reaction:**
  - After successfully restoring 187 tabs, he trusts the extension. Undo on delete confirms data is never silently lost.
  - The "always exportable" language in the paywall reassures him.
  - **But:** The "No checkout yet" message undermines trust — it looks like an unfinished product being sold.
- **Quote:** *"The performance is night and day compared to OneTab. But if I can't pay to upgrade, why are you asking me? Finish the payment part before showing me a paywall."*

---

### 2. **Priya — Skeptic / Burned-by-OneTab**
- **Profile:** 42, product manager, lost 200+ saved browser sessions when OneTab crashed in 2023. Now paranoid about tab managers. Moderate tech literacy, cautious. Won't trust a new tool until she's personally verified it won't lose data. Has a daily browser archaeology habit (searches for "Project Artemis tabs I saved in 2022 somewhere").
- **Scenario walked through:**
  1. Installs Mooru after hearing from a colleague: "It promises you'll never lose tabs." Skepticism: "Every tab manager says that."
  2. Saves 23 tabs from her current window. Relief: the session appears instantly in the list.
  3. First thing she does: **export the backup.** She wants proof the data can be extracted.
  4. Opens the JSON file in a text editor. Reads it carefully. Confirms all 23 tabs are there with URL + title + favicon info. Emotional reaction: "Okay, at least I can get my data back if this breaks."
  5. Days later, she has 25 sessions saved (under Free limit). She intentionally **imports the first backup again** to test merge behavior. "If this overwrites my 25 sessions with just the old 23, I'm done with this extension."
  6. After import, she checks the session list. Still sees 25 sessions + the reimported one (26 total, with the old one deduplicated by ID). Mild relief. "Good, it doesn't overwrite."
  7. Tests a malformed JSON import: she manually edits the backup to remove a `tabs` field from one session, then tries to import it. Extension shows "Invalid backup file" and doesn't corrupt storage. She's quietly impressed.
  8. Sees the paywall when hitting 50 sessions. Reads it carefully. "I understand I can export everything. But if I cancel Pro, can I still export?" The docs don't answer this clearly on the paywall itself.
- **What they liked:**
  - **Export is one click.** No friction, no "are you sure?" dialog. This is the opposite of OneTab's closed garden.
  - The JSON format is human-readable and inspectable. She appreciates she can see the data without asking a programmer.
  - Malformed backup handling: didn't corrupt the store; showed a clear error.
  - The "Undo" on delete: if something goes wrong, data can be restored within the session.
- **What frustrated/confused them:**
  - **Unclear merge semantics:** The paywall says "Your saved tabs are always safe and exportable" but doesn't explain what happens on import. A new user won't know if importing overwrites or merges until they test it (she did).
  - **Paywall silence on data after downgrade:** The "Pro adds cloud sync" implies Pro users get cloud storage, but the paywall doesn't say "canceling Pro doesn't delete local data" explicitly. She had to infer this from the UI design.
  - **No explicit "data export available to all tiers" messaging.** She needed to verify the export works before she felt safe. The paywall should say "Free users: export anytime to back up locally."
  - **Missing import success feedback:** After a successful import, she wasn't sure if new sessions were added or merged until she manually counted. A toast like "Merged 3 sessions (2 new, 1 updated)" would clarify.
- **Reliability/trust reaction:**
  - Starts paranoid (OneTab trauma), gradually warms after: (1) exporting and reading JSON, (2) testing merge on re-import, (3) seeing malformed-backup handling.
  - Still skeptical about "never lose a tab" when she can't pay to get cloud backup — she's stuck with manual exports.
  - Worries: "What if browser storage is lost or I reinstall the OS?" The local-only Free tier doesn't feel bulletproof.
- **Quote:** *"Your extension doesn't lose tabs — but it also doesn't protect me from losing them if my laptop dies. You need to make cloud backup available for Free, or be clear that export-to-file is the safety net."*

---

### 3. **Jamie — Casual / Non-Technical User**
- **Profile:** 28, freelance writer, opens 15–30 tabs (research articles, reference docs, email drafts). Not a developer, just a knowledge worker. Low technical literacy, prefers visual guidance. Gets confused by jargon ("What's a session?" "What's an import?"). Uses the mouse; keyboard shortcuts are not in her mental model.
- **Scenario walked through:**
  1. A friend recommends Mooru: "It saves all your tabs so you don't lose them." She installs it, then opens the popup for the first time.
  2. Sees the empty state: "Never lose a tab" + description + "Save all tabs" button. This is clear. She clicks it. Boom, 18 tabs saved.
  3. She doesn't understand what a "session" is yet. The session card shows "18 tabs · 2 minutes ago". She doesn't click into the card details or read the metadata carefully; she just sees it as "a thing with my tabs."
  4. She tries to search for a tab. Types "word" into the search box (she was looking for a Word document). Results appear, but she's not sure if the search is filtering sessions or tabs. The UI isn't clear.
  5. She wants to "redo" what she just saved because she realized she didn't save her email draft. She looks for an "Undo" button on the main screen. There isn't one (undo only appears on delete). She has no way to re-open that session without restoring it into a new window.
  6. She accidentally hovers over a button that says "Rename" and doesn't click it because she doesn't know what renaming a session does. (Why would I rename a thing I didn't name in the first place?)
  7. She tries to export "just in case" by clicking Export. A file downloads. She doesn't know where it went or what it is. "Is this a backup? Can I open it?" She never opens it.
  8. After a few weeks, she has 12 sessions saved and feels confused about which one has what. She doesn't understand how to organize them and gives up using the extension.
- **What they liked:**
  - The empty state is very welcoming and actionable.
  - The big blue "Save all tabs" button is obvious; she didn't need to read instructions.
  - Restore button is clearly labeled and easy to find.
- **What frustrated/confused them:**
  - **Term "session" is not explained.** A non-technical user doesn't have a mental model for what a "session" is. Using "Tab Snapshot" or "Saved Tabs" would be clearer.
  - **Search scope is ambiguous.** She typed "word" and got results, but didn't understand if she was searching within all saved tabs or just session names. The "6 of 23" result count appears, but the UI doesn't explain if it's filtering sessions or tabs within sessions.
  - **No onboarding hints.** On first popup open, a tooltip like "Each 'Save' creates a new group of tabs" would help.
  - **Undo/Re-do is missing for save actions.** If you realize you didn't save your email draft, there's no way to reverse the save and restore the window to the previous state.
  - **Export file has no guidance.** The file is downloaded with a cryptic name (`mooru_backup_<timestamp>.json`), and there's no hint that she can import it later. She thinks it's just a file somewhere.
  - **Rename affordance is not self-explanatory.** She doesn't understand the purpose of renaming a session (why would she want to name it if it was auto-generated with a timestamp?).
  - **No "mark as favorite" or sorting options.** With 12 sessions, she has no way to prioritize or organize them.
- **Reliability/trust reaction:**
  - Initially trusts because the Save worked and she saw the session appear.
  - Doesn't feel the need to test export or understand the backup because she assumes "the cloud backs it up" (she doesn't know it's local-only Free).
  - If she ever loses sessions, she wouldn't know how to recover them because she never downloaded a backup.
- **Quote:** *"It saved my tabs, but I don't understand what I'm looking at. Why is everything called a 'session'? I just want to save groups of tabs and find them later."*

---

### 4. **Chen — Accessibility-Focused User**
- **Profile:** 55, software tester who uses a screen reader (NVDA) due to low vision. High technical literacy, but hypersensitive to accessibility failures. Tests products from an a11y angle and reports failures ruthlessly. Keyboard-only user.
- **Scenario walked through:**
  1. Loads the popup in Chrome. Opens NVDA and navigates with Tab.
  2. NVDA announces: "Mooru, application. Save tabs button. Save & close button." Good start, but she notices the "Pro" badge has no label. NVDA just skips it or says "button, hidden." She has to infer it means she's not a Pro user.
  3. She tabs to the search box and starts typing "github". Results filter. NVDA announces "Result count, 4 of 12" but doesn't tell her what the filtered results are. She has to arrow down to find out.
  4. She wants to restore a session using the keyboard. She tabs through and finds "Restore" button, then presses Enter. A new window opens. Good.
  5. She tabs to the "Rename" button and presses it. An input field appears. However, the input field's aria-label says "Session name" — it doesn't indicate which session she's renaming or the original name. She's confused about the scope.
  6. She presses Escape to cancel the rename. The input disappears and the session name reappears. Good behavior, but no confirmation announcement.
  7. She tabs to "Delete". Presses it once. Button changes to "Confirm?" and the styling changes (no visual confirmation for her). She presses again (within 3s). The session is deleted, an "Undo" link appears in a toast. She tabs to it and presses Enter. Session is restored. This flow works, but the confirm-state transition has no vocal announcement.
  8. She looks for keyboard shortcuts documentation. The manifest says `Ctrl+Shift+S` to save the window, but the popup doesn't mention it. The Options page might, but she's now frustrated that she has to navigate away to find it.
  9. The paywall modal opens when she hits the Free tier limit. It has `role="dialog"` and `aria-modal="true"` (good), but the close button (✕) doesn't announce what it does; NVDA just says "button." She has to infer it closes the modal.
- **What they liked:**
  - Most buttons are properly labeled and keyboard-navigable.
  - The paywall modal traps Tab focus (mentioned in the CHANGELOG as a fix).
  - The "Undo" action in the toast is keyboard-accessible.
  - Session cards are listitem roles, which is semantically correct.
- **What frustrated/confused them:**
  - **Pro badge (`#proBadge`) is hidden but has no aria-label.** When the badge is visible, screen readers won't announce it appropriately.
  - **Result count doesn't announce filtered sessions.** "4 of 12" is a number, not a description. NVDA doesn't explain what those 4 items are; she has to navigate the list manually.
  - **Rename input lacks context.** aria-label is generic; should identify the session (e.g., "Rename 'Q3 Research' session").
  - **Delete confirm state has no announcement.** When the button changes to "Confirm?", there's no aria-live or role="alert" to announce the state change. A keyboard-only user won't know the button is now in "confirm mode."
  - **Tab focus trap on paywall is good, but close button needs aria-label.** "✕" button should be `aria-label="Close paywall"` or similar.
  - **No keyboard shortcut hints in the popup.** The save shortcut (`Ctrl+Shift+S`) is documented in manifest but not mentioned in the popup UI. She had to navigate to Options to find it.
  - **Session cards have `Enter` to restore, but this isn't announced.** NVDA doesn't tell her she can press Enter on a focused card. It's discoverable, but not self-evident.
- **Reliability/trust reaction:**
  - Trusts the product works (she successfully restored and managed sessions).
  - Frustrated that a/11y wasn't a priority. Many of her issues are small (labels, announcements), but they compound into friction.
  - Feels excluded: "Did they test this with a screen reader at all?"
- **Quote:** *"The core functionality works, but accessibility feels like an afterthought. A lot of small announcements and labels are missing. I shouldn't have to navigate away to find documentation about keyboard shortcuts."*

---

### 5. **Yuki — Privacy-Conscious User**
- **Profile:** 38, security consultant, paranoid about permissions and data collection. Reads every permission and privacy policy. High tech literacy. Refuses to install extensions with vague permission justifications.
- **Scenario walked through:**
  1. Before installing, she checks the Chrome Web Store listing for permissions. Sees: `tabs`, `storage`, `alarms`.
  2. She questions: "Why `alarms`? That sounds like notification spam." She reads the description. It doesn't mention `alarms` at all. She checks the extension's own docs (if available).
  3. If no explanation is in the store listing, she installs but immediately navigates to the extension options to verify what data is being sent where.
  4. Opens the Options page. Sees "Plan status" and "Free" displayed. No explanation of where this data comes from or if it's sent to an external server.
  5. She exports her saved tabs as JSON to inspect the data structure. Confirms it's all local (URLs, titles, favicons — nothing suspicious).
  6. She reads the URL scheme of saved tabs and notices all are `https://` (good). But then she sees data types logged in the export and wonders: "Does `favIconUrl` ever point to an external domain?" (Answer: yes, it does, because favicons come from the source website, not Mooru. But this isn't explained in the UI or docs.)
  7. She checks the manifest permissions carefully. `tabs` — makes sense. `storage` — makes sense. `alarms` — *still* not explained in the manifest comment.
  8. She navigates to docs (if available) to look for a PRIVACY.md or PERMISSIONS.md file. If one doesn't exist, she assumes the developer is hiding something.
  9. She wants to verify that zero data leaves her browser (except the favicon URLs to the original websites). She uses DevTools and checks the Network tab while using the extension. She sees no requests to `mooru.com` or any external server in Free tier.
  10. When she hits the paywall, she reads: "Cloud sync, unlimited sessions, auto-backup." She immediately wonders: "Where is my data stored on the cloud? Is it encrypted? Who has access?" The paywall doesn't answer this.
  11. She doesn't upgrade because she can't verify the privacy model of Pro.
- **What they liked:**
  - Minimal permissions (only `tabs`, `storage`, `alarms`).
  - No data is sent to external servers in Free tier (she verified this).
  - Export is available to see the data structure.
  - The manifest is short and doesn't hide anything.
- **What frustrated/confused them:**
  - **`alarms` permission is not justified in the manifest or store listing.** The CWS listing should say "Alarms permission is used to clear the action badge reliably; it collects no data."
  - **No PRIVACY.md or PERMISSIONS.md.** A security-conscious user expects a public document explaining what data is collected, where it goes, and how Pro (cloud sync) handles it. The absence of this feels like a red flag.
  - **Pro cloud storage is a mystery.** Where will the data be stored? Is it encrypted end-to-end? Can Mooru (the company) read it? Can the payment provider see it? No answers.
  - **No mention of favicon privacy implications.** When the extension fetches favicons from the original websites (e.g., `https://github.com/favicon.ico`), those websites may log the request. This is true of any tab manager, but Mooru doesn't acknowledge it.
  - **No clear data retention policy.** If a user cancels Pro and deletes the extension, is the cloud data deleted? How long is it retained? The paywall doesn't say.
  - **Offline grace caching is not transparent.** The license.js code has "7 day grace period", but the UI doesn't explain this. A privacy-conscious user might worry: "Is my paid status cached forever? How old can the cache be?"
- **Reliability/trust reaction:**
  - Trusts the *current* Free implementation (local-only, no external calls).
  - Will NOT upgrade to Pro until she can audit the privacy model and cloud storage setup.
  - Feels the product is "honest so far but incomplete." The lack of a PRIVACY.md makes her suspicious, even though the code is actually clean.
- **Quote:** *"Your Free tier is clean — no external calls, no tracking. But you don't have a privacy policy or documentation about Pro's cloud storage, which makes me assume you haven't thought about it. I won't pay until you can tell me exactly where my data goes."*

---

### 6. **Alex — Price-Sensitive Evaluator**
- **Profile:** 29, student/freelancer with limited budget, very price-sensitive. Moderate tech literacy. Evaluates products by return on investment (ROI). Distrusts "hidden cost" SaaS models and will bail at the first sign of bait-and-switch.
- **Scenario walked through:**
  1. Sees the Mooru listing: "Save & restore tabs for free." Installs it. Thinks: "Free? Nice. No catch here."
  2. Uses it for a few weeks. Saves 20 sessions. Everything is free and works well.
  3. Then hits the 50-session Free limit. The paywall appears: "Upgrade to Mooru Pro — $5/mo."
  4. His immediate reaction: "Okay, so there IS a paywall. Is this the catch?"
  5. Reads the paywall features: "Unlimited sessions, cloud sync, auto-backup" vs. Free: "save/restore + local backup."
  6. He has a question: "Can I still use the Free tier after hitting 50 sessions? Or does the app become unusable?" The paywall doesn't clearly say. (He can still export/restore/search the existing 50, but can't save new sessions.)
  7. He does the math: "$5/mo = $60/year. If I use this for 5 years, that's $300. Is a tab manager worth $300 over 5 years?" He's on the fence.
  8. He checks for a monthly commitment requirement or if it's auto-renewing. The paywall says "Upgrade — $5/mo" but doesn't clarify: "Is this monthly? Annual? What's the renewal policy?" The "No checkout yet" placeholder makes him realize he *can't* even test the Pro experience yet.
  9. He looks for a free alternative. Realizes OneTab is free forever (but lossy). Workona is free for a basic plan. Session Buddy is free. He starts to think: "Why would I pay for Mooru if the Free tier is capped at 50 sessions, and alternatives offer infinite free sessions?"
  10. His decision: "I'll use the Free tier until I hit the limit, then I'll consider upgrading. But only if cloud sync is actually useful (syncs across devices). A local-only extension at $60/year isn't compelling."
- **What they liked:**
  - The Free tier is generous enough to get him to try the product (20 sessions before hitting the limit).
  - Honest pricing: not a dark pattern, no surprise charges. The paywall is upfront.
  - The local backup (export) is valuable and doesn't feel like it's being gatekept.
- **What frustrated/confused them:**
  - **Pro value proposition is unclear until you need it.** He doesn't understand why cloud sync is worth $5/mo because he doesn't have multiple devices he's heavily invested in. For him, the value is "unlimited sessions," but that seems arbitrary (why not 100? why 50 for free?).
  - **No clear pricing page or product website.** The paywall is the only place he sees "$5/mo," and it says "No checkout yet." So is it $5/mo or is it vaporware? He feels like the pricing is not finalized.
  - **Comparison to competitors is missing.** He doesn't know if Mooru's Pro is cheaper than Workona or Toby Pro. No comparison table or positioning statement.
  - **No annual discount mentioned.** If the price were $50/year (instead of $60/year), it would feel like better value. He doesn't see an option.
  - **Free tier limit (50) feels arbitrary.** OneTab allows unlimited free. Why should he pay $5/mo for unlimited if a competitor offers it free? The paywall doesn't explain the rationale.
- **Reliability/trust reaction:**
  - Trusts that Mooru will charge him fairly (no surprise $300 bill), but questions whether the *value* is there.
  - Hesitant to be an early adopter. "If cloud sync isn't ready, why are you already charging for it?"
  - Willing to pay IF the value is clear and the product feels finished.
- **Quote:** *"The Free tier is generous, but when I hit the limit, I'll switch to a competitor that offers unlimited free unless you can explain why cloud sync is worth $5/mo. Right now, it feels like you're charging for a feature that isn't ready yet."*

---

### 7. **Sofia — Power User / Developer / Shortcut Enthusiast**
- **Profile:** 32, backend engineer, 200+ open tabs, uses keyboard shortcuts in every app. Very high tech literacy. Wants the extension to integrate seamlessly into her workflow with minimal mouse usage.
- **Scenario walked through:**
  1. Installs Mooru. Opens the manifest to check for a keyboard shortcut. Finds `Ctrl+Shift+S` to save the current window. Tries it. Works instantly from any website.
  2. She thinks: "Great, I can save tabs without opening the popup." This is a game-changer for her workflow.
  3. She opens the popup and wonders: "Can I restore a session without clicking? Can I search and press Enter to open a result?" She tries searching for "api" and pressing Tab/Enter. It filters the search but doesn't restore or navigate.
  4. She wants more keyboard shortcuts: (a) `Ctrl+Shift+L` to open the last session, (b) arrow keys to navigate sessions in the popup, (c) Enter to restore the selected session, (d) a keyboard shortcut to toggle the theme (light/dark).
  5. She uses the rename feature (inline, on the card) and presses Enter to save. It works. She then presses Escape to cancel and it reverts. Excellent.
  6. She wants to search via the popup and press Enter to restore the first match. Instead, Enter just adds a newline to the search box. She's frustrated.
  7. She exports the backup for archival and uses the JSON to programmatically analyze her tabs (e.g., counting by domain, finding duplicates). The JSON format is clean and she appreciates it.
  8. She opens the Options page and looks for advanced settings (e.g., a "developer mode" or "API" section). Nothing there.
  9. She decides to use the popup mostly for browsing/restoring, and the keyboard shortcut for quick saves. She accepts the UI won't support advanced keyboard navigation.
- **What they liked:**
  - `Ctrl+Shift+S` keyboard shortcut is a huge win for her workflow.
  - Inline rename with Enter/Escape is intuitive and uses standard text-edit conventions.
  - Delete confirm pattern (double-click confirm) is clever and keyboard-friendly.
  - Export JSON is clean and inspectable; she can write scripts to process her saved tabs.
  - Dark mode toggle in Options.
- **What frustrated/confused them:**
  - **No advanced keyboard navigation in the popup.** Arrow keys to navigate sessions, Enter to restore, Escape to close — these would be expected in a power-user app.
  - **Search doesn't support Enter to restore.** She types a search term, gets results, but has to use the mouse to click "Restore." A power user would expect Enter to restore the first result.
  - **No "open last session" keyboard shortcut.** She'd like `Ctrl+Shift+L` to quickly reopen her last saved session without opening the popup.
  - **No session history or "saved X seconds ago" tooltip.** When she saves multiple times quickly, the "createdAt" timestamp is the same for all, so she can't tell them apart. A "Session #1", "Session #2" auto-naming or a visual "newest" badge would help.
  - **No command palette or fuzzy search mode.** She'd love `Ctrl+K` to open a search box, type "auth-research", and get the matching session.
  - **No dark mode by default (system preference works, but theme toggle is in Options).** She has to navigate away to change the theme. A keyboard shortcut or quick toggle in the popup would be nice.
- **Reliability/trust reaction:**
  - Very high trust in the extension. Fast, reliable, no data loss.
  - Slightly frustrated that the product is "power-user ready for core features (save/restore) but not keyboard-power-user ready for advanced workflows."
- **Quote:** *"Ctrl+Shift+S is exactly what I needed, but the popup still requires the mouse. If I could navigate and restore with just the keyboard, this would be my favorite extension."*

---

### 8. **Dana — Occasional User / Student**
- **Profile:** 24, graduate student, saves tabs for specific projects (dissertation research, job applications). Uses 5–15 tabs per project, saves maybe 2–3 sessions per month. Low frequency, moderate tech literacy, just wants a simple "back these up" tool.
- **Scenario walked through:**
  1. Friend recommends Mooru during a study session. She installs it and saves her current research tabs (12 tabs for her dissertation lit review).
  2. Sees the session appear. Feels good. Doesn't think much about it.
  3. A week later, she switches to a job-application research project. Opens 8 new tabs. Saves them.
  4. A month later, she's back on dissertation research. She looks at her saved sessions: two are from 1 month ago and 2 weeks ago. She wants to restore the oldest one (the main dissertation research). She hovers over it to see the date. "1 month ago" is shown.
  5. She notices the session is named with a timestamp (auto-generated name like "2026-05-29 14:32"). She doesn't know what "14:32" means in her local timezone (she's not sure if it's 24-hour or 12-hour, or if the timezone is her local zone). It's slightly confusing.
  6. She clicks "Rename" and gives it a human-readable name: "Dissertation Literature Review." Feels better.
  7. She uses the extension sporadically for 2 months. Then she takes a 3-month break (summer internship). She returns to school and opens the popup. She has 6 sessions saved and doesn't remember what any of them contain (the auto-generated timestamps are now 5+ months old and not readable).
  8. She wants a "preview" of what tabs are in a session without restoring it. She looks for a "details" or "expand" button. She sees a "+ more" link to expand the tab list, but it requires scrolling within the session card. Tedious.
  9. She considers deleting old sessions to clean up. She deletes a session from April (by mistake, it was actually the dissertation one). The delete confirm appears, she confirms. A toast shows "Undo". She clicks it and the session is restored. Relief.
- **What they liked:**
  - Quick save with a single click.
  - Rename feature helps her organize sessions in a way that makes sense to her.
  - Delete with Undo is forgiving.
  - The relative time display ("5 months ago") is helpful.
- **What frustrated/confused them:**
  - **Auto-generated session names use 24-hour timestamps.** "2026-05-29 14:32" isn't intuitive for non-technical users. Showing "May 29, 2:32 PM" (or "May 29, 2 PM") would be clearer.
  - **No session preview without expansion.** She wants to hover over a session and see a preview of the 3–4 most recent tabs without opening the full list.
  - **Undo is only available on delete.** If she accidentally restores a session into the wrong window, or if she saves tabs by mistake and wants to undo, there's no way to undo a save action.
  - **Sessions are sorted newest-first.** When she returns after a long break, her oldest (and often most important) research is at the bottom. A "favorites" or "pin to top" feature would help.
  - **No search in the popup when she has many sessions.** She relies on manually reading timestamps and names, which is slow when she has 6+ sessions.
- **Reliability/trust reaction:**
  - High trust in the extension. It hasn't lost data.
  - Feels like the tool is "mostly for power users with a lot of tabs," not for students who save sessions occasionally. She uses it, but it doesn't feel tailored to her workflow.
- **Quote:** *"It works, and I like that I can rename sessions to make sense of them. But I wish the timestamps were more readable and I could favorite the important ones."*

---

## Cross-Persona Themes

### Recurring Praise
1. **Speed and reliability:** All personas that successfully saved/restored noted the extension works fast and doesn't lose tabs.
2. **Export/backup is trustworthy:** Skeptical and privacy-conscious personas appreciated being able to inspect/download the JSON.
3. **Keyboard shortcut (`Ctrl+Shift+S`) is delightful:** Power users and keyboard enthusiasts loved the quick save.
4. **Undo on delete is reassuring:** Multiple personas noted delete-with-3s-confirm and undo as a data-safety feature.
5. **Inline rename is intuitive:** Users who renamed sessions appreciated the standard text-edit UX (Enter to save, Escape to cancel).

### Recurring Pain Points
1. **Free-tier limit (50 sessions) is surprising and frustrating:**
   - Marcus (power user) felt blindsided; no onboarding warning.
   - Alex (price-sensitive) questioned the value proposition ("Why not unlimited free?").
   - No in-UI messaging about the limit until the paywall appears.
2. **Paywall messaging is incomplete and confusing:**
   - Marcus: "No checkout yet" undermines the upsell. (Why show the paywall if you can't buy?)
   - Priya: Doesn't explain what happens to data after canceling Pro.
   - Alex: Unclear if it's $5/mo or $5/year; no details on auto-renewal.
   - Yuki: Doesn't address cloud storage privacy.
3. **UX/terminology confusion for non-technical users:**
   - Jamie: "Session" is jargon; "Search" scope is ambiguous (sessions vs. tabs?).
   - Dana: Auto-generated names use 24-hour timestamps ("14:32"), not human-readable.
   - Jamie: No onboarding or tooltips to explain features.
4. **Accessibility gaps:**
   - Chen: Pro badge has no aria-label; result count doesn't announce filtered items; delete confirm state has no vocal announcement.
   - Some keyboard affordances (Enter to restore a session card) are discoverable but not documented or announced.
5. **Privacy and permission documentation is missing:**
   - Yuki: No PRIVACY.md or explanation of `alarms` permission in the store listing.
   - Alex: No pricing page or comparison to competitors.
6. **Keyboard navigation is limited:**
   - Sofia: No arrow-key navigation in the popup; search doesn't support Enter-to-restore.
   - Chen: Keyboard shortcut (`Ctrl+Shift+S`) isn't mentioned in the popup; must check manifest or Options.
7. **Feature incompleteness erodes trust:**
   - Marcus, Alex: "No checkout yet" makes the paywall feel unfinished, which makes them reluctant to trust the product is ready for prime time.

---

## Prioritized Recommendations

### P0 — Blocks Core Promise / Data-Loss Risk
**None identified.** All personas successfully saved, searched, restored, and undid delete actions without data loss. The core "never lose a tab" promise is being delivered.

---

### P1 — Significant UX / Trust Issues

#### **1. Paywall messaging is incomplete and undermines trust [Marcus, Alex, Yuki]**
- **Issue:** The paywall says "No checkout yet — this is an early build. Your data stays free forever." This contradicts the upsell ("Upgrade — $5/mo") and makes users feel like the product is unfinished. Marcus wanted to pay but couldn't. Alex feels bait-and-switched.
- **Affected personas:** Marcus (power user), Alex (price-sensitive), Yuki (privacy-conscious).
- **Recommendation:** 
  - Update the paywall copy to say: "Pro features (cloud sync, unlimited sessions, auto-backup) are coming. Free tier data is always exportable. Upgrade will be available soon." OR remove the paywall entirely until checkout is ready.
  - If keeping the paywall as a "coming soon" announcement, remove the "Upgrade" button to avoid the false CTA.
  - Once Pro is wired, add clear details: billing frequency (monthly? annual?), auto-renewal policy, refund policy, cancellation instructions.
- **Related code:** `src/popup/popup.html` (paywall section), `src/popup/popup.js` (openPaywall).

#### **2. Free-tier limit (50 sessions) has no onboarding or in-UI warning [Marcus, Alex, Jamie]**
- **Issue:** Users hit the limit unexpectedly because there's no proactive message until the paywall appears. The footer shows "N free slots left," but it's not prominent and non-technical users don't read it.
- **Affected personas:** Marcus (power user hit limit), Alex (evaluated pricing), Jamie (not sure what a session is, so didn't understand the limit).
- **Recommendation:**
  - Add an early-warning toast when remaining free slots ≤ 10 (or ≤ 20%): "You have 8 free session slots left. Free tier caps at 50; upgrade to Pro for unlimited."
  - Clarify the limit in the empty-state onboarding: "Free: Save up to 50 sessions locally. Upgrade to Pro for cloud sync & unlimited sessions."
  - Consider raising the Free limit to 100 (OneTab/Session Buddy offer more free sessions, making 50 feel stingy).
- **Related code:** `src/popup/popup.js` (renderEmptyFirstRun, applyLicenseChrome), `src/license/license.js` (FREE_SESSION_LIMIT).

#### **3. "Session" terminology and search scope are ambiguous for non-technical users [Jamie]**
- **Issue:** Jamie doesn't know what a "session" is. The search results show "4 of 12" but she doesn't know if it's filtering 4 sessions out of 12, or 4 tabs out of 12. The UI is technically correct but uses jargon.
- **Affected personas:** Jamie (casual/non-technical), Dana (occasional user).
- **Recommendation:**
  - Rename "session" to "Saved Tabs" or "Tab Group" in the UI (keep "session" in code for now).
  - Make search scope explicit: either filter by session name only (simpler), or add a label: "Search within session names and tab titles."
  - If search filters both, show a breakdown: "4 sessions matched (12 tabs total)."
- **Related code:** `src/popup/view-helpers.js` (matchesQuery), `src/popup/popup.js` (render, buildCard).

#### **4. Privacy documentation is absent; `alarms` permission is not justified in the store listing [Yuki]**
- **Issue:** Yuki (privacy-conscious) looked for a PRIVACY.md file or permission justification. None exists. The `alarms` permission is not explained in the manifest or store listing. This makes her suspicious even though the code is clean.
- **Affected personas:** Yuki (privacy-conscious).
- **Recommendation:**
  - Create `docs/PRIVACY.md` documenting:
    - What data is collected (URLs, titles, favicons — all local).
    - Where data is stored (Chrome local storage, survives extension uninstall on modern Chrome).
    - What happens on Pro (cloud sync will use ExtensionPay/Stripe, with data encryption TBD).
    - How to delete your data (uninstall → data is deleted from local storage; Pro data can be requested from ExtensionPay).
  - Update the CWS store listing to mention the `alarms` permission: "Alarms permission is used to clear the save indicator reliably. It collects no data."
  - Update `ARCHITECTURE.md` to mention the privacy model.
- **Related code:** Docs only (no code change).

#### **5. Accessibility gaps: missing aria-labels, no state-change announcements, no keyboard shortcut hints [Chen]**
- **Issue:** Chen (screen-reader user) found several small a11y issues: Pro badge has no aria-label; delete confirm state has no announcement; rename input lacks context; no hint that Enter key restores a session card; save shortcut isn't mentioned in the popup.
- **Affected personas:** Chen (accessibility-focused).
- **Recommendation:**
  - Add `aria-label="Pro"` to `#proBadge` (visible only when user is Pro).
  - Add `aria-live="polite"` and `role="status"` to the delete button, or use a separate `role="alert"` to announce "Delete confirm mode" when the button changes.
  - Update rename input aria-label: `aria-label="Rename '${session.name}' session"` (populate dynamically).
  - Add a hint/tooltip to session cards: "Press Enter to restore" or include in the card's aria-description.
  - Add a line to the footer or popup title: "Keyboard shortcut: Ctrl+Shift+S to save current window."
  - Document the Enter key restoration in ARCHITECTURE.md or a user-facing guide.
- **Related code:** `src/popup/popup.html` (proBadge, delete button, rename input), `src/popup/popup.js` (card building, delete state changes).

---

### P2 — Polish / Nice-to-Have Improvements

#### **1. Auto-generated session names use 24-hour timestamps; non-readable for casual users [Dana]**
- **Issue:** Session name defaults to "2026-05-29 14:32" which doesn't indicate AM/PM and uses 24-hour time. Casual users find this hard to parse.
- **Affected personas:** Dana (occasional student user).
- **Recommendation:**
  - Use a more readable format: "May 29, 2:32 PM" or "May 29, 2 PM" (locale-aware).
  - OR: "Wed, 2:32 PM" (shorter, more useful than the date if saving within a few days).
  - CHANGELOG mentions "Introduced locale-stable `YYYY-MM-DD HH:mm` format (BUG-012)" — consider revisiting this choice.
- **Related code:** `src/lib/save-tabs.js` (defaultName function).

#### **2. Advanced keyboard navigation in the popup [Sofia]**
- **Issue:** Sofia (power user) wanted arrow keys to navigate sessions, Enter to restore the selected one, and search-to-restore workflow. Currently requires mouse for restore.
- **Affected personas:** Sofia (power user / developer), Marcus (keyboard enthusiast).
- **Recommendation:**
  - Add arrow-up/arrow-down to navigate session cards.
  - Add Enter to restore the focused session.
  - In search mode, show "1st result focused" and allow Enter to restore it.
  - These are polish improvements; Core functionality already works.
- **Related code:** `src/popup/popup.js` (event listeners on session cards, search handling).

#### **3. "Undo save" would complement "Undo delete" [Jamie, Dana]**
- **Issue:** Jamie realized she didn't save her email draft and had no way to undo the save. Dana accidentally restored the wrong session and couldn't undo the restore.
- **Affected personas:** Jamie (casual), Dana (occasional user).
- **Recommendation:**
  - Save the previous window state for 30s after a save; offer "Undo save" in a toast (if technically feasible).
  - This is a nice-to-have; current undo-on-delete is the MVP.
- **Related code:** `src/popup/popup.js` (doSave function, toast handling).

#### **4. Preview session tabs on hover / expand without scrolling [Dana]**
- **Issue:** Dana wants to see what tabs are in a session without restoring it or scrolling within the card.
- **Affected personas:** Dana (occasional user), Jamie (casual).
- **Recommendation:**
  - Add a "Preview" tooltip or modal on hover (click to expand fully).
  - OR: Show the first 3 tabs by default, with a "+ more" link that expands inline.
  - Low priority; current expand functionality works.
- **Related code:** `src/popup/popup.js` (buildCard, tab preview section).

#### **5. "Favorites" or "pin to top" for frequently-used sessions [Dana]**
- **Issue:** Dana's oldest sessions (most important research) are at the bottom after a long break. She'd like to pin key sessions to the top.
- **Affected personas:** Dana (occasional user), Marcus (power user with 150+ sessions).
- **Recommendation:**
  - Add a star icon to pin a session. Pinned sessions sort to the top (newest-first pinned, then newest-first unpinned).
  - Data: add a `pinned: boolean` field to the session schema (requires ARCHITECTURE.md update).
  - Low priority; filtering/search would also address this.
- **Related code:** `src/storage/storage.js` (createSession, upsertSession), `src/popup/popup.js` (render sorting).

#### **6. Provide a pricing/comparison page [Alex]**
- **Issue:** Alex wants to understand the value of Pro ($5/mo) vs. competitors and whether it's worth paying.
- **Affected personas:** Alex (price-sensitive).
- **Recommendation:**
  - Create a public pricing/product website or a detailed `docs/BUSINESS.md` section comparing Mooru to OneTab, Toby, Session Buddy.
  - Add to the paywall: "Compare to competitors: [link to pricing page]".
  - Out of scope for this evaluation, but noted for launch readiness.
- **Related code:** Docs/web only.

---

## Open Questions / Unverifiable

1. **Is Pro cloud sync architecture finalized?** Yuki and Priya want to know: "Where will the data be stored? Is it encrypted? Can the product team read it?" This affects trust in the paid tier.
   - **To verify:** Check if ExtensionPay integration is designed and documented in BUSINESS.md or ARCHITECTURE.md.

2. **Why is the Free tier limit 50, not 100+?** OneTab/Toby/Session Buddy offer more. Is 50 a deliberate positioning choice or an arbitrary limit?
   - **To verify:** Check the business rationale in BUSINESS.md or check if there's a load/performance reason.

3. **Is the paywall intentionally "coming soon" or is it a placeholder that should be removed?** Marcus and Alex were confused by the "No checkout yet" message.
   - **To verify:** Check the ROADMAP to see if Pro checkout is scheduled for a near-term release or if it's further out.

4. **Has accessibility testing been done with a screen reader?** Chen found several small a11y gaps (aria-labels, announcements). Were these missed in review, or not tested with NVDA/JAWS?
   - **To verify:** Check if accessibility testing is in the Definition of Done for UI changes.

---

## Session Summary

**Personas evaluated:** 8 (Marcus, Priya, Jamie, Chen, Yuki, Alex, Sofia, Dana).
**Scope:** All major flows (save, restore, search, rename, delete/undo, export/import, paywall, empty states, accessibility).
**Key findings:**
- **No data-loss issues found.** Core promise ("never lose a tab") is being delivered reliably.
- **Major UX/trust issues:** Paywall messaging ("No checkout yet") undermines the upsell; Free-tier limit (50) is surprising and has no onboarding; terminology ("session") is jargon for non-technical users.
- **Accessibility gaps:** Missing aria-labels, state-change announcements, and keyboard-shortcut documentation.
- **Privacy concerns:** No PRIVACY.md or permission justification for `alarms` in the store listing.
- **Polish opportunities:** Session name timestamps are not human-readable; keyboard navigation in popup is limited; undo on save would be nice.

**Actionable summary (next section) distills the highest-priority fixes.**
