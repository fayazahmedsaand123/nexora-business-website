<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\QuoteRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class QuoteRequestController extends Controller
{
    public const STATUSES = ['new', 'in_progress', 'quoted', 'accepted', 'rejected', 'closed'];

    public function index(Request $request): Response
    {
        abort_unless($request->user()->can('quotes.view'), 403);

        $search = $request->query('q');
        $status = $request->query('status');

        $quotes = QuoteRequest::query()
            ->when($search, fn ($query) => $query->where(fn ($inner) => $inner
                ->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")
                ->orWhere('company_name', 'like', "%{$search}%")
                ->orWhere('service_required', 'like', "%{$search}%")
                ->orWhere('details', 'like', "%{$search}%")))
            ->when($status && in_array($status, self::STATUSES, true), fn ($query) => $query->where('status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Quotes/Index', [
            'quotes' => $quotes,
            'statuses' => self::STATUSES,
            'counts' => [
                'total' => QuoteRequest::count(),
                'new' => QuoteRequest::where('status', 'new')->count(),
                'in_progress' => QuoteRequest::where('status', 'in_progress')->count(),
                'quoted' => QuoteRequest::where('status', 'quoted')->count(),
                'accepted' => QuoteRequest::where('status', 'accepted')->count(),
                'rejected' => QuoteRequest::where('status', 'rejected')->count(),
                'closed' => QuoteRequest::where('status', 'closed')->count(),
            ],
            'filters' => ['q' => $search, 'status' => $status],
            'can' => $this->abilities($request),
        ]);
    }

    public function show(Request $request, QuoteRequest $quote): Response
    {
        abort_unless($request->user()->can('quotes.view'), 403);

        return Inertia::render('Admin/Quotes/Show', [
            'quote' => [
                ...$quote->only([
                    'id', 'name', 'company_name', 'email', 'phone', 'service_required',
                    'budget', 'details', 'attachment', 'status', 'ip_address',
                    'created_at', 'updated_at',
                ]),
                'has_attachment' => $quote->attachment !== null && Storage::disk('local')->exists($quote->attachment),
            ],
            'statuses' => self::STATUSES,
            'can' => $this->abilities($request),
        ]);
    }

    public function updateStatus(Request $request, QuoteRequest $quote): RedirectResponse
    {
        abort_unless($request->user()->can('quotes.edit'), 403);

        $data = $request->validate([
            'status' => ['required', 'in:'.implode(',', self::STATUSES)],
        ]);

        $quote->update(['status' => $data['status']]);

        return back()->with('success', 'Quote request status updated.');
    }

    public function attachment(Request $request, QuoteRequest $quote): StreamedResponse
    {
        abort_unless($request->user()->can('quotes.view'), 403);
        abort_unless($quote->attachment && Storage::disk('local')->exists($quote->attachment), 404);

        return Storage::disk('local')->download($quote->attachment, basename($quote->attachment));
    }

    public function destroy(Request $request, QuoteRequest $quote): RedirectResponse
    {
        abort_unless($request->user()->can('quotes.delete'), 403);

        if ($quote->attachment) {
            Storage::disk('local')->delete($quote->attachment);
        }

        $quote->delete();

        return redirect()->route('admin.quotes.index')->with('success', 'Quote request deleted successfully.');
    }

    protected function abilities(Request $request): array
    {
        $user = $request->user();

        return [
            'edit' => $user->can('quotes.edit'),
            'delete' => $user->can('quotes.delete'),
        ];
    }
}
