<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ServiceRequest;
use App\Models\Service;
use App\Models\ServiceFeature;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Service::class);

        $search = $request->query('q');
        $status = $request->query('status');

        $services = Service::query()
            ->withCount('features')
            ->when($search, fn ($query) => $query->where(fn ($inner) => $inner
                ->where('name', 'like', "%{$search}%")
                ->orWhere('slug', 'like', "%{$search}%")))
            ->when($status, fn ($query) => $query->where('status', $status))
            ->ordered()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Services/Index', [
            'services' => $services,
            'filters' => ['q' => $search, 'status' => $status],
            'can' => $this->abilities(),
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Service::class);

        return Inertia::render('Admin/Services/Form', [
            'service' => null,
        ]);
    }

    public function store(ServiceRequest $request): RedirectResponse
    {
        $this->authorize('create', Service::class);

        $data = $request->validated();
        $features = $data['features'] ?? [];
        unset($data['features']);

        if ($request->hasFile('image')) {
            $data['image'] = $this->storeImage($request->file('image'));
        }

        $data['display_order'] = $data['display_order'] ?? 0;

        $service = Service::create($data);
        $this->syncFeatures($service, $features);

        return redirect()
            ->route('admin.services.index')
            ->with('success', 'Service created successfully.');
    }

    public function edit(Service $service): Response
    {
        $this->authorize('update', $service);

        $service->load('features');

        return Inertia::render('Admin/Services/Form', [
            'service' => [
                'id' => $service->id,
                'name' => $service->name,
                'slug' => $service->slug,
                'icon' => $service->icon,
                'short_description' => $service->short_description,
                'full_description' => $service->full_description,
                'status' => $service->status,
                'display_order' => $service->display_order,
                'image' => $service->image,
                'features' => $service->features->pluck('feature')->values(),
            ],
        ]);
    }

    public function update(ServiceRequest $request, Service $service): RedirectResponse
    {
        $this->authorize('update', $service);

        $data = $request->validated();
        $features = $data['features'] ?? [];
        unset($data['features']);

        if ($request->hasFile('image')) {
            $this->deleteImage($service->image);
            $data['image'] = $this->storeImage($request->file('image'));
        }

        $data['display_order'] = $data['display_order'] ?? 0;

        $service->update($data);
        $this->syncFeatures($service, $features);

        return redirect()
            ->route('admin.services.index')
            ->with('success', 'Service updated successfully.');
    }

    public function destroy(Service $service): RedirectResponse
    {
        $this->authorize('delete', $service);

        $this->deleteImage($service->image);
        $service->delete();

        return redirect()
            ->route('admin.services.index')
            ->with('success', 'Service deleted successfully.');
    }

    protected function syncFeatures(Service $service, array $features): void
    {
        $service->features()->delete();

        collect($features)
            ->map(fn ($feature) => trim((string) $feature))
            ->filter()
            ->values()
            ->each(fn (string $feature, int $index) => ServiceFeature::create([
                'service_id' => $service->id,
                'feature' => $feature,
                'display_order' => $index,
            ]));
    }

    protected function storeImage(UploadedFile $file): string
    {
        $directory = public_path('assets/uploads/services');

        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        $name = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME))
            .'-'.Str::random(8).'.'.$file->getClientOriginalExtension();

        $file->move($directory, $name);

        return '/assets/uploads/services/'.$name;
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
            'create' => $user->can('services.create'),
            'edit' => $user->can('services.edit'),
            'delete' => $user->can('services.delete'),
        ];
    }
}
