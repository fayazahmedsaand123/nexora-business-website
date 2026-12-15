<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProjectCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProjectCategoryController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()->can('project_categories.view'), 403);

        $search = $request->query('q');

        $categories = ProjectCategory::query()
            ->withCount('projects')
            ->when($search, fn ($query) => $query->where(fn ($inner) => $inner
                ->where('name', 'like', "%{$search}%")
                ->orWhere('slug', 'like', "%{$search}%")))
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Categories/Index', [
            'categories' => $categories,
            'filters' => ['q' => $search],
            'can' => $this->abilities($request),
        ]);
    }

    public function create(Request $request): Response
    {
        abort_unless($request->user()->can('project_categories.create'), 403);

        return Inertia::render('Admin/Categories/Form', ['category' => null]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($request->user()->can('project_categories.create'), 403);

        ProjectCategory::create($this->validated($request));

        return redirect()->route('admin.categories.index')->with('success', 'Category created successfully.');
    }

    public function edit(Request $request, ProjectCategory $category): Response
    {
        abort_unless($request->user()->can('project_categories.edit'), 403);

        return Inertia::render('Admin/Categories/Form', [
            'category' => $category->only(['id', 'name', 'slug', 'description']),
        ]);
    }

    public function update(Request $request, ProjectCategory $category): RedirectResponse
    {
        abort_unless($request->user()->can('project_categories.edit'), 403);

        $category->update($this->validated($request, $category));

        return redirect()->route('admin.categories.index')->with('success', 'Category updated successfully.');
    }

    public function destroy(Request $request, ProjectCategory $category): RedirectResponse
    {
        abort_unless($request->user()->can('project_categories.delete'), 403);

        $category->delete();

        return redirect()->route('admin.categories.index')->with('success', 'Category deleted successfully.');
    }

    protected function validated(Request $request, ?ProjectCategory $category = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'alpha_dash', Rule::unique('project_categories', 'slug')->ignore($category?->id)],
            'description' => ['nullable', 'string', 'max:2000'],
        ]);
    }

    protected function abilities(Request $request): array
    {
        $user = $request->user();

        return [
            'create' => $user->can('project_categories.create'),
            'edit' => $user->can('project_categories.edit'),
            'delete' => $user->can('project_categories.delete'),
        ];
    }
}
