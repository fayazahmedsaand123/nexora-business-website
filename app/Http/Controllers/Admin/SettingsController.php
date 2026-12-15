<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\HandlesUploads;
use App\Http\Controllers\Controller;
use App\Models\SocialLink;
use App\Models\WebsiteSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    use HandlesUploads;

    public const TEXT_KEYS = [
        'business_name', 'tagline', 'business_description', 'footer_text',
        'contact_email', 'phone', 'address', 'opening_hours',
        'hero_title', 'hero_subtitle', 'stat_years_experience', 'stat_projects',
        'stat_clients', 'stat_team', 'cta_title', 'cta_text',
        'primary_color', 'default_theme',
    ];

    public const IMAGE_KEYS = ['logo', 'favicon'];

    public function index(Request $request): Response
    {
        abort_unless($request->user()->can('settings.view'), 403);

        $settings = WebsiteSetting::allKeyed();

        $values = [];
        foreach (self::TEXT_KEYS as $key) {
            $values[$key] = $settings->get($key, '');
        }

        return Inertia::render('Admin/Settings/Index', [
            'settings' => [
                ...$values,
                'logo' => $settings->get('logo'),
                'favicon' => $settings->get('favicon'),
            ],
            'socials' => SocialLink::ordered()->get(['id', 'platform', 'url', 'icon', 'display_order', 'is_active']),
            'can' => [
                'edit' => $request->user()->can('settings.edit'),
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        abort_unless($request->user()->can('settings.edit'), 403);

        $data = $request->validate([
            'settings.business_name' => ['required', 'string', 'max:255'],
            'settings.tagline' => ['nullable', 'string', 'max:255'],
            'settings.business_description' => ['nullable', 'string', 'max:2000'],
            'settings.footer_text' => ['nullable', 'string', 'max:1000'],
            'settings.contact_email' => ['nullable', 'email', 'max:255'],
            'settings.phone' => ['nullable', 'string', 'max:50'],
            'settings.address' => ['nullable', 'string', 'max:1000'],
            'settings.opening_hours' => ['nullable', 'string', 'max:255'],
            'settings.hero_title' => ['nullable', 'string', 'max:255'],
            'settings.hero_subtitle' => ['nullable', 'string', 'max:1000'],
            'settings.stat_years_experience' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'settings.stat_projects' => ['nullable', 'integer', 'min:0', 'max:99999'],
            'settings.stat_clients' => ['nullable', 'integer', 'min:0', 'max:99999'],
            'settings.stat_team' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'settings.cta_title' => ['nullable', 'string', 'max:255'],
            'settings.cta_text' => ['nullable', 'string', 'max:1000'],
            'settings.primary_color' => ['nullable', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'settings.default_theme' => ['nullable', 'in:light,dark,system'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'favicon' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,ico', 'max:1024'],
        ]);

        $groups = [
            'business_name' => 'general', 'tagline' => 'general', 'business_description' => 'general',
            'footer_text' => 'general',
            'contact_email' => 'contact', 'phone' => 'contact', 'address' => 'contact', 'opening_hours' => 'contact',
            'hero_title' => 'homepage', 'hero_subtitle' => 'homepage', 'stat_years_experience' => 'homepage',
            'stat_projects' => 'homepage', 'stat_clients' => 'homepage', 'stat_team' => 'homepage',
            'cta_title' => 'homepage', 'cta_text' => 'homepage',
            'primary_color' => 'theme', 'default_theme' => 'theme',
        ];

        $types = [
            'business_description' => 'textarea', 'footer_text' => 'textarea', 'address' => 'textarea',
            'hero_subtitle' => 'textarea', 'cta_text' => 'textarea', 'contact_email' => 'email',
            'stat_years_experience' => 'number', 'stat_projects' => 'number',
            'stat_clients' => 'number', 'stat_team' => 'number',
            'logo' => 'image', 'favicon' => 'image',
        ];

        foreach ($data['settings'] as $key => $value) {
            WebsiteSetting::put($key, $value, $groups[$key] ?? 'general', $types[$key] ?? 'text');
        }

        foreach (self::IMAGE_KEYS as $key) {
            if ($request->hasFile($key)) {
                $this->deleteUpload(WebsiteSetting::get($key));
                $path = $this->storeUpload($request->file($key), 'settings', $key);
                WebsiteSetting::put($key, $path, 'general', 'image');
            }
        }

        return redirect()->route('admin.settings.index')->with('success', 'Website settings updated successfully.');
    }
}
