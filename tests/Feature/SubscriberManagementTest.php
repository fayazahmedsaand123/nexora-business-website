<?php

namespace Tests\Feature;

use App\Models\NewsletterSubscriber;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SubscriberManagementTest extends TestCase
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

    protected function makeSubscriber(array $overrides = []): NewsletterSubscriber
    {
        return NewsletterSubscriber::create([
            'email' => 'subscriber-'.uniqid().'@example.com',
            'name' => 'Test Subscriber',
            ...$overrides,
        ]);
    }

    public function test_guests_are_redirected_to_login(): void
    {
        $this->get('/admin/subscribers')->assertRedirect('/login');
    }

    public function test_user_without_permission_is_forbidden(): void
    {
        $user = User::factory()->create(['is_active' => true]);

        $this->actingAs($user)->get('/admin/subscribers')->assertForbidden();
    }

    public function test_admin_can_view_subscribers_index_with_filters(): void
    {
        $subscriber = $this->makeSubscriber([
            'email' => 'filter-target@example.com',
            'name' => 'Filter Target',
            'is_active' => true,
        ]);
        $this->makeSubscriber(['email' => 'inactive-target@example.com', 'is_active' => false, 'unsubscribed_at' => now()]);

        $this->actingAs($this->superAdmin())
            ->get('/admin/subscribers?status=active&q=filter-target')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Subscribers/Index')
                ->has('subscribers.data', 1)
                ->where('subscribers.data.0.email', 'filter-target@example.com')
                ->where('filters.status', 'active')
                ->has('counts')
                ->has('can')
            );
    }

    public function test_admin_can_toggle_subscriber_status(): void
    {
        $subscriber = $this->makeSubscriber(['is_active' => true]);

        $this->actingAs($this->superAdmin())
            ->from('/admin/subscribers')
            ->patch("/admin/subscribers/{$subscriber->id}/toggle")
            ->assertRedirect('/admin/subscribers');

        $subscriber->refresh();
        $this->assertFalse($subscriber->is_active);
        $this->assertNotNull($subscriber->unsubscribed_at);

        $this->actingAs($this->superAdmin())
            ->patch("/admin/subscribers/{$subscriber->id}/toggle")
            ->assertRedirect();

        $subscriber->refresh();
        $this->assertTrue($subscriber->is_active);
        $this->assertNull($subscriber->unsubscribed_at);
    }

    public function test_admin_can_remove_a_subscriber(): void
    {
        $subscriber = $this->makeSubscriber();

        $this->actingAs($this->superAdmin())
            ->delete("/admin/subscribers/{$subscriber->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('newsletter_subscribers', ['id' => $subscriber->id]);
    }

    public function test_admin_can_export_subscribers_csv(): void
    {
        $this->makeSubscriber(['email' => 'export-target@example.com', 'name' => 'Export Target']);

        $response = $this->actingAs($this->superAdmin())
            ->get('/admin/subscribers/export');

        $response->assertOk();
        $response->assertDownload('newsletter-subscribers-'.now()->format('Y-m-d').'.csv');
    }

    public function test_manager_can_view_but_not_modify_subscribers(): void
    {
        $subscriber = $this->makeSubscriber();
        $manager = User::where('email', 'manager@nexora.test')->firstOrFail();

        $this->actingAs($manager)->get('/admin/subscribers')->assertOk();
        $this->actingAs($manager)->patch("/admin/subscribers/{$subscriber->id}/toggle")->assertForbidden();
        $this->actingAs($manager)->delete("/admin/subscribers/{$subscriber->id}")->assertForbidden();
    }
}
