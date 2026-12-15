<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\HandlesUploads;
use App\Http\Controllers\Controller;
use App\Models\TeamMember;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TeamController extends Controller
{
    use HandlesUploads;

    public function index(Request $request): Response
    {
        abort_unless($request->user()->can('team.view'), 403);

        $search = $request->query('q');
        $status = $request->query('status');

        $members = TeamMember::query()
            ->when($search, fn ($query) => $query->where(fn ($inner) => $inner
                ->where('name', 'like', "%{$search}%")
                ->orWhere('designation', 'like', "%{$search}%")))
            ->when($status, fn ($query) => $query->where('status', $status))
            ->ordered()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Team/Index', [
            'members' => $members,
            'filters' => ['q' => $search, 'status' => $status],
            'can' => $this->abilities($request),
        ]);
    }

    public function create(Request $request): Response
    {
        abort_unless($request->user()->can('team.create'), 403);

        return Inertia::render('Admin/Team/Form', ['member' => null]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($request->user()->can('team.create'), 403);

        $data = $this->validated($request);

        if ($request->hasFile('image')) {
            $data['image'] = $this->storeUpload($request->file('image'), 'team', $data['name']);
        }

        $data['display_order'] = $data['display_order'] ?? 0;
        TeamMember::create($data);

        return redirect()->route('admin.team.index')->with('success', 'Team member added successfully.');
    }

    public function edit(Request $request, TeamMember $team): Response
    {
        abort_unless($request->user()->can('team.edit'), 403);

        return Inertia::render('Admin/Team/Form', [
            'member' => $team->only([
                'id', 'name', 'designation', 'image', 'biography', 'email', 'phone',
                'linkedin', 'facebook', 'instagram', 'display_order', 'status',
            ]),
        ]);
    }

    public function update(Request $request, TeamMember $team): RedirectResponse
    {
        abort_unless($request->user()->can('team.edit'), 403);

        $data = $this->validated($request);

        if ($request->hasFile('image')) {
            $this->deleteUpload($team->image);
            $data['image'] = $this->storeUpload($request->file('image'), 'team', $data['name']);
        }

        $data['display_order'] = $data['display_order'] ?? 0;
        $team->update($data);

        return redirect()->route('admin.team.index')->with('success', 'Team member updated successfully.');
    }

    public function destroy(Request $request, TeamMember $team): RedirectResponse
    {
        abort_unless($request->user()->can('team.delete'), 403);

        $this->deleteUpload($team->image);
        $team->delete();

        return redirect()->route('admin.team.index')->with('success', 'Team member deleted successfully.');
    }

    protected function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'designation' => ['nullable', 'string', 'max:255'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'biography' => ['nullable', 'string', 'max:5000'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'linkedin' => ['nullable', 'url', 'max:255'],
            'facebook' => ['nullable', 'url', 'max:255'],
            'instagram' => ['nullable', 'url', 'max:255'],
            'display_order' => ['nullable', 'integer', 'min:0'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ]);
    }

    protected function abilities(Request $request): array
    {
        $user = $request->user();

        return [
            'create' => $user->can('team.create'),
            'edit' => $user->can('team.edit'),
            'delete' => $user->can('team.delete'),
        ];
    }
}
