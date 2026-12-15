import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ImagePlus, Save } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Checkbox from '../../../Components/ui/Checkbox';
import Field from '../../../Components/ui/Field';
import Select from '../../../Components/ui/Select';
import TextInput from '../../../Components/ui/TextInput';
import Textarea from '../../../Components/ui/Textarea';

export default function Form({ testimonial = null }) {
    const isEdit = Boolean(testimonial);
    const [preview, setPreview] = useState(testimonial?.image || null);

    const { data, setData, post, put, transform, processing, errors } = useForm({
        name: testimonial?.name ?? '',
        image: null,
        designation: testimonial?.designation ?? '',
        company: testimonial?.company ?? '',
        rating: testimonial?.rating ?? 5,
        review: testimonial?.review ?? '',
        is_approved: testimonial?.is_approved ?? false,
        display_order: testimonial?.display_order ?? 0,
    });

    const onImageChange = (file) => {
        setData('image', file ?? null);
        setPreview(file ? URL.createObjectURL(file) : testimonial?.image || null);
    };

    const submit = (e) => {
        e.preventDefault();

        transform((payload) => {
            const { image, is_approved, ...rest } = payload;

            return {
                ...rest,
                is_approved: is_approved ? 1 : 0,
                ...(image instanceof File ? { image } : {}),
            };
        });

        const options = { forceFormData: true, preserveScroll: true };

        if (isEdit) {
            put(`/admin/testimonials/${testimonial.id}`, options);
        } else {
            post('/admin/testimonials', options);
        }
    };

    return (
        <AdminLayout title={isEdit ? 'Edit Testimonial' : 'New Testimonial'}>
            <div className="flex items-center gap-3">
                <Link
                    href="/admin/testimonials"
                    className="rounded-lg border border-line p-2 text-muted transition hover:text-content"
                    aria-label="Back to testimonials"
                >
                    <ArrowLeft size={16} />
                </Link>
                <div>
                    <h1 className="font-display text-2xl font-extrabold">
                        {isEdit ? 'Edit Testimonial' : 'New Testimonial'}
                    </h1>
                    <p className="text-sm text-muted">
                        {isEdit ? `Editing “${testimonial.name}”` : 'Add a customer testimonial.'}
                    </p>
                </div>
            </div>

            <form onSubmit={submit} className="mt-6 grid gap-6 lg:grid-cols-3">
                <div className="space-y-5 lg:col-span-2">
                    <div className="card space-y-5 p-6">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label="Customer Name" htmlFor="name" required error={errors.name}>
                                <TextInput
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="e.g. Michael Carter"
                                />
                            </Field>
                            <Field label="Designation" htmlFor="designation" error={errors.designation}>
                                <TextInput
                                    id="designation"
                                    value={data.designation}
                                    onChange={(e) => setData('designation', e.target.value)}
                                    placeholder="e.g. Operations Director"
                                />
                            </Field>
                        </div>

                        <Field label="Company" htmlFor="company" error={errors.company}>
                            <TextInput
                                id="company"
                                value={data.company}
                                onChange={(e) => setData('company', e.target.value)}
                                placeholder="e.g. Acme Corporation"
                            />
                        </Field>

                        <Field label="Review" htmlFor="review" required error={errors.review}>
                            <Textarea
                                id="review"
                                rows={6}
                                value={data.review}
                                onChange={(e) => setData('review', e.target.value)}
                                placeholder="What did the customer say about your services?"
                            />
                        </Field>
                    </div>
                </div>

                <div className="space-y-5">
                    <div className="card space-y-5 p-6">
                        <h2 className="font-display text-base font-bold">Publishing</h2>

                        <Field label="Rating" htmlFor="rating" required error={errors.rating}>
                            <Select
                                id="rating"
                                value={data.rating}
                                onChange={(e) => setData('rating', Number(e.target.value))}
                            >
                                {[5, 4, 3, 2, 1].map((value) => (
                                    <option key={value} value={value}>
                                        {value} Star{value > 1 ? 's' : ''}
                                    </option>
                                ))}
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
                            label="Approved (visible on website)"
                            checked={data.is_approved}
                            onChange={(e) => setData('is_approved', e.target.checked)}
                        />
                    </div>

                    <div className="card p-6">
                        <h2 className="font-display text-base font-bold">Customer Photo</h2>
                        <div className="mt-3 overflow-hidden rounded-xl border border-dashed border-line">
                            {preview ? (
                                <img src={preview} alt="Customer preview" className="h-40 w-full object-cover" />
                            ) : (
                                <div className="flex h-40 flex-col items-center justify-center gap-2 text-muted">
                                    <ImagePlus size={28} />
                                    <span className="text-xs">No image selected</span>
                                </div>
                            )}
                        </div>
                        <label className="btn-outline mt-3 w-full cursor-pointer">
                            <ImagePlus size={16} /> Upload Photo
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
                            <Save size={16} />{' '}
                            {processing ? 'Saving…' : isEdit ? 'Update Testimonial' : 'Create Testimonial'}
                        </button>
                        <Link href="/admin/testimonials" className="btn-outline w-full">
                            Cancel
                        </Link>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
