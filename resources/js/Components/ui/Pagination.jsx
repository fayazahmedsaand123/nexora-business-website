import { Link } from '@inertiajs/react';

function cleanLabel(label) {
    const text = label.replace(/&laquo;|&raquo;/g, '').trim();
    if (/previous/i.test(text)) return 'Prev';
    if (/next/i.test(text)) return 'Next';
    return text;
}

export default function Pagination({ links = [], meta }) {
    if (!links.length) return null;

    return (
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            {meta && (
                <p className="text-sm text-muted">
                    Showing <span className="font-semibold text-content">{meta.from ?? 0}</span>–
                    <span className="font-semibold text-content">{meta.to ?? 0}</span> of{' '}
                    <span className="font-semibold text-content">{meta.total ?? 0}</span>
                </p>
            )}

            <nav className="flex flex-wrap items-center gap-1" aria-label="Pagination">
                {links.map((link, index) => {
                    const label = cleanLabel(link.label);
                    const base =
                        'inline-flex min-w-9 items-center justify-center rounded-lg px-3 py-1.5 text-sm font-medium transition';

                    if (!link.url) {
                        return (
                            <span key={index} className={`${base} cursor-not-allowed text-muted/40`}>
                                {label}
                            </span>
                        );
                    }

                    if (link.active) {
                        return (
                            <span
                                key={index}
                                className={`${base} bg-primary text-white`}
                                aria-current="page"
                            >
                                {label}
                            </span>
                        );
                    }

                    return (
                        <Link
                            key={index}
                            href={link.url}
                            preserveScroll
                            className={`${base} text-content hover:bg-surface-2`}
                        >
                            {label}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}
