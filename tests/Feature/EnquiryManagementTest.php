<?php

namespace Tests\Feature;

use App\Models\ContactEnquiry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EnquiryManagementTest extends TestCase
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

    protected function makeEnquiry(array $overrides = []): ContactEnquiry
    {
        return ContactEnquiry::create([
            'name' => 'John Carter',
            'email' => 'john@example.com',
            'phone' => '+1 555 0100',
            'subject' => 'Website redesign inquiry',
            'message' => 'We would like to discuss a website redesign project.',
            'status' => 'new',
            'ip_address' => '127.0.0.1',
            ...$overrides,
        ]);
    }

    public function test_guests_are_redirected_to_login(): void
    {
        $this->get('/admin/enquiries')->assertRedirect('/login');
    }

    public function test_user_without_permission_is_forbidden(): void
    {
        $user = User::factory()->create(['is_active' => true]);

        $this->actingAs($user)->get('/admin/enquiries')->assertForbidden();
    }

    public function test_admin_can_view_enquiries_index_with_filters(): void
    {
        $this->makeEnquiry();
        $this->makeEnquiry(['name' => 'Other Person', 'status' => 'closed']);

        $this->actingAs($this->superAdmin())
            ->get('/admin/enquiries?status=new&q=John')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Enquiries/Index')
                ->has('enquiries.data', 1)
                ->where('enquiries.data.0.name', 'John Carter')
                ->where('filters.status', 'new')
                ->where('filters.q', 'John')
                ->has('counts')
                ->has('can')
            );
    }

    public function test_admin_can_view_an_enquiry(): void
    {
        $enquiry = $this->makeEnquiry();

        $this->actingAs($this->superAdmin())
            ->get("/admin/enquiries/{$enquiry->id}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Enquiries/Show')
                ->where('enquiry.id', $enquiry->id)
                ->where('enquiry.subject', 'Website redesign inquiry')
            );
    }

    public function test_admin_can_update_enquiry_status(): void
    {
        $enquiry = $this->makeEnquiry();

        $this->actingAs($this->superAdmin())
            ->from("/admin/enquiries/{$enquiry->id}")
            ->patch("/admin/enquiries/{$enquiry->id}/status", ['status' => 'replied'])
            ->assertRedirect("/admin/enquiries/{$enquiry->id}")
            ->assertSessionHasNoErrors();

        $this->assertSame('replied', $enquiry->fresh()->status);
    }

    public function test_enquiry_status_validation_rejects_invalid_value(): void
    {
        $enquiry = $this->makeEnquiry();

        $this->actingAs($this->superAdmin())
            ->patch("/admin/enquiries/{$enquiry->id}/status", ['status' => 'invalid'])
            ->assertSessionHasErrors('status');

        $this->assertSame('new', $enquiry->fresh()->status);
    }

    public function test_admin_can_delete_an_enquiry(): void
    {
        $enquiry = $this->makeEnquiry();

        $this->actingAs($this->superAdmin())
            ->delete("/admin/enquiries/{$enquiry->id}")
            ->assertRedirect('/admin/enquiries');

        $this->assertSoftDeleted('contact_enquiries', ['id' => $enquiry->id]);
    }

    public function test_manager_can_view_and_update_but_not_delete(): void
    {
        $enquiry = $this->makeEnquiry();
        $manager = User::where('email', 'manager@nexora.test')->firstOrFail();

        $this->actingAs($manager)->get('/admin/enquiries')->assertOk();
        $this->actingAs($manager)
            ->patch("/admin/enquiries/{$enquiry->id}/status", ['status' => 'in_progress'])
            ->assertRedirect();
        $this->actingAs($manager)->delete("/admin/enquiries/{$enquiry->id}")->assertForbidden();
    }
}
