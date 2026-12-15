<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\HandlesUploads;
use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use App\Models\Page;
use App\Models\Project;
use App\Models\Service;
use App\Models\WebsiteSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SeoController extends Controller
{
    use HandlesUploads;

    public const ROBOTS_OPTIONS = [
        'index, follow',
        'noindex, follow',
        'index, nofollow',
        'noindex, nofollow',
    ];

    public function index(Request $request): Response
    {
        abort_unless($request->user()->can('seo.view'), 403);

        $settings = WebsiteSetting::allKeyed();

        return Inertia::render('Admin/Seo/Index', [
            'seo' => [
                'meta_title' => $settings->get('meta_title', ''),
                'meta_description' => $settings->get('meta_description', ''),
                'meta_keywords' => $settings->get('meta_keywords', ''),
                'robots' => $settings->get('robots', 'index, follow'),
                'og_title' => $settings->get('og_title', ''),
                'og_description' => $settings->get('og_description', ''),
                'og_image' => $settings->get('og_image'),
            ],
            'robotsOptions' => self::ROBOTS_OPTIONS,
            'overview' => [
                'pages' => Page::count(),
                'services' => Service::count(),
                'projects' => Project::count(),
                'posts' => BlogPost::count(),
            ],
            'can' => [
                'edit' => $request->user()->can('seo.edit'),
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        abort_unless($request->user()->can('seo.edit'), 403);

        $data = $request->validate([
            'meta_title' => ['required', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:500'],
            'meta_keywords' => ['nullable', 'string', 'max:500'],
            'robots' => ['required', Rule::in(self::ROBOTS_OPTIONS)],
            'og_title' => ['nullable', 'string', 'max:255'],
            'og_description' => ['nullable', 'string', 'max:500'],
            'og_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if ($request->hasFile('og_image')) {
            $this->deleteUpload(WebsiteSetting::get('og_image'));
            $data['og_image'] = $this->storeUpload($request->file('og_image'), 'seo', 'og-image');
        } else {
            unset($data['og_image']);
        }

        foreach ($data as $key => $value) {
            WebsiteSetting::put($key, $value, 'seo', $key === 'og_image' ? 'image' : 'text');
        }

        return redirect()->route('admin.seo.index')->with('success', 'SEO settings updated successfully.');
    }
}
