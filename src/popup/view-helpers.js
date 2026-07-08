// Pure, DOM-free helpers for the popup. Kept separate so they can be unit-tested
// under Node and reused by the options page.

// Case-insensitive search over a session's name, tab titles and urls.
export function matchesQuery(session, q) {
  if (!q) return true;
  q = q.toLowerCase();
  if ((session.name || '').toLowerCase().includes(q)) return true;
  return (session.tabs || []).some(
    (t) =>
      (t.title || '').toLowerCase().includes(q) ||
      (t.url || '').toLowerCase().includes(q)
  );
}

// Default session name from a timestamp (injectable for testing). Uses a fixed
// local YYYY-MM-DD HH:mm format so names are readable, sortable, and consistent
// across machines/locales (en-CA = ISO-style local date; en-GB = 24h local time).
export function defaultName(now = Date.now()) {
  const d = new Date(now);
  const date = d.toLocaleDateString('en-CA'); // YYYY-MM-DD
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); // HH:mm
  return `Session ${date} ${time}`;
}

// Compact, human relative time ("just now", "5m ago", "3d ago").
export function relativeTime(then, now = Date.now()) {
  const s = Math.max(0, Math.floor((now - then) / 1000));
  if (s < 45) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  const w = Math.floor(d / 7);
  if (w < 5) return `${w}w ago`;
  return new Date(then).toLocaleDateString();
}

// Schemes we never save: browser-internal pages, and transient/local schemes
// that cannot be reliably restored in a fresh window. file:// needs a special
// extension permission (off by default); data:/blob: are session-bound; about:
// and devtools:// are internal; javascript: is not a navigable url. Saving any
// of these would create dead links — silently breaking "never lose a tab".
const SKIP_PREFIXES = [
  'chrome://',
  'edge://',
  'about:',
  'chrome-extension://',
  'devtools://',
  'file://',
  'data:',
  'blob:',
  'javascript:',
];

// A tab is savable if it has a real, restorable http(s) url.
export function isSavable(tab) {
  return !!tab.url && !SKIP_PREFIXES.some((p) => tab.url.startsWith(p));
}

export function escapeHtml(str = '') {
  return String(str).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );
}

// A single letter for the favicon fallback glyph. Prefer the title's first
// letter; otherwise derive it from the url's hostname (so https://x.com → "X",
// not "H" from "https"). Falls back to "?" for titleless, unparseable urls.
export function faviconFallback(tab) {
  const title = (tab.title || '').trim();
  if (title) return title[0].toUpperCase();
  if (tab.url) {
    try {
      const host = new URL(tab.url).hostname.replace(/^www\./, '');
      if (host) return host[0].toUpperCase();
    } catch {
      /* invalid url — fall through to '?' */
    }
  }
  return '?';
}

// Turn a Chrome accelerator string ("Ctrl+Shift+S", "Command+Shift+S") into a
// compact, platform-correct label: the verbose form on Windows/Linux, and the
// Mac symbol form ("⌘⇧S") when `mac` is true. Returns '' for an empty input so
// callers can hide the hint instead of rendering a stray key.
export function formatShortcut(accel, mac) {
  if (!accel) return '';
  const parts = accel.split('+');
  if (!mac) return parts.join('+');
  const sym = {
    Command: '⌘', Cmd: '⌘', Ctrl: '⌃', Control: '⌃', MacCtrl: '⌃',
    Shift: '⇧', Alt: '⌥', Option: '⌥',
  };
  return parts.map((k) => sym[k] || k).join('');
}
