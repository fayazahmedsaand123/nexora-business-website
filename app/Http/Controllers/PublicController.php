<?php

namespace App\Http\Controllers;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\Page;
use App\Models\Project;
use App\Models\ProjectCategory;
use App\Models\QuoteRequest;
use App\Models\Service;
use App\Models\SocialLink;
use App\Models\TeamMember;
use App\Models\Testimonial;
use App\Models\WebsiteSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PublicController extends Controller
{
    private function shared(): array
    {
        return [
            'settings' => WebsiteSetting::allKeyed()->all(),
            'socials' => SocialLink::active()->ordered()->get(['platform', 'url', 'icon']),
            'services' => Service::active()->ordered()->get(['name', 'slug']),
        ];
    }

    private function withShared(array $data = []): array
    {
        return array_merge($this->shared(), $data);
    }

    private function stats(): array
    {
        $settings = WebsiteSetting::allKeyed();

        return [
            'years' => $settings->get('stat_years_experience', 0),
            'projects' => $settings->get('stat_projects', 0),
            'clients' => $settings->get('stat_clients', 0),
            'team' => $settings->get('stat_team', 0),
        ];
    }

    public function about(): Response
    {
        return Inertia::render('About', $this->withShared([
            'team' => TeamMember::active()->ordered()->get()->values()->map(fn (TeamMember $m, int $i) => [
                'id' => $m->id,
                'name' => $m->name,
                'designation' => $m->designation,
                'image' => $m->image ?: '/assets/images/team/member-'.(($i % 6) + 1).'.jpg',
                'linkedin' => $m->linkedin,
                'facebook' => $m->facebook,
                'instagram' => $m->instagram,
            ]),
            'stats' => $this->stats(),
        ]));
    }

    public function services(): Response
    {
        $serviceList = Service::active()->ordered()->paginate(9)->withQueryString();

        $serviceList->through(fn (Service $service, int $i) => [
            'id' => $service->id,
            'name' => $service->name,
            'slug' => $service->slug,
            'icon' => $service->icon,
            'short_description' => $service->short_description,
            'image' => $service->image ?: '/assets/images/services/service-'.(($i % 6) + 1).'.jpg',
        ]);

        return Inertia::render('Services', $this->withShared([
            'serviceList' => $serviceList,
        ]));
    }

    public function serviceShow(Service $service): Response
    {
        abort_unless($service->status === 'active', 404);
        $service->load('features');

        return Inertia::render('ServiceDetail', $this->withShared([
            'service' => [
                'name' => $service->name,
                'slug' => $service->slug,
                'icon' => $service->icon,
                'short_description' => $service->short_description,
                'full_description' => $service->full_description,
                'image' => $service->image ?: '/assets/images/services/service-1.jpg',
                'features' => $service->features->pluck('feature'),
            ],
            'otherServices' => Service::active()
                ->where('id', '!=', $service->id)
                ->ordered()
                ->take(5)
                ->get(['name', 'slug']),
        ]));
    }

    public function projects(Request $request): Response
    {
        $categorySlug = $request->query('category');

        $query = Project::with('category:id,name,slug')->ordered();

        if ($categorySlug) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $categorySlug));
        }

        $projectList = $query->paginate(9)->withQueryString();

        $projectList->through(fn (Project $project, int $i) => [
            'id' => $project->id,
            'title' => $project->title,
            'slug' => $project->slug,
            'category' => $project->category?->name,
            'description' => $project->description,
            'completion_date' => $project->completion_date?->format('M Y'),
            'image' => $project->image ?: '/assets/images/projects/project-'.(($i % 4) + 1).'.jpg',
        ]);

        return Inertia::render('Projects', $this->withShared([
            'projectList' => $projectList,
            'categories' => ProjectCategory::orderBy('name')->get(['name', 'slug']),
            'activeCategory' => $categorySlug,
        ]));
    }

    public function projectShow(Project $project): Response
    {
        $project->load(['category:id,name,slug', 'images']);

        $related = Project::with('category:id,name,slug')
            ->where('id', '!=', $project->id)
            ->ordered()
            ->take(3)
            ->get()
            ->values()
            ->map(fn (Project $p, int $i) => [
                'id' => $p->id,
                'title' => $p->title,
                'slug' => $p->slug,
                'category' => $p->category?->name,
                'image' => $p->image ?: '/assets/images/projects/project-'.(($i % 4) + 1).'.jpg',
            ]);

        return Inertia::render('ProjectDetail', $this->withShared([
            'project' => [
                'title' => $project->title,
                'slug' => $project->slug,
                'client_name' => $project->client_name,
                'category' => $project->category?->name,
                'description' => $project->description,
                'start_date' => $project->start_date?->format('M d, Y'),
                'completion_date' => $project->completion_date?->format('M d, Y'),
                'project_url' => $project->project_url,
                'status' => $project->status,
                'image' => $project->image ?: '/assets/images/projects/project-1.jpg',
                'gallery' => $project->images->map(fn ($img, int $i) => $img->image ?: '/assets/images/projects/project-'.(($i % 4) + 1).'.jpg')->values(),
            ],
            'related' => $related,
        ]));
    }

    public function team(): Response
    {
        return Inertia::render('Team', $this->withShared([
            'team' => TeamMember::active()->ordered()->get()->values()->map(fn (TeamMember $m, int $i) => [
                'id' => $m->id,
                'name' => $m->name,
                'designation' => $m->designation,
                'biography' => $m->biography,
                'image' => $m->image ?: '/assets/images/team/member-'.(($i % 6) + 1).'.jpg',
                'email' => $m->email,
                'linkedin' => $m->linkedin,
                'facebook' => $m->facebook,
                'instagram' => $m->instagram,
            ]),
        ]));
    }

    public function testimonials(): Response
    {
        return Inertia::render('Testimonials', $this->withShared([
            'testimonialList' => Testimonial::approved()->ordered()->paginate(9)->withQueryString(),
        ]));
    }

    public function blog(Request $request): Response
    {
        $categorySlug = $request->query('category');

        $query = BlogPost::published()->with(['category:id,name,slug', 'author:id,name']);

        if ($categorySlug) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $categorySlug));
        }

        $postList = $query->latest('published_at')->paginate(6)->withQueryString();

        $postList->through(fn (BlogPost $post, int $i) => [
            'id' => $post->id,
            'title' => $post->title,
            'slug' => $post->slug,
            'category' => $post->category?->name,
            'author' => $post->author?->name,
            'published_at' => $post->published_at?->format('M d, Y'),
            'short_description' => $post->short_description,
            'image' => $post->featured_image ?: '/assets/images/blog/blog-'.(($i % 3) + 1).'.jpg',
        ]);

        return Inertia::render('Blog', $this->withShared([
            'postList' => $postList,
            'categories' => BlogCategory::orderBy('name')->get(['name', 'slug']),
            'activeCategory' => $categorySlug,
        ]));
    }

    public function blogShow(BlogPost $post): Response
    {
        abort_unless($post->status === 'published', 404);

        $post->increment('views');
        $post->load(['category:id,name,slug', 'author:id,name']);

        $recent = BlogPost::published()
            ->where('id', '!=', $post->id)
            ->latest('published_at')
            ->take(4)
            ->get(['id', 'title', 'slug', 'featured_image', 'published_at']);

        return Inertia::render('BlogDetail', $this->withShared([
            'post' => [
                'title' => $post->title,
                'slug' => $post->slug,
                'category' => $post->category?->name,
                'author' => $post->author?->name,
                'published_at' => $post->published_at?->format('M d, Y'),
                'image' => $post->featured_image ?: '/assets/images/blog/blog-1.jpg',
                'content' => $post->content,
                'views' => $post->views,
            ],
            'recent' => $recent,
        ]));
    }

    public function contact(): Response
    {
        return Inertia::render('Contact', $this->withShared());
    }

    public function quote(): Response
    {
        return Inertia::render('Quote', $this->withShared([
            'serviceOptions' => Service::active()->ordered()->get(['name'])->pluck('name'),
        ]));
    }

    public function storeQuote(Request $request): RedirectResponse|\Illuminate\Http\JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'company_name' => ['nullable', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'string', 'max:50'],
            'service_required' => ['nullable', 'string', 'max:255'],
            'budget' => ['nullable', 'string', 'max:255'],
            'details' => ['nullable', 'string', 'max:5000'],
            'attachment' => ['nullable', 'file', 'mimes:pdf,doc,docx,png,jpg,jpeg', 'max:5120'],
        ]);

        if ($request->hasFile('attachment')) {
            $validated['attachment'] = $request->file('attachment')->store('quotes');
        }

        QuoteRequest::create([
            ...$validated,
            'status' => 'new',
            'ip_address' => $request->ip(),
        ]);

        $message = 'Thank you! Your quote request has been received. We will respond shortly.';

        if ($request->expectsJson()) {
            return response()->json(['success' => true, 'message' => $message], 201);
        }

        return back()->with('success', $message);
    }

    public function page(string $slug): Response
    {
        $page = Page::published()->where('slug', $slug)->firstOrFail();

        return Inertia::render('Page', $this->withShared([
            'page' => [
                'title' => $page->title,
                'description' => $page->description,
                'content' => $page->content,
                'published_at' => $page->published_at?->format('M d, Y'),
            ],
        ]));
    }
}
