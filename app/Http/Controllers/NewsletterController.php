<?php

namespace App\Http\Controllers;

use App\Models\NewsletterSubscriber;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class NewsletterController extends Controller
{
    public function store(Request $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
        ]);

        $subscriber = NewsletterSubscriber::firstOrCreate(
            ['email' => $validated['email']],
        );

        if (! $subscriber->wasRecentlyCreated) {
            if (! $subscriber->is_active) {
                $subscriber->update(['is_active' => true, 'unsubscribed_at' => null]);
                $message = 'Welcome back! Your subscription has been reactivated.';
            } else {
                $message = 'You are already subscribed to our newsletter.';
            }
        } else {
            $message = 'Thank you for subscribing to our newsletter!';
        }

        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'message' => $message,
                'subscribed' => (bool) $subscriber->is_active,
            ], $subscriber->wasRecentlyCreated ? 201 : 200);
        }

        return back()->with('success', $message);
    }
}
