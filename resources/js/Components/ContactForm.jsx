import { useForm } from '@inertiajs/react';
import { Send } from 'lucide-react';
import { useToast } from '../Providers/ToastProvider';

const inputClass =
    'w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-content outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20';

export default function ContactForm({ title = 'Send us a message', subtitle = 'We typically respond within one business day.' }) {
    const toast = useToast();
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/contact', {
            preserveScroll: true,
            onSuccess: (page) => {
                reset();
                if (page.props.flash?.success) toast.success(page.props.flash.success);
            },
        });
    };

    return (
        <form onSubmit={submit} className="card p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold">{title}</h3>
            <p className="mt-1 text-sm text-muted">{subtitle}</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                    <input
                        type="text"
                        placeholder="Full Name"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        className={inputClass}
                        required
                    />
                    {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                </div>
                <div>
                    <input
                        type="email"
                        placeholder="Email Address"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        className={inputClass}
                        required
                    />
                    {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>
                <div>
                    <input
                        type="text"
                        placeholder="Phone (optional)"
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        className={inputClass}
                    />
                    {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                </div>
                <div>
                    <input
                        type="text"
                        placeholder="Subject"
                        value={data.subject}
                        onChange={(e) => setData('subject', e.target.value)}
                        className={inputClass}
                        required
                    />
                    {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject}</p>}
                </div>
            </div>

            <div className="mt-4">
                <textarea
                    rows={5}
                    placeholder="Your Message"
                    value={data.message}
                    onChange={(e) => setData('message', e.target.value)}
                    className={inputClass}
                    required
                />
                {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
            </div>

            <button type="submit" className="btn-primary mt-5 w-full" disabled={processing}>
                {processing ? 'Sending…' : 'Send Message'}
                {!processing && <Send size={16} />}
            </button>
        </form>
    );
}
