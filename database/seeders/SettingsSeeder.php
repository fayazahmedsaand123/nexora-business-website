<?php

namespace Database\Seeders;

use App\Models\SocialLink;
use App\Models\WebsiteSetting;
use Illuminate\Database\Seeder;

class SettingsSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            // general
            ['business_name', 'Nexora Business', 'general', 'text'],
            ['tagline', 'Strategy, Technology & Growth for Modern Business', 'general', 'text'],
            ['business_description', 'Nexora Business is a professional consulting and technology partner helping organisations design, build and scale with confidence.', 'general', 'textarea'],
            ['logo', null, 'general', 'image'],
            ['favicon', null, 'general', 'image'],
            ['footer_text', 'Building reliable digital foundations for ambitious organisations.', 'general', 'textarea'],
            // contact
            ['contact_email', 'hello@nexora-business.test', 'contact', 'email'],
            ['phone', '+1 (555) 012-3456', 'contact', 'text'],
            ['address', '120 Corporate Avenue, Suite 500, Business District', 'contact', 'textarea'],
            ['opening_hours', 'Mon - Fri: 9:00 AM - 6:00 PM', 'contact', 'text'],
            // homepage
            ['hero_title', 'We Build Businesses That Lead Their Industry', 'homepage', 'text'],
            ['hero_subtitle', 'Professional consulting, technology and operational solutions for forward-thinking companies.', 'homepage', 'textarea'],
            ['stat_years_experience', '12', 'homepage', 'number'],
            ['stat_projects', '180', 'homepage', 'number'],
            ['stat_clients', '95', 'homepage', 'number'],
            ['stat_team', '24', 'homepage', 'number'],
            ['cta_title', "Let's Build Something Great Together", 'homepage', 'text'],
            ['cta_text', 'Partner with a team that turns complex business challenges into measurable results.', 'homepage', 'textarea'],
            // theme / seo
            ['primary_color', '#1649C8', 'theme', 'text'],
            ['default_theme', 'system', 'theme', 'text'],
            ['meta_title', 'Nexora Business — Professional Consulting & Technology', 'seo', 'text'],
            ['meta_description', 'Nexora Business delivers consulting, technology and operational solutions for modern organisations.', 'seo', 'textarea'],
            ['meta_keywords', 'business, consulting, technology, corporate, services', 'seo', 'text'],
            ['robots', 'index, follow', 'seo', 'text'],
        ];

        foreach ($settings as [$key, $value, $group, $type]) {
            WebsiteSetting::updateOrCreate(
                ['key' => $key],
                ['value' => $value, 'group' => $group, 'type' => $type],
            );
        }

        $socials = [
            ['platform' => 'LinkedIn', 'url' => 'https://linkedin.com', 'icon' => 'linkedin'],
            ['platform' => 'Twitter', 'url' => 'https://twitter.com', 'icon' => 'twitter'],
            ['platform' => 'Facebook', 'url' => 'https://facebook.com', 'icon' => 'facebook'],
            ['platform' => 'Instagram', 'url' => 'https://instagram.com', 'icon' => 'instagram'],
        ];

        foreach ($socials as $index => $social) {
            SocialLink::updateOrCreate(
                ['platform' => $social['platform']],
                array_merge($social, ['display_order' => $index, 'is_active' => true]),
            );
        }
    }
}
