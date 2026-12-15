import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ImagePlus, Save } from 'lucide-react';
import { useRef, useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Field from '../../../Components/ui/Field';
import Select from '../../../Components/ui/Select';
import TextInput from '../../../Components/ui/TextInput';
import Textarea from '../../../Components/ui/Textarea';

const slugify = (value) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');

export default function Form({ page = null }) {
    const isEdit = Boolean(page);
    const slugTouched = useRef(isEdit);
    const [preview, setPreview] = useState(page?.featured_image || null);

    const { data, setData, post, put, transform, processing, errors } = useForm({
        title: page?.title ?? '',
        slug: page?.slug ?? '',
        description: page?.description ?? '',
        content: page?.content ?? '',
        featured_image: null,
        meta_title: page?.meta_title ?? '',
        meta_description: page?.meta_description ?? '',
        meta_keywords: page?.meta_keywords ?? '',
        status: page?.status ?? 'draft',
        published_at: page?.published_at ?? '',
    });

    const onTitleChange = (value) => {
        setData('title', value);
        if (!slugTouched.current) {
            setData('slug', slugify(value));
        }
    };

    const onImageChange = (file) => {
        setData('featured_image', file ?? null);
        setPreview(file ? URL.createObjectURL(file) : page?.featured_image || null);
    };

    const submit = (e) => {
        e.preventDefault();

        transform((payload) => {
            const { featured_image, ...rest } = payload;

            return featured_image instanceof File ? { ...rest, featured_image } : rest;
        });

        const options = { forceFormData: true, preserveScroll: true };

        if (isEdit) {
            put(`/admin/pages/${page.slug}`, options);
        } else {
            post('/admin/pages', options);
        }
    };

    return (
        <AdminLayout title={isEdit ? 'Edit Page' : 'New Page'}>
            <div className="flex items-center gap-3">
                <Link
                    href="/admin/pages"
                    className="rounded-lg border border-line p-2 text-muted transition hover:text-content"
                    aria-label="Back to pages"
                >
                    <ArrowLeft size={16} />
                </Link>
                <div>
                    <h1 className="font-display text-2xl font-extrabold">{isEdit ? 'Edit Page' : 'New Page'}</h1>
                    <p className="text-sm text-muted">
                        {isEdit ? `Editing “${page.title}”` : 'Create a new website page.'}
                    </p>
                </div>
            </div>

            <form onSubmit={submit} className="mt-6 grid gap-6 lg:grid-cols-3">
                <div className="space-y-5 lg:col-span-2">
                    <div className="card space-y-5 p-6">
                        <Field label="Page Title" htmlFor="title" required error={errors.title}>
                            <TextInput
                                id="title"
                                value={data.title}
                                onChange={(e) => onTitleChange(e.target.value)}
                                placeholder="e.g. Privacy Policy"
                            />
                        </Field>

                        <Field
                            label="Slug"
                            htmlFor="slug"
                            required
                            error={errors.slug}
                            hint="Used in the URL: /pages/your-slug"
                        >
                            <TextInput
                                id="slug"
                                value={data.slug}
                                onChange={(e) => {
                                    slugTouched.current = true;
                                    setData('slug', slugify(e.target.value));
                                }}
                                placeholder="privacy-policy"
                            />
                        </Field>

                        <Field label="Page Description" htmlFor="description" error={errors.description}>
                            <Textarea
                                id="description"
                                rows={2}
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                placeholder="Short summary shown in listings and banners."
                            />
                        </Field>

                        <Field label="Page Content" htmlFor="content" error={errors.content}>
                            <Textarea
                                id="content"
                                rows={12}
                                value={data.content}
                                onChange={(e) => setData('content', e.target.value)}
                                placeholder="Write the page content here."
                            />
                        </Field>
                    </div>

                    <div className="card space-y-5 p-6">
                        <h2 className="font-display text-base font-bold">SEO Meta</h2>

                        <Field label="Meta Title" htmlFor="meta_title" error={errors.meta_title}>
                            <TextInput
                                id="meta_title"
                                value={data.meta_title}
                                onChange={(e) => setData('meta_title', e.target.value)}
                                placeholder="Defaults to the page title"
                            />
                        </Field>

                        <Field label="Meta Description" htmlFor="meta_description" error={errors.meta_description}>
                            <Textarea
                                id="meta_description"
                                rows={3}
                                value={data.meta_description}
                                onChange={(e) => setData('meta_description', e.target.value)}
                                placeholder="Search engine summary (max 160 characters recommended)."
                            />
                        </Field>

                        <Field label="Meta Keywords" htmlFor="meta_keywords" error={errors.meta_keywords}>
                            <TextInput
                                id="meta_keywords"
                                value={data.meta_keywords}
                                onChange={(e) => setData('meta_keywords', e.target.value)}
                                placeholder="business, consulting, privacy"
                            />
                        </Field>
                    </div>
                </div>

                <div className="space-y-5">
                    <div className="card space-y-5 p-6">
                        <h2 className="font-display text-base font-bold">Publishing</h2>

                        <Field label="Status" htmlFor="status" required error={errors.status}>
                            <Select
                                id="status"
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                            >
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                            </Select>
                        </Field>

                        <Field
                            label="Publish Date"
                            htmlFor="published_at"
                            error={errors.published_at}
                            hint="Leave blank to publish immediately."
                        >
                            <TextInput
                                id="published_at"
                                type="datetime-local"
                                value={data.published_at}
                                onChange={(e) => setData('published_at', e.target.value)}
                            />
                        </Field>
                    </div>

                    <div className="card p-6">
                        <h2 className="font-display text-base font-bold">Featured Image</h2>
                        <div className="mt-3 overflow-hidden rounded-xl border border-dashed border-line">
                            {preview ? (
                                <img src={preview} alt="Page preview" className="h-40 w-full object-cover" />
                            ) : (
                                <div className="flex h-40 flex-col items-center justify-center gap-2 text-muted">
                                    <ImagePlus size={28} />
                                    <span className="text-xs">No image selected</span>
                                </div>
                            )}
                        </div>
                        <label className="btn-outline mt-3 w-full cursor-pointer">
                            <ImagePlus size={16} /> Upload Image
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => onImageChange(e.target.files?.[0])}
                            />
                        </label>
                        <p className="mt-2 text-xs text-muted">JPG, PNG or WebP. Max 2MB.</p>
                        {errors.featured_image && (
                            <p className="mt-1 text-sm text-red-600">{errors.featured_image}</p>
                        )}
                    </div>

                    <div className="flex flex-col gap-2">
                        <button type="submit" className="btn-primary w-full" disabled={processing}>
                            <Save size={16} /> {processing ? 'Saving…' : isEdit ? 'Update Page' : 'Create Page'}
                        </button>
                        <Link href="/admin/pages" className="btn-outline w-full">
                            Cancel
                        </Link>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
