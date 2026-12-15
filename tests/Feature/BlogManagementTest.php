<?php

namespace Tests\Feature;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BlogManagementTest extends TestCase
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
        $this->get('/admin/blog')->assertRedirect('/login');
    }

    public function test_user_without_permission_is_forbidden(): void
    {
        $user = User::factory()->create(['is_active' => true]);

        $this->actingAs($user)->get('/admin/blog')->assertForbidden();
    }

    public function test_admin_can_view_blog_index(): void
    {
        $this->actingAs($this->superAdmin())
            ->get('/admin/blog')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Blog/Index')
                ->has('posts.data')
                ->has('categories')
                ->has('can')
            );
    }

    public function test_admin_can_create_a_blog_post(): void
    {
        $category = BlogCategory::firstOrFail();

        $this->actingAs($this->superAdmin())
            ->post('/admin/blog', [
                'title' => 'Navigating Change in 2026',
                'slug' => 'navigating-change-in-2026',
                'blog_category_id' => $category->id,
                'short_description' => 'A short summary.',
                'content' => 'Full article content.',
                'meta_title' => 'Navigating Change',
                'meta_description' => 'Article meta description.',
                'status' => 'published',
            ])
            ->assertRedirect('/admin/blog')
            ->assertSessionHasNoErrors();

        $post = BlogPost::where('slug', 'navigating-change-in-2026')->firstOrFail();

        $this->assertSame('published', $post->status);
        $this->assertNotNull($post->published_at);
        $this->assertSame($category->id, $post->blog_category_id);
    }

    public function test_admin_can_update_a_blog_post(): void
    {
        $post = BlogPost::firstOrFail();

        $this->actingAs($this->superAdmin())
            ->put("/admin/blog/{$post->slug}", [
                'title' => 'Updated Blog Title',
                'slug' => $post->slug,
                'content' => 'Updated content.',
                'status' => 'draft',
            ])
            ->assertRedirect('/admin/blog')
            ->assertSessionHasNoErrors();

        $post->refresh();

        $this->assertSame('Updated Blog Title', $post->title);
        $this->assertSame('draft', $post->status);
        $this->assertNull($post->published_at);
    }

    public function test_admin_can_delete_a_blog_post(): void
    {
        $post = BlogPost::firstOrFail();

        $this->actingAs($this->superAdmin())
            ->delete("/admin/blog/{$post->slug}")
            ->assertRedirect('/admin/blog');

        $this->assertSoftDeleted('blog_posts', ['id' => $post->id]);
    }

    public function test_blog_post_validation_rejects_invalid_input(): void
    {
        $this->actingAs($this->superAdmin())
            ->post('/admin/blog', ['title' => '', 'slug' => 'bad slug!', 'status' => 'unknown'])
            ->assertSessionHasErrors(['title', 'slug', 'status']);
    }
}
