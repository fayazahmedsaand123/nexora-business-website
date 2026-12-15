import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    ChevronDown,
    Clock,
    LogIn,
    Mail,
    MapPin,
    Menu,
    Phone,
    Send,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import SocialIcon from '../Components/SocialIcon';
import ThemeToggle from '../Components/ThemeToggle';
import { applyAjaxErrors, axios } from '../lib/ajax';
import { useToast } from '../Providers/ToastProvider';

const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Services', href: '/services', dropdown: true },
    { label: 'Projects', href: '/projects' },
    { label: 'Our Team', href: '/team' },
    { label: 'Blog', href: '/blog' },
    { label: 'Contact', href: '/contact' },
];

const quickLinks = [
    { label: 'About Us', href: '/about' },
    { label: 'Our Services', href: '/services' },
    { label: 'Our Projects', href: '/projects' },
    { label: 'Our Team', href: '/team' },
    { label: 'Blog', href: '/blog' },
];

const usefulLinks = [
    { label: 'Contact Us', href: '/contact' },
    { label: 'Request a Quote', href: '/quote' },
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms & Conditions', href: '/terms' },
    { label: 'Login', href: '/login' },
];

export default function PublicLayout({ children, services = [], socials = [], settings = {} }) {
    const { appName, auth } = usePage().props;
    const [mobileOpen, setMobileOpen] = useState(false);
    const [mobileServices, setMobileServices] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 10);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        document.body.style.overflow = mobileOpen ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [mobileOpen]);

    const businessName = settings.business_name || appName;
    const phone = settings.phone;
    const email = settings.contact_email;
    const address = settings.address;
    const hours = settings.opening_hours;

    return (
        <div className="flex min-h-screen flex-col bg-bg text-content">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
            >
                Skip to content
            </a>
            <header
                className={`sticky top-0 z-50 border-b transition-all ${
                    scrolled ? 'border-line bg-surface/90 shadow-sm backdrop-blur' : 'border-transparent bg-surface'
                }`}
            >
                <div className="container-page flex h-18 items-center justify-between py-3">
                    <Link href="/" className="flex items-center gap-2.5">
                        {settings.logo ? (
                            <img
                                src={settings.logo}
                                alt={businessName}
                                className="h-10 w-auto max-w-[160px] object-contain"
                            />
                        ) : (
                            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary font-display text-base font-extrabold text-white">
                                {businessName.charAt(0)}
                            </span>
                        )}
                        <span className="font-display text-xl font-bold tracking-tight">{businessName}</span>
                    </Link>

                    <nav className="hidden items-center gap-1 lg:flex">
                        {navLinks.map((link) =>
                            link.dropdown ? (
                                <div key={link.label} className="group relative">
                                    <button className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-content transition hover:text-primary">
                                        {link.label}
                                        <ChevronDown size={14} className="transition group-hover:rotate-180" />
                                    </button>
                                    <div className="invisible absolute left-0 top-full w-64 translate-y-1 rounded-xl border border-line bg-surface p-2 opacity-0 shadow-card transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                                        <Link
                                            href="/services"
                                            className="block rounded-lg px-3 py-2 text-sm font-semibold text-primary hover:bg-surface-2"
                                        >
                                            All Services
                                        </Link>
                                        {services.map((service) => (
                                            <Link
                                                key={service.slug}
                                                href={`/services/${service.slug}`}
                                                className="block rounded-lg px-3 py-2 text-sm text-content hover:bg-surface-2"
                                            >
                                                {service.name}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <Link
                                    key={link.label}
                                    href={link.href}
                                    className="rounded-lg px-3 py-2 text-sm font-medium text-content transition hover:text-primary"
                                >
                                    {link.label}
                                </Link>
                            ),
                        )}
                    </nav>

                    <div className="hidden items-center gap-2 lg:flex">
                        <ThemeToggle />
                        {auth?.user ? (
                            <Link href="/admin" className="btn-outline !px-4 !py-2 text-sm">
                                Dashboard
                            </Link>
                        ) : (
                            <Link href="/login" className="btn-ghost !px-4 !py-2 text-sm">
                                <LogIn size={16} /> Login
                            </Link>
                        )}
                        <Link href="/quote" className="btn-primary !px-5 !py-2.5 text-sm">
                            Get a Quote
                        </Link>
                    </div>

                    <div className="flex items-center gap-2 lg:hidden">
                        <ThemeToggle />
                        <button
                            type="button"
                            onClick={() => setMobileOpen((v) => !v)}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-content"
                            aria-label="Toggle navigation"
                        >
                            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                </div>

                {mobileOpen && (
                    <div className="border-t border-line bg-surface px-4 pb-6 pt-3 lg:hidden">
                        <nav className="flex flex-col">
                            {navLinks.map((link) =>
                                link.dropdown ? (
                                    <div key={link.label}>
                                        <button
                                            onClick={() => setMobileServices((v) => !v)}
                                            className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium"
                                        >
                                            {link.label}
                                            <ChevronDown
                                                size={16}
                                                className={mobileServices ? 'rotate-180' : ''}
                                            />
                                        </button>
                                        {mobileServices && (
                                            <div className="ml-3 border-l border-line pl-3">
                                                <Link
                                                    href="/services"
                                                    className="block rounded-lg px-3 py-2 text-sm font-semibold text-primary"
                                                >
                                                    All Services
                                                </Link>
                                                {services.map((service) => (
                                                    <Link
                                                        key={service.slug}
                                                        href={`/services/${service.slug}`}
                                                        className="block rounded-lg px-3 py-2 text-sm"
                                                    >
                                                        {service.name}
                                                    </Link>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <Link
                                        key={link.label}
                                        href={link.href}
                                        className="rounded-lg px-3 py-2.5 text-sm font-medium"
                                    >
                                        {link.label}
                                    </Link>
                                ),
                            )}
                        </nav>
                        <div className="mt-4 flex flex-col gap-2">
                            <Link href="/login" className="btn-outline w-full">
                                Login
                            </Link>
                            <Link href="/quote" className="btn-primary w-full">
                                Get a Quote
                            </Link>
                        </div>
                    </div>
                )}
            </header>

            <main id="main-content" className="flex-1">{children}</main>

            <footer className="bg-navy text-white/80">
                <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
                    <div className="lg:col-span-1">
                        <div className="flex items-center gap-2.5">
                            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary font-display text-base font-extrabold text-white">
                                {businessName.charAt(0)}
                            </span>
                            <span className="font-display text-xl font-bold text-white">{businessName}</span>
                        </div>
                        <p className="mt-4 text-sm leading-relaxed">
                            {settings.footer_text ||
                                'Building reliable digital foundations for ambitious organisations.'}
                        </p>
                        <div className="mt-5 flex gap-2">
                            {socials.map((social) => {
                                const key = social.icon?.toLowerCase() || social.platform?.toLowerCase();
                                return (
                                    <a
                                        key={social.platform}
                                        href={social.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={social.platform}
                                        className="grid h-9 w-9 place-items-center rounded-full bg-white/10 transition hover:bg-primary"
                                    >
                                        <SocialIcon name={key} size={16} />
                                    </a>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                            Quick Links
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            {quickLinks.map((link) => (
                                <li key={link.label}>
                                    <Link href={link.href} className="transition hover:text-white">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                            Useful Links
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            {usefulLinks.map((link) => (
                                <li key={link.label}>
                                    <Link href={link.href} className="transition hover:text-white">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                            Contact
                        </h3>
                        <ul className="mt-4 space-y-3 text-sm">
                            {address && (
                                <li className="flex gap-2.5">
                                    <MapPin size={16} className="mt-0.5 shrink-0 text-primary-light" />
                                    <span>{address}</span>
                                </li>
                            )}
                            {phone && (
                                <li className="flex gap-2.5">
                                    <Phone size={16} className="mt-0.5 shrink-0 text-primary-light" />
                                    <span>{phone}</span>
                                </li>
                            )}
                            {email && (
                                <li className="flex gap-2.5">
                                    <Mail size={16} className="mt-0.5 shrink-0 text-primary-light" />
                                    <span>{email}</span>
                                </li>
                            )}
                            {hours && (
                                <li className="flex gap-2.5">
                                    <Clock size={16} className="mt-0.5 shrink-0 text-primary-light" />
                                    <span>{hours}</span>
                                </li>
                            )}
                        </ul>
                    </div>
                </div>

                <NewsletterBar />

                <div className="border-t border-white/10">
                    <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs sm:flex-row">
                        <p>
                            &copy; {new Date().getFullYear()} {businessName}. All rights reserved.
                        </p>
                        <p>Professional Business Solutions</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}

function NewsletterBar() {
    const [email, setEmail] = useState('');
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);
    const toast = useToast();

    const submit = async (e) => {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        try {
            const response = await axios.post('/newsletter', { email });
            setEmail('');
            toast.success(response.data.message || 'Thank you for subscribing to our newsletter!');
        } catch (error) {
            applyAjaxErrors(error, setErrors, toast);
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="border-t border-white/10 bg-white/[0.03]">
            <div className="container-page flex flex-col items-center justify-between gap-5 py-8 md:flex-row">
                <div>
                    <h3 className="font-display text-lg font-bold text-white">Subscribe to our newsletter</h3>
                    <p className="mt-1 text-sm">Business insights delivered to your inbox. No spam.</p>
                </div>
                <form onSubmit={submit} className="w-full max-w-md">
                    <div className="flex gap-2">
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                if (errors.email) setErrors({});
                            }}
                            placeholder="Enter your email"
                            className="w-full rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/50 focus:border-primary-light focus:outline-none"
                            required
                        />
                        <button type="submit" className="btn-primary shrink-0 !px-5 !py-2.5" disabled={processing}>
                            {processing ? '...' : <Send size={16} />}
                        </button>
                    </div>
                    {errors.email && <p className="mt-1.5 text-xs text-red-300">{errors.email[0]}</p>}
                </form>
            </div>
        </div>
    );
}
