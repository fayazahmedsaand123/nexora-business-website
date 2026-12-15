<?php

namespace Tests\Feature;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\NewsletterSubscriber;
use App\Models\Project;
use App\Models\ProjectCategory;
use App\Models\Service;
use App\Models\ServiceFeature;
use App\Models\Testimonial;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DatabaseRelationshipsTest extends TestCase
{
    use RefreshDatabase;

    public function test_service_has_many_features(): void
    {
        $service = Service::factory()->create();
        ServiceFeature::factory()->count(3)->create(['service_id' => $service->id]);

        $this->assertCount(3, $service->fresh()->features);
    }

    public function test_project_belongs_to_category(): void
    {
        $category = ProjectCategory::factory()->create();
        $project = Project::factory()->create(['project_category_id' => $category->id]);

        $this->assertTrue($project->category->is($category));
    }

    public function test_blog_post_relationships(): void
    {
        $category = BlogCategory::factory()->create();
        $author = User::factory()->create();
        $post = BlogPost::factory()->create([
            'blog_category_id' => $category->id,
            'user_id' => $author->id,
        ]);

        $this->assertTrue($post->category->is($category));
        $this->assertTrue($post->author->is($author));
    }

    public function test_testimonial_approved_scope(): void
    {
        Testimonial::factory()->create(['is_approved' => true]);
        Testimonial::factory()->create(['is_approved' => false]);

        $this->assertSame(1, Testimonial::approved()->count());
    }

    public function test_newsletter_subscriber_generates_token(): void
    {
        $subscriber = NewsletterSubscriber::create(['email' => 'subscriber@example.test']);

        $this->assertNotEmpty($subscriber->token);
        $this->assertTrue($subscriber->is_active);
    }

    public function test_roles_and_permissions_are_seeded(): void
    {
        $this->seed(RolePermissionSeeder::class);

        $superAdmin = User::where('email', 'superadmin@nexora.test')->firstOrFail();

        $this->assertTrue($superAdmin->hasRole('Super Admin'));
        $this->assertTrue($superAdmin->hasPermissionTo('pages.view'));
        $this->assertTrue($superAdmin->hasPermissionTo('users.delete'));
    }

    public function test_editor_role_has_limited_permissions(): void
    {
        $this->seed(RolePermissionSeeder::class);

        $editor = User::where('email', 'editor@nexora.test')->firstOrFail();

        $this->assertTrue($editor->hasRole('Editor'));
        $this->assertTrue($editor->hasPermissionTo('blog.create'));
        $this->assertFalse($editor->hasPermissionTo('users.delete'));
    }
}
