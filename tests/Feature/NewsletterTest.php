<?php

namespace Tests\Feature;

use App\Models\NewsletterSubscriber;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NewsletterTest extends TestCase
{
    use RefreshDatabase;

    public function test_visitors_can_subscribe_with_a_valid_email(): void
    {
        $this->from('/')->post('/newsletter', ['email' => 'new-subscriber@example.test'])
            ->assertRedirect('/')
            ->assertSessionHas('success');

        $this->assertDatabaseHas('newsletter_subscribers', [
            'email' => 'new-subscriber@example.test',
            'is_active' => true,
        ]);
    }

    public function test_duplicate_subscriptions_are_prevented(): void
    {
        NewsletterSubscriber::factory()->create(['email' => 'dup@example.test']);

        $this->from('/')->post('/newsletter', ['email' => 'dup@example.test']);

        $this->assertSame(1, NewsletterSubscriber::where('email', 'dup@example.test')->count());
    }

    public function test_invalid_email_is_rejected(): void
    {
        $this->from('/')->post('/newsletter', ['email' => 'not-an-email'])
            ->assertSessionHasErrors('email');
    }
}
