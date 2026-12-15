<?php

namespace Tests\Feature;

use App\Models\Page;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PageManagementTest extends TestCase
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
        $this->get('/admin/pages')->assertRedirect('/login');
    }

    public function test_user_without_permission_is_forbidden(): void
    {
        $user = User::factory()->create(['is_active' => true]);

        $this->actingAs($user)->get('/admin/pages')->assertForbidden();
    }

    public function test_admin_can_view_pages_index(): void
    {
        $this->actingAs($this->superAdmin())
            ->get('/admin/pages')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Pages/Index')
                ->has('pages.data')
                ->has('can')
            );
    }

    public function test_admin_can_create_a_published_page(): void
    {
        $this->actingAs($this->superAdmin())
            ->post('/admin/pages', [
                'title' => 'Careers',
                'slug' => 'careers',
                'description' => 'Join our team.',
                'content' => 'Open roles and culture.',
                'meta_title' => 'Careers | Nexora',
                'meta_description' => 'Explore careers at Nexora.',
                'meta_keywords' => 'careers, jobs',
                'status' => 'published',
            ])
            ->assertRedirect('/admin/pages')
            ->assertSessionHasNoErrors();

        $page = Page::where('slug', 'careers')->firstOrFail();

        $this->assertSame('Careers', $page->title);
        $this->assertSame('published', $page->status);
        $this->assertNotNull($page->published_at);
    }

    public function test_admin_can_update_a_page_to_draft(): void
    {
        $pageModel = Page::firstOrFail();

        $this->actingAs($this->superAdmin())
            ->put("/admin/pages/{$pageModel->slug}", [
                'title' => 'Updated Page Title',
                'slug' => $pageModel->slug,
                'content' => 'Updated content.',
                'status' => 'draft',
            ])
            ->assertRedirect('/admin/pages')
            ->assertSessionHasNoErrors();

        $pageModel->refresh();

        $this->assertSame('Updated Page Title', $pageModel->title);
        $this->assertSame('draft', $pageModel->status);
        $this->assertNull($pageModel->published_at);
    }

    public function test_admin_can_delete_a_page(): void
    {
        $pageModel = Page::firstOrFail();

        $this->actingAs($this->superAdmin())
            ->delete("/admin/pages/{$pageModel->slug}")
            ->assertRedirect('/admin/pages');

        $this->assertSoftDeleted('pages', ['id' => $pageModel->id]);
    }

    public function test_page_validation_rejects_invalid_input(): void
    {
        $this->actingAs($this->superAdmin())
            ->post('/admin/pages', ['title' => '', 'slug' => 'bad slug!', 'status' => 'unknown'])
            ->assertSessionHasErrors(['title', 'slug', 'status']);
    }

    public function test_published_page_is_viewable_publicly(): void
    {
        $pageModel = Page::firstOrFail();
        $pageModel->update(['status' => 'published', 'published_at' => now()]);

        $this->get("/pages/{$pageModel->slug}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Page'));
    }
}
