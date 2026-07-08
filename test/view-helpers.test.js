import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  matchesQuery, relativeTime, isSavable, escapeHtml, faviconFallback, formatShortcut,
} from '../src/popup/view-helpers.js';

const session = {
  name: 'Research',
  tabs: [
    { url: 'https://developer.mozilla.org', title: 'MDN Web Docs' },
    { url: 'https://news.ycombinator.com', title: 'Hacker News' },
  ],
};

test('matchesQuery: empty query matches all', () => {
  assert.equal(matchesQuery(session, ''), true);
});
test('matchesQuery: matches session name (case-insensitive)', () => {
  assert.equal(matchesQuery(session, 'reSEArch'), true);
});
test('matchesQuery: matches tab title and url', () => {
  assert.equal(matchesQuery(session, 'hacker'), true);
  assert.equal(matchesQuery(session, 'mozilla.org'), true);
});
test('matchesQuery: no match returns false', () => {
  assert.equal(matchesQuery(session, 'zzz-nope'), false);
});
test('matchesQuery: tolerant of missing fields', () => {
  assert.equal(matchesQuery({ name: undefined, tabs: undefined }, 'x'), false);
});

test('relativeTime: buckets', () => {
  const now = 10_000_000_000;
  assert.equal(relativeTime(now, now), 'just now');
  assert.equal(relativeTime(now - 5 * 60_000, now), '5m ago');
  assert.equal(relativeTime(now - 3 * 3600_000, now), '3h ago');
  assert.equal(relativeTime(now - 2 * 86_400_000, now), '2d ago');
  assert.equal(relativeTime(now - 3 * 7 * 86_400_000, now), '3w ago');
});

test('isSavable: filters internal pages, keeps http(s)', () => {
  assert.equal(isSavable({ url: 'https://example.com' }), true);
  assert.equal(isSavable({ url: 'chrome://extensions' }), false);
  assert.equal(isSavable({ url: 'about:blank' }), false);
  assert.equal(isSavable({ url: 'chrome-extension://abc/popup.html' }), false);
  // Transient / local schemes that cannot be reliably restored are skipped too.
  assert.equal(isSavable({ url: 'file:///home/user/doc.html' }), false);
  assert.equal(isSavable({ url: 'data:text/html,<h1>x</h1>' }), false);
  assert.equal(isSavable({ url: 'blob:https://x.com/uuid' }), false);
  assert.equal(isSavable({ url: 'javascript:void(0)' }), false);
  assert.equal(isSavable({ url: '' }), false);
  assert.equal(isSavable({}), false);
});

test('escapeHtml: neutralises markup', () => {
  assert.equal(escapeHtml('<img src=x onerror="alert(1)">'),
    '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(escapeHtml("a&b'c"), 'a&amp;b&#39;c');
});

test('faviconFallback: first letter, uppercased', () => {
  assert.equal(faviconFallback({ title: 'github' }), 'G');
  // No title -> derive from hostname (not the url scheme). https://x.com -> 'X'.
  assert.equal(faviconFallback({ url: 'https://x.com' }), 'X');
  assert.equal(faviconFallback({ url: 'https://www.github.com' }), 'G'); // strips www.
  assert.equal(faviconFallback({ url: 'not a url' }), '?'); // unparseable -> '?'
  assert.equal(faviconFallback({}), '?');
});

test('formatShortcut: verbose on Win/Linux, Mac symbols on Mac', () => {
  // Win/Linux: keep the readable accelerator as-is.
  assert.equal(formatShortcut('Ctrl+Shift+S', false), 'Ctrl+Shift+S');
  // Mac: map modifiers to symbols and drop the '+' separators.
  assert.equal(formatShortcut('Command+Shift+S', true), '⌘⇧S');
  assert.equal(formatShortcut('Ctrl+Shift+S', true), '⌃⇧S');
  assert.equal(formatShortcut('Alt+Shift+S', true), '⌥⇧S');
  // Unknown tokens pass through unchanged.
  assert.equal(formatShortcut('Command+S', true), '⌘S');
  // Empty input -> empty string so callers can hide the hint.
  assert.equal(formatShortcut('', true), '');
  assert.equal(formatShortcut(undefined, false), '');
});
