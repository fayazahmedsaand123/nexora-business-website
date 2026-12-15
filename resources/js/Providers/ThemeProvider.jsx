import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { applyTheme, getStoredTheme, resolveTheme, setTheme as persistTheme } from '../lib/theme';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
    const [theme, setThemeState] = useState(() => resolveTheme());

    useEffect(() => {
        applyTheme(theme);
    }, []);

    useEffect(() => {
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const handler = (event) => {
            if (getStoredTheme()) return;
            const next = event.matches ? 'dark' : 'light';
            setThemeState(next);
            applyTheme(next);
        };

        media.addEventListener('change', handler);
        return () => media.removeEventListener('change', handler);
    }, []);

    const setTheme = useCallback((next) => {
        persistTheme(next);
        setThemeState(next);
    }, []);

    const toggle = useCallback(() => {
        setThemeState((prev) => {
            const next = prev === 'dark' ? 'light' : 'dark';
            persistTheme(next);
            return next;
        });
    }, []);

    return (
        <ThemeContext.Provider value={{ theme, isDark: theme === 'dark', setTheme, toggle }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }

    return context;
}
