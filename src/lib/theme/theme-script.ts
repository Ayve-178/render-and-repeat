/**
 * Runs synchronously in <head> before first paint to prevent a theme flash
 * (FOUC). It reads the saved preference (or the OS setting as a fallback) and
 * sets the `.dark` class on <html> before React renders, so SSR output and the
 * pre-hydration DOM already match the user's chosen theme.
 *
 * Injected as a raw string via dangerouslySetInnerHTML in the root layout.
 */
export const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem('theme');
    // Dark is the default "cockpit" experience; only go light if chosen.
    var isDark = stored ? stored === 'dark' : true;
    document.documentElement.classList.toggle('dark', isDark);
  } catch (e) {
    document.documentElement.classList.add('dark');
  }
})();
`;
