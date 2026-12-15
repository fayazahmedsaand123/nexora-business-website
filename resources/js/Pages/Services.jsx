import { Head, Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import CtaSection from '../Components/CtaSection';
import PageBanner from '../Components/PageBanner';
import ServiceIcon from '../Components/ServiceIcon';
import Pagination from '../Components/ui/Pagination';
import PublicLayout from '../Layouts/PublicLayout';

export default function Services({ settings = {}, serviceList = {}, services = [], socials = [] }) {
    const items = serviceList.data ?? [];

    return (
        <PublicLayout services={services} socials={socials} settings={settings}>
            <Head title="Our Services" />
            <PageBanner
                title="Our Services"
                subtitle="Practical, professional solutions designed around your business goals."
                breadcrumbs={[{ label: 'Services' }]}
            />

            <section className="section">
                <div className="container-page">
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {items.map((service) => (
                            <article
                                key={service.id}
                                className="group overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition hover:-translate-y-1"
                            >
                                <div className="relative h-48 overflow-hidden">
                                    <img
                                        src={service.image}
                                        alt={service.name}
                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                        loading="lazy"
                                    />
                                    <span className="absolute bottom-4 left-4 grid h-11 w-11 place-items-center rounded-xl bg-primary text-white shadow-soft">
                                        <ServiceIcon name={service.icon} />
                                    </span>
                                </div>
                                <div className="p-6">
                                    <h2 className="font-display text-lg font-bold">{service.name}</h2>
                                    <p className="mt-2 text-sm text-muted">{service.short_description}</p>
                                    <Link
                                        href={`/services/${service.slug}`}
                                        className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:gap-2"
                                    >
                                        Learn More <ArrowRight size={14} />
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>

                    {items.length === 0 && (
                        <p className="py-12 text-center text-muted">Services coming soon.</p>
                    )}

                    <div className="mt-10">
                        <Pagination
                            links={serviceList.links ?? []}
                            meta={{
                                from: serviceList.from,
                                to: serviceList.to,
                                total: serviceList.total,
                            }}
                        />
                    </div>
                </div>
            </section>

            <CtaSection settings={settings} />
        </PublicLayout>
    );
}
