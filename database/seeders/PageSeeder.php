<?php

namespace Database\Seeders;

use App\Models\Page;
use Illuminate\Database\Seeder;

class PageSeeder extends Seeder
{
    public function run(): void
    {
        Page::firstOrCreate(
            ['slug' => 'privacy-policy'],
            [
                'title' => 'Privacy Policy',
                'description' => 'How we collect, use and protect your information.',
                'content' => $this->privacyContent(),
                'meta_title' => 'Privacy Policy',
                'meta_description' => 'Read how we collect, use and protect your personal information.',
                'status' => 'published',
                'published_at' => now(),
            ],
        );

        Page::firstOrCreate(
            ['slug' => 'terms-and-conditions'],
            [
                'title' => 'Terms and Conditions',
                'description' => 'The terms that govern the use of our website and services.',
                'content' => $this->termsContent(),
                'meta_title' => 'Terms and Conditions',
                'meta_description' => 'Review the terms and conditions governing our website and services.',
                'status' => 'published',
                'published_at' => now(),
            ],
        );
    }

    protected function privacyContent(): string
    {
        return <<<'HTML'
<h2>Introduction</h2>
<p>We respect your privacy and are committed to protecting your personal information. This policy explains what we collect and how we use it.</p>
<h2>Information We Collect</h2>
<p>We may collect your name, email address, phone number and any details you submit through our contact and quotation forms.</p>
<h2>How We Use Information</h2>
<p>Information is used solely to respond to enquiries, provide services and improve the quality of our website.</p>
<h2>Data Security</h2>
<p>We apply appropriate technical and organisational measures to protect your information against unauthorised access.</p>
<h2>Your Rights</h2>
<p>You may request access to, correction of, or deletion of your personal data by contacting us.</p>
<h2>Contact</h2>
<p>For any privacy-related questions, please reach out using the details on our contact page.</p>
HTML;
    }

    protected function termsContent(): string
    {
        return <<<'HTML'
<h2>Acceptance of Terms</h2>
<p>By accessing our website and services, you agree to these terms and conditions.</p>
<h2>Use of the Website</h2>
<p>You agree to use the website lawfully and not to engage in any activity that may harm the website or other users.</p>
<h2>Services</h2>
<p>All services are provided subject to separate agreements and proposals agreed with the client.</p>
<h2>Intellectual Property</h2>
<p>All content on this website is owned by us or our licensors and may not be reproduced without permission.</p>
<h2>Limitation of Liability</h2>
<p>While we strive for accuracy, we are not liable for any indirect losses arising from the use of this website.</p>
<h2>Changes</h2>
<p>We may update these terms from time to time. Continued use of the website constitutes acceptance of any changes.</p>
HTML;
    }
}
