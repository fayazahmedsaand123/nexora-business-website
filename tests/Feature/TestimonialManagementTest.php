<?php

namespace Tests\Feature;

use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TestimonialManagementTest extends TestCase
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
        $this->get('/admin/testimonials')->assertRedirect('/login');
    }

    public function test_user_without_permission_is_forbidden(): void
    {
        $user = User::factory()->create(['is_active' => true]);

        $this->actingAs($user)->get('/admin/testimonials')->assertForbidden();
    }

    public function test_admin_can_view_testimonials_index(): void
    {
        $this->actingAs($this->superAdmin())
            ->get('/admin/testimonials')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Testimonials/Index')
                ->has('testimonials.data')
                ->has('can')
            );
    }

    public function test_admin_can_create_a_testimonial(): void
    {
        $this->actingAs($this->superAdmin())
            ->post('/admin/testimonials', [
                'name' => 'Emily Stone',
                'designation' => 'CEO',
                'company' => 'Northwind Ltd',
                'rating' => 5,
                'review' => 'Outstanding service and clear communication.',
                'is_approved' => 1,
                'display_order' => 3,
            ])
            ->assertRedirect('/admin/testimonials')
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('testimonials', [
            'name' => 'Emily Stone',
            'is_approved' => true,
            'rating' => 5,
        ]);
    }

    public function test_admin_can_update_a_testimonial(): void
    {
        $testimonial = Testimonial::firstOrFail();

        $this->actingAs($this->superAdmin())
            ->put("/admin/testimonials/{$testimonial->id}", [
                'name' => 'Emily Stone',
                'rating' => 4,
                'review' => 'Updated review text.',
                'is_approved' => 0,
                'display_order' => 7,
            ])
            ->assertRedirect('/admin/testimonials')
            ->assertSessionHasNoErrors();

        $testimonial->refresh();

        $this->assertSame(4, $testimonial->rating);
        $this->assertFalse($testimonial->is_approved);
    }

    public function test_admin_can_toggle_testimonial_approval(): void
    {
        $testimonial = Testimonial::firstOrFail();
        $testimonial->update(['is_approved' => false]);

        $this->actingAs($this->superAdmin())
            ->patch("/admin/testimonials/{$testimonial->id}/toggle")
            ->assertRedirect();

        $this->assertTrue($testimonial->fresh()->is_approved);
    }

    public function test_admin_can_delete_a_testimonial(): void
    {
        $testimonial = Testimonial::firstOrFail();

        $this->actingAs($this->superAdmin())
            ->delete("/admin/testimonials/{$testimonial->id}")
            ->assertRedirect('/admin/testimonials');

        $this->assertSoftDeleted('testimonials', ['id' => $testimonial->id]);
    }

    public function test_testimonial_validation_rejects_invalid_input(): void
    {
        $this->actingAs($this->superAdmin())
            ->post('/admin/testimonials', [
                'name' => '',
                'rating' => 9,
                'review' => '',
            ])
            ->assertSessionHasErrors(['name', 'rating', 'review']);
    }
}
