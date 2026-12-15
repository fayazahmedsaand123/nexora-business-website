<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactEnquiry;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EnquiryController extends Controller
{
    public const STATUSES = ['new', 'in_progress', 'replied', 'closed'];

    public function index(Request $request): Response
    {
        abort_unless($request->user()->can('enquiries.view'), 403);

        $search = $request->query('q');
        $status = $request->query('status');

        $enquiries = ContactEnquiry::query()
            ->when($search, fn ($query) => $query->where(fn ($inner) => $inner
                ->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")
                ->orWhere('subject', 'like', "%{$search}%")
                ->orWhere('message', 'like', "%{$search}%")))
            ->when($status && in_array($status, self::STATUSES, true), fn ($query) => $query->where('status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Enquiries/Index', [
            'enquiries' => $enquiries,
            'statuses' => self::STATUSES,
            'counts' => [
                'total' => ContactEnquiry::count(),
                'new' => ContactEnquiry::where('status', 'new')->count(),
                'in_progress' => ContactEnquiry::where('status', 'in_progress')->count(),
                'replied' => ContactEnquiry::where('status', 'replied')->count(),
                'closed' => ContactEnquiry::where('status', 'closed')->count(),
            ],
            'filters' => ['q' => $search, 'status' => $status],
            'can' => $this->abilities($request),
        ]);
    }

    public function show(Request $request, ContactEnquiry $enquiry): Response
    {
        abort_unless($request->user()->can('enquiries.view'), 403);

        return Inertia::render('Admin/Enquiries/Show', [
            'enquiry' => $enquiry->only([
                'id', 'name', 'email', 'phone', 'subject', 'message', 'status',
                'ip_address', 'created_at', 'updated_at',
            ]),
            'statuses' => self::STATUSES,
            'can' => $this->abilities($request),
        ]);
    }

    public function updateStatus(Request $request, ContactEnquiry $enquiry): RedirectResponse
    {
        abort_unless($request->user()->can('enquiries.edit'), 403);

        $data = $request->validate([
            'status' => ['required', 'in:'.implode(',', self::STATUSES)],
        ]);

        $enquiry->update(['status' => $data['status']]);

        return back()->with('success', 'Enquiry status updated.');
    }

    public function destroy(Request $request, ContactEnquiry $enquiry): RedirectResponse
    {
        abort_unless($request->user()->can('enquiries.delete'), 403);

        $enquiry->delete();

        return redirect()->route('admin.enquiries.index')->with('success', 'Enquiry deleted successfully.');
    }

    protected function abilities(Request $request): array
    {
        $user = $request->user();

        return [
            'edit' => $user->can('enquiries.edit'),
            'delete' => $user->can('enquiries.delete'),
        ];
    }
}
