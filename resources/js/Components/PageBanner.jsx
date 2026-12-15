import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';

export default function PageBanner({ title, subtitle, breadcrumbs = [] }) {
    return (
        <section className="relative overflow-hidden bg-gradient-to-br from-navy via-navy to-primary/80">
            <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-primary/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-secondary/20 blur-3xl" />
            <div className="container-page relative py-16 sm:py-20">
                <nav className="flex flex-wrap items-center gap-1 text-sm text-white/60" aria-label="Breadcrumb">
                    <Link href="/" className="hover:text-white">
                        Home
                    </Link>
                    {breadcrumbs.map((crumb, i) => (
                        <span key={i} className="flex items-center gap-1">
                            <ChevronRight size={14} />
                            {crumb.href ? (
                                <Link href={crumb.href} className="hover:text-white">
                                    {crumb.label}
                                </Link>
                            ) : (
                                <span className="text-white">{crumb.label}</span>
                            )}
                        </span>
                    ))}
                </nav>
                <h1 className="mt-4 font-display text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl">
                    {title}
                </h1>
                {subtitle && <p className="mt-4 max-w-2xl text-white/75">{subtitle}</p>}
            </div>
        </section>
    );
}
