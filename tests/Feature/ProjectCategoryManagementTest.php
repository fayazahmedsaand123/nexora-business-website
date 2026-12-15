<?php

namespace Tests\Feature;

use App\Models\ProjectCategory;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProjectCategoryManagementTest extends TestCase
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
        $this->get('/admin/categories')->assertRedirect('/login');
    }

    public function test_user_without_permission_is_forbidden(): void
    {
        $user = User::factory()->create(['is_active' => true]);

        $this->actingAs($user)->get('/admin/categories')->assertForbidden();
    }

    public function test_admin_can_view_categories_index(): void
    {
        $this->actingAs($this->superAdmin())
            ->get('/admin/categories')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Categories/Index')
                ->has('categories.data')
                ->has('can')
            );
    }

    public function test_admin_can_create_a_category(): void
    {
        $this->actingAs($this->superAdmin())
            ->post('/admin/categories', [
                'name' => 'Cloud Services',
                'slug' => 'cloud-services',
                'description' => 'Cloud migration and infrastructure work.',
            ])
            ->assertRedirect('/admin/categories')
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('project_categories', ['slug' => 'cloud-services']);
    }

    public function test_admin_can_update_a_category(): void
    {
        $category = ProjectCategory::firstOrFail();

        $this->actingAs($this->superAdmin())
            ->put("/admin/categories/{$category->id}", [
                'name' => 'Renamed Category',
                'slug' => $category->slug,
                'description' => 'Updated description',
            ])
            ->assertRedirect('/admin/categories')
            ->assertSessionHasNoErrors();

        $this->assertSame('Renamed Category', $category->fresh()->name);
    }

    public function test_admin_can_delete_a_category(): void
    {
        $category = ProjectCategory::firstOrFail();

        $this->actingAs($this->superAdmin())
            ->delete("/admin/categories/{$category->id}")
            ->assertRedirect('/admin/categories');

        $this->assertSoftDeleted('project_categories', ['id' => $category->id]);
    }

    public function test_category_validation_rejects_invalid_input(): void
    {
        $this->actingAs($this->superAdmin())
            ->post('/admin/categories', ['name' => '', 'slug' => 'bad slug!'])
            ->assertSessionHasErrors(['name', 'slug']);
    }
}
