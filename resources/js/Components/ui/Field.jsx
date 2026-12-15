export default function Field({ label, htmlFor, error, hint, required, children }) {
    return (
        <div>
            {label && (
                <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-content">
                    {label}
                    {required && <span className="ml-0.5 text-red-500">*</span>}
                </label>
            )}
            {children}
            {hint && !error && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
            {error && <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>
    );
}
