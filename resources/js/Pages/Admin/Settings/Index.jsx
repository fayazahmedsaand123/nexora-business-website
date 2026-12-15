import { router, useForm } from '@inertiajs/react';
import { ImagePlus, Plus, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Field from '../../../Components/ui/Field';
import TextInput from '../../../Components/ui/TextInput';
import Textarea from '../../../Components/ui/Textarea';

const tabs = [
    { key: 'general', label: 'General' },
    { key: 'contact', label: 'Contact' },
    { key: 'homepage', label: 'Homepage' },
    { key: 'theme', label: 'Theme' },
    { key: 'social', label: 'Social Links' },
];

function SocialRow({ social, canEdit }) {
    const { data, setData, put, processing, errors } = useForm({
        platform: social.platform || '',
        url: social.url || '',
        icon: social.icon || '',
        display_order: social.display_order ?? 0,
        is_active: Boolean(social.is_active),
    });

    const save = (e) => {
        e.preventDefault();
        put(`/admin/socials/${social.id}`, { preserveScroll: true });
    };

    const remove = () => {
        if (window.confirm(`Remove ${social.platform} link?`)) {
            router.delete(`/admin/socials/${social.id}`, { preserveScroll: true });
        }
    };

    return (
        <form onSubmit={save} className="grid gap-3 border-b border-line py-4 last:border-0 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-3">
                <Field label="Platform" htmlFor={`platform-${social.id}`} error={errors.platform}>
                    <TextInput
                        id={`platform-${social.id}`}
                        value={data.platform}
                        onChange={(e) => setData('platform', e.target.value)}
                        disabled={!canEdit}
                    />
                </Field>
            </div>
            <div className="sm:col-span-4">
                <Field label="URL" htmlFor={`url-${social.id}`} error={errors.url}>
                    <TextInput
                        id={`url-${social.id}`}
                        value={data.url}
                        onChange={(e) => setData('url', e.target.value)}
                        disabled={!canEdit}
                    />
                </Field>
            </div>
            <div className="sm:col-span-2">
                <Field label="Icon" htmlFor={`icon-${social.id}`} error={errors.icon}>
                    <TextInput
                        id={`icon-${social.id}`}
                        value={data.icon}
                        onChange={(e) => setData('icon', e.target.value)}
                        placeholder="linkedin"
                        disabled={!canEdit}
                    />
                </Field>
            </div>
            <div className="sm:col-span-1">
                <Field label="Order" htmlFor={`order-${social.id}`} error={errors.display_order}>
                    <TextInput
                        id={`order-${social.id}`}
                        type="number"
                        min={0}
                        value={data.display_order}
                        onChange={(e) => setData('display_order', e.target.value)}
                        disabled={!canEdit}
                    />
                </Field>
            </div>
            <div className="sm:col-span-2">
                <div className="flex items-center gap-2">
                    <label className="flex items-center gap-1.5 text-xs text-muted">
                        <input
                            type="checkbox"
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                            disabled={!canEdit}
                        />
                        Active
                    </label>
                    {canEdit && (
                        <>
                            <button type="submit" className="btn-outline px-2.5 py-2" disabled={processing} aria-label={`Save ${social.platform}`}>
                                <Save size={14} />
                            </button>
                            <button
                                type="button"
                                onClick={remove}
                                className="rounded-lg border border-red-500/30 p-2 text-red-600 transition hover:bg-red-500/10"
                                aria-label={`Delete ${social.platform}`}
                            >
                                <Trash2 size={14} />
                            </button>
                        </>
                    )}
                </div>
            </div>
        </form>
    );
}

function SocialLinks({ socials = [], canEdit }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        platform: '',
        url: '',
        icon: '',
        display_order: socials.length,
        is_active: true,
    });

    const add = (e) => {
        e.preventDefault();
        post('/admin/socials', {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    return (
        <div className="space-y-5">
            <div className="card p-6">
                <h2 className="font-display text-base font-bold">Social Links</h2>
                <p className="mt-1 text-sm text-muted">Links shown in the website header and footer.</p>

                <div className="mt-4">
                    {socials.length === 0 && <p className="py-4 text-sm text-muted">No social links yet.</p>}
                    {socials.map((social) => (
                        <SocialRow key={social.id} social={social} canEdit={canEdit} />
                    ))}
                </div>
            </div>

            {canEdit && (
                <form onSubmit={add} className="card p-6">
                    <h2 className="font-display text-base font-bold">Add Social Link</h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-4">
                        <Field label="Platform" htmlFor="new-platform" required error={errors.platform}>
                            <TextInput
                                id="new-platform"
                                value={data.platform}
                                onChange={(e) => setData('platform', e.target.value)}
                                placeholder="YouTube"
                            />
                        </Field>
                        <Field label="URL" htmlFor="new-url" required error={errors.url}>
                            <TextInput
                                id="new-url"
                                value={data.url}
                                onChange={(e) => setData('url', e.target.value)}
                                placeholder="https://youtube.com/@yourbrand"
                            />
                        </Field>
                        <Field label="Icon" htmlFor="new-icon" error={errors.icon}>
                            <TextInput
                                id="new-icon"
                                value={data.icon}
                                onChange={(e) => setData('icon', e.target.value)}
                                placeholder="youtube"
                            />
                        </Field>
                        <div className="flex items-end">
                            <button type="submit" className="btn-primary w-full justify-center" disabled={processing}>
                                <Plus size={16} /> Add
                            </button>
                        </div>
                    </div>
                </form>
            )}
        </div>
    );
}

export default function Index({ settings = {}, socials = [], can = {} }) {
    const [tab, setTab] = useState('general');
    const [logoPreview, setLogoPreview] = useState(settings.logo || null);
    const [faviconPreview, setFaviconPreview] = useState(settings.favicon || null);

    const { data, setData, put, transform, processing, errors } = useForm({
        settings: {
            business_name: settings.business_name ?? '',
            tagline: settings.tagline ?? '',
            business_description: settings.business_description ?? '',
            footer_text: settings.footer_text ?? '',
            contact_email: settings.contact_email ?? '',
            phone: settings.phone ?? '',
            address: settings.address ?? '',
            opening_hours: settings.opening_hours ?? '',
            hero_title: settings.hero_title ?? '',
            hero_subtitle: settings.hero_subtitle ?? '',
            stat_years_experience: settings.stat_years_experience ?? 0,
            stat_projects: settings.stat_projects ?? 0,
            stat_clients: settings.stat_clients ?? 0,
            stat_team: settings.stat_team ?? 0,
            cta_title: settings.cta_title ?? '',
            cta_text: settings.cta_text ?? '',
            primary_color: settings.primary_color ?? '#1649C8',
            default_theme: settings.default_theme ?? 'system',
        },
        logo: null,
        favicon: null,
    });

    const setSetting = (key, value) => setData('settings', { ...data.settings, [key]: value });

    const onLogoChange = (file) => {
        setData('logo', file ?? null);
        setLogoPreview(file ? URL.createObjectURL(file) : settings.logo || null);
    };

    const onFaviconChange = (file) => {
        setData('favicon', file ?? null);
        setFaviconPreview(file ? URL.createObjectURL(file) : settings.favicon || null);
    };

    const submit = (e) => {
        e.preventDefault();

        transform((payload) => {
            const { logo, favicon, ...rest } = payload;
            const next = { ...rest };

            if (logo instanceof File) next.logo = logo;
            if (favicon instanceof File) next.favicon = favicon;

            return next;
        });

        put('/admin/settings', { forceFormData: true, preserveScroll: true });
    };

    const err = (key) => errors[`settings.${key}`];

    return (
        <AdminLayout title="Website Settings">
            <div>
                <h1 className="font-display text-2xl font-extrabold">Website Settings</h1>
                <p className="mt-1 text-sm text-muted">
                    Manage your business details, homepage content, theme and social links.
                </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2 border-b border-line pb-3">
                {tabs.map((item) => (
                    <button
                        key={item.key}
                        type="button"
                        onClick={() => setTab(item.key)}
                        className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                            tab === item.key
                                ? 'bg-primary text-white'
                                : 'text-muted hover:bg-surface-2 hover:text-content'
                        }`}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            {tab === 'social' ? (
                <div className="mt-6">
                    <SocialLinks socials={socials} canEdit={can.edit} />
                </div>
            ) : (
                <form onSubmit={submit} className="mt-6 space-y-5">
                    {tab === 'general' && (
                        <>
                            <div className="card space-y-5 p-6">
                                <h2 className="font-display text-base font-bold">Business Information</h2>
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <Field label="Business Name" htmlFor="business_name" required error={err('business_name')}>
                                        <TextInput
                                            id="business_name"
                                            value={data.settings.business_name}
                                            onChange={(e) => setSetting('business_name', e.target.value)}
                                            disabled={!can.edit}
                                        />
                                    </Field>
                                    <Field label="Tagline" htmlFor="tagline" error={err('tagline')}>
                                        <TextInput
                                            id="tagline"
                                            value={data.settings.tagline}
                                            onChange={(e) => setSetting('tagline', e.target.value)}
                                            disabled={!can.edit}
                                        />
                                    </Field>
                                </div>
                                <Field label="Business Description" htmlFor="business_description" error={err('business_description')}>
                                    <Textarea
                                        id="business_description"
                                        rows={4}
                                        value={data.settings.business_description}
                                        onChange={(e) => setSetting('business_description', e.target.value)}
                                        disabled={!can.edit}
                                    />
                                </Field>
                                <Field label="Footer Text" htmlFor="footer_text" error={err('footer_text')}>
                                    <Textarea
                                        id="footer_text"
                                        rows={2}
                                        value={data.settings.footer_text}
                                        onChange={(e) => setSetting('footer_text', e.target.value)}
                                        disabled={!can.edit}
                                    />
                                </Field>
                            </div>

                            <div className="card space-y-5 p-6">
                                <h2 className="font-display text-base font-bold">Branding</h2>
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <p className="mb-2 text-sm font-medium">Logo</p>
                                        <label className="flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed border-line bg-surface-2/50 p-4 transition hover:border-primary">
                                            {logoPreview ? (
                                                <img src={logoPreview} alt="Logo preview" className="h-16 max-w-[180px] object-contain" />
                                            ) : (
                                                <span className="flex h-16 w-16 items-center justify-center rounded-lg bg-surface text-muted">
                                                    <ImagePlus size={22} />
                                                </span>
                                            )}
                                            <span className="text-xs text-muted">PNG, JPG or WEBP up to 2MB</span>
                                            <input
                                                type="file"
                                                accept="image/png,image/jpeg,image/webp"
                                                className="hidden"
                                                disabled={!can.edit}
                                                onChange={(e) => onLogoChange(e.target.files?.[0])}
                                            />
                                        </label>
                                        {errors.logo && <p className="mt-1.5 text-xs text-red-600">{errors.logo}</p>}
                                    </div>
                                    <div>
                                        <p className="mb-2 text-sm font-medium">Favicon</p>
                                        <label className="flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed border-line bg-surface-2/50 p-4 transition hover:border-primary">
                                            {faviconPreview ? (
                                                <img src={faviconPreview} alt="Favicon preview" className="h-16 w-16 rounded-lg object-contain" />
                                            ) : (
                                                <span className="flex h-16 w-16 items-center justify-center rounded-lg bg-surface text-muted">
                                                    <ImagePlus size={22} />
                                                </span>
                                            )}
                                            <span className="text-xs text-muted">PNG, JPG, WEBP or ICO up to 1MB</span>
                                            <input
                                                type="file"
                                                accept="image/png,image/jpeg,image/webp,image/x-icon"
                                                className="hidden"
                                                disabled={!can.edit}
                                                onChange={(e) => onFaviconChange(e.target.files?.[0])}
                                            />
                                        </label>
                                        {errors.favicon && <p className="mt-1.5 text-xs text-red-600">{errors.favicon}</p>}
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {tab === 'contact' && (
                        <div className="card space-y-5 p-6">
                            <h2 className="font-display text-base font-bold">Contact Details</h2>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <Field label="Contact Email" htmlFor="contact_email" error={err('contact_email')}>
                                    <TextInput
                                        id="contact_email"
                                        type="email"
                                        value={data.settings.contact_email}
                                        onChange={(e) => setSetting('contact_email', e.target.value)}
                                        disabled={!can.edit}
                                    />
                                </Field>
                                <Field label="Phone Number" htmlFor="phone" error={err('phone')}>
                                    <TextInput
                                        id="phone"
                                        value={data.settings.phone}
                                        onChange={(e) => setSetting('phone', e.target.value)}
                                        disabled={!can.edit}
                                    />
                                </Field>
                                <Field label="Opening Hours" htmlFor="opening_hours" error={err('opening_hours')}>
                                    <TextInput
                                        id="opening_hours"
                                        value={data.settings.opening_hours}
                                        onChange={(e) => setSetting('opening_hours', e.target.value)}
                                        disabled={!can.edit}
                                    />
                                </Field>
                            </div>
                            <Field label="Address" htmlFor="address" error={err('address')}>
                                <Textarea
                                    id="address"
                                    rows={3}
                                    value={data.settings.address}
                                    onChange={(e) => setSetting('address', e.target.value)}
                                    disabled={!can.edit}
                                />
                            </Field>
                        </div>
                    )}

                    {tab === 'homepage' && (
                        <>
                            <div className="card space-y-5 p-6">
                                <h2 className="font-display text-base font-bold">Hero Section</h2>
                                <Field label="Hero Title" htmlFor="hero_title" error={err('hero_title')}>
                                    <TextInput
                                        id="hero_title"
                                        value={data.settings.hero_title}
                                        onChange={(e) => setSetting('hero_title', e.target.value)}
                                        disabled={!can.edit}
                                    />
                                </Field>
                                <Field label="Hero Subtitle" htmlFor="hero_subtitle" error={err('hero_subtitle')}>
                                    <Textarea
                                        id="hero_subtitle"
                                        rows={3}
                                        value={data.settings.hero_subtitle}
                                        onChange={(e) => setSetting('hero_subtitle', e.target.value)}
                                        disabled={!can.edit}
                                    />
                                </Field>
                            </div>

                            <div className="card space-y-5 p-6">
                                <h2 className="font-display text-base font-bold">Statistics</h2>
                                <div className="grid gap-5 sm:grid-cols-4">
                                    <Field label="Years Experience" htmlFor="stat_years_experience" error={err('stat_years_experience')}>
                                        <TextInput
                                            id="stat_years_experience"
                                            type="number"
                                            min={0}
                                            value={data.settings.stat_years_experience}
                                            onChange={(e) => setSetting('stat_years_experience', e.target.value)}
                                            disabled={!can.edit}
                                        />
                                    </Field>
                                    <Field label="Projects" htmlFor="stat_projects" error={err('stat_projects')}>
                                        <TextInput
                                            id="stat_projects"
                                            type="number"
                                            min={0}
                                            value={data.settings.stat_projects}
                                            onChange={(e) => setSetting('stat_projects', e.target.value)}
                                            disabled={!can.edit}
                                        />
                                    </Field>
                                    <Field label="Clients" htmlFor="stat_clients" error={err('stat_clients')}>
                                        <TextInput
                                            id="stat_clients"
                                            type="number"
                                            min={0}
                                            value={data.settings.stat_clients}
                                            onChange={(e) => setSetting('stat_clients', e.target.value)}
                                            disabled={!can.edit}
                                        />
                                    </Field>
                                    <Field label="Team Members" htmlFor="stat_team" error={err('stat_team')}>
                                        <TextInput
                                            id="stat_team"
                                            type="number"
                                            min={0}
                                            value={data.settings.stat_team}
                                            onChange={(e) => setSetting('stat_team', e.target.value)}
                                            disabled={!can.edit}
                                        />
                                    </Field>
                                </div>
                            </div>

                            <div className="card space-y-5 p-6">
                                <h2 className="font-display text-base font-bold">Call To Action</h2>
                                <Field label="CTA Title" htmlFor="cta_title" error={err('cta_title')}>
                                    <TextInput
                                        id="cta_title"
                                        value={data.settings.cta_title}
                                        onChange={(e) => setSetting('cta_title', e.target.value)}
                                        disabled={!can.edit}
                                    />
                                </Field>
                                <Field label="CTA Text" htmlFor="cta_text" error={err('cta_text')}>
                                    <Textarea
                                        id="cta_text"
                                        rows={2}
                                        value={data.settings.cta_text}
                                        onChange={(e) => setSetting('cta_text', e.target.value)}
                                        disabled={!can.edit}
                                    />
                                </Field>
                            </div>
                        </>
                    )}

                    {tab === 'theme' && (
                        <div className="card space-y-5 p-6">
                            <h2 className="font-display text-base font-bold">Theme</h2>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <Field label="Primary Color" htmlFor="primary_color" error={err('primary_color')}>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="color"
                                            value={/^#[0-9A-Fa-f]{6}$/.test(data.settings.primary_color) ? data.settings.primary_color : '#1649C8'}
                                            onChange={(e) => setSetting('primary_color', e.target.value.toUpperCase())}
                                            className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-surface p-1"
                                            disabled={!can.edit}
                                        />
                                        <TextInput
                                            id="primary_color"
                                            value={data.settings.primary_color}
                                            onChange={(e) => setSetting('primary_color', e.target.value)}
                                            disabled={!can.edit}
                                        />
                                    </div>
                                </Field>
                                <Field label="Default Theme" htmlFor="default_theme" error={err('default_theme')}>
                                    <select
                                        id="default_theme"
                                        value={data.settings.default_theme}
                                        onChange={(e) => setSetting('default_theme', e.target.value)}
                                        disabled={!can.edit}
                                        className="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                                    >
                                        <option value="system">System preference</option>
                                        <option value="light">Light</option>
                                        <option value="dark">Dark</option>
                                    </select>
                                </Field>
                            </div>
                            <p className="text-xs text-muted">
                                Primary color token: <span className="font-semibold">{data.settings.primary_color}</span>
                            </p>
                        </div>
                    )}

                    {can.edit && (
                        <div className="flex justify-end">
                            <button type="submit" className="btn-primary" disabled={processing}>
                                <Save size={16} /> {processing ? 'Saving...' : 'Save Settings'}
                            </button>
                        </div>
                    )}
                </form>
            )}
        </AdminLayout>
    );
}
