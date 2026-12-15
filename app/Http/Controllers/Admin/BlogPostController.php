<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\HandlesUploads;
use App\Http\Controllers\Controller;
use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BlogPostController extends Controller
{
    use HandlesUploads;

    public function index(Request $request): Response
    {
        abort_unless($request->user()->can('blog.view'), 403);

        $search = $request->query('q');
        $status = $request->query('status');
        $category = $request->query('category');

        $posts = BlogPost::query()
            ->with(['category:id,name', 'author:id,name'])
            ->when($search, fn ($query) => $query->where(fn ($inner) => $inner
                ->where('title', 'like', "%{$search}%")
                ->orWhere('slug', 'like', "%{$search}%")))
            ->when($status, fn ($query) => $query->where('status', $status))
            ->when($category, fn ($query) => $query->where('blog_category_id', $category))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Blog/Index', [
            'posts' => $posts,
            'categories' => BlogCategory::orderBy('name')->get(['id', 'name']),
            'filters' => ['q' => $search, 'status' => $status, 'category' => $category],
            'can' => $this->abilities($request),
        ]);
    }

    public function create(Request $request): Response
    {
        abort_unless($request->user()->can('blog.create'), 403);

        return Inertia::render('Admin/Blog/Form', [
            'post' => null,
            'categories' => BlogCategory::orderBy('name')->get(['id', 'name']),
            'authors' => User::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($request->user()->can('blog.create'), 403);

        $data = $this->validated($request);

        if ($request->hasFile('featured_image')) {
            $data['featured_image'] = $this->storeUpload($request->file('featured_image'), 'blog');
        }

        $data['user_id'] = $data['user_id'] ?? $request->user()->id;
        $data['published_at'] = $data['status'] === 'published'
            ? ($data['published_at'] ?? now())
            : null;

        BlogPost::create($data);

        return redirect()->route('admin.blog.index')->with('success', 'Blog post created successfully.');
    }

    public function edit(Request $request, BlogPost $blog): Response
    {
        abort_unless($request->user()->can('blog.edit'), 403);

        return Inertia::render('Admin/Blog/Form', [
            'post' => [
                ...$blog->only([
                    'id', 'blog_category_id', 'user_id', 'title', 'slug', 'featured_image',
                    'short_description', 'content', 'meta_title', 'meta_description', 'status',
                ]),
                'published_at' => $blog->published_at?->format('Y-m-d\TH:i'),
            ],
            'categories' => BlogCategory::orderBy('name')->get(['id', 'name']),
            'authors' => User::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(Request $request, BlogPost $blog): RedirectResponse
    {
        abort_unless($request->user()->can('blog.edit'), 403);

        $data = $this->validated($request, $blog);

        if ($request->hasFile('featured_image')) {
            $this->deleteUpload($blog->featured_image);
            $data['featured_image'] = $this->storeUpload($request->file('featured_image'), 'blog');
        }

        $data['user_id'] = $data['user_id'] ?? $blog->user_id ?? $request->user()->id;
        $data['published_at'] = $data['status'] === 'published'
            ? ($data['published_at'] ?? $blog->published_at ?? now())
            : null;

        $blog->update($data);

        return redirect()->route('admin.blog.index')->with('success', 'Blog post updated successfully.');
    }

    public function destroy(Request $request, BlogPost $blog): RedirectResponse
    {
        abort_unless($request->user()->can('blog.delete'), 403);

        $this->deleteUpload($blog->featured_image);
        $blog->delete();

        return redirect()->route('admin.blog.index')->with('success', 'Blog post deleted successfully.');
    }

    protected function validated(Request $request, ?BlogPost $post = null): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'alpha_dash', Rule::unique('blog_posts', 'slug')->ignore($post?->id)],
            'blog_category_id' => ['nullable', 'integer', 'exists:blog_categories,id'],
            'user_id' => ['nullable', 'integer', 'exists:users,id'],
            'featured_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'short_description' => ['nullable', 'string', 'max:2000'],
            'content' => ['nullable', 'string'],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:1000'],
            'status' => ['required', Rule::in(['draft', 'published'])],
            'published_at' => ['nullable', 'date'],
        ]);
    }

    protected function abilities(Request $request): array
    {
        $user = $request->user();

        return [
            'create' => $user->can('blog.create'),
            'edit' => $user->can('blog.edit'),
            'delete' => $user->can('blog.delete'),
        ];
    }
}
