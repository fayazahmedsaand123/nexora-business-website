import { router, usePage } from '@inertiajs/react';
import { CheckCircle2, Download, EyeOff, Search, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Modal from '../../../Components/ui/Modal';
import Pagination from '../../../Components/ui/Pagination';
import { useToast } from '../../../Providers/ToastProvider';

export default function Index({ subscribers = {}, filters = {}, counts = {}, can = {} }) {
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
            '/admin/subscribers',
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

    const changeStatus = (value) => {
        setStatus(value);
        visit(q, value);
    };

    const toggle = (subscriber) => {
        router.patch(`/admin/subscribers/${subscriber.id}/toggle`, {}, { preserveScroll: true });
    };

    const confirmDelete = () => {
        if (!target) return;
        setDeleting(true);
        router.delete(`/admin/subscribers/${target.id}`, {
            preserveScroll: true,
            onSuccess: () => setTarget(null),
            onFinish: () => setDeleting(false),
        });
    };

    const items = subscribers.data ?? [];
    const summary = [
        { key: 'total', label: 'Total Subscribers' },
        { key: 'active', label: 'Active' },
        { key: 'unsubscribed', label: 'Unsubscribed' },
    ];

    return (
        <AdminLayout title="Newsletter Subscribers">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">Newsletter Subscribers</h1>
                    <p className="mt-1 text-sm text-muted">
                        View and manage everyone who subscribed to your newsletter.
                    </p>
                </div>
                <a href="/admin/subscribers/export" className="btn-outline">
                    <Download size={16} /> Export CSV
                </a>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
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
                            placeholder="Search by email or name..."
                            className="w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                    </form>
                    <select
                        value={status}
                        onChange={(e) => changeStatus(e.target.value)}
                        className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary"
                    >
                        <option value="">All Subscribers</option>
                        <option value="active">Active</option>
                        <option value="inactive">Unsubscribed</option>
                    </select>
                </div>
            </div>

            <div className="card mt-4 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left text-sm">
                        <thead className="border-b border-line bg-surface-2 text-xs uppercase tracking-wide text-muted">
                            <tr>
                                <th className="px-4 py-3 font-semibold">Subscriber</th>
                                <th className="px-4 py-3 font-semibold">Status</th>
                                <th className="px-4 py-3 font-semibold">Subscribed</th>
                                <th className="px-4 py-3 font-semibold">Unsubscribed</th>
                                <th className="px-4 py-3 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {items.map((subscriber) => (
                                <tr key={subscriber.id} className="hover:bg-surface-2/50">
                                    <td className="px-4 py-3">
                                        <p className="font-semibold">{subscriber.name || 'Guest subscriber'}</p>
                                        <p className="text-xs text-muted">{subscriber.email}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                subscriber.is_active
                                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                                    : 'bg-surface-2 text-muted'
                                            }`}
                                        >
                                            {subscriber.is_active ? 'Active' : 'Unsubscribed'}
                                        </span>
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
                                        {subscriber.subscribed_at
                                            ? new Date(subscriber.subscribed_at).toLocaleDateString()
                                            : '-'}
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
                                        {subscriber.unsubscribed_at
                                            ? new Date(subscriber.unsubscribed_at).toLocaleDateString()
                                            : '-'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-1">
                                            {can.edit && (
                                                <button
                                                    type="button"
                                                    onClick={() => toggle(subscriber)}
                                                    className="rounded-lg p-2 text-muted transition hover:bg-emerald-500/10 hover:text-emerald-600"
                                                    aria-label={
                                                        subscriber.is_active
                                                            ? `Unsubscribe ${subscriber.email}`
                                                            : `Reactivate ${subscriber.email}`
                                                    }
                                                >
                                                    {subscriber.is_active ? (
                                                        <EyeOff size={16} />
                                                    ) : (
                                                        <CheckCircle2 size={16} />
                                                    )}
                                                </button>
                                            )}
                                            {can.delete && (
                                                <button
                                                    type="button"
                                                    onClick={() => setTarget(subscriber)}
                                                    className="rounded-lg p-2 text-muted transition hover:bg-red-500/10 hover:text-red-600"
                                                    aria-label={`Delete ${subscriber.email}`}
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
                                        No subscribers found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mt-6">
                <Pagination
                    links={subscribers.links ?? []}
                    meta={{ from: subscribers.from, to: subscribers.to, total: subscribers.total }}
                />
            </div>

            <Modal
                open={Boolean(target)}
                onClose={() => setTarget(null)}
                title="Remove subscriber?"
                description={target ? `"${target.email}" will be permanently removed from the list.` : ''}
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
