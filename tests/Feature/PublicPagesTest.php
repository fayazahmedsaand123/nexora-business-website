<?php

namespace Tests\Feature;

use App\Models\BlogPost;
use App\Models\Project;
use App\Models\QuoteRequest;
use App\Models\Service;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicPagesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_main_public_pages_render_successfully(): void
    {
        $routes = [
            '/', '/about', '/services', '/projects', '/team',
            '/testimonials', '/blog', '/contact', '/quote',
            '/privacy-policy', '/terms',
        ];

        foreach ($routes as $route) {
            $this->get($route)->assertOk();
        }
    }

    public function test_service_detail_page_renders(): void
    {
        $service = Service::active()->firstOrFail();

        $this->get(route('services.show', $service))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('ServiceDetail')->has('service'));
    }

    public function test_project_detail_page_renders(): void
    {
        $project = Project::firstOrFail();

        $this->get(route('projects.show', $project))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('ProjectDetail')->has('project'));
    }

    public function test_blog_detail_page_renders_and_increments_views(): void
    {
        $post = BlogPost::published()->firstOrFail();
        $originalViews = $post->views;

        $this->get(route('blog.show', $post))->assertOk();

        $this->assertSame($originalViews + 1, $post->fresh()->views);
    }

    public function test_project_filter_by_category(): void
    {
        $project = Project::with('category')->whereNotNull('project_category_id')->firstOrFail();

        $this->get('/projects?category='.$project->category->slug)->assertOk();
    }

    public function test_quote_request_can_be_submitted(): void
    {
        $response = $this->post('/quote', [
            'name' => 'Jane Client',
            'email' => 'jane@example.com',
            'phone' => '+1 555 000 1234',
            'service_required' => 'Consulting',
            'budget' => '$10,000 – $25,000',
            'details' => 'We need help with a transformation programme.',
        ]);

        $response->assertRedirect()->assertSessionHasNoErrors();

        $this->assertDatabaseHas('quote_requests', [
            'email' => 'jane@example.com',
            'status' => 'new',
        ]);

        $this->assertSame(1, QuoteRequest::where('email', 'jane@example.com')->count());
    }

    public function test_quote_request_validation_rejects_invalid_input(): void
    {
        $this->post('/quote', [])->assertSessionHasErrors(['name', 'email', 'phone']);
    }

    public function test_unpublished_blog_post_returns_not_found(): void
    {
        $post = BlogPost::where('status', 'draft')->first()
            ?? BlogPost::create([
                'title' => 'Draft Post',
                'slug' => 'draft-post',
                'status' => 'draft',
            ]);

        $this->get(route('blog.show', $post))->assertNotFound();
    }
}
