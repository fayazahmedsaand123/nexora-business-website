<?php

namespace Database\Seeders;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\Client;
use App\Models\ContactEnquiry;
use App\Models\NewsletterSubscriber;
use App\Models\Project;
use App\Models\ProjectCategory;
use App\Models\QuoteRequest;
use App\Models\Service;
use App\Models\TeamMember;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DemoContentSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('email', 'admin@nexora.test')->first()
            ?? User::where('email', 'superadmin@nexora.test')->first();

        $this->seedServices();
        $this->seedProjects();
        $this->seedTeam();
        $this->seedTestimonials();
        $this->seedBlog($admin);
        $this->seedClients();
        $this->seedLeads();
    }

    protected function seedServices(): void
    {
        $services = [
            ['Business Consulting', 'briefcase', 'Strategic guidance that aligns operations, people and technology with measurable business outcomes.'],
            ['Technology Solutions', 'code', 'Custom software, platforms and integrations engineered for reliability and scale.'],
            ['Digital Transformation', 'trending-up', 'Modernise legacy processes with cloud, automation and data-driven workflows.'],
            ['Cloud & Infrastructure', 'server', 'Secure, resilient cloud architecture and managed infrastructure services.'],
            ['Data & Analytics', 'bar-chart', 'Turn raw business data into clear dashboards and confident decisions.'],
            ['Managed IT Support', 'shield-check', 'Proactive support and monitoring that keeps your business running without interruption.'],
        ];

        $features = [
            'Dedicated account specialist',
            'Transparent monthly reporting',
            'Enterprise-grade security',
            'Scalable engagement models',
        ];

        foreach ($services as $index => [$name, $icon, $short]) {
            $service = Service::firstOrCreate(
                ['slug' => Str::slug($name)],
                [
                    'name' => $name,
                    'icon' => $icon,
                    'short_description' => $short,
                    'full_description' => $short.' Our team works alongside yours to deliver outcomes that are measurable, sustainable and aligned with your long-term goals.',
                    'status' => 'active',
                    'display_order' => $index,
                ],
            );

            foreach ($features as $fIndex => $feature) {
                $service->features()->firstOrCreate(
                    ['feature' => $feature],
                    ['display_order' => $fIndex],
                );
            }
        }
    }

    protected function seedProjects(): void
    {
        $categories = ['Web Platforms', 'Cloud & Infrastructure', 'Business Consulting', 'Digital Transformation'];

        foreach ($categories as $name) {
            ProjectCategory::firstOrCreate(
                ['slug' => Str::slug($name)],
                ['name' => $name, 'description' => "Projects delivered under the {$name} practice."],
            );
        }

        if (Project::count() > 0) {
            return;
        }

        for ($i = 1; $i <= 8; $i++) {
            $category = ProjectCategory::inRandomOrder()->first();
            $start = now()->subMonths(rand(4, 20));
            Project::create([
                'project_category_id' => $category->id,
                'title' => 'Client Transformation Project '.$i,
                'slug' => 'client-transformation-project-'.$i,
                'client_name' => 'Client Organisation '.$i,
                'description' => 'A professional engagement delivering measurable improvements across strategy, technology and operations for client organisation '.$i.'.',
                'start_date' => $start,
                'completion_date' => $start->copy()->addMonths(rand(2, 6)),
                'project_url' => null,
                'status' => $i % 4 === 0 ? 'in_progress' : 'completed',
                'is_featured' => $i <= 4,
                'display_order' => $i,
            ]);
        }
    }

    protected function seedTeam(): void
    {
        if (TeamMember::count() > 0) {
            return;
        }

        $members = [
            ['Sarah Mitchell', 'Managing Director'],
            ['David Chen', 'Head of Technology'],
            ['Amara Okafor', 'Lead Business Consultant'],
            ['James Rodriguez', 'Cloud Solutions Architect'],
            ['Priya Sharma', 'Data & Analytics Lead'],
            ['Michael Thompson', 'Client Success Manager'],
        ];

        foreach ($members as $index => [$name, $designation]) {
            TeamMember::create([
                'name' => $name,
                'designation' => $designation,
                'biography' => "{$name} brings deep expertise to {$designation} at Nexora Business, helping clients achieve lasting results.",
                'email' => Str::slug($name, '.').'@nexora.test',
                'display_order' => $index,
                'status' => 'active',
            ]);
        }
    }

    protected function seedTestimonials(): void
    {
        if (Testimonial::count() > 0) {
            return;
        }

        $reviews = [
            ['Olivia Bennett', 'Operations Director', 'Meridian Group', 5, 'Nexora transformed how we operate. Their team delivered ahead of schedule and the results speak for themselves.'],
            ['Liam Carter', 'CEO', 'Vertex Holdings', 5, 'Professional, responsive and genuinely strategic. A trusted partner for our growth.'],
            ['Emma Wilson', 'Head of IT', 'Northwind Ltd', 4, 'The cloud migration was seamless and our team was fully supported throughout.'],
            ['Noah Davis', 'Founder', 'BrightPath', 5, 'Clear communication and measurable outcomes. Highly recommended.'],
            ['Sophia Martin', 'Finance Lead', 'Cobalt Partners', 4, 'Reliable delivery and excellent reporting. They made a complex project feel simple.'],
            ['Ethan Moore', 'Product Manager', 'Lumen Digital', 5, 'Their technical depth and business understanding are a rare combination.'],
        ];

        foreach ($reviews as $index => [$name, $designation, $company, $rating, $review]) {
            Testimonial::create([
                'name' => $name,
                'designation' => $designation,
                'company' => $company,
                'rating' => $rating,
                'review' => $review,
                'is_approved' => true,
                'display_order' => $index,
            ]);
        }
    }

    protected function seedBlog(?User $admin): void
    {
        if (BlogCategory::count() === 0) {
            foreach (['Business Strategy', 'Technology', 'Company News'] as $name) {
                BlogCategory::firstOrCreate(
                    ['slug' => Str::slug($name)],
                    ['name' => $name, 'description' => "Insights related to {$name}."],
                );
            }
        }

        if (BlogPost::count() > 0) {
            return;
        }

        $titles = [
            'How Modern Businesses Build Resilient Operations',
            'The Role of Data in Smarter Decision Making',
            'Five Signs Your Business Needs a Technology Partner',
            'Cloud Migration: A Practical Guide for Growing Teams',
            'Aligning Strategy with Digital Transformation',
            'Why Client Success Starts with Clear Communication',
        ];

        foreach ($titles as $index => $title) {
            BlogPost::create([
                'blog_category_id' => BlogCategory::inRandomOrder()->first()->id,
                'user_id' => $admin?->id,
                'title' => $title,
                'slug' => Str::slug($title),
                'short_description' => 'A concise professional overview of '.$title.' for modern organisations.',
                'content' => fake()->paragraphs(8, true),
                'meta_title' => $title,
                'meta_description' => 'Read expert insights on '.$title.'.',
                'status' => 'published',
                'published_at' => now()->subDays(rand(1, 120)),
                'views' => rand(50, 3000),
            ]);
        }
    }

    protected function seedClients(): void
    {
        if (Client::count() > 0) {
            return;
        }

        Client::factory()->count(8)->create();
    }

    protected function seedLeads(): void
    {
        ContactEnquiry::factory()->count(12)->create();
        QuoteRequest::factory()->count(8)->create();
        NewsletterSubscriber::factory()->count(15)->create();
    }
}
