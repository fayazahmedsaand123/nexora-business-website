<?php

namespace Tests\Feature;

use App\Models\QuoteRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class QuoteRequestManagementTest extends TestCase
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

    protected function makeQuote(array $overrides = []): QuoteRequest
    {
        return QuoteRequest::create([
            'name' => 'Sarah Mitchell',
            'company_name' => 'Brightline Corp',
            'email' => 'sarah@brightline.test',
            'phone' => '+1 555 0199',
            'service_required' => 'Digital Marketing',
            'budget' => '$10,000 - $25,000',
            'details' => 'Looking for a full digital marketing campaign for Q3.',
            'status' => 'new',
            'ip_address' => '127.0.0.1',
            ...$overrides,
        ]);
    }

    public function test_guests_are_redirected_to_login(): void
    {
        $this->get('/admin/quotes')->assertRedirect('/login');
    }

    public function test_user_without_permission_is_forbidden(): void
    {
        $user = User::factory()->create(['is_active' => true]);

        $this->actingAs($user)->get('/admin/quotes')->assertForbidden();
    }

    public function test_admin_can_view_quotes_index_with_filters(): void
    {
        $this->makeQuote();
        $this->makeQuote(['name' => 'Other Client', 'status' => 'closed']);

        $this->actingAs($this->superAdmin())
            ->get('/admin/quotes?status=new&q=Brightline')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Quotes/Index')
                ->has('quotes.data', 1)
                ->where('quotes.data.0.name', 'Sarah Mitchell')
                ->where('filters.status', 'new')
                ->where('filters.q', 'Brightline')
                ->has('counts')
                ->has('can')
            );
    }

    public function test_admin_can_view_a_quote_request(): void
    {
        $quote = $this->makeQuote();

        $this->actingAs($this->superAdmin())
            ->get("/admin/quotes/{$quote->id}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Quotes/Show')
                ->where('quote.id', $quote->id)
                ->where('quote.service_required', 'Digital Marketing')
                ->where('quote.has_attachment', false)
            );
    }

    public function test_admin_can_download_quote_attachment(): void
    {
        Storage::fake('local');
        $file = UploadedFile::fake()->create('brief.pdf', 200, 'application/pdf');
        $path = $file->store('quotes', 'local');
        $quote = $this->makeQuote(['attachment' => $path]);

        $response = $this->actingAs($this->superAdmin())
            ->get("/admin/quotes/{$quote->id}/attachment");

        $response->assertOk();
        $response->assertDownload(basename($path));
    }

    public function test_admin_can_update_quote_status(): void
    {
        $quote = $this->makeQuote();

        $this->actingAs($this->superAdmin())
            ->from("/admin/quotes/{$quote->id}")
            ->patch("/admin/quotes/{$quote->id}/status", ['status' => 'quoted'])
            ->assertRedirect("/admin/quotes/{$quote->id}")
            ->assertSessionHasNoErrors();

        $this->assertSame('quoted', $quote->fresh()->status);
    }

    public function test_quote_status_validation_rejects_invalid_value(): void
    {
        $quote = $this->makeQuote();

        $this->actingAs($this->superAdmin())
            ->patch("/admin/quotes/{$quote->id}/status", ['status' => 'invalid'])
            ->assertSessionHasErrors('status');

        $this->assertSame('new', $quote->fresh()->status);
    }

    public function test_admin_can_delete_a_quote_request(): void
    {
        Storage::fake('local');
        $path = UploadedFile::fake()->create('brief.pdf', 100, 'application/pdf')->store('quotes', 'local');
        $quote = $this->makeQuote(['attachment' => $path]);

        $this->actingAs($this->superAdmin())
            ->delete("/admin/quotes/{$quote->id}")
            ->assertRedirect('/admin/quotes');

        $this->assertSoftDeleted('quote_requests', ['id' => $quote->id]);
        Storage::disk('local')->assertMissing($path);
    }

    public function test_manager_can_view_and_update_but_not_delete(): void
    {
        $quote = $this->makeQuote();
        $manager = User::where('email', 'manager@nexora.test')->firstOrFail();

        $this->actingAs($manager)->get('/admin/quotes')->assertOk();
        $this->actingAs($manager)
            ->patch("/admin/quotes/{$quote->id}/status", ['status' => 'in_progress'])
            ->assertRedirect();
        $this->actingAs($manager)->delete("/admin/quotes/{$quote->id}")->assertForbidden();
    }
}
