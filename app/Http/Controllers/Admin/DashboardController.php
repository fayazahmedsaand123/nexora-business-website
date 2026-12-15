<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use App\Models\Client;
use App\Models\ContactEnquiry;
use App\Models\Project;
use App\Models\QuoteRequest;
use App\Models\Service;
use App\Models\TeamMember;
use App\Models\Testimonial;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'services' => Service::count(),
                'projects' => Project::count(),
                'team' => TeamMember::count(),
                'testimonials' => Testimonial::count(),
                'blogPosts' => BlogPost::count(),
                'clients' => Client::count(),
                'enquiries' => ContactEnquiry::count(),
                'quotes' => QuoteRequest::count(),
            ],
        ]);
    }
}
