<?php

namespace Tests\Feature;

use App\Models\Service;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HomePageTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_page_renders_inertia_response(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
        $response->assertSee('data-page', false);
        $response->assertSee('"component":"Home"', false);
        $response->assertSee('Nexora Business', false);
    }

    public function test_home_page_displays_active_services_from_database(): void
    {
        Service::factory()->create([
            'name' => 'Strategy Consulting',
            'status' => 'active',
        ]);

        $this->get('/')
            ->assertOk()
            ->assertSee('Strategy Consulting', false);
    }
}
