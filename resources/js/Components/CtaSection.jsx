import { Link } from '@inertiajs/react';

export default function CtaSection({ settings = {}, title, text }) {
    return (
        <section className="container-page py-16">
            <div className="relative overflow-hidden rounded-3xl bg-navy px-6 py-14 text-center shadow-card sm:px-12">
                <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-secondary/20 blur-3xl" />
                <div className="relative mx-auto max-w-2xl">
                    <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
                        {title || settings.cta_title || "Let's Build Something Great Together"}
                    </h2>
                    <p className="mt-4 text-white/75">
                        {text ||
                            settings.cta_text ||
                            'Partner with a team that turns complex business challenges into measurable results.'}
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Link href="/contact" className="btn-primary">
                            Contact Us
                        </Link>
                        <Link
                            href="/quote"
                            className="btn-outline !border-white/30 !text-white hover:!bg-white hover:!text-navy"
                        >
                            Request a Quote
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
