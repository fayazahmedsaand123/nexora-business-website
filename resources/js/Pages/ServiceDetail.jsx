import { Head, Link } from '@inertiajs/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import CtaSection from '../Components/CtaSection';
import PageBanner from '../Components/PageBanner';
import ServiceIcon from '../Components/ServiceIcon';
import PublicLayout from '../Layouts/PublicLayout';

export default function ServiceDetail({ settings = {}, service = {}, otherServices = [], services = [], socials = [] }) {
    const features = service.features ?? [];

    return (
        <PublicLayout services={services} socials={socials} settings={settings}>
            <Head title={service.name} />
            <PageBanner
                title={service.name}
                subtitle={service.short_description}
                breadcrumbs={[{ label: 'Services', href: '/services' }, { label: service.name }]}
            />

            <section className="section">
                <div className="container-page grid gap-10 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <div className="overflow-hidden rounded-2xl shadow-card">
                            <img
                                src={service.image}
                                alt={service.name}
                                className="h-[300px] w-full object-cover sm:h-[400px]"
                                loading="lazy"
                            />
                        </div>

                        <div className="mt-8 flex items-center gap-3">
                            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-lightblue text-primary dark:bg-primary/15 dark:text-primary-light">
                                <ServiceIcon name={service.icon} size={22} />
                            </span>
                            <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                                Service Overview
                            </h2>
                        </div>

                        <p className="mt-4 whitespace-pre-line leading-relaxed text-muted">
                            {service.full_description || service.short_description}
                        </p>

                        {features.length > 0 && (
                            <div className="mt-8">
                                <h3 className="font-display text-xl font-bold">What's included</h3>
                                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                                    {features.map((feature) => (
                                        <li
                                            key={feature}
                                            className="flex items-start gap-3 rounded-xl border border-line bg-surface p-4 text-sm"
                                        >
                                            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-primary" />
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    <aside className="space-y-6">
                        <div className="card p-6">
                            <h3 className="font-display text-lg font-bold">Other Services</h3>
                            <ul className="mt-4 space-y-1">
                                {otherServices.map((other) => (
                                    <li key={other.slug}>
                                        <Link
                                            href={`/services/${other.slug}`}
                                            className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-surface-2 hover:text-primary"
                                        >
                                            {other.name}
                                            <ArrowRight size={14} />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="rounded-2xl bg-navy p-6 text-white">
                            <h3 className="font-display text-lg font-bold">Need this service?</h3>
                            <p className="mt-2 text-sm text-white/75">
                                Tell us about your project and we will prepare a tailored quote.
                            </p>
                            <Link
                                href="/quote"
                                className="mt-4 inline-flex items-center gap-1 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-dark"
                            >
                                Request a Quote <ArrowRight size={14} />
                            </Link>
                        </div>
                    </aside>
                </div>
            </section>

            <CtaSection settings={settings} />
        </PublicLayout>
    );
}
