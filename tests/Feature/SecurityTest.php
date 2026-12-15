<?php

namespace Tests\Feature;

use App\Models\ContactEnquiry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SecurityTest extends TestCase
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

    public function test_security_headers_are_present_on_public_and_auth_pages(): void
    {
        foreach (['/', '/contact', '/login', '/blog'] as $url) {
            $response = $this->get($url);

            $response->assertOk()
                ->assertHeader('X-Content-Type-Options', 'nosniff')
                ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
                ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
                ->assertHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
        }
    }

    public function test_security_headers_are_present_on_admin_pages(): void
    {
        $this->actingAs($this->superAdmin())
            ->get('/admin')
            ->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'SAMEORIGIN');
    }

    public function test_login_is_rate_limited_after_repeated_failures(): void
    {
        User::factory()->create([
            'email' => 'lockout@example.test',
            'password' => Hash::make('correct-password'),
            'is_active' => true,
        ]);

        for ($i = 0; $i < 5; $i++) {
            $this->post('/login', [
                'email' => 'lockout@example.test',
                'password' => 'wrong-password',
            ])->assertSessionHasErrors('email');
        }

        $this->post('/login', [
            'email' => 'lockout@example.test',
            'password' => 'correct-password',
        ])->assertSessionHasErrors('email');

        $this->assertGuest();
        $this->assertStringContainsString('Too many login attempts', session('errors')->first('email'));
    }

    public function test_public_ajax_endpoints_are_throttled(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/contact', [
                'name' => 'Rate Tester',
                'email' => "rate{$i}@example.test",
                'subject' => 'Throttle check',
                'message' => 'Testing rate limiting.',
            ])->assertCreated();
        }

        $this->postJson('/contact', [
            'name' => 'Rate Tester',
            'email' => 'rate-final@example.test',
            'subject' => 'Throttle check',
            'message' => 'This request should be throttled.',
        ])->assertStatus(429);
    }

    public function test_guests_cannot_access_any_admin_section(): void
    {
        $urls = [
            '/admin',
            '/admin/pages', '/admin/services', '/admin/projects', '/admin/categories',
            '/admin/team', '/admin/testimonials', '/admin/blog', '/admin/blog-categories',
            '/admin/media', '/admin/enquiries', '/admin/quotes', '/admin/subscribers',
            '/admin/clients', '/admin/seo', '/admin/settings',
        ];

        foreach ($urls as $url) {
            $this->get($url)->assertRedirect('/login');
        }
    }

    public function test_privileged_admin_sections_are_forbidden_for_unprivileged_users(): void
    {
        $user = User::factory()->create(['is_active' => true]);

        foreach (['/admin/pages', '/admin/blog', '/admin/media', '/admin/enquiries', '/admin/clients', '/admin/seo', '/admin/settings'] as $url) {
            $this->actingAs($user)->get($url)->assertForbidden();
        }
    }

    public function test_editor_role_is_limited_to_content_modules(): void
    {
        $editor = User::where('email', 'editor@nexora.test')->firstOrFail();

        $this->actingAs($editor)->get('/admin/pages')->assertOk();
        $this->actingAs($editor)->get('/admin/blog')->assertOk();
        $this->actingAs($editor)->get('/admin/seo')->assertOk();

        $this->actingAs($editor)->get('/admin/enquiries')->assertForbidden();
        $this->actingAs($editor)->get('/admin/quotes')->assertForbidden();
        $this->actingAs($editor)->get('/admin/subscribers')->assertForbidden();
        $this->actingAs($editor)->get('/admin/clients')->assertForbidden();
        $this->actingAs($editor)->get('/admin/settings')->assertForbidden();
    }

    public function test_auth_props_do_not_expose_sensitive_user_fields(): void
    {
        $this->actingAs($this->superAdmin())
            ->get('/admin')
            ->assertInertia(fn ($page) => $page
                ->missing('auth.user.password')
                ->missing('auth.user.remember_token')
            );
    }

    public function test_user_supplied_html_is_escaped_in_inertia_payload(): void
    {
        $payload = "<script>alert('xss')</script>";

        ContactEnquiry::create([
            'name' => 'XSS Tester',
            'email' => 'xss@example.test',
            'subject' => $payload,
            'message' => $payload,
            'status' => 'new',
        ]);

        $response = $this->actingAs($this->superAdmin())->get('/admin/enquiries');

        $response->assertOk();
        $response->assertDontSee($payload, false);
    }

    public function test_uploads_directory_blocks_script_execution(): void
    {
        $htaccess = public_path('assets/uploads/.htaccess');

        $this->assertFileExists($htaccess);

        $contents = file_get_contents($htaccess);

        $this->assertStringContainsString('php_flag engine off', $contents);
        $this->assertStringContainsString('RemoveHandler', $contents);
        $this->assertStringContainsString('Require all denied', $contents);
    }
}
