import { Head } from '@inertiajs/react';
import { Quote } from 'lucide-react';
import CtaSection from '../Components/CtaSection';
import PageBanner from '../Components/PageBanner';
import Stars from '../Components/Stars';
import Pagination from '../Components/ui/Pagination';
import PublicLayout from '../Layouts/PublicLayout';

function initials(name = '') {
    return name
        .split(' ')
        .map((part) => part.charAt(0))
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export default function Testimonials({ settings = {}, testimonialList = {}, services = [], socials = [] }) {
    const items = testimonialList.data ?? [];

    return (
        <PublicLayout services={services} socials={socials} settings={settings}>
            <Head title="Testimonials" />
            <PageBanner
                title="What Our Clients Say"
                subtitle="Honest feedback from the organisations we work with."
                breadcrumbs={[{ label: 'Testimonials' }]}
            />

            <section className="section">
                <div className="container-page">
                    {items.length === 0 ? (
                        <p className="text-center text-muted">Testimonials coming soon.</p>
                    ) : (
                        <>
                            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                {items.map((t) => (
                                    <div key={t.id} className="card flex flex-col p-6">
                                        <Quote size={28} className="text-primary/30" />
                                        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">
                                            {t.review}
                                        </p>
                                        <div className="mt-4">
                                            <Stars rating={t.rating} />
                                        </div>
                                        <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
                                            <span className="grid h-11 w-11 place-items-center rounded-full bg-primary/10 font-display text-sm font-bold text-primary">
                                                {initials(t.name)}
                                            </span>
                                            <div>
                                                <p className="text-sm font-bold">{t.name}</p>
                                                <p className="text-xs text-muted">
                                                    {[t.designation, t.company].filter(Boolean).join(' · ')}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-10">
                                <Pagination
                                    links={testimonialList.links ?? []}
                                    meta={{
                                        from: testimonialList.from,
                                        to: testimonialList.to,
                                        total: testimonialList.total,
                                    }}
                                />
                            </div>
                        </>
                    )}
                </div>
            </section>

            <CtaSection settings={settings} />
        </PublicLayout>
    );
}
