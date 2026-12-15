import { Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, Mail, Phone, Trash2, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Modal from '../../../Components/ui/Modal';
import { useToast } from '../../../Providers/ToastProvider';

const statusLabels = {
    new: 'New',
    in_progress: 'In Progress',
    replied: 'Replied',
    closed: 'Closed',
};

export default function Show({ enquiry, statuses = [], can = {} }) {
    const { flash } = usePage().props;
    const toast = useToast();
    const [status, setStatus] = useState(enquiry.status);
    const [confirming, setConfirming] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const saveStatus = (e) => {
        e.preventDefault();
        router.patch(`/admin/enquiries/${enquiry.id}/status`, { status }, { preserveScroll: true });
    };

    const confirmDelete = () => {
        setDeleting(true);
        router.delete(`/admin/enquiries/${enquiry.id}`, {
            onFinish: () => setDeleting(false),
        });
    };

    return (
        <AdminLayout title="Enquiry Details">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <Link
                        href="/admin/enquiries"
                        className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-primary"
                    >
                        <ArrowLeft size={16} /> Back to enquiries
                    </Link>
                    <h1 className="mt-3 font-display text-2xl font-extrabold">{enquiry.subject}</h1>
                    <p className="mt-1 text-sm text-muted">
                        Received {new Date(enquiry.created_at).toLocaleString()}
                    </p>
                </div>
                {can.delete && (
                    <button
                        type="button"
                        onClick={() => setConfirming(true)}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-500/10"
                    >
                        <Trash2 size={16} /> Delete
                    </button>
                )}
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-3">
                <div className="card p-5 lg:col-span-2">
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Message</h2>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{enquiry.message}</p>
                </div>

                <div className="space-y-4">
                    <div className="card p-5">
                        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Sender</h2>
                        <dl className="mt-3 space-y-3 text-sm">
                            <div className="flex items-start gap-2">
                                <User size={16} className="mt-0.5 text-muted" />
                                <div>
                                    <dt className="text-xs text-muted">Name</dt>
                                    <dd className="font-medium">{enquiry.name}</dd>
                                </div>
                            </div>
                            <div className="flex items-start gap-2">
                                <Mail size={16} className="mt-0.5 text-muted" />
                                <div>
                                    <dt className="text-xs text-muted">Email</dt>
                                    <dd>
                                        <a href={`mailto:${enquiry.email}`} className="font-medium text-primary hover:underline">
                                            {enquiry.email}
                                        </a>
                                    </dd>
                                </div>
                            </div>
                            {enquiry.phone && (
                                <div className="flex items-start gap-2">
                                    <Phone size={16} className="mt-0.5 text-muted" />
                                    <div>
                                        <dt className="text-xs text-muted">Phone</dt>
                                        <dd>
                                            <a href={`tel:${enquiry.phone}`} className="font-medium hover:underline">
                                                {enquiry.phone}
                                            </a>
                                        </dd>
                                    </div>
                                </div>
                            )}
                        </dl>
                    </div>

                    <div className="card p-5">
                        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Status</h2>
                        {can.edit ? (
                            <form onSubmit={saveStatus} className="mt-3 flex items-center gap-2">
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="flex-1 rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
                                >
                                    {statuses.map((item) => (
                                        <option key={item} value={item}>
                                            {statusLabels[item] || item}
                                        </option>
                                    ))}
                                </select>
                                <button type="submit" className="btn-primary px-4 py-2 text-sm" disabled={status === enquiry.status}>
                                    Save
                                </button>
                            </form>
                        ) : (
                            <p className="mt-3 text-sm font-semibold">{statusLabels[enquiry.status] || enquiry.status}</p>
                        )}
                        <p className="mt-3 text-xs text-muted">
                            IP address: {enquiry.ip_address || '-'}
                        </p>
                    </div>
                </div>
            </div>

            <Modal
                open={confirming}
                onClose={() => setConfirming(false)}
                title="Delete enquiry?"
                description={`The enquiry from "${enquiry.name}" will be removed.`}
                footer={
                    <>
                        <button type="button" className="btn-outline" onClick={() => setConfirming(false)}>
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
