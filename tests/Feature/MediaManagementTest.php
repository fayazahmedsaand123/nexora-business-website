<?php

namespace Tests\Feature;

use App\Models\MediaFile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class MediaManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    protected function tearDown(): void
    {
        foreach (glob(public_path('assets/uploads/media/*')) ?: [] as $file) {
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
        $this->get('/admin/media')->assertRedirect('/login');
    }

    public function test_user_without_permission_is_forbidden(): void
    {
        $user = User::factory()->create(['is_active' => true]);

        $this->actingAs($user)->get('/admin/media')->assertForbidden();
    }

    public function test_admin_can_view_media_library(): void
    {
        $this->actingAs($this->superAdmin())
            ->get('/admin/media')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Media/Index')
                ->has('files.data')
                ->has('can')
            );
    }

    public function test_admin_can_upload_media_files(): void
    {
        $file = UploadedFile::fake()->image('office-photo.jpg');

        $this->actingAs($this->superAdmin())
            ->post('/admin/media', ['files' => [$file]])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $media = MediaFile::firstOrFail();

        $this->assertSame('office-photo.jpg', $media->name);
        $this->assertSame('image', $media->type);
        $this->assertFileExists(public_path(ltrim($media->url, '/')));
    }

    public function test_admin_can_delete_a_media_file(): void
    {
        $file = UploadedFile::fake()->image('delete-me.jpg');

        $this->actingAs($this->superAdmin())
            ->post('/admin/media', ['files' => [$file]]);

        $media = MediaFile::firstOrFail();
        $path = public_path(ltrim($media->url, '/'));

        $this->actingAs($this->superAdmin())
            ->delete("/admin/media/{$media->id}")
            ->assertRedirect();

        $this->assertSoftDeleted('media_files', ['id' => $media->id]);
        $this->assertFileDoesNotExist($path);
    }

    public function test_media_upload_rejects_unsafe_file_types(): void
    {
        $file = UploadedFile::fake()->create('script.php', 10, 'application/x-php');

        $this->actingAs($this->superAdmin())
            ->post('/admin/media', ['files' => [$file]])
            ->assertSessionHasErrors(['files.0']);
    }
}
