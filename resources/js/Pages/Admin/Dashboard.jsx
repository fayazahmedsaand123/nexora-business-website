import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Briefcase,
    FileText,
    FolderKanban,
    Mail,
    MessageSquareQuote,
    Newspaper,
    Plus,
    Send,
    Settings,
    Users,
} from 'lucide-react';
import { useEffect } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';
import StatCard from '../../Components/ui/StatCard';
import { useToast } from '../../Providers/ToastProvider';

const statusStyles = {
    new: 'bg-primary/10 text-primary',
    read: 'bg-surface-2 text-muted',
    replied: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    closed: 'bg-surface-2 text-muted',
    draft: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    published: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
};

function StatusPill({ status }) {
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                statusStyles[status] || 'bg-surface-2 text-muted'
            }`}
        >
            {status}
        </span>
    );
}

export default function Dashboard({
    stats = {},
    activity = [],
    totals = {},
    recentEnquiries = [],
    recentQuotes = [],
    recentPosts = [],
}) {
    const { auth, flash } = usePage().props;
    const user = auth?.user;
    const toast = useToast();

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const maxValue = Math.max(
        1,
        ...activity.flatMap((month) => [month.enquiries, month.quotes]),
    );

    const highlights = [
        { icon: Mail, label: 'New Contact Enquiries', value: stats.newEnquiries, hint: `${totals.enquiries} total received`, accent: true },
        { icon: MessageSquareQuote, label: 'New Quote Requests', value: stats.newQuotes, hint: `${totals.quotes} total received`, accent: true },
        { icon: Send, label: 'Active Subscribers', value: stats.subscribers, hint: `${totals.subscribers} all time` },
        { icon: Newspaper, label: 'Published Posts', value: stats.publishedPosts, hint: 'Live on the blog' },
    ];

    const contentStats = [
        { icon: Briefcase, label: 'Services', value: stats.services },
        { icon: FolderKanban, label: 'Projects', value: stats.projects },
        { icon: MessageSquareQuote, label: 'Testimonials', value: stats.testimonials },
        { icon: Users, label: 'Team Members', value: stats.team },
        { icon: FileText, label: 'Pages', value: stats.pages },
        { icon: Users, label: 'Admin Users', value: stats.users },
    ];

    const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });

    return (
        <AdminLayout title="Dashboard">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-3xl font-extrabold">Welcome back, {user?.name}</h1>
                    <p className="mt-1 text-muted">
                        {today} · Signed in as{' '}
                        <span className="font-semibold text-primary">
                            {user?.roles?.join(', ') || 'User'}
                        </span>
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Link href="/admin/enquiries" className="btn-outline">
                        <Mail size={16} /> Enquiries
                    </Link>
                    <Link href="/admin/quotes" className="btn-primary">
                        <MessageSquareQuote size={16} /> Quote Requests
                    </Link>
                </div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {highlights.map((card) => (
                    <StatCard key={card.label} {...card} />
                ))}
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <div className="card p-6 lg:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="font-display text-lg font-bold">Activity Overview</h2>
                            <p className="text-sm text-muted">Enquiries and quotes over the last 6 months</p>
                        </div>
                        <div className="flex items-center gap-4 text-xs">
                            <span className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-sm bg-primary" /> Enquiries
                            </span>
                            <span className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-sm bg-secondary" /> Quotes
                            </span>
                        </div>
                    </div>

                    <div className="mt-8 flex h-56 items-end gap-4 sm:gap-6">
                        {activity.map((month) => (
                            <div key={month.label} className="flex flex-1 flex-col items-center gap-2">
                                <div className="flex h-48 w-full items-end justify-center gap-1.5">
                                    <div
                                        className="w-1/2 max-w-8 rounded-t-md bg-primary transition-all"
                                        style={{ height: `${Math.max((month.enquiries / maxValue) * 100, month.enquiries ? 4 : 0)}%` }}
                                        title={`${month.enquiries} enquiries`}
                                    />
                                    <div
                                        className="w-1/2 max-w-8 rounded-t-md bg-secondary transition-all"
                                        style={{ height: `${Math.max((month.quotes / maxValue) * 100, month.quotes ? 4 : 0)}%` }}
                                        title={`${month.quotes} quotes`}
                                    />
                                </div>
                                <span className="text-xs font-medium text-muted">{month.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card p-6">
                    <h2 className="font-display text-lg font-bold">Quick Actions</h2>
                    <div className="mt-4 space-y-2">
                        {[
                            { label: 'Add New Service', href: '/admin/services/create', icon: Plus },
                            { label: 'Add New Project', href: '/admin/projects/create', icon: Plus },
                            { label: 'Write Blog Post', href: '/admin/blog/create', icon: Newspaper },
                            { label: 'Website Settings', href: '/admin/settings', icon: Settings },
                        ].map(({ label, href, icon: Icon }) => (
                            <Link
                                key={label}
                                href={href}
                                className="flex items-center gap-3 rounded-xl border border-line px-4 py-3 text-sm font-medium transition hover:border-primary hover:text-primary"
                            >
                                <Icon size={16} /> {label}
                                <ArrowRight size={14} className="ml-auto" />
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <div className="card p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="font-display text-lg font-bold">Recent Enquiries</h2>
                        <Link href="/admin/enquiries" className="text-sm font-semibold text-primary hover:underline">
                            View all
                        </Link>
                    </div>
                    <div className="mt-4 divide-y divide-line">
                        {recentEnquiries.length === 0 && (
                            <p className="py-6 text-sm text-muted">No enquiries yet.</p>
                        )}
                        {recentEnquiries.map((enquiry) => (
                            <div key={enquiry.id} className="flex items-start justify-between gap-3 py-3">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold">{enquiry.name}</p>
                                    <p className="truncate text-xs text-muted">{enquiry.subject}</p>
                                    <p className="truncate text-xs text-muted/80">{enquiry.email}</p>
                                </div>
                                <div className="flex shrink-0 flex-col items-end gap-1">
                                    <StatusPill status={enquiry.status} />
                                    <span className="text-[11px] text-muted">{enquiry.created_at}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="font-display text-lg font-bold">Recent Quote Requests</h2>
                        <Link href="/admin/quotes" className="text-sm font-semibold text-primary hover:underline">
                            View all
                        </Link>
                    </div>
                    <div className="mt-4 divide-y divide-line">
                        {recentQuotes.length === 0 && (
                            <p className="py-6 text-sm text-muted">No quote requests yet.</p>
                        )}
                        {recentQuotes.map((quote) => (
                            <div key={quote.id} className="flex items-start justify-between gap-3 py-3">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold">{quote.name}</p>
                                    <p className="truncate text-xs text-muted">
                                        {quote.service_required || 'General enquiry'}
                                    </p>
                                    <p className="truncate text-xs text-muted/80">{quote.email}</p>
                                </div>
                                <div className="flex shrink-0 flex-col items-end gap-1">
                                    <StatusPill status={quote.status} />
                                    <span className="text-[11px] text-muted">{quote.created_at}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <div className="card p-6 lg:col-span-2">
                    <div className="flex items-center justify-between">
                        <h2 className="font-display text-lg font-bold">Latest Posts</h2>
                        <Link href="/admin/blog" className="text-sm font-semibold text-primary hover:underline">
                            Manage blog
                        </Link>
                    </div>
                    <div className="mt-4 divide-y divide-line">
                        {recentPosts.length === 0 && (
                            <p className="py-6 text-sm text-muted">No posts yet.</p>
                        )}
                        {recentPosts.map((post) => (
                            <div key={post.id} className="flex items-center justify-between gap-3 py-3">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold">{post.title}</p>
                                    <p className="truncate text-xs text-muted">
                                        {post.author || 'Unknown'} · {post.published_at || 'Unpublished'}
                                    </p>
                                </div>
                                <StatusPill status={post.status} />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card p-6">
                    <h2 className="font-display text-lg font-bold">Content Summary</h2>
                    <div className="mt-4 grid grid-cols-2 gap-3">
                        {contentStats.map(({ icon: Icon, label, value }) => (
                            <div key={label} className="rounded-xl border border-line p-3">
                                <Icon size={16} className="text-primary" />
                                <p className="mt-2 font-display text-xl font-extrabold tabular-nums">{value ?? 0}</p>
                                <p className="text-xs text-muted">{label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
