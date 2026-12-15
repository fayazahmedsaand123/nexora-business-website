import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Calendar, ExternalLink, User } from 'lucide-react';
import CtaSection from '../Components/CtaSection';
import PageBanner from '../Components/PageBanner';
import PublicLayout from '../Layouts/PublicLayout';

export default function ProjectDetail({ settings = {}, project = {}, related = [], services = [], socials = [] }) {
    const gallery = project.gallery ?? [];
    const meta = [
        [User, 'Client', project.client_name],
        [Calendar, 'Start Date', project.start_date],
        [Calendar, 'Completion', project.completion_date],
    ].filter(([, , value]) => value);

    return (
        <PublicLayout services={services} socials={socials} settings={settings}>
            <Head title={project.title} />
            <PageBanner
                title={project.title}
                subtitle={project.category}
                breadcrumbs={[{ label: 'Projects', href: '/projects' }, { label: project.title }]}
            />

            <section className="section">
                <div className="container-page grid gap-10 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <div className="overflow-hidden rounded-2xl shadow-card">
                            <img
                                src={project.image}
                                alt={project.title}
                                className="h-[300px] w-full object-cover sm:h-[420px]"
                                loading="lazy"
                            />
                        </div>

                        <h2 className="mt-8 font-display text-2xl font-extrabold sm:text-3xl">Project Overview</h2>
                        <p className="mt-4 whitespace-pre-line leading-relaxed text-muted">{project.description}</p>

                        {gallery.length > 0 && (
                            <div className="mt-8">
                                <h3 className="font-display text-xl font-bold">Project Gallery</h3>
                                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                    {gallery.map((image, i) => (
                                        <div key={i} className="overflow-hidden rounded-xl">
                                            <img
                                                src={image}
                                                alt={`${project.title} gallery ${i + 1}`}
                                                className="h-48 w-full object-cover transition hover:scale-105"
                                                loading="lazy"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <aside className="space-y-6">
                        <div className="card p-6">
                            <h3 className="font-display text-lg font-bold">Project Details</h3>
                            <dl className="mt-4 space-y-3 text-sm">
                                {project.category && (
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-muted">Category</dt>
                                        <dd className="text-right font-medium">{project.category}</dd>
                                    </div>
                                )}
                                {meta.map(([Icon, label, value]) => (
                                    <div key={label} className="flex items-center justify-between gap-4">
                                        <dt className="flex items-center gap-2 text-muted">
                                            <Icon size={15} /> {label}
                                        </dt>
                                        <dd className="text-right font-medium">{value}</dd>
                                    </div>
                                ))}
                                {project.status && (
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-muted">Status</dt>
                                        <dd className="text-right font-medium capitalize">{project.status}</dd>
                                    </div>
                                )}
                            </dl>
                            {project.project_url && (
                                <a
                                    href={project.project_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-outline mt-5 w-full"
                                >
                                    Visit Live Project <ExternalLink size={15} />
                                </a>
                            )}
                        </div>

                        <div className="rounded-2xl bg-navy p-6 text-white">
                            <h3 className="font-display text-lg font-bold">Have a similar project?</h3>
                            <p className="mt-2 text-sm text-white/75">
                                Let's discuss how we can deliver results for your business.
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

            {related.length > 0 && (
                <section className="section bg-surface">
                    <div className="container-page">
                        <div className="flex flex-wrap items-end justify-between gap-6">
                            <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Related Projects</h2>
                            <Link href="/projects" className="btn-outline">
                                All Projects <ArrowRight size={16} />
                            </Link>
                        </div>
                        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {related.map((item) => (
                                <Link
                                    key={item.id}
                                    href={`/projects/${item.slug}`}
                                    className="group overflow-hidden rounded-2xl border border-line bg-surface shadow-card"
                                >
                                    <div className="h-44 overflow-hidden">
                                        <img
                                            src={item.image}
                                            alt={item.title}
                                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            loading="lazy"
                                        />
                                    </div>
                                    <div className="p-5">
                                        {item.category && (
                                            <p className="text-xs font-semibold text-primary">{item.category}</p>
                                        )}
                                        <h3 className="mt-1 font-display text-lg font-bold">{item.title}</h3>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <CtaSection settings={settings} />
        </PublicLayout>
    );
}
