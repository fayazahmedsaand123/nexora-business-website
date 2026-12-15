import { Head, Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import CtaSection from '../Components/CtaSection';
import PageBanner from '../Components/PageBanner';
import Pagination from '../Components/ui/Pagination';
import PublicLayout from '../Layouts/PublicLayout';

export default function Projects({
    settings = {},
    projectList = {},
    categories = [],
    activeCategory = null,
    services = [],
    socials = [],
}) {
    const items = projectList.data ?? [];

    return (
        <PublicLayout services={services} socials={socials} settings={settings}>
            <Head title="Our Projects" />
            <PageBanner
                title="Our Projects"
                subtitle="Selected work that delivered measurable results for our clients."
                breadcrumbs={[{ label: 'Projects' }]}
            />

            <section className="section">
                <div className="container-page">
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href="/projects"
                            preserveScroll
                            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                                !activeCategory
                                    ? 'bg-primary text-white'
                                    : 'bg-surface-2 text-muted hover:text-primary'
                            }`}
                        >
                            All Projects
                        </Link>
                        {categories.map((category) => (
                            <Link
                                key={category.slug}
                                href={`/projects?category=${category.slug}`}
                                preserveScroll
                                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                                    activeCategory === category.slug
                                        ? 'bg-primary text-white'
                                        : 'bg-surface-2 text-muted hover:text-primary'
                                }`}
                            >
                                {category.name}
                            </Link>
                        ))}
                    </div>

                    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {items.map((project) => (
                            <article
                                key={project.id}
                                className="group overflow-hidden rounded-2xl border border-line bg-surface shadow-card"
                            >
                                <div className="relative h-52 overflow-hidden">
                                    <img
                                        src={project.image}
                                        alt={project.title}
                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                        loading="lazy"
                                    />
                                    {project.category && (
                                        <span className="absolute left-4 top-4 rounded-full bg-navy/85 px-3 py-1 text-xs font-semibold text-white">
                                            {project.category}
                                        </span>
                                    )}
                                </div>
                                <div className="p-6">
                                    <h2 className="font-display text-lg font-bold">{project.title}</h2>
                                    {project.completion_date && (
                                        <p className="mt-1 text-xs text-muted">
                                            Completed {project.completion_date}
                                        </p>
                                    )}
                                    <p className="mt-3 line-clamp-3 text-sm text-muted">{project.description}</p>
                                    <Link
                                        href={`/projects/${project.slug}`}
                                        className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:gap-2"
                                    >
                                        View Project <ArrowRight size={14} />
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>

                    {items.length === 0 && (
                        <p className="py-12 text-center text-muted">No projects found.</p>
                    )}

                    <div className="mt-10">
                        <Pagination
                            links={projectList.links ?? []}
                            meta={{
                                from: projectList.from,
                                to: projectList.to,
                                total: projectList.total,
                            }}
                        />
                    </div>
                </div>
            </section>

            <CtaSection settings={settings} />
        </PublicLayout>
    );
}
