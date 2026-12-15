<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\NewsletterSubscriber;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SubscriberController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()->can('subscribers.view'), 403);

        $search = $request->query('q');
        $status = $request->query('status');

        $subscribers = NewsletterSubscriber::query()
            ->when($search, fn ($query) => $query->where(fn ($inner) => $inner
                ->where('email', 'like', "%{$search}%")
                ->orWhere('name', 'like', "%{$search}%")))
            ->when($status === 'active', fn ($query) => $query->where('is_active', true))
            ->when($status === 'inactive', fn ($query) => $query->where('is_active', false))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Subscribers/Index', [
            'subscribers' => $subscribers,
            'counts' => [
                'total' => NewsletterSubscriber::count(),
                'active' => NewsletterSubscriber::where('is_active', true)->count(),
                'unsubscribed' => NewsletterSubscriber::where('is_active', false)->count(),
            ],
            'filters' => ['q' => $search, 'status' => $status],
            'can' => $this->abilities($request),
        ]);
    }

    public function toggle(Request $request, NewsletterSubscriber $subscriber): RedirectResponse
    {
        abort_unless($request->user()->can('subscribers.edit'), 403);

        $active = ! $subscriber->is_active;

        $subscriber->update([
            'is_active' => $active,
            'unsubscribed_at' => $active ? null : now(),
        ]);

        return back()->with('success', $active ? 'Subscriber reactivated.' : 'Subscriber unsubscribed.');
    }

    public function destroy(Request $request, NewsletterSubscriber $subscriber): RedirectResponse
    {
        abort_unless($request->user()->can('subscribers.delete'), 403);

        $subscriber->delete();

        return back()->with('success', 'Subscriber removed successfully.');
    }

    public function export(Request $request): StreamedResponse
    {
        abort_unless($request->user()->can('subscribers.view'), 403);

        $subscribers = NewsletterSubscriber::query()->orderBy('email')->get();

        return response()->streamDownload(function () use ($subscribers) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, ['Name', 'Email', 'Status', 'Subscribed At', 'Unsubscribed At']);

            foreach ($subscribers as $subscriber) {
                fputcsv($handle, [
                    $subscriber->name,
                    $subscriber->email,
                    $subscriber->is_active ? 'Active' : 'Unsubscribed',
                    $subscriber->subscribed_at?->toDateTimeString(),
                    $subscriber->unsubscribed_at?->toDateTimeString(),
                ]);
            }

            fclose($handle);
        }, 'newsletter-subscribers-'.now()->format('Y-m-d').'.csv', [
            'Content-Type' => 'text/csv',
        ]);
    }

    protected function abilities(Request $request): array
    {
        $user = $request->user();

        return [
            'edit' => $user->can('subscribers.edit'),
            'delete' => $user->can('subscribers.delete'),
        ];
    }
}
