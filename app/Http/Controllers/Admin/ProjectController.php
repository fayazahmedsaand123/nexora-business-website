<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ProjectRequest;
use App\Models\Project;
use App\Models\ProjectCategory;
use App\Models\ProjectImage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Project::class);

        $search = $request->query('q');
        $status = $request->query('status');
        $category = $request->query('category');

        $projects = Project::query()
            ->with('category:id,name')
            ->withCount('images')
            ->when($search, fn ($query) => $query->where(fn ($inner) => $inner
                ->where('title', 'like', "%{$search}%")
                ->orWhere('slug', 'like', "%{$search}%")
                ->orWhere('client_name', 'like', "%{$search}%")))
            ->when($status, fn ($query) => $query->where('status', $status))
            ->when($category, fn ($query) => $query->where('project_category_id', $category))
            ->ordered()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Projects/Index', [
            'projects' => $projects,
            'categories' => ProjectCategory::orderBy('name')->get(['id', 'name']),
            'filters' => ['q' => $search, 'status' => $status, 'category' => $category],
            'can' => $this->abilities(),
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Project::class);

        return Inertia::render('Admin/Projects/Form', [
            'project' => null,
            'categories' => ProjectCategory::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(ProjectRequest $request): RedirectResponse
    {
        $this->authorize('create', Project::class);

        $data = $request->validated();
        $gallery = $data['gallery'] ?? [];
        unset($data['gallery'], $data['remove_images']);

        if ($request->hasFile('image')) {
            $data['image'] = $this->storeImage($request->file('image'));
        }

        $data['is_featured'] = $request->boolean('is_featured');
        $data['display_order'] = $data['display_order'] ?? 0;

        $project = Project::create($data);
        $this->storeGallery($project, $gallery);

        return redirect()
            ->route('admin.projects.index')
            ->with('success', 'Project created successfully.');
    }

    public function edit(Project $project): Response
    {
        $this->authorize('update', $project);

        $project->load('images');

        return Inertia::render('Admin/Projects/Form', [
            'project' => [
                'id' => $project->id,
                'title' => $project->title,
                'slug' => $project->slug,
                'project_category_id' => $project->project_category_id,
                'client_name' => $project->client_name,
                'description' => $project->description,
                'start_date' => $project->start_date?->format('Y-m-d'),
                'completion_date' => $project->completion_date?->format('Y-m-d'),
                'project_url' => $project->project_url,
                'image' => $project->image,
                'status' => $project->status,
                'is_featured' => (bool) $project->is_featured,
                'display_order' => $project->display_order,
                'images' => $project->images->map(fn (ProjectImage $image) => [
                    'id' => $image->id,
                    'image' => $image->image,
                    'caption' => $image->caption,
                ])->values(),
            ],
            'categories' => ProjectCategory::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(ProjectRequest $request, Project $project): RedirectResponse
    {
        $this->authorize('update', $project);

        $data = $request->validated();
        $gallery = $data['gallery'] ?? [];
        $removeImages = $data['remove_images'] ?? [];
        unset($data['gallery'], $data['remove_images']);

        if ($request->hasFile('image')) {
            $this->deleteImage($project->image);
            $data['image'] = $this->storeImage($request->file('image'));
        }

        $data['is_featured'] = $request->boolean('is_featured');
        $data['display_order'] = $data['display_order'] ?? 0;

        $project->update($data);

        if ($removeImages) {
            $project->images()->whereIn('id', $removeImages)->get()->each(function (ProjectImage $image) {
                $this->deleteImage($image->image);
                $image->delete();
            });
        }

        $this->storeGallery($project, $gallery);

        return redirect()
            ->route('admin.projects.index')
            ->with('success', 'Project updated successfully.');
    }

    public function destroy(Project $project): RedirectResponse
    {
        $this->authorize('delete', $project);

        $project->load('images');

        $this->deleteImage($project->image);
        $project->images->each(function (ProjectImage $image) {
            $this->deleteImage($image->image);
            $image->delete();
        });

        $project->delete();

        return redirect()
            ->route('admin.projects.index')
            ->with('success', 'Project deleted successfully.');
    }

    protected function storeGallery(Project $project, array $gallery): void
    {
        $order = (int) $project->images()->max('display_order');

        collect($gallery)
            ->filter(fn ($file) => $file instanceof UploadedFile)
            ->values()
            ->each(function (UploadedFile $file) use ($project, &$order) {
                ProjectImage::create([
                    'project_id' => $project->id,
                    'image' => $this->storeImage($file),
                    'display_order' => ++$order,
                ]);
            });
    }

    protected function storeImage(UploadedFile $file): string
    {
        $directory = public_path('assets/uploads/projects');

        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        $name = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME))
            .'-'.Str::random(8).'.'.$file->getClientOriginalExtension();

        $file->move($directory, $name);

        return '/assets/uploads/projects/'.$name;
    }

    protected function deleteImage(?string $path): void
    {
        if ($path && str_starts_with($path, '/assets/uploads/')) {
            $file = public_path(ltrim($path, '/'));

            if (is_file($file)) {
                @unlink($file);
            }
        }
    }

    protected function abilities(): array
    {
        $user = auth()->user();

        return [
            'create' => $user->can('projects.create'),
            'edit' => $user->can('projects.edit'),
            'delete' => $user->can('projects.delete'),
        ];
    }
}
