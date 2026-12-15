<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\ProjectCategory;
use App\Models\ProjectImage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProjectManagementTest extends TestCase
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
        $this->get('/admin/projects')->assertRedirect('/login');
    }

    public function test_admin_without_permission_is_forbidden(): void
    {
        $user = User::factory()->create(['is_active' => true]);

        $this->actingAs($user)->get('/admin/projects')->assertForbidden();
    }

    public function test_admin_can_view_projects_index(): void
    {
        $this->actingAs($this->superAdmin())
            ->get('/admin/projects')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Projects/Index')
                ->has('projects.data')
                ->has('categories')
                ->has('can')
            );
    }

    public function test_admin_can_create_a_project(): void
    {
        $category = ProjectCategory::firstOrFail();

        $this->actingAs($this->superAdmin())
            ->post('/admin/projects', [
                'title' => 'Cloud Migration Programme',
                'slug' => 'cloud-migration-programme',
                'project_category_id' => $category->id,
                'client_name' => 'Acme Corporation',
                'description' => 'A full migration to cloud infrastructure.',
                'start_date' => '2026-01-01',
                'completion_date' => '2026-06-30',
                'project_url' => 'https://example.com/case-study',
                'status' => 'completed',
                'is_featured' => 1,
                'display_order' => 4,
            ])
            ->assertRedirect('/admin/projects')
            ->assertSessionHasNoErrors();

        $project = Project::where('slug', 'cloud-migration-programme')->firstOrFail();

        $this->assertSame('Cloud Migration Programme', $project->title);
        $this->assertSame($category->id, $project->project_category_id);
        $this->assertTrue($project->is_featured);
        $this->assertSame('completed', $project->status);
    }

    public function test_admin_can_update_a_project(): void
    {
        $project = Project::firstOrFail();

        $this->actingAs($this->superAdmin())
            ->put("/admin/projects/{$project->slug}", [
                'title' => 'Renamed Project',
                'slug' => $project->slug,
                'status' => 'on_hold',
                'display_order' => 9,
            ])
            ->assertRedirect('/admin/projects')
            ->assertSessionHasNoErrors();

        $project->refresh();

        $this->assertSame('Renamed Project', $project->title);
        $this->assertSame('on_hold', $project->status);
        $this->assertFalse($project->is_featured);
    }

    public function test_admin_can_delete_a_project_with_gallery_images(): void
    {
        $project = Project::firstOrFail();
        $image = ProjectImage::factory()->create(['project_id' => $project->id]);

        $this->actingAs($this->superAdmin())
            ->delete("/admin/projects/{$project->slug}")
            ->assertRedirect('/admin/projects');

        $this->assertSoftDeleted('projects', ['id' => $project->id]);
        $this->assertDatabaseMissing('project_images', ['id' => $image->id]);
    }

    public function test_project_validation_rejects_invalid_input(): void
    {
        $this->actingAs($this->superAdmin())
            ->post('/admin/projects', [
                'title' => '',
                'slug' => '',
                'status' => 'unknown',
                'project_url' => 'not-a-url',
                'start_date' => '2026-06-01',
                'completion_date' => '2026-01-01',
            ])
            ->assertSessionHasErrors([
                'title',
                'slug',
                'status',
                'project_url',
                'completion_date',
            ]);
    }

    public function test_project_slug_must_be_unique(): void
    {
        $project = Project::firstOrFail();

        $this->actingAs($this->superAdmin())
            ->post('/admin/projects', [
                'title' => 'Duplicate',
                'slug' => $project->slug,
                'status' => 'completed',
            ])
            ->assertSessionHasErrors(['slug']);
    }
}
