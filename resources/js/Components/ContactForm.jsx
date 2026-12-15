import { CheckCircle2, Send } from 'lucide-react';
import { useState } from 'react';
import { applyAjaxErrors, axios } from '../lib/ajax';
import { useToast } from '../Providers/ToastProvider';

const inputClass =
    'w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-content outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20';

const emptyForm = {
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
};

export default function ContactForm({ title = 'Send us a message', subtitle = 'We typically respond within one business day.' }) {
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

        try {
            const response = await axios.post('/contact', data);
            setData(emptyForm);
            setSent(true);
            toast.success(response.data.message || 'Thank you for your message.');
        } catch (error) {
            applyAjaxErrors(error, setErrors, toast);
        } finally {
            setProcessing(false);
        }
    };

    return (
        <form onSubmit={submit} className="card p-6 sm:p-8" noValidate>
            <h3 className="font-display text-xl font-bold">{title}</h3>
            <p className="mt-1 text-sm text-muted">{subtitle}</p>

            {sent && (
                <div className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                    <span>Your message has been sent successfully. We will be in touch soon.</span>
                </div>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                    <input
                        type="text"
                        placeholder="Full Name"
                        value={data.name}
                        onChange={(e) => update('name', e.target.value)}
                        className={inputClass}
                    />
                    {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name[0]}</p>}
                </div>
                <div>
                    <input
                        type="email"
                        placeholder="Email Address"
                        value={data.email}
                        onChange={(e) => update('email', e.target.value)}
                        className={inputClass}
                    />
                    {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email[0]}</p>}
                </div>
                <div>
                    <input
                        type="text"
                        placeholder="Phone (optional)"
                        value={data.phone}
                        onChange={(e) => update('phone', e.target.value)}
                        className={inputClass}
                    />
                    {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone[0]}</p>}
                </div>
                <div>
                    <input
                        type="text"
                        placeholder="Subject"
                        value={data.subject}
                        onChange={(e) => update('subject', e.target.value)}
                        className={inputClass}
                    />
                    {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject[0]}</p>}
                </div>
            </div>

            <div className="mt-4">
                <textarea
                    rows={5}
                    placeholder="Your Message"
                    value={data.message}
                    onChange={(e) => update('message', e.target.value)}
                    className={inputClass}
                />
                {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message[0]}</p>}
            </div>

            <button type="submit" className="btn-primary mt-5 w-full" disabled={processing}>
                {processing ? 'Sending...' : 'Send Message'}
                {!processing && <Send size={16} />}
            </button>
        </form>
    );
}
