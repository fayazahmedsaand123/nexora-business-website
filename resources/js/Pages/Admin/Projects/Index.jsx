import { Link, router, usePage } from '@inertiajs/react';
import { Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Modal from '../../../Components/ui/Modal';
import Pagination from '../../../Components/ui/Pagination';
import { useToast } from '../../../Providers/ToastProvider';

const statusStyles = {
    completed: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    in_progress: 'bg-primary/10 text-primary',
    on_hold: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    cancelled: 'bg-surface-2 text-muted',
};

const statusLabels = {
    completed: 'Completed',
    in_progress: 'In Progress',
    on_hold: 'On Hold',
    cancelled: 'Cancelled',
};

export default function Index({ projects = {}, categories = [], filters = {}, can = {} }) {
    const { flash } = usePage().props;
    const toast = useToast();
    const [q, setQ] = useState(filters.q || '');
    const [status, setStatus] = useState(filters.status || '');
    const [category, setCategory] = useState(filters.category || '');
    const [target, setTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const visit = (nextQ, nextStatus, nextCategory) =>
        router.get(
            '/admin/projects',
            {
                ...(nextQ ? { q: nextQ } : {}),
                ...(nextStatus ? { status: nextStatus } : {}),
                ...(nextCategory ? { category: nextCategory } : {}),
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );

    const submitSearch = (e) => {
        e.preventDefault();
        visit(q, status, category);
    };

    const changeStatus = (value) => {
        setStatus(value);
        visit(q, value, category);
    };

    const changeCategory = (value) => {
        setCategory(value);
        visit(q, status, value);
    };

    const confirmDelete = () => {
        if (!target) return;
        setDeleting(true);
        router.delete(`/admin/projects/${target.slug}`, {
            preserveScroll: true,
            onSuccess: () => setTarget(null),
            onFinish: () => setDeleting(false),
        });
    };

    const items = projects.data ?? [];

    return (
        <AdminLayout title="Projects">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">Projects Management</h1>
                    <p className="mt-1 text-sm text-muted">Showcase completed and ongoing client work.</p>
                </div>
                {can.create && (
                    <Link href="/admin/projects/create" className="btn-primary">
                        <Plus size={16} /> New Project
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
                            placeholder="Search projects, clients…"
                            className="w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                    </form>
                    <select
                        value={category}
                        onChange={(e) => changeCategory(e.target.value)}
                        className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary"
                    >
                        <option value="">All Categories</option>
                        {categories.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.name}
                            </option>
                        ))}
                    </select>
                    <select
                        value={status}
                        onChange={(e) => changeStatus(e.target.value)}
                        className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary"
                    >
                        <option value="">All Status</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="on_hold">On Hold</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>
            </div>

            <div className="card mt-4 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[820px] text-left text-sm">
                        <thead className="border-b border-line bg-surface-2 text-xs uppercase tracking-wide text-muted">
                            <tr>
                                <th className="px-4 py-3 font-semibold">Project</th>
                                <th className="px-4 py-3 font-semibold">Category</th>
                                <th className="px-4 py-3 font-semibold">Status</th>
                                <th className="px-4 py-3 font-semibold">Gallery</th>
                                <th className="px-4 py-3 font-semibold">Order</th>
                                <th className="px-4 py-3 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {items.map((project) => (
                                <tr key={project.id} className="hover:bg-surface-2/50">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={project.image || '/assets/images/projects/project-1.jpg'}
                                                alt={project.title}
                                                className="h-11 w-11 rounded-lg object-cover"
                                                loading="lazy"
                                            />
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold">
                                                    {project.title}
                                                    {project.is_featured && (
                                                        <Star
                                                            size={13}
                                                            className="ml-1.5 inline fill-accent text-accent"
                                                            aria-label="Featured"
                                                        />
                                                    )}
                                                </p>
                                                <p className="truncate text-xs text-muted">
                                                    /{project.slug}
                                                    {project.client_name ? ` · ${project.client_name}` : ''}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-muted">{project.category?.name || '—'}</td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                statusStyles[project.status] || statusStyles.cancelled
                                            }`}
                                        >
                                            {statusLabels[project.status] || project.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-muted">{project.images_count ?? 0}</td>
                                    <td className="px-4 py-3 text-muted">{project.display_order}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-1">
                                            {can.edit && (
                                                <Link
                                                    href={`/admin/projects/${project.slug}/edit`}
                                                    className="rounded-lg p-2 text-muted transition hover:bg-primary/10 hover:text-primary"
                                                    aria-label={`Edit ${project.title}`}
                                                >
                                                    <Pencil size={16} />
                                                </Link>
                                            )}
                                            {can.delete && (
                                                <button
                                                    type="button"
                                                    onClick={() => setTarget(project)}
                                                    className="rounded-lg p-2 text-muted transition hover:bg-red-500/10 hover:text-red-600"
                                                    aria-label={`Delete ${project.title}`}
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
                                    <td colSpan={6} className="px-4 py-12 text-center text-muted">
                                        No projects found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mt-6">
                <Pagination
                    links={projects.links ?? []}
                    meta={{ from: projects.from, to: projects.to, total: projects.total }}
                />
            </div>

            <Modal
                open={Boolean(target)}
                onClose={() => setTarget(null)}
                title="Delete project?"
                description={target ? `"${target.title}" will be removed from your website.` : ''}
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
                <p className="text-sm text-muted">
                    This action cannot be undone. All gallery images for this project will also be removed.
                </p>
            </Modal>
        </AdminLayout>
    );
}
