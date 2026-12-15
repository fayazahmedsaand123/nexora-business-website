import { Link, router, usePage } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Modal from '../../../Components/ui/Modal';
import Pagination from '../../../Components/ui/Pagination';
import { useToast } from '../../../Providers/ToastProvider';

const statusStyles = {
    active: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    inactive: 'bg-surface-2 text-muted',
};

export default function Index({ members = {}, filters = {}, can = {} }) {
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
            '/admin/team',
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
        router.delete(`/admin/team/${target.id}`, {
            preserveScroll: true,
            onSuccess: () => setTarget(null),
            onFinish: () => setDeleting(false),
        });
    };

    const items = members.data ?? [];

    return (
        <AdminLayout title="Team">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">Team Management</h1>
                    <p className="mt-1 text-sm text-muted">Manage the team members displayed on your website.</p>
                </div>
                {can.create && (
                    <Link href="/admin/team/create" className="btn-primary">
                        <Plus size={16} /> Add Member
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
                            placeholder="Search team members…"
                            className="w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                    </form>
                    <select
                        value={status}
                        onChange={(e) => changeStatus(e.target.value)}
                        className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary"
                    >
                        <option value="">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>
            </div>

            <div className="card mt-4 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="border-b border-line bg-surface-2 text-xs uppercase tracking-wide text-muted">
                            <tr>
                                <th className="px-4 py-3 font-semibold">Member</th>
                                <th className="px-4 py-3 font-semibold">Contact</th>
                                <th className="px-4 py-3 font-semibold">Order</th>
                                <th className="px-4 py-3 font-semibold">Status</th>
                                <th className="px-4 py-3 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {items.map((member, index) => (
                                <tr key={member.id} className="hover:bg-surface-2/50">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={member.image || `/assets/images/team/member-${(index % 6) + 1}.jpg`}
                                                alt={member.name}
                                                className="h-11 w-11 rounded-full object-cover"
                                                loading="lazy"
                                            />
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold">{member.name}</p>
                                                <p className="truncate text-xs text-muted">
                                                    {member.designation || '—'}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-muted">
                                        <p>{member.email || '—'}</p>
                                        <p className="text-xs">{member.phone || ''}</p>
                                    </td>
                                    <td className="px-4 py-3 text-muted">{member.display_order}</td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                                statusStyles[member.status] || statusStyles.inactive
                                            }`}
                                        >
                                            {member.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-1">
                                            {can.edit && (
                                                <Link
                                                    href={`/admin/team/${member.id}/edit`}
                                                    className="rounded-lg p-2 text-muted transition hover:bg-primary/10 hover:text-primary"
                                                    aria-label={`Edit ${member.name}`}
                                                >
                                                    <Pencil size={16} />
                                                </Link>
                                            )}
                                            {can.delete && (
                                                <button
                                                    type="button"
                                                    onClick={() => setTarget(member)}
                                                    className="rounded-lg p-2 text-muted transition hover:bg-red-500/10 hover:text-red-600"
                                                    aria-label={`Delete ${member.name}`}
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
                                        No team members found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mt-6">
                <Pagination
                    links={members.links ?? []}
                    meta={{ from: members.from, to: members.to, total: members.total }}
                />
            </div>

            <Modal
                open={Boolean(target)}
                onClose={() => setTarget(null)}
                title="Delete team member?"
                description={target ? `"${target.name}" will be removed from your website.` : ''}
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
                            <Trash2 size={16} /> {deleting ? 'Deleting…' : 'Delete'}
                        </button>
                    </>
                }
            >
                <p className="text-sm text-muted">This action cannot be undone.</p>
            </Modal>
        </AdminLayout>
    );
}
