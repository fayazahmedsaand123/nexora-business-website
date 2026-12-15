<?php

namespace App\Http\Controllers;

use App\Models\NewsletterSubscriber;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class NewsletterController extends Controller
{
    public function store(Request $request): RedirectResponse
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

                return back()->with('success', 'Welcome back! Your subscription has been reactivated.');
            }

            return back()->with('success', 'You are already subscribed to our newsletter.');
        }

        return back()->with('success', 'Thank you for subscribing to our newsletter!');
    }
}
