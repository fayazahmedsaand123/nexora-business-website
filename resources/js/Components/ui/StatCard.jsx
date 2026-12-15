export default function StatCard({ icon: Icon, label, value, hint, accent = false }) {
    return (
        <div className="card p-6">
            <div className="flex items-start justify-between">
                <span
                    className={`grid h-11 w-11 place-items-center rounded-xl ${
                        accent
                            ? 'bg-accent/15 text-accent-dark dark:text-accent'
                            : 'bg-lightblue text-primary dark:bg-primary/15 dark:text-primary-light'
                    }`}
                >
                    {Icon && <Icon size={20} />}
                </span>
                <span className="font-display text-3xl font-extrabold tabular-nums">{value}</span>
            </div>
            <p className="mt-4 text-sm font-medium text-muted">{label}</p>
            {hint && <p className="mt-1 text-xs text-muted/80">{hint}</p>}
        </div>
    );
}
