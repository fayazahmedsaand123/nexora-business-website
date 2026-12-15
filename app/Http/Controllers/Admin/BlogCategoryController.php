<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BlogCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BlogCategoryController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()->can('blog_categories.view'), 403);

        $search = $request->query('q');

        $categories = BlogCategory::query()
            ->withCount('posts')
            ->when($search, fn ($query) => $query->where(fn ($inner) => $inner
                ->where('name', 'like', "%{$search}%")
                ->orWhere('slug', 'like', "%{$search}%")))
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/BlogCategories/Index', [
            'categories' => $categories,
            'filters' => ['q' => $search],
            'can' => $this->abilities($request),
        ]);
    }

    public function create(Request $request): Response
    {
        abort_unless($request->user()->can('blog_categories.create'), 403);

        return Inertia::render('Admin/BlogCategories/Form', ['category' => null]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($request->user()->can('blog_categories.create'), 403);

        BlogCategory::create($this->validated($request));

        return redirect()->route('admin.blog-categories.index')->with('success', 'Blog category created successfully.');
    }

    public function edit(Request $request, BlogCategory $blogCategory): Response
    {
        abort_unless($request->user()->can('blog_categories.edit'), 403);

        return Inertia::render('Admin/BlogCategories/Form', [
            'category' => $blogCategory->only(['id', 'name', 'slug', 'description']),
        ]);
    }

    public function update(Request $request, BlogCategory $blogCategory): RedirectResponse
    {
        abort_unless($request->user()->can('blog_categories.edit'), 403);

        $blogCategory->update($this->validated($request, $blogCategory));

        return redirect()->route('admin.blog-categories.index')->with('success', 'Blog category updated successfully.');
    }

    public function destroy(Request $request, BlogCategory $blogCategory): RedirectResponse
    {
        abort_unless($request->user()->can('blog_categories.delete'), 403);

        $blogCategory->delete();

        return redirect()->route('admin.blog-categories.index')->with('success', 'Blog category deleted successfully.');
    }

    protected function validated(Request $request, ?BlogCategory $category = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'alpha_dash', Rule::unique('blog_categories', 'slug')->ignore($category?->id)],
            'description' => ['nullable', 'string', 'max:2000'],
        ]);
    }

    protected function abilities(Request $request): array
    {
        $user = $request->user();

        return [
            'create' => $user->can('blog_categories.create'),
            'edit' => $user->can('blog_categories.edit'),
            'delete' => $user->can('blog_categories.delete'),
        ];
    }
}
