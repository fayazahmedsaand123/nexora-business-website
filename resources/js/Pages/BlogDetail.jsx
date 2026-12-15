import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Clock, Eye, User } from 'lucide-react';
import CtaSection from '../Components/CtaSection';
import PageBanner from '../Components/PageBanner';
import PublicLayout from '../Layouts/PublicLayout';

const prose =
    'space-y-4 leading-relaxed text-muted [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-content [&_h3]:mt-5 [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-content [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-primary [&_a]:underline';

export default function BlogDetail({ settings = {}, post = {}, recent = [], services = [], socials = [] }) {
    return (
        <PublicLayout services={services} socials={socials} settings={settings}>
            <Head title={post.title} />
            <PageBanner
                title={post.title}
                breadcrumbs={[{ label: 'Blog', href: '/blog' }, { label: post.title }]}
            />

            <section className="section">
                <div className="container-page grid gap-10 lg:grid-cols-3">
                    <article className="lg:col-span-2">
                        <div className="overflow-hidden rounded-2xl shadow-card">
                            <img
                                src={post.image}
                                alt={post.title}
                                className="h-[300px] w-full object-cover sm:h-[420px]"
                                loading="lazy"
                            />
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-muted">
                            {post.author && (
                                <span className="flex items-center gap-1.5">
                                    <User size={15} /> {post.author}
                                </span>
                            )}
                            <span className="flex items-center gap-1.5">
                                <Clock size={15} /> {post.published_at}
                            </span>
                            {post.category && (
                                <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary">
                                    {post.category}
                                </span>
                            )}
                            {post.views != null && (
                                <span className="flex items-center gap-1.5">
                                    <Eye size={15} /> {post.views} views
                                </span>
                            )}
                        </div>

                        <div
                            className={`mt-6 ${prose}`}
                            dangerouslySetInnerHTML={{ __html: post.content || '' }}
                        />

                        <Link href="/blog" className="btn-outline mt-10">
                            <ArrowLeft size={15} /> Back to Blog
                        </Link>
                    </article>

                    <aside>
                        <div className="card p-6">
                            <h3 className="font-display text-lg font-bold">Recent Articles</h3>
                            <div className="mt-4 space-y-4">
                                {recent.map((item) => (
                                    <Link
                                        key={item.id}
                                        href={`/blog/${item.slug}`}
                                        className="group flex gap-3"
                                    >
                                        <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-2">
                                            <img
                                                src={item.featured_image || '/assets/images/blog/blog-1.jpg'}
                                                alt={item.title}
                                                className="h-full w-full object-cover"
                                                loading="lazy"
                                            />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold leading-snug group-hover:text-primary">
                                                {item.title}
                                            </p>
                                            <p className="mt-1 text-xs text-muted">
                                                {item.published_at
                                                    ? new Date(item.published_at).toLocaleDateString('en-US', {
                                                          month: 'short',
                                                          day: 'numeric',
                                                          year: 'numeric',
                                                      })
                                                    : ''}
                                            </p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </aside>
                </div>
            </section>

            <CtaSection settings={settings} />
        </PublicLayout>
    );
}
