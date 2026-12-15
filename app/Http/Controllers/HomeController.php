<?php

namespace App\Http\Controllers;

use App\Models\BlogPost;
use App\Models\Project;
use App\Models\Service;
use App\Models\SocialLink;
use App\Models\TeamMember;
use App\Models\Testimonial;
use App\Models\WebsiteSetting;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        $settings = WebsiteSetting::allKeyed()->all();

        $services = Service::active()
            ->ordered()
            ->get(['id', 'name', 'slug', 'image', 'icon', 'short_description'])
            ->values()
            ->map(function (Service $service, int $index) {
                $fallback = '/assets/images/services/service-'.(($index % 6) + 1).'.jpg';

                return [
                    'id' => $service->id,
                    'name' => $service->name,
                    'slug' => $service->slug,
                    'icon' => $service->icon,
                    'short_description' => $service->short_description,
                    'image' => $service->image ?: $fallback,
                ];
            });

        $projects = Project::with('category:id,name,slug')
            ->where('is_featured', true)
            ->ordered()
            ->take(6)
            ->get()
            ->values()
            ->map(function (Project $project, int $index) {
                $fallback = '/assets/images/projects/project-'.(($index % 4) + 1).'.jpg';

                return [
                    'id' => $project->id,
                    'title' => $project->title,
                    'slug' => $project->slug,
                    'category' => $project->category?->name,
                    'category_slug' => $project->category?->slug,
                    'description' => $project->description,
                    'completion_date' => $project->completion_date?->format('M Y'),
                    'image' => $project->image ?: $fallback,
                ];
            });

        $team = TeamMember::active()
            ->ordered()
            ->get()
            ->values()
            ->map(function (TeamMember $member, int $index) {
                $fallback = '/assets/images/team/member-'.(($index % 6) + 1).'.jpg';

                return [
                    'id' => $member->id,
                    'name' => $member->name,
                    'designation' => $member->designation,
                    'biography' => $member->biography,
                    'image' => $member->image ?: $fallback,
                    'linkedin' => $member->linkedin,
                    'facebook' => $member->facebook,
                    'instagram' => $member->instagram,
                ];
            });

        $testimonials = Testimonial::approved()
            ->ordered()
            ->take(6)
            ->get(['id', 'name', 'designation', 'company', 'rating', 'review', 'image']);

        $posts = BlogPost::published()
            ->with(['category:id,name,slug', 'author:id,name'])
            ->latest('published_at')
            ->take(3)
            ->get()
            ->values()
            ->map(function (BlogPost $post, int $index) {
                $fallback = '/assets/images/blog/blog-'.(($index % 3) + 1).'.jpg';

                return [
                    'id' => $post->id,
                    'title' => $post->title,
                    'slug' => $post->slug,
                    'category' => $post->category?->name,
                    'author' => $post->author?->name,
                    'published_at' => $post->published_at?->format('M d, Y'),
                    'short_description' => $post->short_description,
                    'image' => $post->featured_image ?: $fallback,
                ];
            });

        $socials = SocialLink::active()->ordered()->get(['platform', 'url', 'icon']);

        $stats = [
            'years' => $settings['stat_years_experience'] ?? 0,
            'projects' => $settings['stat_projects'] ?? 0,
            'clients' => $settings['stat_clients'] ?? 0,
            'team' => $settings['stat_team'] ?? 0,
        ];

        return Inertia::render('Home', [
            'settings' => $settings,
            'services' => $services,
            'projects' => $projects,
            'team' => $team,
            'testimonials' => $testimonials,
            'posts' => $posts,
            'socials' => $socials,
            'stats' => $stats,
            'heroImage' => '/assets/images/banners/hero.jpg',
            'aboutImage' => '/assets/images/banners/about.jpg',
        ]);
    }
}
