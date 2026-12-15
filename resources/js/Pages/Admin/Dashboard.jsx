import { Head, router, usePage } from '@inertiajs/react';
import {
    Briefcase,
    FileText,
    LayoutDashboard,
    LogOut,
    Mail,
    MessageSquareQuote,
    Users,
} from 'lucide-react';
import ThemeToggle from '../../Components/ThemeToggle';

const cards = [
    { key: 'services', label: 'Services', icon: Briefcase },
    { key: 'projects', label: 'Projects', icon: LayoutDashboard },
    { key: 'team', label: 'Team Members', icon: Users },
    { key: 'blogPosts', label: 'Blog Posts', icon: FileText },
    { key: 'enquiries', label: 'Enquiries', icon: Mail },
    { key: 'quotes', label: 'Quote Requests', icon: MessageSquareQuote },
];

export default function Dashboard({ stats }) {
    const { auth, flash } = usePage().props;
    const user = auth?.user;

    const logout = () => router.post('/logout');

    return (
        <>
            <Head title="Admin Dashboard" />

            <div className="min-h-screen bg-bg">
                <header className="border-b border-line bg-surface">
                    <div className="container-page flex h-16 items-center justify-between">
                        <div className="flex items-center gap-3">
                            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary font-display text-sm font-extrabold text-white">
                                N
                            </span>
                            <span className="font-display text-lg font-bold">Dashboard</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="hidden text-sm text-muted sm:block">{user?.name}</span>
                            <ThemeToggle />
                            <button
                                onClick={logout}
                                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-content transition hover:bg-surface-2"
                            >
                                <LogOut size={16} /> <span className="hidden sm:inline">Logout</span>
                            </button>
                        </div>
                    </div>
                </header>

                <main className="container-page py-10">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h1 className="font-display text-3xl font-extrabold">Welcome, {user?.name}</h1>
                            <p className="mt-1 text-muted">
                                You are signed in as{' '}
                                <span className="font-semibold text-primary">
                                    {user?.roles?.join(', ') || 'User'}
                                </span>
                                .
                            </p>
                        </div>
                        <span className="eyebrow">Phase 3 · Security foundation</span>
                    </div>

                    {flash?.success && (
                        <div className="mt-6 rounded-xl border border-green-300/40 bg-green-50 px-4 py-3 text-sm text-green-700 dark:bg-green-500/10 dark:text-green-300">
                            {flash.success}
                        </div>
                    )}

                    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {cards.map(({ key, label, icon: Icon }) => (
                            <div key={key} className="card p-6">
                                <div className="flex items-center justify-between">
                                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-lightblue text-primary dark:bg-primary/15 dark:text-primary-light">
                                        <Icon size={20} />
                                    </span>
                                    <span className="font-display text-3xl font-extrabold">
                                        {stats?.[key] ?? 0}
                                    </span>
                                </div>
                                <p className="mt-4 text-sm font-medium text-muted">{label}</p>
                            </div>
                        ))}
                    </div>

                    <div className="card mt-8 p-6">
                        <h2 className="font-display text-lg font-bold">Access summary</h2>
                        <div className="mt-4 flex flex-wrap gap-2">
                            {(user?.permissions ?? []).slice(0, 12).map((permission) => (
                                <span
                                    key={permission}
                                    className="rounded-full bg-surface-2 px-3 py-1 text-xs font-medium text-muted"
                                >
                                    {permission}
                                </span>
                            ))}
                            {(user?.permissions?.length ?? 0) > 12 && (
                                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                                    +{user.permissions.length - 12} more
                                </span>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
