import { Link } from '@inertiajs/react';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumbs({ items = [] }) {
    return (
        <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-muted">
                <li>
                    <Link href="/" className="inline-flex items-center gap-1 hover:text-primary">
                        <Home size={14} /> Home
                    </Link>
                </li>
                {items.map((item) => (
                    <li key={item.label} className="flex items-center gap-2">
                        <ChevronRight size={14} className="text-muted/60" />
                        {item.href ? (
                            <Link href={item.href} className="hover:text-primary">
                                {item.label}
                            </Link>
                        ) : (
                            <span className="font-medium text-content">{item.label}</span>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
}
