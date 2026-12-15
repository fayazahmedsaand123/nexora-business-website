import { Head } from '@inertiajs/react';
import { CheckCircle2, Paperclip, Send } from 'lucide-react';
import { useState } from 'react';
import PageBanner from '../Components/PageBanner';
import PublicLayout from '../Layouts/PublicLayout';
import { applyAjaxErrors, axios } from '../lib/ajax';
import { useToast } from '../Providers/ToastProvider';

const inputClass =
    'w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-content outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20';

const budgets = ['Under $5,000', '$5,000 - $10,000', '$10,000 - $25,000', '$25,000+'];

const emptyForm = {
    name: '',
    company_name: '',
    email: '',
    phone: '',
    service_required: '',
    budget: '',
    details: '',
    attachment: null,
};

export default function Quote({ settings = {}, serviceOptions = [], services = [], socials = [] }) {
    const toast = useToast();
    const [data, setData] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);
    const [sent, setSent] = useState(false);

    const update = (key, value) => {
        setData((prev) => ({ ...prev, [key]: value }));
        if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

    const submit = async (e) => {
        e.preventDefault();
        setProcessing(true);
        setErrors({});
        setSent(false);

        const formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
            if (key === 'attachment') {
                if (value instanceof File) formData.append('attachment', value);
            } else {
                formData.append(key, value ?? '');
            }
        });

        try {
            const response = await axios.post('/quote', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setData(emptyForm);
            setSent(true);
            toast.success(response.data.message || 'Your quote request has been received.');
        } catch (error) {
            applyAjaxErrors(error, setErrors, toast);
        } finally {
            setProcessing(false);
        }
    };

    return (
        <PublicLayout services={services} socials={socials} settings={settings}>
            <Head title="Request a Quote" />
            <PageBanner
                title="Request a Quote"
                subtitle="Tell us about your project and we will prepare a tailored proposal."
                breadcrumbs={[{ label: 'Request a Quote' }]}
            />

            <section className="section">
                <div className="container-page grid gap-10 lg:grid-cols-3">
                    <div className="lg:col-span-1">
                        <span className="eyebrow">Why Request a Quote</span>
                        <h2 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">
                            A clear, tailored proposal
                        </h2>
                        <p className="mt-4 text-muted">
                            Share your goals and constraints. We will respond with an honest assessment,
                            scope and pricing - no obligation.
                        </p>
                        <ul className="mt-6 space-y-3 text-sm text-muted">
                            {[
                                'Detailed scope and deliverables',
                                'Transparent, itemised pricing',
                                'Realistic timelines',
                                'A dedicated point of contact',
                            ].map((item) => (
                                <li key={item} className="flex items-center gap-2">
                                    <span className="h-1.5 w-1.5 rounded-full bg-primary" /> {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <form onSubmit={submit} className="card p-6 sm:p-8 lg:col-span-2" noValidate>
                        {sent && (
                            <div className="mb-5 flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-400">
                                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                                <span>Thank you! Your quote request has been received. We will respond shortly.</span>
                            </div>
                        )}

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-sm font-medium">Full Name *</label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => update('name', e.target.value)}
                                    className={inputClass}
                                />
                                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name[0]}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium">Company Name</label>
                                <input
                                    type="text"
                                    value={data.company_name}
                                    onChange={(e) => update('company_name', e.target.value)}
                                    className={inputClass}
                                />
                                {errors.company_name && (
                                    <p className="mt-1 text-xs text-red-600">{errors.company_name[0]}</p>
                                )}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium">Email Address *</label>
                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => update('email', e.target.value)}
                                    className={inputClass}
                                />
                                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email[0]}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium">Phone *</label>
                                <input
                                    type="text"
                                    value={data.phone}
                                    onChange={(e) => update('phone', e.target.value)}
                                    className={inputClass}
                                />
                                {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone[0]}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium">Service Required</label>
                                <select
                                    value={data.service_required}
                                    onChange={(e) => update('service_required', e.target.value)}
                                    className={inputClass}
                                >
                                    <option value="">Select a service</option>
                                    {serviceOptions.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium">Estimated Budget</label>
                                <select
                                    value={data.budget}
                                    onChange={(e) => update('budget', e.target.value)}
                                    className={inputClass}
                                >
                                    <option value="">Select a range</option>
                                    {budgets.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="mt-4">
                            <label className="mb-1 block text-sm font-medium">Project Details</label>
                            <textarea
                                rows={5}
                                value={data.details}
                                onChange={(e) => update('details', e.target.value)}
                                className={inputClass}
                                placeholder="Describe your project, goals and any relevant requirements."
                            />
                            {errors.details && <p className="mt-1 text-xs text-red-600">{errors.details[0]}</p>}
                        </div>

                        <div className="mt-4">
                            <label className="mb-1 block text-sm font-medium">
                                Attach a brief (optional)
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-line bg-surface px-4 py-3 text-sm text-muted transition hover:border-primary">
                                <Paperclip size={16} />
                                <span>{data.attachment ? data.attachment.name : 'PDF, DOC or image (max 5MB)'}</span>
                                <input
                                    type="file"
                                    className="hidden"
                                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                                    onChange={(e) => update('attachment', e.target.files?.[0] ?? null)}
                                />
                            </label>
                            {errors.attachment && (
                                <p className="mt-1 text-xs text-red-600">{errors.attachment[0]}</p>
                            )}
                        </div>

                        <button type="submit" className="btn-primary mt-6 w-full" disabled={processing}>
                            {processing ? 'Submitting...' : 'Submit Quote Request'}
                            {!processing && <Send size={16} />}
                        </button>
                    </form>
                </div>
            </section>
        </PublicLayout>
    );
}
