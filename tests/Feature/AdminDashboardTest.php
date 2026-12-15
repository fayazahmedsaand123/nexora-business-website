<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_dashboard_exposes_analytics_props(): void
    {
        $admin = User::where('email', 'superadmin@nexora.test')->firstOrFail();

        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Dashboard')
                ->has('stats')
                ->has('activity', 6)
                ->has('projectStats', 4)
                ->has('serviceStats', 2)
                ->has('recentEnquiries')
                ->has('recentQuotes')
                ->has('recentPosts')
                ->has('recentSubscribers')
                ->has('latestProjects')
                ->where('stats.newEnquiries', fn ($value) => is_int($value))
                ->where('stats.pendingEnquiries', fn ($value) => is_int($value))
                ->where('stats.pendingQuotes', fn ($value) => is_int($value))
                ->where('stats.totalPosts', fn ($value) => is_int($value))
                ->where('stats.activeServices', fn ($value) => is_int($value))
            );
    }

    public function test_unbuilt_admin_modules_render_placeholder(): void
    {
        $admin = User::where('email', 'superadmin@nexora.test')->firstOrFail();

        $this->actingAs($admin)
            ->get('/admin/settings')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/ComingSoon')
                ->where('module', 'Settings')
            );
    }
}
