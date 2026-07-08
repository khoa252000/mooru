// Theme application shared by popup and options page.
// 'system' lets prefers-color-scheme decide; 'light'/'dark' force a theme via a
// data-theme attribute that the stylesheets read. UI-only — never touches data.

export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light' || theme === 'dark') {
    root.setAttribute('data-theme', theme);
  } else {
    root.removeAttribute('data-theme'); // 'system'
  }
}
