import { Head } from '@inertiajs/react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import ContactForm from '../Components/ContactForm';
import PageBanner from '../Components/PageBanner';
import SocialIcon from '../Components/SocialIcon';
import PublicLayout from '../Layouts/PublicLayout';

export default function Contact({ settings = {}, services = [], socials = [] }) {
    return (
        <PublicLayout services={services} socials={socials} settings={settings}>
            <Head title="Contact Us" />
            <PageBanner
                title="Contact Us"
                subtitle="Reach out and our team will respond promptly to understand your goals."
                breadcrumbs={[{ label: 'Contact' }]}
            />

            <section className="section">
                <div className="container-page grid gap-10 lg:grid-cols-2">
                    <div>
                        <span className="eyebrow">Get In Touch</span>
                        <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
                            Let's discuss your next project
                        </h2>
                        <p className="mt-4 text-muted">
                            Whether you have a question or a project in mind, we would love to hear from you.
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
                                    <div
                                        key={label}
                                        className="flex items-start gap-4 rounded-xl border border-line bg-surface p-4"
                                    >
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
                                {socials.map((social) => (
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
                                ))}
                            </div>
                        )}
                    </div>

                    <ContactForm title="Send us a message" />
                </div>
            </section>
        </PublicLayout>
    );
}
