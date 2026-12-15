import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title = 'Nothing here yet', description, action }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-surface-2 text-muted">
                <Icon size={24} />
            </span>
            <h3 className="mt-4 font-display text-lg font-bold">{title}</h3>
            {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
