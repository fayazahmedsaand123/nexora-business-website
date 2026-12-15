import { Link, router, usePage } from '@inertiajs/react';
import { Building2, Eye, Mail, Phone, Search, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Modal from '../../../Components/ui/Modal';
import Pagination from '../../../Components/ui/Pagination';
import { useToast } from '../../../Providers/ToastProvider';

const statusStyles = {
    new: 'bg-primary/10 text-primary',
    in_progress: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    quoted: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
    accepted: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    rejected: 'bg-red-500/10 text-red-600 dark:text-red-400',
    closed: 'bg-surface-2 text-muted',
};

const statusLabels = {
    new: 'New',
    in_progress: 'In Progress',
    quoted: 'Quoted',
    accepted: 'Accepted',
    rejected: 'Rejected',
    closed: 'Closed',
};

export default function Index({ quotes = {}, filters = {}, statuses = [], counts = {}, can = {} }) {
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
            '/admin/quotes',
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

    const updateStatus = (quote, value) => {
        router.patch(`/admin/quotes/${quote.id}/status`, { status: value }, { preserveScroll: true });
    };

    const confirmDelete = () => {
        if (!target) return;
        setDeleting(true);
        router.delete(`/admin/quotes/${target.id}`, {
            preserveScroll: true,
            onSuccess: () => setTarget(null),
            onFinish: () => setDeleting(false),
        });
    };

    const items = quotes.data ?? [];
    const summary = [
        { key: 'total', label: 'Total Requests' },
        { key: 'new', label: 'New' },
        { key: 'in_progress', label: 'In Progress' },
        { key: 'quoted', label: 'Quoted' },
        { key: 'accepted', label: 'Accepted' },
    ];

    return (
        <AdminLayout title="Quote Requests">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">Quote Requests</h1>
                    <p className="mt-1 text-sm text-muted">
                        Track and respond to quote requests submitted from the website.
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
                            placeholder="Search name, company, email or service..."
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
                    <table className="w-full min-w-[900px] text-left text-sm">
                        <thead className="border-b border-line bg-surface-2 text-xs uppercase tracking-wide text-muted">
                            <tr>
                                <th className="px-4 py-3 font-semibold">Requester</th>
                                <th className="px-4 py-3 font-semibold">Service / Budget</th>
                                <th className="px-4 py-3 font-semibold">Received</th>
                                <th className="px-4 py-3 font-semibold">Status</th>
                                <th className="px-4 py-3 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {items.map((quote) => (
                                <tr key={quote.id} className="hover:bg-surface-2/50">
                                    <td className="px-4 py-3">
                                        <p className="font-semibold">{quote.name}</p>
                                        {quote.company_name && (
                                            <p className="flex items-center gap-1 text-xs text-muted">
                                                <Building2 size={12} /> {quote.company_name}
                                            </p>
                                        )}
                                        <p className="flex items-center gap-1 text-xs text-muted">
                                            <Mail size={12} /> {quote.email}
                                        </p>
                                        <p className="flex items-center gap-1 text-xs text-muted">
                                            <Phone size={12} /> {quote.phone}
                                        </p>
                                    </td>
                                    <td className="max-w-xs px-4 py-3">
                                        <p className="truncate font-medium">{quote.service_required || '-'}</p>
                                        <p className="text-xs text-muted">Budget: {quote.budget || '-'}</p>
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
                                        {new Date(quote.created_at).toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3">
                                        {can.edit ? (
                                            <select
                                                value={quote.status}
                                                onChange={(e) => updateStatus(quote, e.target.value)}
                                                className={`rounded-full border-0 px-2.5 py-1 text-xs font-semibold outline-none ${statusStyles[quote.status] || 'bg-surface-2'}`}
                                            >
                                                {statuses.map((item) => (
                                                    <option key={item} value={item}>
                                                        {statusLabels[item] || item}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : (
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[quote.status] || 'bg-surface-2'}`}
                                            >
                                                {statusLabels[quote.status] || quote.status}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-1">
                                            <Link
                                                href={`/admin/quotes/${quote.id}`}
                                                className="rounded-lg p-2 text-muted transition hover:bg-primary/10 hover:text-primary"
                                                aria-label={`View quote request from ${quote.name}`}
                                            >
                                                <Eye size={16} />
                                            </Link>
                                            {can.delete && (
                                                <button
                                                    type="button"
                                                    onClick={() => setTarget(quote)}
                                                    className="rounded-lg p-2 text-muted transition hover:bg-red-500/10 hover:text-red-600"
                                                    aria-label={`Delete quote request from ${quote.name}`}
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
                                        No quote requests found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mt-6">
                <Pagination
                    links={quotes.links ?? []}
                    meta={{ from: quotes.from, to: quotes.to, total: quotes.total }}
                />
            </div>

            <Modal
                open={Boolean(target)}
                onClose={() => setTarget(null)}
                title="Delete quote request?"
                description={target ? `The request from "${target.name}" will be removed.` : ''}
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
