<?php

namespace Tests\Feature;

use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ServiceManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    protected function superAdmin(): User
    {
        return User::where('email', 'superadmin@nexora.test')->firstOrFail();
    }

    public function test_guests_are_redirected_to_login(): void
    {
        $this->get('/admin/services')->assertRedirect('/login');
    }

    public function test_admin_without_permission_is_forbidden(): void
    {
        $user = User::factory()->create(['is_active' => true]);

        $this->actingAs($user)->get('/admin/services')->assertForbidden();
    }

    public function test_admin_can_view_services_index(): void
    {
        $this->actingAs($this->superAdmin())
            ->get('/admin/services')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Services/Index')
                ->has('services.data')
                ->has('can')
            );
    }

    public function test_admin_can_create_a_service_with_features(): void
    {
        $this->actingAs($this->superAdmin())
            ->post('/admin/services', [
                'name' => 'Growth Strategy',
                'slug' => 'growth-strategy',
                'icon' => 'trending-up',
                'short_description' => 'Plan for sustainable growth.',
                'full_description' => 'A detailed growth programme.',
                'status' => 'active',
                'display_order' => 3,
                'features' => ['Market analysis', 'Roadmap', ''],
            ])
            ->assertRedirect('/admin/services')
            ->assertSessionHasNoErrors();

        $service = Service::where('slug', 'growth-strategy')->firstOrFail();

        $this->assertSame('Growth Strategy', $service->name);
        $this->assertSame(2, $service->features()->count());
    }

    public function test_admin_can_update_a_service(): void
    {
        $service = Service::active()->firstOrFail();

        $this->actingAs($this->superAdmin())
            ->put("/admin/services/{$service->slug}", [
                'name' => 'Renamed Service',
                'slug' => $service->slug,
                'status' => 'inactive',
                'display_order' => 9,
                'features' => ['One', 'Two'],
            ])
            ->assertRedirect('/admin/services')
            ->assertSessionHasNoErrors();

        $service->refresh();

        $this->assertSame('Renamed Service', $service->name);
        $this->assertSame('inactive', $service->status);
        $this->assertSame(2, $service->features()->count());
    }

    public function test_admin_can_delete_a_service(): void
    {
        $service = Service::active()->firstOrFail();

        $this->actingAs($this->superAdmin())
            ->delete("/admin/services/{$service->slug}")
            ->assertRedirect('/admin/services');

        $this->assertSoftDeleted('services', ['id' => $service->id]);
    }

    public function test_service_validation_rejects_invalid_input(): void
    {
        $this->actingAs($this->superAdmin())
            ->post('/admin/services', ['name' => '', 'slug' => '', 'status' => 'unknown'])
            ->assertSessionHasErrors(['name', 'slug', 'status']);
    }
}
