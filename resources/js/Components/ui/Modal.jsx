import { useEffect } from 'react';
import { X } from 'lucide-react';

const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
};

export default function Modal({ open, onClose, title, description, size = 'md', children, footer }) {
    useEffect(() => {
        if (!open) return undefined;

        const onKey = (event) => {
            if (event.key === 'Escape') onClose?.();
        };

        document.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = '';
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-navy/60 backdrop-blur-sm"
                onClick={onClose}
                aria-hidden="true"
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className={`relative z-10 w-full ${sizes[size] ?? sizes.md} animate-[fadeIn_.15s_ease-out] rounded-2xl border border-line bg-surface shadow-card`}
            >
                <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
                    <div>
                        {title && <h2 className="font-display text-lg font-bold">{title}</h2>}
                        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-muted transition hover:bg-surface-2 hover:text-content"
                        aria-label="Close dialog"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="px-6 py-5">{children}</div>

                {footer && (
                    <div className="flex items-center justify-end gap-3 border-t border-line px-6 py-4">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
