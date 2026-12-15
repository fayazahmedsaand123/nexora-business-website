import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { resolveTheme, setTheme } from '../lib/theme';

export default function ThemeToggle({ className = '' }) {
    const [theme, setThemeState] = useState('light');

    useEffect(() => {
        setThemeState(resolveTheme());
    }, []);

    const toggle = () => {
        const next = theme === 'dark' ? 'light' : 'dark';
        setThemeState(next);
        setTheme(next);
    };

    const isDark = theme === 'dark';

    return (
        <button
            type="button"
            onClick={toggle}
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-content transition-colors hover:bg-surface-2 ${className}`}
        >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
    );
}
