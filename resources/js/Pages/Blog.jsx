import { Head, Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import CtaSection from '../Components/CtaSection';
import PageBanner from '../Components/PageBanner';
import Pagination from '../Components/ui/Pagination';
import PublicLayout from '../Layouts/PublicLayout';

export default function Blog({
    settings = {},
    postList = {},
    categories = [],
    activeCategory = null,
    services = [],
    socials = [],
}) {
    const items = postList.data ?? [];

    return (
        <PublicLayout services={services} socials={socials} settings={settings}>
            <Head title="Blog" />
            <PageBanner
                title="Latest Insights"
                subtitle="Practical thinking on strategy, technology and business growth."
                breadcrumbs={[{ label: 'Blog' }]}
            />

            <section className="section">
                <div className="container-page">
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href="/blog"
                            preserveScroll
                            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                                !activeCategory
                                    ? 'bg-primary text-white'
                                    : 'bg-surface-2 text-muted hover:text-primary'
                            }`}
                        >
                            All Posts
                        </Link>
                        {categories.map((category) => (
                            <Link
                                key={category.slug}
                                href={`/blog?category=${category.slug}`}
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
                        {items.map((post) => (
                            <article
                                key={post.id}
                                className="group overflow-hidden rounded-2xl border border-line bg-surface shadow-card"
                            >
                                <div className="relative h-48 overflow-hidden">
                                    <img
                                        src={post.image}
                                        alt={post.title}
                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                        loading="lazy"
                                    />
                                    {post.category && (
                                        <span className="absolute left-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">
                                            {post.category}
                                        </span>
                                    )}
                                </div>
                                <div className="p-6">
                                    <p className="text-xs text-muted">
                                        {post.author ? `${post.author} · ` : ''}
                                        {post.published_at}
                                    </p>
                                    <h2 className="mt-2 font-display text-lg font-bold leading-snug">
                                        {post.title}
                                    </h2>
                                    <p className="mt-2 line-clamp-3 text-sm text-muted">{post.short_description}</p>
                                    <Link
                                        href={`/blog/${post.slug}`}
                                        className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:gap-2"
                                    >
                                        Read More <ArrowRight size={14} />
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>

                    {items.length === 0 && (
                        <p className="py-12 text-center text-muted">No articles found.</p>
                    )}

                    <div className="mt-10">
                        <Pagination
                            links={postList.links ?? []}
                            meta={{ from: postList.from, to: postList.to, total: postList.total }}
                        />
                    </div>
                </div>
            </section>

            <CtaSection settings={settings} />
        </PublicLayout>
    );
}
