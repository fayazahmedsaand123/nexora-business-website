<?php

namespace Tests\Feature;

use App\Models\ContactEnquiry;
use App\Models\NewsletterSubscriber;
use App\Models\QuoteRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AjaxFormTest extends TestCase
{
    use RefreshDatabase;

    public function test_contact_form_accepts_ajax_json_submission(): void
    {
        $response = $this->postJson('/contact', [
            'name' => 'AJAX Visitor',
            'email' => 'ajax@example.test',
            'phone' => '555-0100',
            'subject' => 'AJAX enquiry',
            'message' => 'Submitted without reloading the page.',
        ]);

        $response->assertCreated()
            ->assertJson([
                'success' => true,
                'message' => 'Thank you for your message. Our team will get back to you shortly.',
            ]);

        $this->assertDatabaseHas('contact_enquiries', [
            'email' => 'ajax@example.test',
            'subject' => 'AJAX enquiry',
            'status' => 'new',
        ]);
    }

    public function test_contact_form_needs_valid_data_for_ajax_requests(): void
    {
        $this->postJson('/contact', [
            'name' => '',
            'email' => 'not-an-email',
            'subject' => '',
            'message' => '',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'email', 'subject', 'message']);

        $this->assertSame(0, ContactEnquiry::where('email', 'not-an-email')->count());
    }

    public function test_newsletter_accepts_ajax_subscription_and_reports_duplicates(): void
    {
        $this->postJson('/newsletter', ['email' => 'ajax-sub@example.test'])
            ->assertCreated()
            ->assertJson([
                'success' => true,
                'subscribed' => true,
                'message' => 'Thank you for subscribing to our newsletter!',
            ]);

        $this->assertDatabaseHas('newsletter_subscribers', ['email' => 'ajax-sub@example.test', 'is_active' => true]);

        $this->postJson('/newsletter', ['email' => 'ajax-sub@example.test'])
            ->assertOk()
            ->assertJson([
                'success' => true,
                'message' => 'You are already subscribed to our newsletter.',
            ]);

        $inactive = NewsletterSubscriber::factory()->create([
            'email' => 'returning@example.test',
            'is_active' => false,
            'unsubscribed_at' => now(),
        ]);

        $this->postJson('/newsletter', ['email' => $inactive->email])
            ->assertOk()
            ->assertJson([
                'success' => true,
                'message' => 'Welcome back! Your subscription has been reactivated.',
            ]);

        $this->assertTrue($inactive->fresh()->is_active);
    }

    public function test_newsletter_ajax_validation_returns_json_errors(): void
    {
        $this->postJson('/newsletter', ['email' => 'invalid-email'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('email');
    }

    public function test_quote_request_accepts_ajax_submission_with_attachment(): void
    {
        Storage::fake('local');

        $response = $this->postJson('/quote', [
            'name' => 'AJAX Client',
            'company_name' => 'AJAX Co',
            'email' => 'ajax-quote@example.test',
            'phone' => '+1 555 0100',
            'service_required' => 'Consulting',
            'budget' => '$5,000 - $10,000',
            'details' => 'We need a quick proposal.',
            'attachment' => UploadedFile::fake()->create('brief.pdf', 200, 'application/pdf'),
        ]);

        $response->assertCreated()
            ->assertJson([
                'success' => true,
                'message' => 'Thank you! Your quote request has been received. We will respond shortly.',
            ]);

        $quote = QuoteRequest::where('email', 'ajax-quote@example.test')->firstOrFail();

        $this->assertSame('new', $quote->status);
        $this->assertNotNull($quote->attachment);
        Storage::disk('local')->assertExists($quote->attachment);
    }

    public function test_quote_ajax_validation_returns_json_errors(): void
    {
        $this->postJson('/quote', [
            'name' => '',
            'email' => 'bad',
            'phone' => '',
            'attachment' => UploadedFile::fake()->create('script.exe', 10, 'application/x-msdownload'),
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'email', 'phone', 'attachment']);
    }
}
