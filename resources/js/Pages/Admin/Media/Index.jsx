import { router, useForm, usePage } from '@inertiajs/react';
import { FileText, Film, Image as ImageIcon, Music, Search, Trash2, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Modal from '../../../Components/ui/Modal';
import Pagination from '../../../Components/ui/Pagination';
import { useToast } from '../../../Providers/ToastProvider';

const typeStyles = {
    image: 'bg-primary/10 text-primary',
    document: 'bg-accent/15 text-accent-dark dark:text-accent',
    video: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    audio: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    other: 'bg-surface-2 text-muted',
};

const typeIcons = {
    image: ImageIcon,
    document: FileText,
    video: Film,
    audio: Music,
    other: FileText,
};

const formatBytes = (bytes = 0) => {
    if (!bytes) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
};

export default function Index({ files = {}, filters = {}, can = {} }) {
    const { flash } = usePage().props;
    const toast = useToast();
    const inputRef = useRef(null);
    const [q, setQ] = useState(filters.q || '');
    const [type, setType] = useState(filters.type || '');
    const [target, setTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, post, processing, errors, reset, progress } = useForm({ files: [] });

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const visit = (nextQ, nextType) =>
        router.get(
            '/admin/media',
            {
                ...(nextQ ? { q: nextQ } : {}),
                ...(nextType ? { type: nextType } : {}),
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );

    const submitSearch = (e) => {
        e.preventDefault();
        visit(q, type);
    };

    const changeType = (value) => {
        setType(value);
        visit(q, value);
    };

    const upload = (selected) => {
        setData('files', Array.from(selected || []));
    };

    const submitUpload = (e) => {
        e.preventDefault();
        if (!data.files?.length) return;

        post('/admin/media', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset('files');
                if (inputRef.current) inputRef.current.value = '';
            },
        });
    };

    const confirmDelete = () => {
        if (!target) return;
        setDeleting(true);
        router.delete(`/admin/media/${target.id}`, {
            preserveScroll: true,
            onSuccess: () => setTarget(null),
            onFinish: () => setDeleting(false),
        });
    };

    const items = files.data ?? [];

    return (
        <AdminLayout title="Media Library">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">Media Library</h1>
                    <p className="mt-1 text-sm text-muted">
                        Upload and manage images, documents and media files used across your website.
                    </p>
                </div>
            </div>

            {can.create && (
                <form onSubmit={submitUpload} className="card mt-6 p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <div className="flex-1">
                            <label className="btn-outline cursor-pointer">
                                <Upload size={16} /> Choose Files
                                <input
                                    ref={inputRef}
                                    type="file"
                                    multiple
                                    className="hidden"
                                    accept=".jpg,.jpeg,.png,.webp,.gif,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.mp4,.webm,.mp3,.zip"
                                    onChange={(e) => upload(e.target.files)}
                                />
                            </label>
                            <p className="mt-2 text-xs text-muted">
                                {data.files?.length
                                    ? `${data.files.length} file(s) selected: ${data.files
                                          .map((file) => file.name)
                                          .join(', ')}`
                                    : 'Images, documents, video, audio or ZIP — max 5MB each, up to 20 files.'}
                            </p>
                        </div>
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={processing || !data.files?.length}
                        >
                            <Upload size={16} /> {processing ? `Uploading ${progress ?? 0}%…` : 'Upload Files'}
                        </button>
                    </div>
                    {errors.files && <p className="mt-2 text-sm text-red-600">{errors.files}</p>}
                    {errors['files.0'] && <p className="mt-2 text-sm text-red-600">{errors['files.0']}</p>}
                </form>
            )}

            <div className="card mt-6 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <form onSubmit={submitSearch} className="relative flex-1">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                        <input
                            type="text"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Search files…"
                            className="w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                    </form>
                    <select
                        value={type}
                        onChange={(e) => changeType(e.target.value)}
                        className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary"
                    >
                        <option value="">All Types</option>
                        <option value="image">Images</option>
                        <option value="document">Documents</option>
                        <option value="video">Videos</option>
                        <option value="audio">Audio</option>
                        <option value="other">Other</option>
                    </select>
                </div>
            </div>

            {items.length === 0 ? (
                <div className="card mt-4 px-4 py-16 text-center text-muted">No media files found.</div>
            ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {items.map((file) => {
                        const Icon = typeIcons[file.type] || FileText;
                        const isImage = file.type === 'image';

                        return (
                            <div key={file.id} className="card overflow-hidden">
                                <div className="relative flex h-36 items-center justify-center bg-surface-2">
                                    {isImage ? (
                                        <img
                                            src={file.url || `/${file.path}`}
                                            alt={file.name}
                                            className="h-full w-full object-cover"
                                            loading="lazy"
                                        />
                                    ) : (
                                        <Icon size={36} className="text-muted" />
                                    )}
                                    <span
                                        className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                                            typeStyles[file.type] || typeStyles.other
                                        }`}
                                    >
                                        {file.type}
                                    </span>
                                </div>
                                <div className="p-3">
                                    <p className="truncate text-sm font-semibold" title={file.name}>
                                        {file.name}
                                    </p>
                                    <p className="mt-0.5 text-xs text-muted">{formatBytes(file.size)}</p>
                                    <div className="mt-3 flex items-center justify-between gap-2">
                                        <a
                                            href={file.url || `/${file.path}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-xs font-semibold text-primary hover:underline"
                                        >
                                            Preview
                                        </a>
                                        {can.delete && (
                                            <button
                                                type="button"
                                                onClick={() => setTarget(file)}
                                                className="rounded-lg p-1.5 text-muted transition hover:bg-red-500/10 hover:text-red-600"
                                                aria-label={`Delete ${file.name}`}
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <div className="mt-6">
                <Pagination
                    links={files.links ?? []}
                    meta={{ from: files.from, to: files.to, total: files.total }}
                />
            </div>

            <Modal
                open={Boolean(target)}
                onClose={() => setTarget(null)}
                title="Delete file?"
                description={target ? `"${target.name}" will be permanently removed.` : ''}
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
