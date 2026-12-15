<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class ClientManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    protected function tearDown(): void
    {
        foreach (glob(public_path('assets/uploads/clients/*')) ?: [] as $file) {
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
        $this->get('/admin/clients')->assertRedirect('/login');
    }

    public function test_user_without_permission_is_forbidden(): void
    {
        $user = User::factory()->create(['is_active' => true]);

        $this->actingAs($user)->get('/admin/clients')->assertForbidden();
    }

    public function test_admin_can_view_clients_index_with_filters(): void
    {
        $this->actingAs($this->superAdmin())
            ->get('/admin/clients')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Clients/Index')
                ->has('clients.data')
                ->has('filters')
                ->has('can')
            );

        $this->actingAs($this->superAdmin())
            ->get('/admin/clients?status=inactive&q=zzz-no-match-zzz')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->has('clients.data', 0));
    }

    public function test_admin_can_create_a_client(): void
    {
        $logo = UploadedFile::fake()->image('logo.png');

        $this->actingAs($this->superAdmin())
            ->post('/admin/clients', [
                'name' => 'Michael Turner',
                'company_name' => 'Turner Industries',
                'email' => 'michael@turner.test',
                'phone' => '+1 555 0100',
                'address' => '100 Main St, Springfield',
                'status' => 'active',
                'logo' => $logo,
            ])
            ->assertRedirect('/admin/clients')
            ->assertSessionHasNoErrors();

        $client = Client::where('email', 'michael@turner.test')->firstOrFail();

        $this->assertSame('Michael Turner', $client->name);
        $this->assertSame('active', $client->status);
        $this->assertNotNull($client->logo);
        $this->assertFileExists(public_path($client->logo));
    }

    public function test_admin_can_update_a_client(): void
    {
        $client = Client::create([
            'name' => 'Old Name',
            'company_name' => 'Old Co',
            'email' => 'old@example.com',
            'status' => 'active',
        ]);

        $this->actingAs($this->superAdmin())
            ->get("/admin/clients/{$client->id}/edit")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Clients/Form')
                ->where('client.name', 'Old Name')
            );

        $this->actingAs($this->superAdmin())
            ->put("/admin/clients/{$client->id}", [
                'name' => 'New Name',
                'company_name' => 'New Co',
                'email' => 'new@example.com',
                'phone' => '555-1234',
                'status' => 'inactive',
            ])
            ->assertRedirect('/admin/clients')
            ->assertSessionHasNoErrors();

        $client->refresh();
        $this->assertSame('New Name', $client->name);
        $this->assertSame('inactive', $client->status);
    }

    public function test_client_validation_rejects_invalid_input(): void
    {
        $this->actingAs($this->superAdmin())
            ->post('/admin/clients', [
                'name' => '',
                'email' => 'not-an-email',
                'status' => 'unknown',
            ])
            ->assertSessionHasErrors(['name', 'email', 'status']);
    }

    public function test_admin_can_delete_a_client(): void
    {
        $client = Client::create([
            'name' => 'Delete Me',
            'email' => 'delete@example.com',
            'status' => 'active',
        ]);

        $this->actingAs($this->superAdmin())
            ->delete("/admin/clients/{$client->id}")
            ->assertRedirect('/admin/clients');

        $this->assertSoftDeleted('clients', ['id' => $client->id]);
    }

    public function test_editor_cannot_access_clients(): void
    {
        $editor = User::where('email', 'editor@nexora.test')->firstOrFail();

        $this->actingAs($editor)->get('/admin/clients')->assertForbidden();
        $this->actingAs($editor)->get('/admin/clients/create')->assertForbidden();
    }
}
