import { Head } from '@inertiajs/react';
import { Mail } from 'lucide-react';
import CtaSection from '../Components/CtaSection';
import PageBanner from '../Components/PageBanner';
import SocialIcon from '../Components/SocialIcon';
import PublicLayout from '../Layouts/PublicLayout';

export default function Team({ settings = {}, team = [], services = [], socials = [] }) {
    return (
        <PublicLayout services={services} socials={socials} settings={settings}>
            <Head title="Our Team" />
            <PageBanner
                title="Our Team"
                subtitle="Experienced professionals dedicated to your success."
                breadcrumbs={[{ label: 'Our Team' }]}
            />

            <section className="section">
                <div className="container-page">
                    {team.length === 0 ? (
                        <p className="text-center text-muted">Team profiles coming soon.</p>
                    ) : (
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                            {team.map((member) => (
                                <article
                                    key={member.id}
                                    className="group overflow-hidden rounded-2xl border border-line bg-surface shadow-card"
                                >
                                    <div className="relative h-72 overflow-hidden">
                                        <img
                                            src={member.image}
                                            alt={member.name}
                                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            loading="lazy"
                                        />
                                        <div className="absolute inset-x-0 bottom-0 flex translate-y-full justify-center gap-2 bg-gradient-to-t from-navy/90 to-transparent p-4 transition-transform duration-300 group-hover:translate-y-0">
                                            {['linkedin', 'facebook', 'instagram'].map(
                                                (network) =>
                                                    member[network] && (
                                                        <a
                                                            key={network}
                                                            href={member[network]}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            aria-label={`${member.name} on ${network}`}
                                                            className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white hover:bg-primary"
                                                        >
                                                            <SocialIcon name={network} size={16} />
                                                        </a>
                                                    ),
                                            )}
                                            {member.email && (
                                                <a
                                                    href={`mailto:${member.email}`}
                                                    aria-label={`Email ${member.name}`}
                                                    className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white hover:bg-primary"
                                                >
                                                    <Mail size={16} />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        <h2 className="font-display text-xl font-bold">{member.name}</h2>
                                        <p className="text-sm font-medium text-primary">{member.designation}</p>
                                        {member.biography && (
                                            <p className="mt-3 line-clamp-3 text-sm text-muted">
                                                {member.biography}
                                            </p>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <CtaSection settings={settings} />
        </PublicLayout>
    );
}
