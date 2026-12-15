import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ImagePlus, Save } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Field from '../../../Components/ui/Field';
import Select from '../../../Components/ui/Select';
import TextInput from '../../../Components/ui/TextInput';
import Textarea from '../../../Components/ui/Textarea';

export default function Form({ member = null }) {
    const isEdit = Boolean(member);
    const [preview, setPreview] = useState(member?.image || null);

    const { data, setData, post, put, transform, processing, errors } = useForm({
        name: member?.name ?? '',
        designation: member?.designation ?? '',
        image: null,
        biography: member?.biography ?? '',
        email: member?.email ?? '',
        phone: member?.phone ?? '',
        linkedin: member?.linkedin ?? '',
        facebook: member?.facebook ?? '',
        instagram: member?.instagram ?? '',
        display_order: member?.display_order ?? 0,
        status: member?.status ?? 'active',
    });

    const onImageChange = (file) => {
        setData('image', file ?? null);
        setPreview(file ? URL.createObjectURL(file) : member?.image || null);
    };

    const submit = (e) => {
        e.preventDefault();

        transform((payload) => {
            const { image, ...rest } = payload;

            return image instanceof File ? { ...rest, image } : rest;
        });

        const options = { forceFormData: true, preserveScroll: true };

        if (isEdit) {
            put(`/admin/team/${member.id}`, options);
        } else {
            post('/admin/team', options);
        }
    };

    return (
        <AdminLayout title={isEdit ? 'Edit Team Member' : 'Add Team Member'}>
            <div className="flex items-center gap-3">
                <Link
                    href="/admin/team"
                    className="rounded-lg border border-line p-2 text-muted transition hover:text-content"
                    aria-label="Back to team"
                >
                    <ArrowLeft size={16} />
                </Link>
                <div>
                    <h1 className="font-display text-2xl font-extrabold">
                        {isEdit ? 'Edit Team Member' : 'Add Team Member'}
                    </h1>
                    <p className="text-sm text-muted">
                        {isEdit ? `Editing “${member.name}”` : 'Add a new member to your team page.'}
                    </p>
                </div>
            </div>

            <form onSubmit={submit} className="mt-6 grid gap-6 lg:grid-cols-3">
                <div className="space-y-5 lg:col-span-2">
                    <div className="card space-y-5 p-6">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label="Full Name" htmlFor="name" required error={errors.name}>
                                <TextInput
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="e.g. Sarah Johnson"
                                />
                            </Field>
                            <Field label="Designation" htmlFor="designation" error={errors.designation}>
                                <TextInput
                                    id="designation"
                                    value={data.designation}
                                    onChange={(e) => setData('designation', e.target.value)}
                                    placeholder="e.g. Managing Partner"
                                />
                            </Field>
                        </div>

                        <Field label="Biography" htmlFor="biography" error={errors.biography}>
                            <Textarea
                                id="biography"
                                rows={6}
                                value={data.biography}
                                onChange={(e) => setData('biography', e.target.value)}
                                placeholder="Short professional biography."
                            />
                        </Field>
                    </div>

                    <div className="card space-y-5 p-6">
                        <h2 className="font-display text-base font-bold">Contact & Social</h2>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label="Email" htmlFor="email" error={errors.email}>
                                <TextInput
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="name@company.com"
                                />
                            </Field>
                            <Field label="Phone" htmlFor="phone" error={errors.phone}>
                                <TextInput
                                    id="phone"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    placeholder="+1 (555) 000-0000"
                                />
                            </Field>
                            <Field label="LinkedIn URL" htmlFor="linkedin" error={errors.linkedin}>
                                <TextInput
                                    id="linkedin"
                                    type="url"
                                    value={data.linkedin}
                                    onChange={(e) => setData('linkedin', e.target.value)}
                                    placeholder="https://linkedin.com/in/…"
                                />
                            </Field>
                            <Field label="Facebook URL" htmlFor="facebook" error={errors.facebook}>
                                <TextInput
                                    id="facebook"
                                    type="url"
                                    value={data.facebook}
                                    onChange={(e) => setData('facebook', e.target.value)}
                                    placeholder="https://facebook.com/…"
                                />
                            </Field>
                            <Field label="Instagram URL" htmlFor="instagram" error={errors.instagram}>
                                <TextInput
                                    id="instagram"
                                    type="url"
                                    value={data.instagram}
                                    onChange={(e) => setData('instagram', e.target.value)}
                                    placeholder="https://instagram.com/…"
                                />
                            </Field>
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
                    </div>

                    <div className="card p-6">
                        <h2 className="font-display text-base font-bold">Profile Photo</h2>
                        <div className="mt-3 overflow-hidden rounded-xl border border-dashed border-line">
                            {preview ? (
                                <img src={preview} alt="Team member preview" className="h-48 w-full object-cover" />
                            ) : (
                                <div className="flex h-48 flex-col items-center justify-center gap-2 text-muted">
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
                            <Save size={16} /> {processing ? 'Saving…' : isEdit ? 'Update Member' : 'Add Member'}
                        </button>
                        <Link href="/admin/team" className="btn-outline w-full">
                            Cancel
                        </Link>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
