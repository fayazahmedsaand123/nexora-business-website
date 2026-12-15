import { usePage } from '@inertiajs/react';
import {
    Briefcase,
    Building2,
    FileText,
    FolderKanban,
    Mail,
    MessageSquareQuote,
    Users,
} from 'lucide-react';
import { useEffect } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';
import Badge from '../../Components/ui/Badge';
import StatCard from '../../Components/ui/StatCard';
import { useToast } from '../../Providers/ToastProvider';

const cards = [
    { key: 'services', label: 'Services', icon: Briefcase },
    { key: 'projects', label: 'Projects', icon: FolderKanban },
    { key: 'team', label: 'Team Members', icon: Users },
    { key: 'blogPosts', label: 'Blog Posts', icon: FileText },
    { key: 'enquiries', label: 'Contact Enquiries', icon: Mail },
    { key: 'quotes', label: 'Quote Requests', icon: MessageSquareQuote },
    { key: 'clients', label: 'Clients', icon: Building2 },
    { key: 'testimonials', label: 'Testimonials', icon: Users },
];

export default function Dashboard({ stats }) {
    const { auth, flash } = usePage().props;
    const user = auth?.user;
    const toast = useToast();

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <AdminLayout title="Dashboard">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-3xl font-extrabold">Welcome, {user?.name}</h1>
                    <p className="mt-1 text-muted">
                        Signed in as{' '}
                        <span className="font-semibold text-primary">
                            {user?.roles?.join(', ') || 'User'}
                        </span>
                    </p>
                </div>
                <Badge variant="primary">Phase 4 · Design System</Badge>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {cards.map(({ key, label, icon }) => (
                    <StatCard key={key} icon={icon} label={label} value={stats?.[key] ?? 0} />
                ))}
            </div>

            <div className="card mt-8 p-6">
                <h2 className="font-display text-lg font-bold">Your access</h2>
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
                        <Badge variant="primary">+{user.permissions.length - 12} more</Badge>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
