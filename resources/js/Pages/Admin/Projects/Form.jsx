import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ImagePlus, Save, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Checkbox from '../../../Components/ui/Checkbox';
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

export default function Form({ project = null, categories = [] }) {
    const isEdit = Boolean(project);
    const slugTouched = useRef(isEdit);
    const [preview, setPreview] = useState(project?.image || null);
    const [galleryPreview, setGalleryPreview] = useState([]);
    const [removedImages, setRemovedImages] = useState([]);

    const { data, setData, post, put, transform, processing, errors } = useForm({
        title: project?.title ?? '',
        slug: project?.slug ?? '',
        project_category_id: project?.project_category_id ?? '',
        client_name: project?.client_name ?? '',
        description: project?.description ?? '',
        start_date: project?.start_date ?? '',
        completion_date: project?.completion_date ?? '',
        project_url: project?.project_url ?? '',
        status: project?.status ?? 'in_progress',
        is_featured: project?.is_featured ?? false,
        display_order: project?.display_order ?? 0,
        image: null,
        gallery: [],
    });

    const onTitleChange = (value) => {
        setData('title', value);
        if (!slugTouched.current) {
            setData('slug', slugify(value));
        }
    };

    const onImageChange = (file) => {
        setData('image', file ?? null);
        setPreview(file ? URL.createObjectURL(file) : project?.image || null);
    };

    const onGalleryChange = (files) => {
        const next = Array.from(files || []);
        setData('gallery', next);
        setGalleryPreview(
            next.map((file) => ({ name: file.name, url: URL.createObjectURL(file) })),
        );
    };

    const toggleExisting = (id) =>
        setRemovedImages((current) =>
            current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
        );

    const submit = (e) => {
        e.preventDefault();

        transform((payload) => {
            const { image, is_featured, gallery, ...rest } = payload;

            return {
                ...rest,
                is_featured: is_featured ? 1 : 0,
                remove_images: removedImages,
                ...(image instanceof File ? { image } : {}),
                ...(gallery?.length ? { gallery } : {}),
            };
        });

        const options = { forceFormData: true, preserveScroll: true };

        if (isEdit) {
            put(`/admin/projects/${project.slug}`, options);
        } else {
            post('/admin/projects', options);
        }
    };

    return (
        <AdminLayout title={isEdit ? 'Edit Project' : 'New Project'}>
            <div className="flex items-center gap-3">
                <Link
                    href="/admin/projects"
                    className="rounded-lg border border-line p-2 text-muted transition hover:text-content"
                    aria-label="Back to projects"
                >
                    <ArrowLeft size={16} />
                </Link>
                <div>
                    <h1 className="font-display text-2xl font-extrabold">
                        {isEdit ? 'Edit Project' : 'New Project'}
                    </h1>
                    <p className="text-sm text-muted">
                        {isEdit ? `Editing “${project.title}”` : 'Add a new project to your portfolio.'}
                    </p>
                </div>
            </div>

            <form onSubmit={submit} className="mt-6 grid gap-6 lg:grid-cols-3">
                <div className="space-y-5 lg:col-span-2">
                    <div className="card space-y-5 p-6">
                        <Field label="Project Title" htmlFor="title" required error={errors.title}>
                            <TextInput
                                id="title"
                                value={data.title}
                                onChange={(e) => onTitleChange(e.target.value)}
                                placeholder="e.g. Digital Transformation Programme"
                            />
                        </Field>

                        <Field
                            label="Slug"
                            htmlFor="slug"
                            required
                            error={errors.slug}
                            hint="Used in the URL: /projects/your-slug"
                        >
                            <TextInput
                                id="slug"
                                value={data.slug}
                                onChange={(e) => {
                                    slugTouched.current = true;
                                    setData('slug', slugify(e.target.value));
                                }}
                                placeholder="digital-transformation-programme"
                            />
                        </Field>

                        <Field label="Description" htmlFor="description" error={errors.description}>
                            <Textarea
                                id="description"
                                rows={8}
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                placeholder="Describe the challenge, approach and outcomes."
                            />
                        </Field>
                    </div>

                    <div className="card p-6">
                        <h2 className="font-display text-base font-bold">Project Gallery</h2>
                        <p className="text-xs text-muted">Upload additional images shown on the project page.</p>

                        {isEdit && project.images?.length > 0 && (
                            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                {project.images.map((image) => {
                                    const removed = removedImages.includes(image.id);

                                    return (
                                        <div
                                            key={image.id}
                                            className={`group relative overflow-hidden rounded-xl border ${
                                                removed ? 'border-red-400 opacity-40' : 'border-line'
                                            }`}
                                        >
                                            <img
                                                src={image.image}
                                                alt={image.caption || 'Project image'}
                                                className="h-24 w-full object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => toggleExisting(image.id)}
                                                className={`absolute inset-0 flex items-center justify-center text-xs font-semibold transition ${
                                                    removed
                                                        ? 'bg-red-600/20 text-red-700'
                                                        : 'bg-navy/0 text-transparent opacity-0 group-hover:bg-navy/60 group-hover:text-white group-hover:opacity-100'
                                                }`}
                                            >
                                                {removed ? 'Undo remove' : <Trash2 size={18} />}
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {galleryPreview.length > 0 && (
                            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                {galleryPreview.map((item, index) => (
                                    <div key={index} className="overflow-hidden rounded-xl border border-line">
                                        <img src={item.url} alt={item.name} className="h-24 w-full object-cover" />
                                    </div>
                                ))}
                            </div>
                        )}

                        <label className="btn-outline mt-4 w-full cursor-pointer">
                            <ImagePlus size={16} /> Add Gallery Images
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                onChange={(e) => onGalleryChange(e.target.files)}
                            />
                        </label>
                        <p className="mt-2 text-xs text-muted">JPG, PNG or WebP. Max 2MB per image.</p>
                        {errors.gallery && <p className="mt-1 text-sm text-red-600">{errors.gallery}</p>}
                    </div>
                </div>

                <div className="space-y-5">
                    <div className="card space-y-5 p-6">
                        <h2 className="font-display text-base font-bold">Details</h2>

                        <Field label="Category" htmlFor="project_category_id" error={errors.project_category_id}>
                            <Select
                                id="project_category_id"
                                value={data.project_category_id}
                                onChange={(e) => setData('project_category_id', e.target.value)}
                            >
                                <option value="">Uncategorised</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </Select>
                        </Field>

                        <Field label="Client Name" htmlFor="client_name" error={errors.client_name}>
                            <TextInput
                                id="client_name"
                                value={data.client_name}
                                onChange={(e) => setData('client_name', e.target.value)}
                                placeholder="e.g. Acme Corporation"
                            />
                        </Field>

                        <Field label="Project URL" htmlFor="project_url" error={errors.project_url}>
                            <TextInput
                                id="project_url"
                                type="url"
                                value={data.project_url}
                                onChange={(e) => setData('project_url', e.target.value)}
                                placeholder="https://example.com"
                            />
                        </Field>

                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Start Date" htmlFor="start_date" error={errors.start_date}>
                                <TextInput
                                    id="start_date"
                                    type="date"
                                    value={data.start_date}
                                    onChange={(e) => setData('start_date', e.target.value)}
                                />
                            </Field>
                            <Field
                                label="Completion Date"
                                htmlFor="completion_date"
                                error={errors.completion_date}
                            >
                                <TextInput
                                    id="completion_date"
                                    type="date"
                                    value={data.completion_date}
                                    onChange={(e) => setData('completion_date', e.target.value)}
                                />
                            </Field>
                        </div>
                    </div>

                    <div className="card space-y-5 p-6">
                        <h2 className="font-display text-base font-bold">Publishing</h2>

                        <Field label="Status" htmlFor="status" required error={errors.status}>
                            <Select
                                id="status"
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                            >
                                <option value="in_progress">In Progress</option>
                                <option value="completed">Completed</option>
                                <option value="on_hold">On Hold</option>
                                <option value="cancelled">Cancelled</option>
                            </Select>
                        </Field>

                        <Field label="Display Order" htmlFor="display_order" error={errors.display_order}>
                            <TextInput
                                id="display_order"
                                type="number"
                                min="0"
                                value={data.display_order}
                                onChange={(e) => setData('display_order', e.target.value)}
                            />
                        </Field>

                        <Checkbox
                            label="Feature this project"
                            checked={data.is_featured}
                            onChange={(e) => setData('is_featured', e.target.checked)}
                        />
                    </div>

                    <div className="card p-6">
                        <h2 className="font-display text-base font-bold">Cover Image</h2>
                        <div className="mt-3 overflow-hidden rounded-xl border border-dashed border-line">
                            {preview ? (
                                <img src={preview} alt="Project preview" className="h-40 w-full object-cover" />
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
                        {errors.image && <p className="mt-1 text-sm text-red-600">{errors.image}</p>}
                    </div>

                    <div className="flex flex-col gap-2">
                        <button type="submit" className="btn-primary w-full" disabled={processing}>
                            <Save size={16} /> {processing ? 'Saving…' : isEdit ? 'Update Project' : 'Create Project'}
                        </button>
                        <Link href="/admin/projects" className="btn-outline w-full">
                            Cancel
                        </Link>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
