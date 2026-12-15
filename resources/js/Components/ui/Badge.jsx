const variants = {
    primary: 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary-light',
    success: 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300',
    warning: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    danger: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
    neutral: 'bg-surface-2 text-muted',
    accent: 'bg-accent/15 text-accent-dark dark:text-accent',
};

export default function Badge({ variant = 'neutral', className = '', children }) {
    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${variants[variant] ?? variants.neutral} ${className}`}
        >
            {children}
        </span>
    );
}
