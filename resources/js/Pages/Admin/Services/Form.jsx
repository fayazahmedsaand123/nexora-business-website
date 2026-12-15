import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ImagePlus, Plus, Save, X } from 'lucide-react';
import { useRef, useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Field from '../../../Components/ui/Field';
import Select from '../../../Components/ui/Select';
import TextInput from '../../../Components/ui/TextInput';
import Textarea from '../../../Components/ui/Textarea';

const iconOptions = [
    { value: 'briefcase', label: 'Briefcase' },
    { value: 'code', label: 'Code' },
    { value: 'trending-up', label: 'Trending Up' },
    { value: 'server', label: 'Server' },
    { value: 'bar-chart', label: 'Bar Chart' },
    { value: 'shield-check', label: 'Shield Check' },
];

const slugify = (value) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');

export default function Form({ service = null }) {
    const isEdit = Boolean(service);
    const slugTouched = useRef(isEdit);
    const [preview, setPreview] = useState(service?.image || null);

    const { data, setData, post, put, transform, processing, errors } = useForm({
        name: service?.name ?? '',
        slug: service?.slug ?? '',
        icon: service?.icon ?? 'briefcase',
        short_description: service?.short_description ?? '',
        full_description: service?.full_description ?? '',
        status: service?.status ?? 'active',
        display_order: service?.display_order ?? 0,
        image: null,
        features: service?.features?.length ? [...service.features] : [''],
    });

    const onNameChange = (value) => {
        setData('name', value);
        if (!slugTouched.current) {
            setData('slug', slugify(value));
        }
    };

    const onImageChange = (file) => {
        setData('image', file ?? null);
        setPreview(file ? URL.createObjectURL(file) : service?.image || null);
    };

    const updateFeature = (index, value) => {
        const next = [...data.features];
        next[index] = value;
        setData('features', next);
    };

    const addFeature = () => setData('features', [...data.features, '']);

    const removeFeature = (index) =>
        setData(
            'features',
            data.features.filter((_, i) => i !== index),
        );

    const submit = (e) => {
        e.preventDefault();

        transform((payload) => {
            const { image, ...rest } = payload;

            return image instanceof File ? { ...rest, image } : rest;
        });

        const options = { forceFormData: true, preserveScroll: true };

        if (isEdit) {
            put(`/admin/services/${service.slug}`, options);
        } else {
            post('/admin/services', options);
        }
    };

    return (
        <AdminLayout title={isEdit ? 'Edit Service' : 'New Service'}>
            <div className="flex items-center gap-3">
                <Link
                    href="/admin/services"
                    className="rounded-lg border border-line p-2 text-muted transition hover:text-content"
                    aria-label="Back to services"
                >
                    <ArrowLeft size={16} />
                </Link>
                <div>
                    <h1 className="font-display text-2xl font-extrabold">
                        {isEdit ? 'Edit Service' : 'New Service'}
                    </h1>
                    <p className="text-sm text-muted">
                        {isEdit ? `Editing “${service.name}”` : 'Add a new service to your website.'}
                    </p>
                </div>
            </div>

            <form onSubmit={submit} className="mt-6 grid gap-6 lg:grid-cols-3">
                <div className="space-y-5 lg:col-span-2">
                    <div className="card space-y-5 p-6">
                        <Field label="Service Name" htmlFor="name" required error={errors.name}>
                            <TextInput
                                id="name"
                                value={data.name}
                                onChange={(e) => onNameChange(e.target.value)}
                                placeholder="e.g. Business Consulting"
                            />
                        </Field>

                        <Field
                            label="Slug"
                            htmlFor="slug"
                            required
                            error={errors.slug}
                            hint="Used in the URL: /services/your-slug"
                        >
                            <TextInput
                                id="slug"
                                value={data.slug}
                                onChange={(e) => {
                                    slugTouched.current = true;
                                    setData('slug', slugify(e.target.value));
                                }}
                                placeholder="business-consulting"
                            />
                        </Field>

                        <Field label="Short Description" htmlFor="short_description" error={errors.short_description}>
                            <Textarea
                                id="short_description"
                                rows={2}
                                value={data.short_description}
                                onChange={(e) => setData('short_description', e.target.value)}
                                placeholder="A concise summary shown on cards."
                            />
                        </Field>

                        <Field label="Full Description" htmlFor="full_description" error={errors.full_description}>
                            <Textarea
                                id="full_description"
                                rows={6}
                                value={data.full_description}
                                onChange={(e) => setData('full_description', e.target.value)}
                                placeholder="Detailed description shown on the service page."
                            />
                        </Field>
                    </div>

                    <div className="card p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="font-display text-base font-bold">Features</h2>
                                <p className="text-xs text-muted">List what this service includes.</p>
                            </div>
                            <button type="button" onClick={addFeature} className="btn-outline !px-3 !py-2 text-xs">
                                <Plus size={14} /> Add Feature
                            </button>
                        </div>

                        <div className="mt-4 space-y-2">
                            {data.features.map((feature, index) => (
                                <div key={index} className="flex items-center gap-2">
                                    <TextInput
                                        value={feature}
                                        onChange={(e) => updateFeature(index, e.target.value)}
                                        placeholder={`Feature ${index + 1}`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeFeature(index)}
                                        className="rounded-lg p-2.5 text-muted transition hover:bg-red-500/10 hover:text-red-600"
                                        aria-label="Remove feature"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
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
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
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

                        <Field label="Icon" htmlFor="icon" error={errors.icon}>
                            <Select
                                id="icon"
                                value={data.icon}
                                onChange={(e) => setData('icon', e.target.value)}
                            >
                                {iconOptions.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </Select>
                        </Field>
                    </div>

                    <div className="card p-6">
                        <h2 className="font-display text-base font-bold">Service Image</h2>
                        <div className="mt-3 overflow-hidden rounded-xl border border-dashed border-line">
                            {preview ? (
                                <img src={preview} alt="Service preview" className="h-40 w-full object-cover" />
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
                            <Save size={16} /> {processing ? 'Saving…' : isEdit ? 'Update Service' : 'Create Service'}
                        </button>
                        <Link href="/admin/services" className="btn-outline w-full">
                            Cancel
                        </Link>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
