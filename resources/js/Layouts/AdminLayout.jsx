import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    Briefcase,
    Building2,
    ChevronRight,
    FileText,
    FolderKanban,
    FolderTree,
    Images,
    LayoutDashboard,
    LogOut,
    Mail,
    Menu,
    MessageSquare,
    MessageSquareQuote,
    Newspaper,
    Search,
    Send,
    Settings,
    ShieldCheck,
    Tags,
    UserCircle,
    UserCog,
    Users,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import ThemeToggle from '../Components/ThemeToggle';

const navGroups = [
    {
        title: 'Overview',
        items: [{ label: 'Dashboard', href: '/admin', icon: LayoutDashboard, exact: true }],
    },
    {
        title: 'Content',
        items: [
            { label: 'Pages Management', href: '/admin/pages', icon: FileText },
            { label: 'Services Management', href: '/admin/services', icon: Briefcase },
            { label: 'Projects Management', href: '/admin/projects', icon: FolderKanban },
            { label: 'Categories', href: '/admin/categories', icon: Tags },
            { label: 'Team Management', href: '/admin/team', icon: Users },
            { label: 'Testimonials', href: '/admin/testimonials', icon: MessageSquareQuote },
            { label: 'Blog Management', href: '/admin/blog', icon: Newspaper },
            { label: 'Blog Categories', href: '/admin/blog-categories', icon: FolderTree },
            { label: 'Media Library', href: '/admin/media', icon: Images },
        ],
    },
    {
        title: 'Engagement',
        items: [
            { label: 'Contact Enquiries', href: '/admin/enquiries', icon: Mail },
            { label: 'Quote Requests', href: '/admin/quotes', icon: MessageSquare },
            { label: 'Newsletter Subscribers', href: '/admin/subscribers', icon: Send },
            { label: 'Customers / Clients', href: '/admin/clients', icon: Building2 },
        ],
    },
    {
        title: 'Administration',
        items: [
            { label: 'User Management', href: '/admin/users', icon: UserCog },
            { label: 'Roles & Permissions', href: '/admin/roles', icon: ShieldCheck },
            { label: 'Reports', href: '/admin/reports', icon: BarChart3 },
            { label: 'SEO Management', href: '/admin/seo', icon: Search },
            { label: 'Website Settings', href: '/admin/settings', icon: Settings },
            { label: 'Profile Settings', href: '/admin/profile', icon: UserCircle },
        ],
    },
];

export default function AdminLayout({ children, title = 'Dashboard' }) {
    const { auth, appName, branding } = usePage().props;
    const { url } = usePage();
    const user = auth?.user;
    const brandName = branding?.business_name || appName;
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        setMobileOpen(false);
    }, [url]);

    useEffect(() => {
        document.body.style.overflow = mobileOpen ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [mobileOpen]);

    const logout = () => router.post('/logout');

    const isActive = (item) =>
        item.exact ? url === item.href : url === item.href || url.startsWith(`${item.href}/`);

    const SidebarContent = (
        <div className="flex h-full flex-col">
            <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
                {branding?.logo ? (
                    <img src={branding.logo} alt={brandName} className="h-9 w-auto max-w-[140px] object-contain" />
                ) : (
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary font-display text-sm font-extrabold text-white">
                        {brandName?.charAt(0) || 'N'}
                    </span>
                )}
                <span className="font-display text-base font-bold text-white">{brandName}</span>
            </div>

            <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
                {navGroups.map((group) => (
                    <div key={group.title}>
                        <p className="px-3 pb-2 text-[0.65rem] font-bold uppercase tracking-wider text-white/40">
                            {group.title}
                        </p>
                        <ul className="space-y-1">
                            {group.items.map((item) => {
                                const Icon = item.icon;
                                const active = isActive(item);

                                return (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                                                active
                                                    ? 'bg-primary text-white shadow-soft'
                                                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                                            }`}
                                        >
                                            <Icon size={18} className="shrink-0" />
                                            <span className="truncate">{item.label}</span>
                                            {active && <ChevronRight size={14} className="ml-auto" />}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            <div className="border-t border-white/10 p-3">
                <button
                    onClick={logout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/70 transition hover:bg-red-500/20 hover:text-red-300"
                >
                    <LogOut size={18} /> Logout
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-bg">
            <Head title={title} />

            {/* Desktop sidebar */}
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-navy lg:block">
                {SidebarContent}
            </aside>

            {/* Mobile drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div
                        className="absolute inset-0 bg-navy/60 backdrop-blur-sm"
                        onClick={() => setMobileOpen(false)}
                    />
                    <aside className="relative h-full w-72 bg-navy">
                        <button
                            onClick={() => setMobileOpen(false)}
                            className="absolute right-3 top-4 rounded-lg p-1.5 text-white/70 hover:bg-white/10"
                            aria-label="Close menu"
                        >
                            <X size={20} />
                        </button>
                        {SidebarContent}
                    </aside>
                </div>
            )}

            <div className="lg:pl-64">
                <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur">
                    <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setMobileOpen(true)}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-content lg:hidden"
                                aria-label="Open menu"
                            >
                                <Menu size={18} />
                            </button>
                            <h1 className="font-display text-lg font-bold">{title}</h1>
                        </div>

                        <div className="flex items-center gap-3">
                            <ThemeToggle />
                            <div className="hidden items-center gap-2 sm:flex">
                                <span className="grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                                    {user?.name?.charAt(0) || 'U'}
                                </span>
                                <div className="leading-tight">
                                    <p className="text-sm font-semibold">{user?.name}</p>
                                    <p className="text-xs text-muted">
                                        {user?.roles?.[0] || user?.designation || 'Member'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                <main id="admin-main" className="px-4 py-8 sm:px-6 lg:px-8">{children}</main>
            </div>
        </div>
    );
}
