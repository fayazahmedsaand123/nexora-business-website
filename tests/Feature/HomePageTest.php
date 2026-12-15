<?php

namespace Tests\Feature;

use Tests\TestCase;

class HomePageTest extends TestCase
{
    public function test_home_page_renders_inertia_response(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
        $response->assertSee('data-page', false);
        $response->assertSee('"component":"Welcome"', false);
        $response->assertSee('Nexora Business', false);
    }
}
