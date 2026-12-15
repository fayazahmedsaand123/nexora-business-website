<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    /**
     * Modules that receive standard CRUD permissions.
     *
     * @var list<string>
     */
    protected array $modules = [
        'pages',
        'services',
        'projects',
        'project_categories',
        'team',
        'testimonials',
        'blog',
        'blog_categories',
        'media',
        'enquiries',
        'quotes',
        'subscribers',
        'clients',
        'users',
        'roles',
        'reports',
        'seo',
        'settings',
    ];

    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $actions = ['view', 'create', 'edit', 'delete'];

        foreach ($this->modules as $module) {
            foreach ($actions as $action) {
                Permission::firstOrCreate(['name' => "{$module}.{$action}", 'guard_name' => 'web']);
            }
        }

        $superAdmin = Role::firstOrCreate(['name' => 'Super Admin', 'guard_name' => 'web']);
        $admin = Role::firstOrCreate(['name' => 'Admin', 'guard_name' => 'web']);
        $editor = Role::firstOrCreate(['name' => 'Editor', 'guard_name' => 'web']);
        $manager = Role::firstOrCreate(['name' => 'Manager', 'guard_name' => 'web']);

        $superAdmin->syncPermissions(Permission::all());

        $admin->syncPermissions(
            Permission::whereNotIn('name', [
                'roles.create', 'roles.edit', 'roles.delete',
                'users.delete',
                'settings.delete',
            ])->get()
        );

        $contentModules = ['pages', 'services', 'projects', 'project_categories', 'team', 'testimonials', 'blog', 'blog_categories', 'media', 'seo'];
        $editor->syncPermissions(
            Permission::where(function ($q) use ($contentModules) {
                foreach ($contentModules as $module) {
                    $q->orWhere('name', 'like', "{$module}.%");
                }
            })->get()
        );

        $manager->syncPermissions(
            Permission::whereIn('name', [
                'enquiries.view', 'enquiries.edit',
                'quotes.view', 'quotes.edit',
                'clients.view', 'clients.create', 'clients.edit',
                'subscribers.view',
                'reports.view',
                'pages.view', 'services.view', 'projects.view', 'team.view', 'testimonials.view', 'blog.view',
            ])->get()
        );

        $this->seedUsers($superAdmin, $admin, $editor, $manager);
    }

    protected function seedUsers(Role $superAdmin, Role $admin, Role $editor, Role $manager): void
    {
        $accounts = [
            ['name' => 'Super Admin', 'email' => 'superadmin@nexora.test', 'role' => $superAdmin, 'designation' => 'System Administrator'],
            ['name' => 'Admin User', 'email' => 'admin@nexora.test', 'role' => $admin, 'designation' => 'Business Administrator'],
            ['name' => 'Editor User', 'email' => 'editor@nexora.test', 'role' => $editor, 'designation' => 'Content Editor'],
            ['name' => 'Manager User', 'email' => 'manager@nexora.test', 'role' => $manager, 'designation' => 'Operations Manager'],
        ];

        foreach ($accounts as $account) {
            $user = User::firstOrCreate(
                ['email' => $account['email']],
                [
                    'name' => $account['name'],
                    'designation' => $account['designation'],
                    'password' => Hash::make('Password123!'),
                    'is_active' => true,
                    'email_verified_at' => now(),
                ],
            );

            $user->syncRoles([$account['role']]);
        }
    }
}
