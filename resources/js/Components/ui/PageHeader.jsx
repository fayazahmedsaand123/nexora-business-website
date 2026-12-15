import Breadcrumbs from './Breadcrumbs';

export default function PageHeader({ title, description, breadcrumbs, actions }) {
    return (
        <div className="border-b border-line bg-surface">
            <div className="container-page py-8">
                {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
                <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">{title}</h1>
                        {description && <p className="mt-1.5 text-sm text-muted">{description}</p>}
                    </div>
                    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
                </div>
            </div>
        </div>
    );
}
