<?php

namespace Tests\Feature;

use App\Models\SocialLink;
use App\Models\User;
use App\Models\WebsiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class SettingsManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    protected function tearDown(): void
    {
        foreach (glob(public_path('assets/uploads/settings/*')) ?: [] as $file) {
            @unlink($file);
        }

        parent::tearDown();
    }

    protected function superAdmin(): User
    {
        return User::where('email', 'superadmin@nexora.test')->firstOrFail();
    }

    protected function settingsPayload(array $overrides = []): array
    {
        return [
            'business_name' => 'Acme Corp',
            'tagline' => 'We build reliable systems',
            'business_description' => 'Acme Corp is a systems company.',
            'footer_text' => 'Acme Corp footer',
            'contact_email' => 'hello@acme.test',
            'phone' => '+1 555 0100',
            'address' => '1 Acme Way',
            'opening_hours' => 'Mon - Fri: 9am - 5pm',
            'hero_title' => 'Welcome to Acme',
            'hero_subtitle' => 'Systems that scale.',
            'stat_years_experience' => 10,
            'stat_projects' => 250,
            'stat_clients' => 80,
            'stat_team' => 15,
            'cta_title' => 'Work with us',
            'cta_text' => 'Start your project today.',
            'primary_color' => '#0F766E',
            'default_theme' => 'dark',
            ...$overrides,
        ];
    }

    public function test_guests_are_redirected_to_login(): void
    {
        $this->get('/admin/settings')->assertRedirect('/login');
    }

    public function test_user_without_permission_is_forbidden(): void
    {
        $user = User::factory()->create(['is_active' => true]);

        $this->actingAs($user)->get('/admin/settings')->assertForbidden();
    }

    public function test_admin_can_view_settings_page(): void
    {
        $this->actingAs($this->superAdmin())
            ->get('/admin/settings')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Settings/Index')
                ->has('settings')
                ->has('socials')
                ->where('settings.business_name', 'Nexora Business')
                ->where('can.edit', true)
            );
    }

    public function test_admin_can_update_settings(): void
    {
        $this->actingAs($this->superAdmin())
            ->put('/admin/settings', ['settings' => $this->settingsPayload()])
            ->assertRedirect('/admin/settings')
            ->assertSessionHasNoErrors();

        $this->assertSame('Acme Corp', WebsiteSetting::get('business_name'));
        $this->assertSame('#0F766E', WebsiteSetting::get('primary_color'));
        $this->assertSame('dark', WebsiteSetting::get('default_theme'));
        $this->assertSame('250', (string) WebsiteSetting::get('stat_projects'));
    }

    public function test_admin_can_upload_logo_and_favicon(): void
    {
        $this->actingAs($this->superAdmin())
            ->put('/admin/settings', [
                'settings' => $this->settingsPayload(),
                'logo' => UploadedFile::fake()->image('logo.png'),
                'favicon' => UploadedFile::fake()->image('favicon.png'),
            ])
            ->assertRedirect('/admin/settings')
            ->assertSessionHasNoErrors();

        $logo = WebsiteSetting::get('logo');
        $favicon = WebsiteSetting::get('favicon');

        $this->assertNotNull($logo);
        $this->assertNotNull($favicon);
        $this->assertFileExists(public_path(ltrim($logo, '/')));
        $this->assertFileExists(public_path(ltrim($favicon, '/')));
    }

    public function test_settings_validation_rejects_invalid_input(): void
    {
        $this->actingAs($this->superAdmin())
            ->put('/admin/settings', [
                'settings' => $this->settingsPayload([
                    'business_name' => '',
                    'contact_email' => 'not-an-email',
                    'primary_color' => 'blue',
                    'default_theme' => 'neon',
                ]),
            ])
            ->assertSessionHasErrors([
                'settings.business_name',
                'settings.contact_email',
                'settings.primary_color',
                'settings.default_theme',
            ]);
    }

    public function test_admin_can_add_update_and_delete_social_links(): void
    {
        $this->actingAs($this->superAdmin())
            ->post('/admin/socials', [
                'platform' => 'YouTube',
                'url' => 'https://youtube.com/@nexora',
                'icon' => 'youtube',
                'display_order' => 5,
                'is_active' => true,
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $social = SocialLink::where('platform', 'YouTube')->firstOrFail();
        $this->assertSame('https://youtube.com/@nexora', $social->url);

        $this->actingAs($this->superAdmin())
            ->put("/admin/socials/{$social->id}", [
                'platform' => 'YouTube',
                'url' => 'https://youtube.com/@nexora-updated',
                'display_order' => 2,
                'is_active' => false,
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $social->refresh();
        $this->assertSame('https://youtube.com/@nexora-updated', $social->url);
        $this->assertFalse($social->is_active);

        $this->actingAs($this->superAdmin())
            ->delete("/admin/socials/{$social->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('social_links', ['id' => $social->id]);
    }

    public function test_social_link_validation_rejects_invalid_input(): void
    {
        $this->actingAs($this->superAdmin())
            ->post('/admin/socials', [
                'platform' => '',
                'url' => 'not-a-url',
            ])
            ->assertSessionHasErrors(['platform', 'url']);
    }

    public function test_manager_cannot_access_settings(): void
    {
        $manager = User::where('email', 'manager@nexora.test')->firstOrFail();

        $this->actingAs($manager)->get('/admin/settings')->assertForbidden();
        $this->actingAs($manager)->put('/admin/settings', ['settings' => $this->settingsPayload()])->assertForbidden();
    }
}
