import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Briefcase,
    CheckCircle2,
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
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import AdminLayout from '../../Layouts/AdminLayout';
import StatCard from '../../Components/ui/StatCard';
import { useToast } from '../../Providers/ToastProvider';

const statusStyles = {
    new: 'bg-primary/10 text-primary',
    in_progress: 'bg-secondary/10 text-secondary dark:text-primary-light',
    read: 'bg-surface-2 text-muted',
    replied: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    quoted: 'bg-accent/15 text-accent-dark dark:text-accent',
    accepted: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    rejected: 'bg-red-500/10 text-red-600 dark:text-red-400',
    closed: 'bg-surface-2 text-muted',
    draft: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    published: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    completed: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    on_hold: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    cancelled: 'bg-red-500/10 text-red-600 dark:text-red-400',
};

const statusLabels = {
    in_progress: 'In Progress',
    on_hold: 'On Hold',
    quoted: 'Quoted',
    accepted: 'Accepted',
    rejected: 'Rejected',
};

const PIE_COLORS = ['#1649C8', '#2876D2', '#C7A45C', '#94A3B8'];

const tooltipStyle = {
    background: 'var(--surface)',
    border: '1px solid var(--line)',
    borderRadius: 12,
    color: 'var(--text)',
    fontSize: 12,
    boxShadow: '0 18px 50px -24px rgba(16,29,58,.28)',
};

function StatusPill({ status }) {
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                statusStyles[status] || 'bg-surface-2 text-muted'
            }`}
        >
            {statusLabels[status] || status?.replaceAll('_', ' ')}
        </span>
    );
}

export default function Dashboard({
    stats = {},
    activity = [],
    projectStats = [],
    serviceStats = [],
    totals = {},
    recentEnquiries = [],
    recentQuotes = [],
    recentPosts = [],
    recentSubscribers = [],
    latestProjects = [],
}) {
    const { auth, flash } = usePage().props;
    const user = auth?.user;
    const toast = useToast();

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const highlights = [
        {
            icon: Mail,
            label: 'New Contact Enquiries',
            value: stats.newEnquiries ?? 0,
            hint: `${totals.enquiries ?? 0} total · ${stats.pendingEnquiries ?? 0} pending`,
            accent: true,
        },
        {
            icon: MessageSquareQuote,
            label: 'New Quote Requests',
            value: stats.newQuotes ?? 0,
            hint: `${totals.quotes ?? 0} total · ${stats.pendingQuotes ?? 0} pending`,
            accent: true,
        },
        {
            icon: Send,
            label: 'Active Subscribers',
            value: stats.subscribers ?? 0,
            hint: `${totals.subscribers ?? 0} all time`,
        },
        {
            icon: Newspaper,
            label: 'Published Posts',
            value: stats.publishedPosts ?? 0,
            hint: `${totals.posts ?? 0} posts in total`,
        },
    ];

    const contentStats = [
        { icon: FileText, label: 'Website Pages', value: stats.pages },
        { icon: Briefcase, label: 'Services', value: stats.services },
        { icon: FolderKanban, label: 'Projects', value: stats.projects },
        { icon: Users, label: 'Team Members', value: stats.team },
        { icon: MessageSquareQuote, label: 'Testimonials', value: stats.testimonials },
        { icon: Users, label: 'Registered Users', value: stats.users },
    ];

    const totalProjects = projectStats.reduce((sum, item) => sum + item.count, 0);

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
                            <h2 className="font-display text-lg font-bold">Website Activity</h2>
                            <p className="text-sm text-muted">Enquiries and quote requests over the last 6 months</p>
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

                    <div className="mt-6 h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={activity} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="enquiriesFill" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#1649C8" stopOpacity={0.35} />
                                        <stop offset="100%" stopColor="#1649C8" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="quotesFill" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#2876D2" stopOpacity={0.3} />
                                        <stop offset="100%" stopColor="#2876D2" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                                <XAxis
                                    dataKey="label"
                                    tick={{ fontSize: 12, fill: 'var(--muted)' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    allowDecimals={false}
                                    tick={{ fontSize: 12, fill: 'var(--muted)' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: 'var(--line)' }} />
                                <Area
                                    type="monotone"
                                    dataKey="enquiries"
                                    name="Enquiries"
                                    stroke="#1649C8"
                                    strokeWidth={2.5}
                                    fill="url(#enquiriesFill)"
                                />
                                <Area
                                    type="monotone"
                                    dataKey="quotes"
                                    name="Quotes"
                                    stroke="#2876D2"
                                    strokeWidth={2.5}
                                    fill="url(#quotesFill)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="card p-6">
                    <h2 className="font-display text-lg font-bold">Project Statistics</h2>
                    <p className="text-sm text-muted">Portfolio projects by status</p>

                    <div className="mt-2 h-44 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={projectStats}
                                    dataKey="count"
                                    nameKey="label"
                                    innerRadius={45}
                                    outerRadius={70}
                                    paddingAngle={3}
                                    stroke="none"
                                >
                                    {projectStats.map((entry, index) => (
                                        <Cell key={entry.status} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={tooltipStyle} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="mt-2 space-y-2">
                        {projectStats.map((item, index) => (
                            <div key={item.status} className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2 text-muted">
                                    <span
                                        className="h-2.5 w-2.5 rounded-full"
                                        style={{ background: PIE_COLORS[index % PIE_COLORS.length] }}
                                    />
                                    {item.label}
                                </span>
                                <span className="font-semibold tabular-nums">{item.count}</span>
                            </div>
                        ))}
                        {totalProjects === 0 && (
                            <p className="py-2 text-center text-xs text-muted">No project data yet.</p>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <div className="card p-6 lg:col-span-2">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="font-display text-lg font-bold">Blog Publishing Activity</h2>
                            <p className="text-sm text-muted">Published posts per month</p>
                        </div>
                        <Link href="/admin/blog" className="text-sm font-semibold text-primary hover:underline">
                            Manage blog
                        </Link>
                    </div>
                    <div className="mt-6 h-52 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={activity} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                                <XAxis
                                    dataKey="label"
                                    tick={{ fontSize: 12, fill: 'var(--muted)' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    allowDecimals={false}
                                    tick={{ fontSize: 12, fill: 'var(--muted)' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--surface-2)' }} />
                                <Bar dataKey="posts" name="Published posts" fill="#1649C8" radius={[6, 6, 0, 0]} maxBarSize={38} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="card p-6">
                        <h2 className="font-display text-lg font-bold">Service Statistics</h2>
                        <div className="mt-4 grid grid-cols-2 gap-3">
                            {serviceStats.map((item) => (
                                <div key={item.label} className="rounded-xl border border-line p-3">
                                    <p className="font-display text-2xl font-extrabold tabular-nums">{item.count}</p>
                                    <p className="text-xs text-muted">{item.label} services</p>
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
                <div className="card p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="font-display text-lg font-bold">Latest Projects</h2>
                        <Link href="/admin/projects" className="text-sm font-semibold text-primary hover:underline">
                            View all
                        </Link>
                    </div>
                    <div className="mt-4 divide-y divide-line">
                        {latestProjects.length === 0 && <p className="py-6 text-sm text-muted">No projects yet.</p>}
                        {latestProjects.map((project) => (
                            <div key={project.id} className="flex items-center gap-3 py-3">
                                <img
                                    src={project.image || '/assets/images/projects/project-1.jpg'}
                                    alt={project.title}
                                    className="h-10 w-10 rounded-lg object-cover"
                                    loading="lazy"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold">{project.title}</p>
                                    <p className="truncate text-xs text-muted">
                                        {project.category || 'Uncategorised'}
                                        {project.completion_date ? ` · ${project.completion_date}` : ''}
                                    </p>
                                </div>
                                <StatusPill status={project.status} />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="font-display text-lg font-bold">Recent Blog Posts</h2>
                        <Link href="/admin/blog" className="text-sm font-semibold text-primary hover:underline">
                            View all
                        </Link>
                    </div>
                    <div className="mt-4 divide-y divide-line">
                        {recentPosts.length === 0 && <p className="py-6 text-sm text-muted">No posts yet.</p>}
                        {recentPosts.map((post) => (
                            <div key={post.id} className="flex items-start justify-between gap-3 py-3">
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
                    <div className="flex items-center justify-between">
                        <h2 className="font-display text-lg font-bold">Recent Subscribers</h2>
                        <Link href="/admin/subscribers" className="text-sm font-semibold text-primary hover:underline">
                            View all
                        </Link>
                    </div>
                    <div className="mt-4 divide-y divide-line">
                        {recentSubscribers.length === 0 && (
                            <p className="py-6 text-sm text-muted">No subscribers yet.</p>
                        )}
                        {recentSubscribers.map((subscriber) => (
                            <div key={subscriber.id} className="flex items-center justify-between gap-3 py-3">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold">
                                        {subscriber.name || subscriber.email}
                                    </p>
                                    <p className="truncate text-xs text-muted">{subscriber.email}</p>
                                </div>
                                <span className="flex shrink-0 items-center gap-1 text-[11px] text-muted">
                                    {subscriber.is_active && (
                                        <CheckCircle2 size={13} className="text-emerald-500" />
                                    )}
                                    {subscriber.subscribed_at}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="mt-6 card p-6">
                <h2 className="font-display text-lg font-bold">Content Summary</h2>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    {contentStats.map(({ icon: Icon, label, value }) => (
                        <div key={label} className="rounded-xl border border-line p-4">
                            <Icon size={16} className="text-primary" />
                            <p className="mt-2 font-display text-2xl font-extrabold tabular-nums">{value ?? 0}</p>
                            <p className="text-xs text-muted">{label}</p>
                        </div>
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
}
