<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use App\Models\ContactEnquiry;
use App\Models\NewsletterSubscriber;
use App\Models\Page;
use App\Models\Project;
use App\Models\QuoteRequest;
use App\Models\Service;
use App\Models\TeamMember;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $months = collect(range(5, 0))->map(fn (int $i) => Carbon::now()->subMonths($i)->startOfMonth());

        $activity = $months->map(function (Carbon $month) {
            $start = $month->copy()->startOfMonth();
            $end = $month->copy()->endOfMonth();

            return [
                'label' => $month->format('M'),
                'enquiries' => ContactEnquiry::whereBetween('created_at', [$start, $end])->count(),
                'quotes' => QuoteRequest::whereBetween('created_at', [$start, $end])->count(),
                'subscribers' => NewsletterSubscriber::whereBetween('created_at', [$start, $end])->count(),
            ];
        })->values();

        $recentEnquiries = ContactEnquiry::latest()
            ->take(5)
            ->get(['id', 'name', 'email', 'subject', 'status', 'created_at'])
            ->map(fn (ContactEnquiry $enquiry) => [
                'id' => $enquiry->id,
                'name' => $enquiry->name,
                'email' => $enquiry->email,
                'subject' => $enquiry->subject,
                'status' => $enquiry->status,
                'created_at' => $enquiry->created_at?->diffForHumans(),
            ]);

        $recentQuotes = QuoteRequest::latest()
            ->take(5)
            ->get(['id', 'name', 'email', 'service_required', 'budget', 'status', 'created_at'])
            ->map(fn (QuoteRequest $quote) => [
                'id' => $quote->id,
                'name' => $quote->name,
                'email' => $quote->email,
                'service_required' => $quote->service_required,
                'budget' => $quote->budget,
                'status' => $quote->status,
                'created_at' => $quote->created_at?->diffForHumans(),
            ]);

        $recentPosts = BlogPost::with('author:id,name')
            ->latest()
            ->take(5)
            ->get(['id', 'title', 'slug', 'status', 'published_at', 'created_at'])
            ->map(fn (BlogPost $post) => [
                'id' => $post->id,
                'title' => $post->title,
                'author' => $post->author?->name,
                'status' => $post->status,
                'published_at' => $post->published_at?->format('M d, Y'),
            ]);

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'newEnquiries' => ContactEnquiry::where('status', 'new')->count(),
                'newQuotes' => QuoteRequest::where('status', 'new')->count(),
                'subscribers' => NewsletterSubscriber::where('is_active', true)->count(),
                'publishedPosts' => BlogPost::where('status', 'published')->count(),
                'services' => Service::count(),
                'projects' => Project::count(),
                'testimonials' => Testimonial::count(),
                'team' => TeamMember::count(),
                'pages' => Page::count(),
                'users' => User::count(),
            ],
            'activity' => $activity,
            'totals' => [
                'enquiries' => ContactEnquiry::count(),
                'quotes' => QuoteRequest::count(),
                'subscribers' => NewsletterSubscriber::count(),
            ],
            'recentEnquiries' => $recentEnquiries,
            'recentQuotes' => $recentQuotes,
            'recentPosts' => $recentPosts,
        ]);
    }
}
