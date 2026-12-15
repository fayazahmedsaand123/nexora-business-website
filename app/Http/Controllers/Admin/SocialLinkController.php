<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SocialLink;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class SocialLinkController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        abort_unless($request->user()->can('settings.edit'), 403);

        $data = $this->validated($request);
        $data['is_active'] = $request->boolean('is_active', true);
        $data['display_order'] = $data['display_order'] ?? 0;

        SocialLink::create($data);

        return back()->with('success', 'Social link added successfully.');
    }

    public function update(Request $request, SocialLink $social): RedirectResponse
    {
        abort_unless($request->user()->can('settings.edit'), 403);

        $data = $this->validated($request);
        $data['is_active'] = $request->boolean('is_active');
        $data['display_order'] = $data['display_order'] ?? 0;

        $social->update($data);

        return back()->with('success', 'Social link updated successfully.');
    }

    public function destroy(Request $request, SocialLink $social): RedirectResponse
    {
        abort_unless($request->user()->can('settings.edit'), 403);

        $social->delete();

        return back()->with('success', 'Social link removed successfully.');
    }

    protected function validated(Request $request): array
    {
        return $request->validate([
            'platform' => ['required', 'string', 'max:100'],
            'url' => ['required', 'url', 'max:255'],
            'icon' => ['nullable', 'string', 'max:50'],
            'display_order' => ['nullable', 'integer', 'min:0', 'max:999'],
            'is_active' => ['nullable', 'boolean'],
        ]);
    }
}
