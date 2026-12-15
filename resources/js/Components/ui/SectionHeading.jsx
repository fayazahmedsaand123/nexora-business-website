export default function SectionHeading({
    eyebrow,
    title,
    description,
    align = 'left',
    className = '',
}) {
    const alignment = align === 'center' ? 'text-center mx-auto items-center' : 'text-left';

    return (
        <div className={`flex max-w-2xl flex-col ${alignment} ${className}`}>
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            {title && (
                <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">{title}</h2>
            )}
            {description && <p className="mt-4 text-base text-muted">{description}</p>}
        </div>
    );
}
