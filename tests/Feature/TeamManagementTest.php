<?php

namespace Tests\Feature;

use App\Models\TeamMember;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TeamManagementTest extends TestCase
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
        $this->get('/admin/team')->assertRedirect('/login');
    }

    public function test_user_without_permission_is_forbidden(): void
    {
        $user = User::factory()->create(['is_active' => true]);

        $this->actingAs($user)->get('/admin/team')->assertForbidden();
    }

    public function test_admin_can_view_team_index(): void
    {
        $this->actingAs($this->superAdmin())
            ->get('/admin/team')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Team/Index')
                ->has('members.data')
                ->has('can')
            );
    }

    public function test_admin_can_add_a_team_member(): void
    {
        $this->actingAs($this->superAdmin())
            ->post('/admin/team', [
                'name' => 'Jordan Lee',
                'designation' => 'Senior Consultant',
                'biography' => 'Experienced consultant.',
                'email' => 'jordan@nexora.test',
                'status' => 'active',
                'display_order' => 5,
            ])
            ->assertRedirect('/admin/team')
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('team_members', [
            'name' => 'Jordan Lee',
            'status' => 'active',
        ]);
    }

    public function test_admin_can_update_a_team_member(): void
    {
        $member = TeamMember::firstOrFail();

        $this->actingAs($this->superAdmin())
            ->put("/admin/team/{$member->id}", [
                'name' => 'Updated Name',
                'designation' => 'Director',
                'status' => 'inactive',
                'display_order' => 2,
            ])
            ->assertRedirect('/admin/team')
            ->assertSessionHasNoErrors();

        $member->refresh();

        $this->assertSame('Updated Name', $member->name);
        $this->assertSame('inactive', $member->status);
    }

    public function test_admin_can_delete_a_team_member(): void
    {
        $member = TeamMember::firstOrFail();

        $this->actingAs($this->superAdmin())
            ->delete("/admin/team/{$member->id}")
            ->assertRedirect('/admin/team');

        $this->assertSoftDeleted('team_members', ['id' => $member->id]);
    }

    public function test_team_member_validation_rejects_invalid_input(): void
    {
        $this->actingAs($this->superAdmin())
            ->post('/admin/team', [
                'name' => '',
                'email' => 'not-an-email',
                'linkedin' => 'not-a-url',
                'status' => 'unknown',
            ])
            ->assertSessionHasErrors(['name', 'email', 'linkedin', 'status']);
    }
}
