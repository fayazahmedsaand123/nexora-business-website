import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../Providers/ThemeProvider';

export default function ThemeToggle({ className = '' }) {
    const { isDark, toggle } = useTheme();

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
