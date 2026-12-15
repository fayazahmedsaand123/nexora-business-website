<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\HandlesUploads;
use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TestimonialController extends Controller
{
    use HandlesUploads;

    public function index(Request $request): Response
    {
        abort_unless($request->user()->can('testimonials.view'), 403);

        $search = $request->query('q');
        $approval = $request->query('approval');

        $testimonials = Testimonial::query()
            ->when($search, fn ($query) => $query->where(fn ($inner) => $inner
                ->where('name', 'like', "%{$search}%")
                ->orWhere('company', 'like', "%{$search}%")
                ->orWhere('review', 'like', "%{$search}%")))
            ->when($approval === 'approved', fn ($query) => $query->where('is_approved', true))
            ->when($approval === 'pending', fn ($query) => $query->where('is_approved', false))
            ->ordered()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Testimonials/Index', [
            'testimonials' => $testimonials,
            'filters' => ['q' => $search, 'approval' => $approval],
            'can' => $this->abilities($request),
        ]);
    }

    public function create(Request $request): Response
    {
        abort_unless($request->user()->can('testimonials.create'), 403);

        return Inertia::render('Admin/Testimonials/Form', ['testimonial' => null]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($request->user()->can('testimonials.create'), 403);

        $data = $this->validated($request);

        if ($request->hasFile('image')) {
            $data['image'] = $this->storeUpload($request->file('image'), 'testimonials', $data['name']);
        }

        $data['is_approved'] = $request->boolean('is_approved');
        $data['display_order'] = $data['display_order'] ?? 0;
        $data['rating'] = $data['rating'] ?? 5;

        Testimonial::create($data);

        return redirect()->route('admin.testimonials.index')->with('success', 'Testimonial created successfully.');
    }

    public function edit(Request $request, Testimonial $testimonial): Response
    {
        abort_unless($request->user()->can('testimonials.edit'), 403);

        return Inertia::render('Admin/Testimonials/Form', [
            'testimonial' => [
                ...$testimonial->only([
                    'id', 'name', 'image', 'designation', 'company', 'rating', 'review',
                    'display_order',
                ]),
                'is_approved' => (bool) $testimonial->is_approved,
            ],
        ]);
    }

    public function update(Request $request, Testimonial $testimonial): RedirectResponse
    {
        abort_unless($request->user()->can('testimonials.edit'), 403);

        $data = $this->validated($request);

        if ($request->hasFile('image')) {
            $this->deleteUpload($testimonial->image);
            $data['image'] = $this->storeUpload($request->file('image'), 'testimonials', $data['name']);
        }

        $data['is_approved'] = $request->boolean('is_approved');
        $data['display_order'] = $data['display_order'] ?? 0;
        $data['rating'] = $data['rating'] ?? 5;

        $testimonial->update($data);

        return redirect()->route('admin.testimonials.index')->with('success', 'Testimonial updated successfully.');
    }

    public function toggle(Request $request, Testimonial $testimonial): RedirectResponse
    {
        abort_unless($request->user()->can('testimonials.edit'), 403);

        $testimonial->update(['is_approved' => ! $testimonial->is_approved]);

        return back()->with('success', $testimonial->is_approved ? 'Testimonial approved.' : 'Testimonial unpublished.');
    }

    public function destroy(Request $request, Testimonial $testimonial): RedirectResponse
    {
        abort_unless($request->user()->can('testimonials.delete'), 403);

        $this->deleteUpload($testimonial->image);
        $testimonial->delete();

        return redirect()->route('admin.testimonials.index')->with('success', 'Testimonial deleted successfully.');
    }

    protected function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'designation' => ['nullable', 'string', 'max:255'],
            'company' => ['nullable', 'string', 'max:255'],
            'rating' => ['nullable', 'integer', 'min:1', 'max:5'],
            'review' => ['required', 'string', 'max:5000'],
            'is_approved' => ['nullable', 'boolean'],
            'display_order' => ['nullable', 'integer', 'min:0'],
        ]);
    }

    protected function abilities(Request $request): array
    {
        $user = $request->user();

        return [
            'create' => $user->can('testimonials.create'),
            'edit' => $user->can('testimonials.edit'),
            'delete' => $user->can('testimonials.delete'),
        ];
    }
}
