import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ImagePlus, Save } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Field from '../../../Components/ui/Field';
import TextInput from '../../../Components/ui/TextInput';
import Textarea from '../../../Components/ui/Textarea';

export default function Form({ client = null }) {
    const isEdit = Boolean(client);
    const [preview, setPreview] = useState(client?.logo || null);

    const { data, setData, post, put, transform, processing, errors } = useForm({
        name: client?.name ?? '',
        company_name: client?.company_name ?? '',
        email: client?.email ?? '',
        phone: client?.phone ?? '',
        address: client?.address ?? '',
        logo: null,
        status: client?.status ?? 'active',
    });

    const onLogoChange = (file) => {
        setData('logo', file ?? null);
        setPreview(file ? URL.createObjectURL(file) : client?.logo || null);
    };

    const submit = (e) => {
        e.preventDefault();

        transform((payload) => {
            const { logo, ...rest } = payload;

            return logo instanceof File ? { ...rest, logo } : rest;
        });

        const options = { forceFormData: true, preserveScroll: true };

        if (isEdit) {
            put(`/admin/clients/${client.id}`, options);
        } else {
            post('/admin/clients', options);
        }
    };

    return (
        <AdminLayout title={isEdit ? 'Edit Client' : 'Add Client'}>
            <div className="flex items-center gap-3">
                <Link
                    href="/admin/clients"
                    className="rounded-lg border border-line p-2 text-muted transition hover:text-content"
                    aria-label="Back to clients"
                >
                    <ArrowLeft size={16} />
                </Link>
                <div>
                    <h1 className="font-display text-2xl font-extrabold">
                        {isEdit ? 'Edit Client' : 'Add Client'}
                    </h1>
                    <p className="text-sm text-muted">
                        {isEdit ? `Editing "${client.name}"` : 'Add a new customer or client record.'}
                    </p>
                </div>
            </div>

            <form onSubmit={submit} className="mt-6 grid gap-6 lg:grid-cols-3">
                <div className="space-y-5 lg:col-span-2">
                    <div className="card space-y-5 p-6">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label="Contact Name" htmlFor="name" required error={errors.name}>
                                <TextInput
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="e.g. Michael Turner"
                                />
                            </Field>
                            <Field label="Company Name" htmlFor="company_name" error={errors.company_name}>
                                <TextInput
                                    id="company_name"
                                    value={data.company_name}
                                    onChange={(e) => setData('company_name', e.target.value)}
                                    placeholder="e.g. Turner Industries"
                                />
                            </Field>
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
                                    placeholder="+1 555 0100"
                                />
                            </Field>
                        </div>

                        <Field label="Address" htmlFor="address" error={errors.address}>
                            <Textarea
                                id="address"
                                rows={4}
                                value={data.address}
                                onChange={(e) => setData('address', e.target.value)}
                                placeholder="Street, city, state, country"
                            />
                        </Field>
                    </div>
                </div>

                <div className="space-y-5">
                    <div className="card space-y-5 p-6">
                        <h2 className="font-display text-base font-bold">Logo</h2>
                        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-surface-2/50 p-6 text-center transition hover:border-primary">
                            {preview ? (
                                <img
                                    src={preview}
                                    alt="Client logo preview"
                                    className="h-20 w-20 rounded-xl border border-line bg-white object-contain p-2"
                                />
                            ) : (
                                <ImagePlus size={26} className="text-muted" />
                            )}
                            <span className="text-xs text-muted">PNG, JPG or WEBP up to 2MB</span>
                            <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                className="hidden"
                                onChange={(e) => onLogoChange(e.target.files?.[0])}
                            />
                        </label>
                        {errors.logo && <p className="text-xs text-red-600">{errors.logo}</p>}
                    </div>

                    <div className="card space-y-5 p-6">
                        <Field label="Status" htmlFor="status" error={errors.status}>
                            <select
                                id="status"
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                                className="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </Field>

                        <button type="submit" className="btn-primary w-full justify-center" disabled={processing}>
                            <Save size={16} /> {processing ? 'Saving...' : isEdit ? 'Update Client' : 'Create Client'}
                        </button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
