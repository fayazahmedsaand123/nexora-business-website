<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\HandlesUploads;
use App\Http\Controllers\Controller;
use App\Models\Page;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    use HandlesUploads;

    public function index(Request $request): Response
    {
        abort_unless($request->user()->can('pages.view'), 403);

        $search = $request->query('q');
        $status = $request->query('status');

        $pages = Page::query()
            ->when($search, fn ($query) => $query->where(fn ($inner) => $inner
                ->where('title', 'like', "%{$search}%")
                ->orWhere('slug', 'like', "%{$search}%")))
            ->when($status, fn ($query) => $query->where('status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Pages/Index', [
            'pages' => $pages,
            'filters' => ['q' => $search, 'status' => $status],
            'can' => $this->abilities($request),
        ]);
    }

    public function create(Request $request): Response
    {
        abort_unless($request->user()->can('pages.create'), 403);

        return Inertia::render('Admin/Pages/Form', ['page' => null]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($request->user()->can('pages.create'), 403);

        $data = $this->validated($request);

        if ($request->hasFile('featured_image')) {
            $data['featured_image'] = $this->storeUpload($request->file('featured_image'), 'pages');
        }

        $data['published_at'] = $data['status'] === 'published'
            ? ($data['published_at'] ?? now())
            : null;

        Page::create($data);

        return redirect()->route('admin.pages.index')->with('success', 'Page created successfully.');
    }

    public function edit(Request $request, Page $page): Response
    {
        abort_unless($request->user()->can('pages.edit'), 403);

        return Inertia::render('Admin/Pages/Form', [
            'page' => [
                ...$page->only([
                    'id', 'title', 'slug', 'description', 'content', 'featured_image',
                    'meta_title', 'meta_description', 'meta_keywords', 'status',
                ]),
                'published_at' => $page->published_at?->format('Y-m-d\TH:i'),
            ],
        ]);
    }

    public function update(Request $request, Page $page): RedirectResponse
    {
        abort_unless($request->user()->can('pages.edit'), 403);

        $data = $this->validated($request, $page);

        if ($request->hasFile('featured_image')) {
            $this->deleteUpload($page->featured_image);
            $data['featured_image'] = $this->storeUpload($request->file('featured_image'), 'pages');
        }

        $data['published_at'] = $data['status'] === 'published'
            ? ($data['published_at'] ?? $page->published_at ?? now())
            : null;

        $page->update($data);

        return redirect()->route('admin.pages.index')->with('success', 'Page updated successfully.');
    }

    public function destroy(Request $request, Page $page): RedirectResponse
    {
        abort_unless($request->user()->can('pages.delete'), 403);

        $this->deleteUpload($page->featured_image);
        $page->delete();

        return redirect()->route('admin.pages.index')->with('success', 'Page deleted successfully.');
    }

    protected function validated(Request $request, ?Page $page = null): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'alpha_dash', Rule::unique('pages', 'slug')->ignore($page?->id)],
            'description' => ['nullable', 'string', 'max:2000'],
            'content' => ['nullable', 'string'],
            'featured_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:1000'],
            'meta_keywords' => ['nullable', 'string', 'max:255'],
            'status' => ['required', Rule::in(['draft', 'published'])],
            'published_at' => ['nullable', 'date'],
        ]);
    }

    protected function abilities(Request $request): array
    {
        $user = $request->user();

        return [
            'create' => $user->can('pages.create'),
            'edit' => $user->can('pages.edit'),
            'delete' => $user->can('pages.delete'),
        ];
    }
}
