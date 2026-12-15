import { Link, router, usePage } from '@inertiajs/react';
import { CheckCircle2, EyeOff, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Modal from '../../../Components/ui/Modal';
import Pagination from '../../../Components/ui/Pagination';
import { useToast } from '../../../Providers/ToastProvider';

export default function Index({ testimonials = {}, filters = {}, can = {} }) {
    const { flash } = usePage().props;
    const toast = useToast();
    const [q, setQ] = useState(filters.q || '');
    const [approval, setApproval] = useState(filters.approval || '');
    const [target, setTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const visit = (nextQ, nextApproval) =>
        router.get(
            '/admin/testimonials',
            {
                ...(nextQ ? { q: nextQ } : {}),
                ...(nextApproval ? { approval: nextApproval } : {}),
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );

    const submitSearch = (e) => {
        e.preventDefault();
        visit(q, approval);
    };

    const changeApproval = (value) => {
        setApproval(value);
        visit(q, value);
    };

    const toggleApprove = (testimonial) => {
        router.patch(`/admin/testimonials/${testimonial.id}/toggle`, {}, { preserveScroll: true });
    };

    const confirmDelete = () => {
        if (!target) return;
        setDeleting(true);
        router.delete(`/admin/testimonials/${target.id}`, {
            preserveScroll: true,
            onSuccess: () => setTarget(null),
            onFinish: () => setDeleting(false),
        });
    };

    const items = testimonials.data ?? [];

    return (
        <AdminLayout title="Testimonials">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">Testimonials</h1>
                    <p className="mt-1 text-sm text-muted">
                        Review and approve customer testimonials shown on your website.
                    </p>
                </div>
                {can.create && (
                    <Link href="/admin/testimonials/create" className="btn-primary">
                        <Plus size={16} /> New Testimonial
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
                            placeholder="Search testimonials…"
                            className="w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                    </form>
                    <select
                        value={approval}
                        onChange={(e) => changeApproval(e.target.value)}
                        className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary"
                    >
                        <option value="">All</option>
                        <option value="approved">Approved</option>
                        <option value="pending">Pending</option>
                    </select>
                </div>
            </div>

            <div className="card mt-4 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left text-sm">
                        <thead className="border-b border-line bg-surface-2 text-xs uppercase tracking-wide text-muted">
                            <tr>
                                <th className="px-4 py-3 font-semibold">Customer</th>
                                <th className="px-4 py-3 font-semibold">Rating</th>
                                <th className="px-4 py-3 font-semibold">Review</th>
                                <th className="px-4 py-3 font-semibold">Status</th>
                                <th className="px-4 py-3 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {items.map((testimonial, index) => (
                                <tr key={testimonial.id} className="hover:bg-surface-2/50">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={
                                                    testimonial.image ||
                                                    `/assets/images/team/member-${(index % 6) + 1}.jpg`
                                                }
                                                alt={testimonial.name}
                                                className="h-10 w-10 rounded-full object-cover"
                                                loading="lazy"
                                            />
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold">{testimonial.name}</p>
                                                <p className="truncate text-xs text-muted">
                                                    {[testimonial.designation, testimonial.company]
                                                        .filter(Boolean)
                                                        .join(' · ') || '—'}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="flex items-center gap-0.5 text-accent">
                                            {Array.from({ length: 5 }).map((_, i) => (
                                                <Star
                                                    key={i}
                                                    size={14}
                                                    className={i < testimonial.rating ? 'fill-accent' : 'opacity-30'}
                                                />
                                            ))}
                                        </span>
                                    </td>
                                    <td className="max-w-xs truncate px-4 py-3 text-muted">
                                        {testimonial.review}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                testimonial.is_approved
                                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                                    : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                            }`}
                                        >
                                            {testimonial.is_approved ? 'Approved' : 'Pending'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-1">
                                            {can.edit && (
                                                <button
                                                    type="button"
                                                    onClick={() => toggleApprove(testimonial)}
                                                    className="rounded-lg p-2 text-muted transition hover:bg-emerald-500/10 hover:text-emerald-600"
                                                    aria-label={
                                                        testimonial.is_approved
                                                            ? `Unpublish ${testimonial.name}`
                                                            : `Approve ${testimonial.name}`
                                                    }
                                                >
                                                    {testimonial.is_approved ? (
                                                        <EyeOff size={16} />
                                                    ) : (
                                                        <CheckCircle2 size={16} />
                                                    )}
                                                </button>
                                            )}
                                            {can.edit && (
                                                <Link
                                                    href={`/admin/testimonials/${testimonial.id}/edit`}
                                                    className="rounded-lg p-2 text-muted transition hover:bg-primary/10 hover:text-primary"
                                                    aria-label={`Edit ${testimonial.name}`}
                                                >
                                                    <Pencil size={16} />
                                                </Link>
                                            )}
                                            {can.delete && (
                                                <button
                                                    type="button"
                                                    onClick={() => setTarget(testimonial)}
                                                    className="rounded-lg p-2 text-muted transition hover:bg-red-500/10 hover:text-red-600"
                                                    aria-label={`Delete ${testimonial.name}`}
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
                                        No testimonials found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mt-6">
                <Pagination
                    links={testimonials.links ?? []}
                    meta={{ from: testimonials.from, to: testimonials.to, total: testimonials.total }}
                />
            </div>

            <Modal
                open={Boolean(target)}
                onClose={() => setTarget(null)}
                title="Delete testimonial?"
                description={target ? `The testimonial from "${target.name}" will be removed.` : ''}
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
