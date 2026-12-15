import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowRight,
    BarChart3,
    Briefcase,
    CheckCircle2,
    Clock,
    Code,
    Mail,
    MapPin,
    Phone,
    Quote,
    Send,
    Server,
    ShieldCheck,
    Star,
    TrendingUp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import SocialIcon from '../Components/SocialIcon';
import PublicLayout from '../Layouts/PublicLayout';
import { useToast } from '../Providers/ToastProvider';

const iconMap = {
    briefcase: Briefcase,
    code: Code,
    'trending-up': TrendingUp,
    server: Server,
    'bar-chart': BarChart3,
    'shield-check': ShieldCheck,
};

const whyChooseUs = [
    { icon: ShieldCheck, title: 'Experienced Professionals', text: 'A senior team with deep industry experience across strategy and technology.' },
    { icon: CheckCircle2, title: 'Quality Services', text: 'Consistently high standards with rigorous review at every stage.' },
    { icon: Star, title: 'Customer Satisfaction', text: 'Long-term partnerships built on responsiveness and measurable results.' },
    { icon: Code, title: 'Modern Technology', text: 'Current, secure and scalable platforms chosen for your goals.' },
    { icon: Clock, title: 'Reliable Support', text: 'Proactive monitoring and dependable support when you need it most.' },
    { icon: TrendingUp, title: 'Professional Solutions', text: 'Pragmatic solutions tailored to your business, not off-the-shelf templates.' },
];

function Stars({ rating = 5 }) {
    return (
        <div className="flex gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
                <Star
                    key={i}
                    size={15}
                    className={i < rating ? 'fill-accent text-accent' : 'text-line'}
                />
            ))}
        </div>
    );
}

function initials(name = '') {
    return name
        .split(' ')
        .map((part) => part.charAt(0))
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export default function Home({
    settings = {},
    services = [],
    projects = [],
    team = [],
    testimonials = [],
    posts = [],
    socials = [],
    stats = {},
    heroImage,
    aboutImage,
}) {
    const [activeCategory, setActiveCategory] = useState('All');

    const categories = useMemo(
        () => ['All', ...new Set(projects.map((p) => p.category).filter(Boolean))],
        [projects],
    );

    const filteredProjects =
        activeCategory === 'All'
            ? projects
            : projects.filter((p) => p.category === activeCategory);

    return (
        <PublicLayout services={services} socials={socials} settings={settings}>
            <Head title="Home" />

            {/* Hero */}
            <section className="relative overflow-hidden bg-gradient-to-br from-lightblue via-white to-white dark:from-navy dark:via-navy-900 dark:to-navy-900">
                <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-secondary/10 blur-3xl" />

                <div className="container-page relative grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
                    <div>
                        <span className="eyebrow">{settings.tagline || 'Professional Business Solutions'}</span>
                        <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.1] sm:text-5xl lg:text-6xl">
                            {settings.hero_title || 'We Build Businesses That Lead Their Industry'}
                        </h1>
                        <p className="mt-5 max-w-xl text-lg text-muted">
                            {settings.hero_subtitle ||
                                'Professional consulting, technology and operational solutions for forward-thinking companies.'}
                        </p>

                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link href="/services" className="btn-primary">
                                Our Services <ArrowRight size={16} />
                            </Link>
                            <Link href="/contact" className="btn-outline">
                                Contact Us
                            </Link>
                            <Link href="/quote" className="btn-ghost">
                                Get a Quote
                            </Link>
                        </div>

                        <div className="mt-10 flex flex-wrap gap-8">
                            <div>
                                <p className="font-display text-2xl font-extrabold text-primary">{stats.clients}+</p>
                                <p className="text-sm text-muted">Happy Clients</p>
                            </div>
                            <div>
                                <p className="font-display text-2xl font-extrabold text-primary">{stats.projects}+</p>
                                <p className="text-sm text-muted">Projects Delivered</p>
                            </div>
                            <div>
                                <p className="font-display text-2xl font-extrabold text-primary">{stats.years}+</p>
                                <p className="text-sm text-muted">Years Experience</p>
                            </div>
                        </div>
                    </div>

                    <div className="relative">
                        <div className="overflow-hidden rounded-3xl shadow-card">
                            <img
                                src={heroImage}
                                alt="Business team collaborating in a modern office"
                                className="h-[320px] w-full object-cover sm:h-[420px] lg:h-[500px]"
                                loading="eager"
                            />
                        </div>
                        <div className="absolute -bottom-6 left-4 hidden rounded-2xl border border-line bg-surface p-4 shadow-card sm:flex sm:items-center sm:gap-3">
                            <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-white">
                                <CheckCircle2 size={20} />
                            </span>
                            <div>
                                <p className="text-sm font-bold">Trusted Partnership</p>
                                <p className="text-xs text-muted">Delivering measurable results</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* About */}
            <section id="about" className="section">
                <div className="container-page grid items-center gap-12 lg:grid-cols-2">
                    <div className="relative">
                        <div className="overflow-hidden rounded-3xl shadow-card">
                            <img
                                src={aboutImage}
                                alt="Professional business meeting in a corporate office"
                                className="h-[320px] w-full object-cover sm:h-[440px]"
                                loading="lazy"
                            />
                        </div>
                        <div className="absolute -right-4 -top-4 rounded-2xl bg-primary px-6 py-4 text-white shadow-card">
                            <p className="font-display text-3xl font-extrabold">{stats.years}+</p>
                            <p className="text-xs">Years of Experience</p>
                        </div>
                    </div>

                    <div>
                        <span className="eyebrow">About Our Business</span>
                        <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
                            A professional partner for ambitious organisations
                        </h2>
                        <p className="mt-4 text-muted">{settings.business_description}</p>
                        <p className="mt-3 text-muted">
                            Since our founding, we have helped businesses modernise operations, adopt
                            reliable technology and grow with confidence — combining strategic thinking
                            with hands-on delivery.
                        </p>

                        <div className="mt-7 grid gap-4 sm:grid-cols-3">
                            {[
                                ['Our Mission', 'Deliver lasting value through expert, accountable work.'],
                                ['Our Vision', 'Be the trusted partner behind resilient businesses.'],
                                ['Our Values', 'Integrity, quality and measurable outcomes.'],
                            ].map(([title, text]) => (
                                <div key={title} className="rounded-xl border border-line bg-surface p-4">
                                    <p className="text-sm font-bold text-primary">{title}</p>
                                    <p className="mt-1 text-xs text-muted">{text}</p>
                                </div>
                            ))}
                        </div>

                        <Link href="/about" className="btn-primary mt-7">
                            More About Us <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Services */}
            <section id="services" className="section bg-surface">
                <div className="container-page">
                    <div className="flex flex-wrap items-end justify-between gap-6">
                        <div className="max-w-2xl">
                            <span className="eyebrow">Our Services</span>
                            <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
                                Practical solutions built around your business
                            </h2>
                        </div>
                        <Link href="/services" className="btn-outline">
                            View All Services <ArrowRight size={16} />
                        </Link>
                    </div>

                    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {services.map((service) => {
                            const Icon = iconMap[service.icon] || Briefcase;
                            return (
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
                                            <Icon size={20} />
                                        </span>
                                    </div>
                                    <div className="p-6">
                                        <h3 className="font-display text-lg font-bold">{service.name}</h3>
                                        <p className="mt-2 text-sm text-muted">{service.short_description}</p>
                                        <Link
                                            href={`/services/${service.slug}`}
                                            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:gap-2"
                                        >
                                            Learn More <ArrowRight size={14} />
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Stats */}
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

            {/* Projects */}
            <section id="projects" className="section">
                <div className="container-page">
                    <div className="flex flex-wrap items-end justify-between gap-6">
                        <div className="max-w-2xl">
                            <span className="eyebrow">Featured Projects</span>
                            <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
                                Selected work that delivered real results
                            </h2>
                        </div>
                        <Link href="/projects" className="btn-outline">
                            All Projects <ArrowRight size={16} />
                        </Link>
                    </div>

                    <div className="mt-8 flex flex-wrap gap-2">
                        {categories.map((category) => (
                            <button
                                key={category}
                                onClick={() => setActiveCategory(category)}
                                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                                    activeCategory === category
                                        ? 'bg-primary text-white'
                                        : 'bg-surface-2 text-muted hover:text-primary'
                                }`}
                            >
                                {category}
                            </button>
                        ))}
                    </div>

                    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredProjects.map((project) => (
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
                                    <div className="flex items-center justify-between gap-3">
                                        <h3 className="font-display text-lg font-bold">{project.title}</h3>
                                    </div>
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
                </div>
            </section>

            {/* Why Choose Us */}
            <section className="section bg-surface">
                <div className="container-page">
                    <div className="mx-auto max-w-2xl text-center">
                        <span className="eyebrow">Why Choose Us</span>
                        <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
                            The qualities our clients rely on
                        </h2>
                    </div>

                    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {whyChooseUs.map(({ icon: Icon, title, text }) => (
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

            {/* Team */}
            <section id="team" className="section">
                <div className="container-page">
                    <div className="mx-auto max-w-2xl text-center">
                        <span className="eyebrow">Our Team</span>
                        <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
                            Meet the people behind the results
                        </h2>
                    </div>

                    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {team.map((member) => (
                            <div key={member.id} className="group overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
                                <div className="relative h-64 overflow-hidden">
                                    <img
                                        src={member.image}
                                        alt={member.name}
                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                        loading="lazy"
                                    />
                                    <div className="absolute inset-x-0 bottom-0 flex translate-y-full justify-center gap-2 bg-gradient-to-t from-navy/90 to-transparent p-4 transition-transform duration-300 group-hover:translate-y-0">
                                        {member.linkedin && (
                                            <a href={member.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${member.name} on LinkedIn`} className="grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white hover:bg-primary">
                                                <SocialIcon name="linkedin" size={15} />
                                            </a>
                                        )}
                                        {member.facebook && (
                                            <a href={member.facebook} target="_blank" rel="noopener noreferrer" aria-label={`${member.name} on Facebook`} className="grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white hover:bg-primary">
                                                <SocialIcon name="facebook" size={15} />
                                            </a>
                                        )}
                                        {member.instagram && (
                                            <a href={member.instagram} target="_blank" rel="noopener noreferrer" aria-label={`${member.name} on Instagram`} className="grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white hover:bg-primary">
                                                <SocialIcon name="instagram" size={15} />
                                            </a>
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

            {/* Testimonials */}
            <section className="section bg-surface">
                <div className="container-page">
                    <div className="mx-auto max-w-2xl text-center">
                        <span className="eyebrow">Testimonials</span>
                        <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
                            What our clients say
                        </h2>
                    </div>

                    <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {testimonials.map((t) => (
                            <div key={t.id} className="card flex flex-col p-6">
                                <Quote size={28} className="text-primary/30" />
                                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{t.review}</p>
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
                </div>
            </section>

            {/* Blog */}
            <section className="section">
                <div className="container-page">
                    <div className="flex flex-wrap items-end justify-between gap-6">
                        <div className="max-w-2xl">
                            <span className="eyebrow">Latest Insights</span>
                            <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
                                From our blog
                            </h2>
                        </div>
                        <Link href="/blog" className="btn-outline">
                            All Articles <ArrowRight size={16} />
                        </Link>
                    </div>

                    <div className="mt-10 grid gap-6 md:grid-cols-3">
                        {posts.map((post) => (
                            <article key={post.id} className="group overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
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
                                    <h3 className="mt-2 font-display text-lg font-bold leading-snug">{post.title}</h3>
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
                </div>
            </section>

            {/* CTA */}
            <section className="container-page pb-16">
                <div className="relative overflow-hidden rounded-3xl bg-navy px-6 py-14 text-center shadow-card sm:px-12">
                    <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-secondary/20 blur-3xl" />
                    <div className="relative mx-auto max-w-2xl">
                        <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
                            {settings.cta_title || "Let's Build Something Great Together"}
                        </h2>
                        <p className="mt-4 text-white/75">
                            {settings.cta_text ||
                                'Partner with a team that turns complex business challenges into measurable results.'}
                        </p>
                        <div className="mt-8 flex flex-wrap justify-center gap-3">
                            <Link href="/contact" className="btn-primary">
                                Contact Us
                            </Link>
                            <Link href="/quote" className="btn-outline !border-white/30 !text-white hover:!bg-white hover:!text-navy">
                                Request a Quote
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Contact */}
            <section id="contact" className="section bg-surface">
                <div className="container-page grid gap-12 lg:grid-cols-2">
                    <div>
                        <span className="eyebrow">Contact Us</span>
                        <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
                            Let's discuss your next project
                        </h2>
                        <p className="mt-4 text-muted">
                            Reach out and our team will respond promptly to understand your goals.
                        </p>

                        <div className="mt-8 space-y-4">
                            {[
                                [MapPin, 'Office Address', settings.address],
                                [Phone, 'Phone Number', settings.phone],
                                [Mail, 'Email Address', settings.contact_email],
                                [Clock, 'Opening Hours', settings.opening_hours],
                            ]
                                .filter(([, , value]) => value)
                                .map(([Icon, label, value]) => (
                                    <div key={label} className="flex items-start gap-4 rounded-xl border border-line bg-surface p-4">
                                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lightblue text-primary dark:bg-primary/15 dark:text-primary-light">
                                            <Icon size={18} />
                                        </span>
                                        <div>
                                            <p className="text-sm font-bold">{label}</p>
                                            <p className="text-sm text-muted">{value}</p>
                                        </div>
                                    </div>
                                ))}
                        </div>

                        {socials.length > 0 && (
                            <div className="mt-6 flex gap-2">
                                {socials.map((social) => {
                                    return (
                                        <a
                                            key={social.platform}
                                            href={social.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={social.platform}
                                            className="grid h-10 w-10 place-items-center rounded-full bg-surface-2 text-muted transition hover:bg-primary hover:text-white"
                                        >
                                            <SocialIcon name={social.icon || social.platform} size={17} />
                                        </a>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <ContactForm />
                </div>
            </section>
        </PublicLayout>
    );
}

function ContactForm() {
    const toast = useToast();
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/contact', {
            preserveScroll: true,
            onSuccess: (page) => {
                reset();
                if (page.props.flash?.success) toast.success(page.props.flash.success);
            },
        });
    };

    const inputClass =
        'w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-content outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20';

    return (
        <form onSubmit={submit} className="card p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold">Send us a message</h3>
            <p className="mt-1 text-sm text-muted">We typically respond within one business day.</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                    <input
                        type="text"
                        placeholder="Full Name"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        className={inputClass}
                        required
                    />
                    {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                </div>
                <div>
                    <input
                        type="email"
                        placeholder="Email Address"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        className={inputClass}
                        required
                    />
                    {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>
                <div>
                    <input
                        type="text"
                        placeholder="Phone (optional)"
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        className={inputClass}
                    />
                    {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                </div>
                <div>
                    <input
                        type="text"
                        placeholder="Subject"
                        value={data.subject}
                        onChange={(e) => setData('subject', e.target.value)}
                        className={inputClass}
                        required
                    />
                    {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject}</p>}
                </div>
            </div>

            <div className="mt-4">
                <textarea
                    rows={5}
                    placeholder="Your Message"
                    value={data.message}
                    onChange={(e) => setData('message', e.target.value)}
                    className={inputClass}
                    required
                />
                {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
            </div>

            <button type="submit" className="btn-primary mt-5 w-full" disabled={processing}>
                {processing ? 'Sending…' : 'Send Message'}
                {!processing && <Send size={16} />}
            </button>
        </form>
    );
}
