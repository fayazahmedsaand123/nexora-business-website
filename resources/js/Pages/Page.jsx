import { Head } from '@inertiajs/react';
import PageBanner from '../Components/PageBanner';
import PublicLayout from '../Layouts/PublicLayout';

const prose =
    'space-y-4 leading-relaxed text-muted [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-content [&_h3]:mt-6 [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-content [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-primary [&_a]:underline';

export default function Page({ settings = {}, page = {}, services = [], socials = [] }) {
    return (
        <PublicLayout services={services} socials={socials} settings={settings}>
            <Head title={page.title} />
            <PageBanner
                title={page.title}
                subtitle={page.description}
                breadcrumbs={[{ label: page.title }]}
            />

            <section className="section">
                <div className="container-page max-w-3xl">
                    <div
                        className={prose}
                        dangerouslySetInnerHTML={{ __html: page.content || '' }}
                    />
                    {page.published_at && (
                        <p className="mt-10 border-t border-line pt-4 text-xs text-muted">
                            Last updated {page.published_at}
                        </p>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
