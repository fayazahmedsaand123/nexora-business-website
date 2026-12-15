import { Link, router, usePage } from '@inertiajs/react';
import { Building2, Mail, Pencil, Phone, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Modal from '../../../Components/ui/Modal';
import Pagination from '../../../Components/ui/Pagination';
import { useToast } from '../../../Providers/ToastProvider';

export default function Index({ clients = {}, filters = {}, can = {} }) {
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
            '/admin/clients',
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

    const confirmDelete = () => {
        if (!target) return;
        setDeleting(true);
        router.delete(`/admin/clients/${target.id}`, {
            preserveScroll: true,
            onSuccess: () => setTarget(null),
            onFinish: () => setDeleting(false),
        });
    };

    const items = clients.data ?? [];

    return (
        <AdminLayout title="Customers / Clients">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">Customers / Clients</h1>
                    <p className="mt-1 text-sm text-muted">
                        Manage the companies and customers you work with.
                    </p>
                </div>
                {can.create && (
                    <Link href="/admin/clients/create" className="btn-primary">
                        <Plus size={16} /> New Client
                    </Link>
                )}
            </div>

            <div className="card mt-6 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <form onSubmit={submitSearch} className="relative flex-1">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                        <input
                            type="text"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Search by name, company, email or phone..."
                            className="w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                    </form>
                    <select
                        value={status}
                        onChange={(e) => changeStatus(e.target.value)}
                        className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary"
                    >
                        <option value="">All Statuses</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>
            </div>

            <div className="card mt-4 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[820px] text-left text-sm">
                        <thead className="border-b border-line bg-surface-2 text-xs uppercase tracking-wide text-muted">
                            <tr>
                                <th className="px-4 py-3 font-semibold">Client</th>
                                <th className="px-4 py-3 font-semibold">Contact</th>
                                <th className="px-4 py-3 font-semibold">Address</th>
                                <th className="px-4 py-3 font-semibold">Status</th>
                                <th className="px-4 py-3 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {items.map((client) => (
                                <tr key={client.id} className="hover:bg-surface-2/50">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            {client.logo ? (
                                                <img
                                                    src={client.logo}
                                                    alt={client.name}
                                                    className="h-10 w-10 rounded-lg border border-line bg-white object-contain p-1"
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                                    <Building2 size={18} />
                                                </span>
                                            )}
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold">{client.name}</p>
                                                <p className="truncate text-xs text-muted">
                                                    {client.company_name || '-'}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <p className="flex items-center gap-1.5 text-xs text-muted">
                                            <Mail size={13} /> {client.email || '-'}
                                        </p>
                                        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                                            <Phone size={13} /> {client.phone || '-'}
                                        </p>
                                    </td>
                                    <td className="max-w-[220px] truncate px-4 py-3 text-xs text-muted">
                                        {client.address || '-'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                client.status === 'active'
                                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                                    : 'bg-surface-2 text-muted'
                                            }`}
                                        >
                                            {client.status === 'active' ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-1">
                                            {can.edit && (
                                                <Link
                                                    href={`/admin/clients/${client.id}/edit`}
                                                    className="rounded-lg p-2 text-muted transition hover:bg-primary/10 hover:text-primary"
                                                    aria-label={`Edit ${client.name}`}
                                                >
                                                    <Pencil size={16} />
                                                </Link>
                                            )}
                                            {can.delete && (
                                                <button
                                                    type="button"
                                                    onClick={() => setTarget(client)}
                                                    className="rounded-lg p-2 text-muted transition hover:bg-red-500/10 hover:text-red-600"
                                                    aria-label={`Delete ${client.name}`}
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
                                        No clients found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mt-6">
                <Pagination
                    links={clients.links ?? []}
                    meta={{ from: clients.from, to: clients.to, total: clients.total }}
                />
            </div>

            <Modal
                open={Boolean(target)}
                onClose={() => setTarget(null)}
                title="Delete client?"
                description={target ? `"${target.name}" will be removed from your client list.` : ''}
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
