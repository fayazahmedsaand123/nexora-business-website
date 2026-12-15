import { Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, Building2, Download, Mail, Phone, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Modal from '../../../Components/ui/Modal';
import { useToast } from '../../../Providers/ToastProvider';

const statusLabels = {
    new: 'New',
    in_progress: 'In Progress',
    quoted: 'Quoted',
    accepted: 'Accepted',
    rejected: 'Rejected',
    closed: 'Closed',
};

export default function Show({ quote, statuses = [], can = {} }) {
    const { flash } = usePage().props;
    const toast = useToast();
    const [status, setStatus] = useState(quote.status);
    const [confirming, setConfirming] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const saveStatus = (e) => {
        e.preventDefault();
        router.patch(`/admin/quotes/${quote.id}/status`, { status }, { preserveScroll: true });
    };

    const confirmDelete = () => {
        setDeleting(true);
        router.delete(`/admin/quotes/${quote.id}`, {
            onFinish: () => setDeleting(false),
        });
    };

    return (
        <AdminLayout title="Quote Request Details">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <Link
                        href="/admin/quotes"
                        className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-primary"
                    >
                        <ArrowLeft size={16} /> Back to quote requests
                    </Link>
                    <h1 className="mt-3 font-display text-2xl font-extrabold">
                        Quote Request from {quote.name}
                    </h1>
                    <p className="mt-1 text-sm text-muted">
                        Received {new Date(quote.created_at).toLocaleString()}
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
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Project Details</h2>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">
                        {quote.details || 'No additional details were provided.'}
                    </p>
                    <dl className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
                        <div>
                            <dt className="text-xs text-muted">Service Required</dt>
                            <dd className="mt-1 text-sm font-medium">{quote.service_required || '-'}</dd>
                        </div>
                        <div>
                            <dt className="text-xs text-muted">Estimated Budget</dt>
                            <dd className="mt-1 text-sm font-medium">{quote.budget || '-'}</dd>
                        </div>
                    </dl>
                    {quote.attachment && (
                        <div className="mt-5 border-t border-line pt-5">
                            <p className="text-xs text-muted">Attachment</p>
                            {quote.has_attachment ? (
                                <a
                                    href={`/admin/quotes/${quote.id}/attachment`}
                                    className="mt-2 inline-flex items-center gap-2 rounded-xl border border-line px-3.5 py-2 text-sm font-semibold transition hover:border-primary hover:text-primary"
                                >
                                    <Download size={16} /> Download attachment
                                </a>
                            ) : (
                                <p className="mt-2 text-sm text-muted">Attachment file is no longer available.</p>
                            )}
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                    <div className="card p-5">
                        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Requester</h2>
                        <dl className="mt-3 space-y-3 text-sm">
                            <div>
                                <dt className="text-xs text-muted">Name</dt>
                                <dd className="font-medium">{quote.name}</dd>
                            </div>
                            {quote.company_name && (
                                <div className="flex items-start gap-2">
                                    <Building2 size={16} className="mt-0.5 text-muted" />
                                    <div>
                                        <dt className="text-xs text-muted">Company</dt>
                                        <dd className="font-medium">{quote.company_name}</dd>
                                    </div>
                                </div>
                            )}
                            <div className="flex items-start gap-2">
                                <Mail size={16} className="mt-0.5 text-muted" />
                                <div>
                                    <dt className="text-xs text-muted">Email</dt>
                                    <dd>
                                        <a href={`mailto:${quote.email}`} className="font-medium text-primary hover:underline">
                                            {quote.email}
                                        </a>
                                    </dd>
                                </div>
                            </div>
                            <div className="flex items-start gap-2">
                                <Phone size={16} className="mt-0.5 text-muted" />
                                <div>
                                    <dt className="text-xs text-muted">Phone</dt>
                                    <dd>
                                        <a href={`tel:${quote.phone}`} className="font-medium hover:underline">
                                            {quote.phone}
                                        </a>
                                    </dd>
                                </div>
                            </div>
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
                                <button type="submit" className="btn-primary px-4 py-2 text-sm" disabled={status === quote.status}>
                                    Save
                                </button>
                            </form>
                        ) : (
                            <p className="mt-3 text-sm font-semibold">{statusLabels[quote.status] || quote.status}</p>
                        )}
                        <p className="mt-3 text-xs text-muted">
                            IP address: {quote.ip_address || '-'}
                        </p>
                    </div>
                </div>
            </div>

            <Modal
                open={confirming}
                onClose={() => setConfirming(false)}
                title="Delete quote request?"
                description={`The request from "${quote.name}" will be removed.`}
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
