import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { useRef } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Field from '../../../Components/ui/Field';
import TextInput from '../../../Components/ui/TextInput';
import Textarea from '../../../Components/ui/Textarea';

const slugify = (value) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');

export default function Form({ category = null }) {
    const isEdit = Boolean(category);
    const slugTouched = useRef(isEdit);

    const { data, setData, post, put, processing, errors } = useForm({
        name: category?.name ?? '',
        slug: category?.slug ?? '',
        description: category?.description ?? '',
    });

    const onNameChange = (value) => {
        setData('name', value);
        if (!slugTouched.current) {
            setData('slug', slugify(value));
        }
    };

    const submit = (e) => {
        e.preventDefault();

        if (isEdit) {
            put(`/admin/blog-categories/${category.id}`, { preserveScroll: true });
        } else {
            post('/admin/blog-categories', { preserveScroll: true });
        }
    };

    return (
        <AdminLayout title={isEdit ? 'Edit Blog Category' : 'New Blog Category'}>
            <div className="flex items-center gap-3">
                <Link
                    href="/admin/blog-categories"
                    className="rounded-lg border border-line p-2 text-muted transition hover:text-content"
                    aria-label="Back to blog categories"
                >
                    <ArrowLeft size={16} />
                </Link>
                <div>
                    <h1 className="font-display text-2xl font-extrabold">
                        {isEdit ? 'Edit Blog Category' : 'New Blog Category'}
                    </h1>
                    <p className="text-sm text-muted">
                        {isEdit ? `Editing “${category.name}”` : 'Add a category for blog posts.'}
                    </p>
                </div>
            </div>

            <form onSubmit={submit} className="mt-6 max-w-2xl space-y-5">
                <div className="card space-y-5 p-6">
                    <Field label="Category Name" htmlFor="name" required error={errors.name}>
                        <TextInput
                            id="name"
                            value={data.name}
                            onChange={(e) => onNameChange(e.target.value)}
                            placeholder="e.g. Business Strategy"
                        />
                    </Field>

                    <Field
                        label="Slug"
                        htmlFor="slug"
                        required
                        error={errors.slug}
                        hint="Used in the blog filter URL: /blog?category=your-slug"
                    >
                        <TextInput
                            id="slug"
                            value={data.slug}
                            onChange={(e) => {
                                slugTouched.current = true;
                                setData('slug', slugify(e.target.value));
                            }}
                            placeholder="business-strategy"
                        />
                    </Field>

                    <Field label="Description" htmlFor="description" error={errors.description}>
                        <Textarea
                            id="description"
                            rows={4}
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            placeholder="Short description of this category."
                        />
                    </Field>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                    <button type="submit" className="btn-primary" disabled={processing}>
                        <Save size={16} /> {processing ? 'Saving…' : isEdit ? 'Update Category' : 'Create Category'}
                    </button>
                    <Link href="/admin/blog-categories" className="btn-outline">
                        Cancel
                    </Link>
                </div>
            </form>
        </AdminLayout>
    );
}
