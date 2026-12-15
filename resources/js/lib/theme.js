export const THEME_KEY = 'theme';

export function getStoredTheme() {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(THEME_KEY);
}

export function getSystemTheme() {
    if (typeof window === 'undefined') return 'light';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function resolveTheme() {
    return getStoredTheme() || getSystemTheme();
}

export function applyTheme(theme) {
    if (typeof document === 'undefined') return;
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
}

export function setTheme(theme) {
    try {
        window.localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
        /* ignore storage errors */
    }
    applyTheme(theme);
}
