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
                'posts' => BlogPost::where('status', 'published')
                    ->whereBetween('published_at', [$start, $end])
                    ->count(),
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
                'slug' => $post->slug,
                'author' => $post->author?->name,
                'status' => $post->status,
                'published_at' => $post->published_at?->format('M d, Y'),
            ]);

        $recentSubscribers = NewsletterSubscriber::latest()
            ->take(5)
            ->get(['id', 'email', 'name', 'is_active', 'subscribed_at', 'created_at'])
            ->map(fn (NewsletterSubscriber $subscriber) => [
                'id' => $subscriber->id,
                'email' => $subscriber->email,
                'name' => $subscriber->name,
                'is_active' => (bool) $subscriber->is_active,
                'subscribed_at' => ($subscriber->subscribed_at ?? $subscriber->created_at)?->diffForHumans(),
            ]);

        $latestProjects = Project::with('category:id,name')
            ->ordered()
            ->take(5)
            ->get(['id', 'title', 'slug', 'image', 'status', 'project_category_id', 'completion_date', 'created_at'])
            ->map(fn (Project $project) => [
                'id' => $project->id,
                'title' => $project->title,
                'slug' => $project->slug,
                'image' => $project->image,
                'category' => $project->category?->name,
                'status' => $project->status,
                'completion_date' => $project->completion_date?->format('M d, Y'),
            ]);

        $projectStatusLabels = [
            'completed' => 'Completed',
            'in_progress' => 'In Progress',
            'on_hold' => 'On Hold',
            'cancelled' => 'Cancelled',
        ];

        $projectCounts = Project::query()
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $projectStats = collect($projectStatusLabels)
            ->map(fn (string $label, string $status) => [
                'status' => $status,
                'label' => $label,
                'count' => (int) ($projectCounts[$status] ?? 0),
            ])
            ->values();

        $activeServices = Service::where('status', 'active')->count();
        $inactiveServices = Service::where('status', 'inactive')->count();

        $pendingEnquiries = ContactEnquiry::whereIn('status', ['new', 'in_progress'])->count();
        $pendingQuotes = QuoteRequest::whereIn('status', ['new', 'in_progress'])->count();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'newEnquiries' => ContactEnquiry::where('status', 'new')->count(),
                'pendingEnquiries' => $pendingEnquiries,
                'newQuotes' => QuoteRequest::where('status', 'new')->count(),
                'pendingQuotes' => $pendingQuotes,
                'subscribers' => NewsletterSubscriber::where('is_active', true)->count(),
                'publishedPosts' => BlogPost::where('status', 'published')->count(),
                'totalPosts' => BlogPost::count(),
                'services' => Service::count(),
                'activeServices' => $activeServices,
                'inactiveServices' => $inactiveServices,
                'projects' => Project::count(),
                'testimonials' => Testimonial::count(),
                'team' => TeamMember::count(),
                'pages' => Page::count(),
                'users' => User::count(),
            ],
            'activity' => $activity,
            'projectStats' => $projectStats,
            'serviceStats' => [
                ['label' => 'Active', 'count' => $activeServices],
                ['label' => 'Inactive', 'count' => $inactiveServices],
            ],
            'totals' => [
                'enquiries' => ContactEnquiry::count(),
                'quotes' => QuoteRequest::count(),
                'subscribers' => NewsletterSubscriber::count(),
                'pages' => Page::count(),
                'posts' => BlogPost::count(),
                'users' => User::count(),
            ],
            'recentEnquiries' => $recentEnquiries,
            'recentQuotes' => $recentQuotes,
            'recentPosts' => $recentPosts,
            'recentSubscribers' => $recentSubscribers,
            'latestProjects' => $latestProjects,
        ]);
    }
}
