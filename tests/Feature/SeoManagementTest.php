<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\WebsiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class SeoManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    protected function tearDown(): void
    {
        foreach (glob(public_path('assets/uploads/seo/*')) ?: [] as $file) {
            @unlink($file);
        }

        parent::tearDown();
    }

    protected function superAdmin(): User
    {
        return User::where('email', 'superadmin@nexora.test')->firstOrFail();
    }

    public function test_guests_are_redirected_to_login(): void
    {
        $this->get('/admin/seo')->assertRedirect('/login');
    }

    public function test_user_without_permission_is_forbidden(): void
    {
        $user = User::factory()->create(['is_active' => true]);

        $this->actingAs($user)->get('/admin/seo')->assertForbidden();
    }

    public function test_admin_can_view_seo_page(): void
    {
        $this->actingAs($this->superAdmin())
            ->get('/admin/seo')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Seo/Index')
                ->has('seo')
                ->has('robotsOptions')
                ->has('overview')
                ->where('can.edit', true)
            );
    }

    public function test_admin_can_update_seo_settings(): void
    {
        $this->actingAs($this->superAdmin())
            ->put('/admin/seo', [
                'meta_title' => 'Acme Corp - Industrial Solutions',
                'meta_description' => 'Acme Corp delivers industrial solutions worldwide.',
                'meta_keywords' => 'industrial, solutions, acme',
                'robots' => 'index, follow',
                'og_title' => 'Acme Corp',
                'og_description' => 'Industrial solutions for modern business.',
            ])
            ->assertRedirect('/admin/seo')
            ->assertSessionHasNoErrors();

        $this->assertSame('Acme Corp - Industrial Solutions', WebsiteSetting::get('meta_title'));
        $this->assertSame('index, follow', WebsiteSetting::get('robots'));
        $this->assertSame('Acme Corp', WebsiteSetting::get('og_title'));
    }

    public function test_admin_can_upload_open_graph_image(): void
    {
        $file = UploadedFile::fake()->image('share.png', 1200, 630);

        $this->actingAs($this->superAdmin())
            ->put('/admin/seo', [
                'meta_title' => 'Acme Corp',
                'robots' => 'index, follow',
                'og_image' => $file,
            ])
            ->assertRedirect('/admin/seo')
            ->assertSessionHasNoErrors();

        $path = WebsiteSetting::get('og_image');

        $this->assertNotNull($path);
        $this->assertFileExists(public_path(ltrim($path, '/')));
    }

    public function test_seo_validation_rejects_invalid_input(): void
    {
        $this->actingAs($this->superAdmin())
            ->put('/admin/seo', [
                'meta_title' => '',
                'robots' => 'do-anything',
            ])
            ->assertSessionHasErrors(['meta_title', 'robots']);
    }

    public function test_editor_can_manage_seo(): void
    {
        $editor = User::where('email', 'editor@nexora.test')->firstOrFail();

        $this->actingAs($editor)->get('/admin/seo')->assertOk();
    }
}
