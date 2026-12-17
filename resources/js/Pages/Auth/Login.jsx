import { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react';
import ThemeToggle from '../../Components/ThemeToggle';

const highlights = [
    'Secure, role-based access control',
    'Manage content, projects and clients',
    'Real-time business analytics',
];

export default function Login() {
    const { flash, demoAccounts = [] } = usePage().props;
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/login', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Sign In" />

            <div className="min-h-screen bg-bg lg:grid lg:grid-cols-2">
                {/* Brand panel */}
                <aside className="relative hidden overflow-hidden bg-navy p-12 text-white lg:flex lg:flex-col lg:justify-between">
                    <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-secondary/20 blur-3xl" />

                    <Link href="/" className="relative flex items-center gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary font-display text-base font-extrabold">
                            N
                        </span>
                        <span className="font-display text-xl font-bold">Nexora Business</span>
                    </Link>

                    <div className="relative">
                        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider">
                            <ShieldCheck size={14} /> Admin Portal
                        </span>
                        <h1 className="mt-6 font-display text-4xl font-extrabold leading-tight">
                            Welcome back to your
                            <br /> management console.
                        </h1>
                        <ul className="mt-8 space-y-3 text-white/80">
                            {highlights.map((item) => (
                                <li key={item} className="flex items-center gap-3">
                                    <CheckCircle2 size={18} className="text-accent" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <p className="relative text-sm text-white/50">
                        &copy; {new Date().getFullYear()} Nexora Business. All rights reserved.
                    </p>
                </aside>

                {/* Form panel */}
                <main className="flex min-h-screen items-center justify-center px-4 py-12 sm:px-6">
                    <div className="w-full max-w-md">
                        <div className="mb-8 flex items-center justify-between lg:justify-end">
                            <Link href="/" className="flex items-center gap-2 lg:hidden">
                                <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary font-display text-sm font-extrabold text-white">
                                    N
                                </span>
                                <span className="font-display text-lg font-bold">Nexora</span>
                            </Link>
                            <ThemeToggle />
                        </div>

                        <h2 className="font-display text-3xl font-extrabold">Sign in</h2>
                        <p className="mt-2 text-sm text-muted">
                            Enter your credentials to access the dashboard.
                        </p>

                        {flash?.error && (
                            <div className="mt-5 rounded-xl border border-red-300/40 bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
                                {flash.error}
                            </div>
                        )}

                        <form onSubmit={submit} className="mt-8 space-y-5">
                            <div>
                                <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">
                                    Email address
                                </label>
                                <div className="relative">
                                    <Mail
                                        size={18}
                                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                                    />
                                    <input
                                        id="email"
                                        type="email"
                                        autoComplete="username"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className="w-full rounded-xl border border-line bg-surface py-3 pl-11 pr-4 text-sm text-content outline-none transition focus:border-primary"
                                        placeholder="you@company.com"
                                        required
                                        autoFocus
                                    />
                                </div>
                                {errors.email && (
                                    <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">
                                    Password
                                </label>
                                <div className="relative">
                                    <Lock
                                        size={18}
                                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                                    />
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete="current-password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        className="w-full rounded-xl border border-line bg-surface py-3 pl-11 pr-12 text-sm text-content outline-none transition focus:border-primary"
                                        placeholder="••••••••"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((v) => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted transition hover:text-primary"
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        title={showPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            <label className="flex items-center gap-2 text-sm text-muted">
                                <input
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="h-4 w-4 rounded border-line text-primary focus:ring-primary"
                                />
                                Remember me
                            </label>

                            <button type="submit" className="btn-primary w-full" disabled={processing}>
                                {processing ? 'Signing in…' : 'Sign in'}
                                {!processing && <ArrowRight size={16} />}
                            </button>
                        </form>

                        {demoAccounts.length > 0 && (
                            <div className="mt-6 rounded-xl border border-line bg-surface-2 p-4">
                                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                                    <KeyRound size={14} /> Demo accounts (development)
                                </p>
                                <div className="mt-3 space-y-2">
                                    {demoAccounts.map((account) => (
                                        <button
                                            key={account.email}
                                            type="button"
                                            onClick={() => {
                                                setData('email', account.email);
                                                setData('password', account.password);
                                            }}
                                            className="flex w-full items-center justify-between gap-3 rounded-lg border border-line bg-surface px-3 py-2 text-left text-xs transition hover:border-primary"
                                        >
                                            <span>
                                                <span className="block font-semibold text-content">{account.role}</span>
                                                <span className="text-muted">{account.email}</span>
                                            </span>
                                            <span className="shrink-0 font-mono text-muted">{account.password}</span>
                                        </button>
                                    ))}
                                </div>
                                <p className="mt-3 text-xs text-muted">Click an account to fill the form.</p>
                            </div>
                        )}

                        <p className="mt-6 text-center text-sm text-muted">
                            <Link href="/" className="font-semibold text-primary hover:underline">
                                &larr; Back to website
                            </Link>
                        </p>
                    </div>
                </main>
            </div>
        </>
    );
}
