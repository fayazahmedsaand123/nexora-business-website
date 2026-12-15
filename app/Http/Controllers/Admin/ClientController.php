<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\HandlesUploads;
use App\Http\Controllers\Controller;
use App\Models\Client;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ClientController extends Controller
{
    use HandlesUploads;

    public function index(Request $request): Response
    {
        abort_unless($request->user()->can('clients.view'), 403);

        $search = $request->query('q');
        $status = $request->query('status');

        $clients = Client::query()
            ->when($search, fn ($query) => $query->where(fn ($inner) => $inner
                ->where('name', 'like', "%{$search}%")
                ->orWhere('company_name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")
                ->orWhere('phone', 'like', "%{$search}%")))
            ->when(in_array($status, ['active', 'inactive'], true), fn ($query) => $query->where('status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Clients/Index', [
            'clients' => $clients,
            'filters' => ['q' => $search, 'status' => $status],
            'can' => $this->abilities($request),
        ]);
    }

    public function create(Request $request): Response
    {
        abort_unless($request->user()->can('clients.create'), 403);

        return Inertia::render('Admin/Clients/Form', ['client' => null]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($request->user()->can('clients.create'), 403);

        $data = $this->validated($request);
        $data['status'] = $data['status'] ?? 'active';

        if ($request->hasFile('logo')) {
            $data['logo'] = $this->storeUpload($request->file('logo'), 'clients', $data['name']);
        }

        Client::create($data);

        return redirect()->route('admin.clients.index')->with('success', 'Client created successfully.');
    }

    public function edit(Request $request, Client $client): Response
    {
        abort_unless($request->user()->can('clients.edit'), 403);

        return Inertia::render('Admin/Clients/Form', [
            'client' => $client->only([
                'id', 'name', 'company_name', 'email', 'phone', 'address', 'logo', 'status',
            ]),
        ]);
    }

    public function update(Request $request, Client $client): RedirectResponse
    {
        abort_unless($request->user()->can('clients.edit'), 403);

        $data = $this->validated($request);
        $data['status'] = $data['status'] ?? $client->status;

        if ($request->hasFile('logo')) {
            $this->deleteUpload($client->logo);
            $data['logo'] = $this->storeUpload($request->file('logo'), 'clients', $data['name']);
        }

        $client->update($data);

        return redirect()->route('admin.clients.index')->with('success', 'Client updated successfully.');
    }

    public function destroy(Request $request, Client $client): RedirectResponse
    {
        abort_unless($request->user()->can('clients.delete'), 403);

        $this->deleteUpload($client->logo);
        $client->delete();

        return redirect()->route('admin.clients.index')->with('success', 'Client deleted successfully.');
    }

    protected function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'company_name' => ['nullable', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:1000'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'status' => ['nullable', 'in:active,inactive'],
        ]);
    }

    protected function abilities(Request $request): array
    {
        $user = $request->user();

        return [
            'create' => $user->can('clients.create'),
            'edit' => $user->can('clients.edit'),
            'delete' => $user->can('clients.delete'),
        ];
    }
}
