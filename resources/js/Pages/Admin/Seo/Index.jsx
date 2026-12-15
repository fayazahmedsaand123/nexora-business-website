import { useForm } from '@inertiajs/react';
import { ImagePlus, Save, Search } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Field from '../../../Components/ui/Field';
import TextInput from '../../../Components/ui/TextInput';
import Textarea from '../../../Components/ui/Textarea';

export default function Index({ seo = {}, robotsOptions = [], overview = {}, can = {} }) {
    const [preview, setPreview] = useState(seo.og_image || null);
    const { data, setData, put, transform, processing, errors } = useForm({
        meta_title: seo.meta_title || '',
        meta_description: seo.meta_description || '',
        meta_keywords: seo.meta_keywords || '',
        robots: seo.robots || 'index, follow',
        og_title: seo.og_title || '',
        og_description: seo.og_description || '',
        og_image: null,
    });

    const onImageChange = (file) => {
        setData('og_image', file ?? null);
        setPreview(file ? URL.createObjectURL(file) : seo.og_image || null);
    };

    const submit = (e) => {
        e.preventDefault();

        transform((payload) => {
            const { og_image, ...rest } = payload;

            return og_image instanceof File ? { ...rest, og_image } : rest;
        });

        put('/admin/seo', { forceFormData: true, preserveScroll: true });
    };

    const previewTitle = data.meta_title || 'Page title';
    const previewDescription = data.meta_description || 'Add a meta description to control how your site appears in search results.';

    return (
        <AdminLayout title="SEO Management">
            <div>
                <h1 className="font-display text-2xl font-extrabold">SEO Management</h1>
                <p className="mt-1 text-sm text-muted">
                    Control how your website appears in search engines and on social media.
                </p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-4">
                {[
                    { label: 'Pages', value: overview.pages ?? 0 },
                    { label: 'Services', value: overview.services ?? 0 },
                    { label: 'Projects', value: overview.projects ?? 0 },
                    { label: 'Blog Posts', value: overview.posts ?? 0 },
                ].map((item) => (
                    <div key={item.label} className="card p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted">{item.label}</p>
                        <p className="mt-1 font-display text-2xl font-extrabold">{item.value}</p>
                    </div>
                ))}
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-5 lg:col-span-2">
                    <div className="card space-y-5 p-6">
                        <h2 className="font-display text-base font-bold">Search Engine Listing</h2>

                        <Field label="Meta Title" htmlFor="meta_title" required error={errors.meta_title}>
                            <TextInput
                                id="meta_title"
                                value={data.meta_title}
                                onChange={(e) => setData('meta_title', e.target.value)}
                                placeholder="Page title shown in search results"
                            />
                            <p className="mt-1.5 text-xs text-muted">{data.meta_title.length} / 60 characters recommended</p>
                        </Field>

                        <Field label="Meta Description" htmlFor="meta_description" error={errors.meta_description}>
                            <Textarea
                                id="meta_description"
                                rows={3}
                                value={data.meta_description}
                                onChange={(e) => setData('meta_description', e.target.value)}
                                placeholder="A short summary of your website for search results."
                            />
                            <p className="mt-1.5 text-xs text-muted">{data.meta_description.length} / 160 characters recommended</p>
                        </Field>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label="Meta Keywords" htmlFor="meta_keywords" error={errors.meta_keywords}>
                                <TextInput
                                    id="meta_keywords"
                                    value={data.meta_keywords}
                                    onChange={(e) => setData('meta_keywords', e.target.value)}
                                    placeholder="business, consulting, technology"
                                />
                            </Field>
                            <Field label="Robots Directive" htmlFor="robots" error={errors.robots}>
                                <select
                                    id="robots"
                                    value={data.robots}
                                    onChange={(e) => setData('robots', e.target.value)}
                                    className="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                                >
                                    {robotsOptions.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                        </div>
                    </div>

                    <div className="card space-y-5 p-6">
                        <h2 className="font-display text-base font-bold">Open Graph / Social Sharing</h2>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label="Social Title" htmlFor="og_title" error={errors.og_title}>
                                <TextInput
                                    id="og_title"
                                    value={data.og_title}
                                    onChange={(e) => setData('og_title', e.target.value)}
                                    placeholder="Title shown when sharing links"
                                />
                            </Field>
                            <Field label="Social Description" htmlFor="og_description" error={errors.og_description}>
                                <Textarea
                                    id="og_description"
                                    rows={2}
                                    value={data.og_description}
                                    onChange={(e) => setData('og_description', e.target.value)}
                                    placeholder="Short description for social previews."
                                />
                            </Field>
                        </div>

                        <div>
                            <p className="mb-2 text-sm font-medium">Social Share Image</p>
                            <label className="flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed border-line bg-surface-2/50 p-4 transition hover:border-primary">
                                {preview ? (
                                    <img
                                        src={preview}
                                        alt="Social share preview"
                                        className="h-24 w-40 rounded-lg border border-line object-cover"
                                    />
                                ) : (
                                    <span className="flex h-24 w-40 items-center justify-center rounded-lg bg-surface text-muted">
                                        <ImagePlus size={24} />
                                    </span>
                                )}
                                <span className="text-xs text-muted">
                                    Recommended 1200 x 630 pixels. PNG, JPG or WEBP up to 2MB.
                                    <br />
                                    Click to upload or replace.
                                </span>
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    className="hidden"
                                    onChange={(e) => onImageChange(e.target.files?.[0])}
                                />
                            </label>
                            {errors.og_image && <p className="mt-1.5 text-xs text-red-600">{errors.og_image}</p>}
                        </div>
                    </div>

                    {can.edit && (
                        <div className="flex justify-end">
                            <button type="submit" className="btn-primary" disabled={processing}>
                                <Save size={16} /> {processing ? 'Saving...' : 'Save SEO Settings'}
                            </button>
                        </div>
                    )}
                </form>

                <div className="space-y-4">
                    <div className="card p-6">
                        <h2 className="flex items-center gap-2 font-display text-base font-bold">
                            <Search size={16} /> Google Preview
                        </h2>
                        <div className="mt-4 rounded-xl border border-line p-4">
                            <p className="text-xs text-emerald-700 dark:text-emerald-400">https://your-website.com</p>
                            <p className="mt-1 line-clamp-2 text-lg leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">
                                {previewTitle}
                            </p>
                            <p className="mt-1 line-clamp-3 text-sm text-muted">{previewDescription}</p>
                        </div>
                        <p className="mt-3 text-xs text-muted">
                            Robots: <span className="font-semibold">{data.robots}</span>
                        </p>
                    </div>

                    <div className="card p-6">
                        <h2 className="font-display text-base font-bold">Social Card Preview</h2>
                        <div className="mt-4 overflow-hidden rounded-xl border border-line">
                            <img
                                src={preview || '/assets/images/projects/project-1.jpg'}
                                alt="Social preview"
                                className="h-36 w-full object-cover"
                            />
                            <div className="p-3">
                                <p className="truncate text-sm font-semibold">
                                    {data.og_title || data.meta_title || 'Social title'}
                                </p>
                                <p className="mt-1 line-clamp-2 text-xs text-muted">
                                    {data.og_description || data.meta_description || 'Social description'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
