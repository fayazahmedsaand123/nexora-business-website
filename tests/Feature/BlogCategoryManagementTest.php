<?php

namespace Tests\Feature;

use App\Models\BlogCategory;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BlogCategoryManagementTest extends TestCase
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
        $this->get('/admin/blog-categories')->assertRedirect('/login');
    }

    public function test_user_without_permission_is_forbidden(): void
    {
        $user = User::factory()->create(['is_active' => true]);

        $this->actingAs($user)->get('/admin/blog-categories')->assertForbidden();
    }

    public function test_admin_can_view_blog_categories_index(): void
    {
        $this->actingAs($this->superAdmin())
            ->get('/admin/blog-categories')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/BlogCategories/Index')
                ->has('categories.data')
                ->has('can')
            );
    }

    public function test_admin_can_create_a_blog_category(): void
    {
        $this->actingAs($this->superAdmin())
            ->post('/admin/blog-categories', [
                'name' => 'Leadership',
                'slug' => 'leadership',
                'description' => 'Leadership insights.',
            ])
            ->assertRedirect('/admin/blog-categories')
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('blog_categories', ['slug' => 'leadership']);
    }

    public function test_admin_can_update_a_blog_category(): void
    {
        $category = BlogCategory::firstOrFail();

        $this->actingAs($this->superAdmin())
            ->put("/admin/blog-categories/{$category->id}", [
                'name' => 'Renamed Blog Category',
                'slug' => $category->slug,
                'description' => 'Updated description',
            ])
            ->assertRedirect('/admin/blog-categories')
            ->assertSessionHasNoErrors();

        $this->assertSame('Renamed Blog Category', $category->fresh()->name);
    }

    public function test_admin_can_delete_a_blog_category(): void
    {
        $category = BlogCategory::firstOrFail();

        $this->actingAs($this->superAdmin())
            ->delete("/admin/blog-categories/{$category->id}")
            ->assertRedirect('/admin/blog-categories');

        $this->assertSoftDeleted('blog_categories', ['id' => $category->id]);
    }

    public function test_blog_category_validation_rejects_invalid_input(): void
    {
        $this->actingAs($this->superAdmin())
            ->post('/admin/blog-categories', ['name' => '', 'slug' => 'bad slug!'])
            ->assertSessionHasErrors(['name', 'slug']);
    }
}
