<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ContactEnquiryTest extends TestCase
{
    use RefreshDatabase;

    public function test_visitors_can_submit_a_contact_enquiry(): void
    {
        $this->from('/')->post('/contact', [
            'name' => 'Jane Client',
            'email' => 'jane@example.com',
            'phone' => '555-0100',
            'subject' => 'Consulting enquiry',
            'message' => 'I would like to discuss a new project.',
        ])->assertRedirect('/')->assertSessionHas('success');

        $this->assertDatabaseHas('contact_enquiries', [
            'email' => 'jane@example.com',
            'subject' => 'Consulting enquiry',
            'status' => 'new',
        ]);
    }

    public function test_contact_form_requires_valid_fields(): void
    {
        $this->from('/')->post('/contact', [
            'name' => '',
            'email' => 'invalid',
            'message' => '',
        ])->assertSessionHasErrors(['name', 'email', 'subject', 'message']);
    }
}
