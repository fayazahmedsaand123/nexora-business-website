import { Link, router, usePage } from '@inertiajs/react';
import { Eye, Mail, Phone, Search, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Modal from '../../../Components/ui/Modal';
import Pagination from '../../../Components/ui/Pagination';
import { useToast } from '../../../Providers/ToastProvider';

const statusStyles = {
    new: 'bg-primary/10 text-primary',
    in_progress: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    replied: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    closed: 'bg-surface-2 text-muted',
};

const statusLabels = {
    new: 'New',
    in_progress: 'In Progress',
    replied: 'Replied',
    closed: 'Closed',
};

export default function Index({ enquiries = {}, filters = {}, statuses = [], counts = {}, can = {} }) {
    const { flash } = usePage().props;
    const toast = useToast();
    const [q, setQ] = useState(filters.q || '');
    const [status, setStatus] = useState(filters.status || '');
    const [target, setTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const visit = (nextQ, nextStatus) =>
        router.get(
            '/admin/enquiries',
            {
                ...(nextQ ? { q: nextQ } : {}),
                ...(nextStatus ? { status: nextStatus } : {}),
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );

    const submitSearch = (e) => {
        e.preventDefault();
        visit(q, status);
    };

    const changeStatusFilter = (value) => {
        setStatus(value);
        visit(q, value);
    };

    const updateStatus = (enquiry, value) => {
        router.patch(`/admin/enquiries/${enquiry.id}/status`, { status: value }, { preserveScroll: true });
    };

    const confirmDelete = () => {
        if (!target) return;
        setDeleting(true);
        router.delete(`/admin/enquiries/${target.id}`, {
            preserveScroll: true,
            onSuccess: () => setTarget(null),
            onFinish: () => setDeleting(false),
        });
    };

    const items = enquiries.data ?? [];
    const summary = [
        { key: 'total', label: 'Total Enquiries' },
        { key: 'new', label: 'New' },
        { key: 'in_progress', label: 'In Progress' },
        { key: 'replied', label: 'Replied' },
        { key: 'closed', label: 'Closed' },
    ];

    return (
        <AdminLayout title="Contact Enquiries">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">Contact Enquiries</h1>
                    <p className="mt-1 text-sm text-muted">
                        Manage messages submitted through the website contact form.
                    </p>
                </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {summary.map((item) => (
                    <div key={item.key} className="card p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted">{item.label}</p>
                        <p className="mt-1 font-display text-2xl font-extrabold">{counts[item.key] ?? 0}</p>
                    </div>
                ))}
            </div>

            <div className="card mt-4 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <form onSubmit={submitSearch} className="relative flex-1">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                        <input
                            type="text"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Search name, email, subject or message..."
                            className="w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                    </form>
                    <select
                        value={status}
                        onChange={(e) => changeStatusFilter(e.target.value)}
                        className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary"
                    >
                        <option value="">All Statuses</option>
                        {statuses.map((item) => (
                            <option key={item} value={item}>
                                {statusLabels[item] || item}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="card mt-4 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[860px] text-left text-sm">
                        <thead className="border-b border-line bg-surface-2 text-xs uppercase tracking-wide text-muted">
                            <tr>
                                <th className="px-4 py-3 font-semibold">Sender</th>
                                <th className="px-4 py-3 font-semibold">Subject</th>
                                <th className="px-4 py-3 font-semibold">Received</th>
                                <th className="px-4 py-3 font-semibold">Status</th>
                                <th className="px-4 py-3 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {items.map((enquiry) => (
                                <tr key={enquiry.id} className="hover:bg-surface-2/50">
                                    <td className="px-4 py-3">
                                        <p className="font-semibold">{enquiry.name}</p>
                                        <p className="flex items-center gap-1 text-xs text-muted">
                                            <Mail size={12} /> {enquiry.email}
                                        </p>
                                        {enquiry.phone && (
                                            <p className="flex items-center gap-1 text-xs text-muted">
                                                <Phone size={12} /> {enquiry.phone}
                                            </p>
                                        )}
                                    </td>
                                    <td className="max-w-xs px-4 py-3">
                                        <p className="truncate font-medium">{enquiry.subject}</p>
                                        <p className="truncate text-xs text-muted">{enquiry.message}</p>
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
                                        {new Date(enquiry.created_at).toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3">
                                        {can.edit ? (
                                            <select
                                                value={enquiry.status}
                                                onChange={(e) => updateStatus(enquiry, e.target.value)}
                                                className={`rounded-full border-0 px-2.5 py-1 text-xs font-semibold outline-none ${statusStyles[enquiry.status] || 'bg-surface-2'}`}
                                            >
                                                {statuses.map((item) => (
                                                    <option key={item} value={item}>
                                                        {statusLabels[item] || item}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : (
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[enquiry.status] || 'bg-surface-2'}`}
                                            >
                                                {statusLabels[enquiry.status] || enquiry.status}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-1">
                                            <Link
                                                href={`/admin/enquiries/${enquiry.id}`}
                                                className="rounded-lg p-2 text-muted transition hover:bg-primary/10 hover:text-primary"
                                                aria-label={`View enquiry from ${enquiry.name}`}
                                            >
                                                <Eye size={16} />
                                            </Link>
                                            {can.delete && (
                                                <button
                                                    type="button"
                                                    onClick={() => setTarget(enquiry)}
                                                    className="rounded-lg p-2 text-muted transition hover:bg-red-500/10 hover:text-red-600"
                                                    aria-label={`Delete enquiry from ${enquiry.name}`}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {items.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-4 py-12 text-center text-muted">
                                        No enquiries found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mt-6">
                <Pagination
                    links={enquiries.links ?? []}
                    meta={{ from: enquiries.from, to: enquiries.to, total: enquiries.total }}
                />
            </div>

            <Modal
                open={Boolean(target)}
                onClose={() => setTarget(null)}
                title="Delete enquiry?"
                description={target ? `The enquiry from "${target.name}" will be removed.` : ''}
                footer={
                    <>
                        <button type="button" className="btn-outline" onClick={() => setTarget(null)}>
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={confirmDelete}
                            disabled={deleting}
                            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                        >
                            <Trash2 size={16} /> {deleting ? 'Deleting...' : 'Delete'}
                        </button>
                    </>
                }
            >
                <p className="text-sm text-muted">This action cannot be undone.</p>
            </Modal>
        </AdminLayout>
    );
}
