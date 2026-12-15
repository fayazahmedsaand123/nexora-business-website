import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    Clock,
    Code,
    ShieldCheck,
    Star,
    TrendingUp,
} from 'lucide-react';
import CtaSection from '../Components/CtaSection';
import PageBanner from '../Components/PageBanner';
import SocialIcon from '../Components/SocialIcon';
import Stars from '../Components/Stars';
import PublicLayout from '../Layouts/PublicLayout';

const values = [
    { icon: ShieldCheck, title: 'Integrity', text: 'We act with honesty and transparency in every engagement.' },
    { icon: Star, title: 'Quality', text: 'We hold ourselves to a high standard and never cut corners.' },
    { icon: TrendingUp, title: 'Impact', text: 'We focus on measurable outcomes that move your business forward.' },
    { icon: Clock, title: 'Reliability', text: 'We deliver on time and remain accountable long after launch.' },
    { icon: Code, title: 'Innovation', text: 'We apply modern, proven technology to solve real problems.' },
    { icon: CheckCircle2, title: 'Partnership', text: 'We work as an extension of your team, not just a vendor.' },
];

export default function About({ settings = {}, team = [], stats = {}, services = [], socials = [] }) {
    return (
        <PublicLayout services={services} socials={socials} settings={settings}>
            <Head title="About Us" />
            <PageBanner
                title="About Our Business"
                subtitle={settings.business_description}
                breadcrumbs={[{ label: 'About Us' }]}
            />

            <section className="section">
                <div className="container-page grid items-center gap-12 lg:grid-cols-2">
                    <div className="relative">
                        <div className="overflow-hidden rounded-3xl shadow-card">
                            <img
                                src="/assets/images/banners/about.jpg"
                                alt="Our team collaborating in a modern office"
                                className="h-[320px] w-full object-cover sm:h-[460px]"
                                loading="lazy"
                            />
                        </div>
                        <div className="absolute -right-4 -top-4 rounded-2xl bg-primary px-6 py-4 text-white shadow-card">
                            <p className="font-display text-3xl font-extrabold">{stats.years}+</p>
                            <p className="text-xs">Years of Experience</p>
                        </div>
                    </div>

                    <div>
                        <span className="eyebrow">Who We Are</span>
                        <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
                            A professional partner for ambitious organisations
                        </h2>
                        <p className="mt-4 text-muted">
                            We help businesses modernise operations, adopt reliable technology and grow
                            with confidence — combining strategic thinking with hands-on delivery.
                        </p>
                        <p className="mt-3 text-muted">
                            Our multidisciplinary team works across strategy, technology and operations to
                            deliver solutions that are practical, secure and built to last.
                        </p>

                        <div className="mt-7 grid gap-4 sm:grid-cols-3">
                            {[
                                ['Our Mission', 'Deliver lasting value through expert, accountable work.'],
                                ['Our Vision', 'Be the trusted partner behind resilient businesses.'],
                                ['Our Promise', 'Clear communication and measurable results.'],
                            ].map(([title, text]) => (
                                <div key={title} className="rounded-xl border border-line bg-surface p-4">
                                    <p className="text-sm font-bold text-primary">{title}</p>
                                    <p className="mt-1 text-xs text-muted">{text}</p>
                                </div>
                            ))}
                        </div>

                        <Link href="/quote" className="btn-primary mt-7">
                            Start a Project <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            </section>

            <section className="bg-primary">
                <div className="container-page grid grid-cols-2 gap-8 py-14 md:grid-cols-4">
                    {[
                        [stats.years, 'Years of Experience'],
                        [stats.projects, 'Completed Projects'],
                        [stats.clients, 'Happy Clients'],
                        [stats.team, 'Team Members'],
                    ].map(([value, label]) => (
                        <div key={label} className="text-center text-white">
                            <p className="font-display text-4xl font-extrabold sm:text-5xl">{value}+</p>
                            <p className="mt-2 text-sm text-white/80">{label}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="section bg-surface">
                <div className="container-page">
                    <div className="mx-auto max-w-2xl text-center">
                        <span className="eyebrow">Our Values</span>
                        <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
                            The principles behind our work
                        </h2>
                    </div>
                    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {values.map(({ icon: Icon, title, text }) => (
                            <div key={title} className="card p-6">
                                <span className="grid h-12 w-12 place-items-center rounded-xl bg-lightblue text-primary dark:bg-primary/15 dark:text-primary-light">
                                    <Icon size={22} />
                                </span>
                                <h3 className="mt-4 font-display text-lg font-bold">{title}</h3>
                                <p className="mt-2 text-sm text-muted">{text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {team.length > 0 && (
                <section className="section">
                    <div className="container-page">
                        <div className="flex flex-wrap items-end justify-between gap-6">
                            <div className="max-w-2xl">
                                <span className="eyebrow">Our Team</span>
                                <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
                                    Meet the people behind the results
                                </h2>
                            </div>
                            <Link href="/team" className="btn-outline">
                                View Full Team <ArrowRight size={16} />
                            </Link>
                        </div>
                        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {team.slice(0, 3).map((member) => (
                                <div
                                    key={member.id}
                                    className="group overflow-hidden rounded-2xl border border-line bg-surface shadow-card"
                                >
                                    <div className="relative h-64 overflow-hidden">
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
                                                            className="grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white hover:bg-primary"
                                                        >
                                                            <SocialIcon name={network} size={15} />
                                                        </a>
                                                    ),
                                            )}
                                        </div>
                                    </div>
                                    <div className="p-5 text-center">
                                        <h3 className="font-display text-lg font-bold">{member.name}</h3>
                                        <p className="text-sm text-primary">{member.designation}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <CtaSection settings={settings} />
        </PublicLayout>
    );
}
