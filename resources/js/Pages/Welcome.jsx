import { Head } from '@inertiajs/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import ThemeToggle from '../Components/ThemeToggle';

const checks = [
    'Laravel 12 + PHP 8.2 backend',
    'Inertia.js + React 19 frontend',
    'Tailwind CSS v4 design tokens',
    'Class-based dark / light themes',
    'MySQL database connected',
];

export default function Welcome({ appName }) {
    return (
        <>
            <Head title="Welcome" />

            <div className="min-h-screen bg-bg text-content">
                <header className="border-b border-line bg-surface/80 backdrop-blur">
                    <div className="container-page flex h-16 items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary font-display text-sm font-extrabold text-white">
                                N
                            </span>
                            <span className="font-display text-lg font-bold tracking-tight">
                                {appName}
                            </span>
                        </div>
                        <ThemeToggle />
                    </div>
                </header>

                <main className="container-page py-16 sm:py-24">
                    <div className="grid items-center gap-12 lg:grid-cols-2">
                        <div>
                            <span className="eyebrow">Phase 1 complete</span>
                            <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight sm:text-5xl">
                                Modern corporate platform{' '}
                                <span className="text-primary">foundation</span> is ready.
                            </h1>
                            <p className="mt-5 max-w-xl text-lg text-muted">
                                The Laravel 12 + React + Inertia + Tailwind stack is
                                configured with a premium design system and full
                                dark / light theming.
                            </p>
                            <div className="mt-8 flex flex-wrap gap-3">
                                <a href="#" className="btn-primary">
                                    Our Services <ArrowRight size={16} />
                                </a>
                                <a href="#" className="btn-outline">
                                    Contact Us
                                </a>
                            </div>
                        </div>

                        <div className="card p-8">
                            <h2 className="text-xl font-bold">Environment verified</h2>
                            <ul className="mt-5 space-y-3">
                                {checks.map((item) => (
                                    <li key={item} className="flex items-start gap-3 text-sm">
                                        <CheckCircle2
                                            size={20}
                                            className="mt-0.5 shrink-0 text-primary"
                                        />
                                        <span className="text-content">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
