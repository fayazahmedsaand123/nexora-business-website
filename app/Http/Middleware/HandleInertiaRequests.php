<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Defines the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return array_merge(parent::share($request), [
            'appName' => config('app.name', 'Nexora Business'),
            'demoAccounts' => app()->environment(['local', 'testing']) ? [
                ['role' => 'Super Admin', 'email' => 'superadmin@nexora.test', 'password' => 'Password123!'],
                ['role' => 'Admin', 'email' => 'admin@nexora.test', 'password' => 'Password123!'],
                ['role' => 'Editor', 'email' => 'editor@nexora.test', 'password' => 'Password123!'],
                ['role' => 'Manager', 'email' => 'manager@nexora.test', 'password' => 'Password123!'],
            ] : [],
            'branding' => function () {
                try {
                    $settings = \App\Models\WebsiteSetting::allKeyed();

                    return [
                        'business_name' => $settings->get('business_name') ?: config('app.name', 'Nexora Business'),
                        'logo' => $settings->get('logo'),
                        'favicon' => $settings->get('favicon'),
                    ];
                } catch (\Throwable $e) {
                    return [
                        'business_name' => config('app.name', 'Nexora Business'),
                        'logo' => null,
                        'favicon' => null,
                    ];
                }
            },
            'auth' => [
                'user' => function () use ($request) {
                    $user = $request->user();

                    if (! $user) {
                        return null;
                    }

                    return [
                        'id' => $user->id,
                        'name' => $user->name,
                        'email' => $user->email,
                        'avatar' => $user->avatar,
                        'designation' => $user->designation,
                        'roles' => $user->getRoleNames(),
                        'permissions' => $user->getAllPermissions()->pluck('name'),
                    ];
                },
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ]);
    }
}
