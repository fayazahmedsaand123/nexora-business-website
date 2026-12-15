import { Link } from '@inertiajs/react';
import { ArrowLeft, Construction } from 'lucide-react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function ComingSoon({ module = 'Module' }) {
    return (
        <AdminLayout title={module}>
            <div className="card mx-auto max-w-xl p-10 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-primary">
                    <Construction size={30} />
                </span>
                <h1 className="mt-6 font-display text-2xl font-extrabold">{module}</h1>
                <p className="mt-3 text-muted">
                    This module is being built in an upcoming phase. The navigation is in place and the
                    management screens will appear here.
                </p>
                <Link href="/admin" className="btn-primary mt-6">
                    <ArrowLeft size={16} /> Back to Dashboard
                </Link>
            </div>
        </AdminLayout>
    );
}
