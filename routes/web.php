<?php

use App\Http\Controllers\Admin\BlogCategoryController;
use App\Http\Controllers\Admin\BlogPostController;
use App\Http\Controllers\Admin\ClientController;
use App\Http\Controllers\Admin\ComingSoonController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EnquiryController;
use App\Http\Controllers\Admin\MediaController;
use App\Http\Controllers\Admin\PageController;
use App\Http\Controllers\Admin\ProjectCategoryController;
use App\Http\Controllers\Admin\ProjectController;
use App\Http\Controllers\Admin\QuoteRequestController;
use App\Http\Controllers\Admin\SeoController;
use App\Http\Controllers\Admin\ServiceController;
use App\Http\Controllers\Admin\SettingsController;
use App\Http\Controllers\Admin\SocialLinkController;
use App\Http\Controllers\Admin\SubscriberController;
use App\Http\Controllers\Admin\TeamController;
use App\Http\Controllers\Admin\TestimonialController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\ContactEnquiryController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\NewsletterController;
use App\Http\Controllers\PublicController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');

Route::post('newsletter', [NewsletterController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('newsletter.subscribe');

Route::post('contact', [ContactEnquiryController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('contact.store');

/*
|--------------------------------------------------------------------------
| Public pages
|--------------------------------------------------------------------------
*/
Route::get('about', [PublicController::class, 'about'])->name('about');
Route::get('services', [PublicController::class, 'services'])->name('services.index');
Route::get('services/{service}', [PublicController::class, 'serviceShow'])->name('services.show');
Route::get('projects', [PublicController::class, 'projects'])->name('projects.index');
Route::get('projects/{project}', [PublicController::class, 'projectShow'])->name('projects.show');
Route::get('team', [PublicController::class, 'team'])->name('team');
Route::get('testimonials', [PublicController::class, 'testimonials'])->name('testimonials');
Route::get('blog', [PublicController::class, 'blog'])->name('blog.index');
Route::get('blog/{post}', [PublicController::class, 'blogShow'])->name('blog.show');
Route::get('contact', [PublicController::class, 'contact'])->name('contact');
Route::get('quote', [PublicController::class, 'quote'])->name('quote');
Route::post('quote', [PublicController::class, 'storeQuote'])
    ->middleware('throttle:5,1')
    ->name('quote.store');
Route::get('privacy-policy', [PublicController::class, 'page'])
    ->defaults('slug', 'privacy-policy')
    ->name('privacy');
Route::get('terms', [PublicController::class, 'page'])
    ->defaults('slug', 'terms-and-conditions')
    ->name('terms');
Route::get('pages/{slug}', [PublicController::class, 'page'])->name('pages.show');

/*
|--------------------------------------------------------------------------
| Authentication
|--------------------------------------------------------------------------
*/
Route::middleware('guest')->group(function () {
    Route::get('login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('login', [AuthenticatedSessionController::class, 'store'])->name('login.store');
});

Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])
    ->middleware('auth')
    ->name('logout');

/*
|--------------------------------------------------------------------------
| Admin (protected)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'active'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/', [DashboardController::class, 'index'])->name('dashboard');

        Route::resource('pages', PageController::class)->except(['show']);
        Route::resource('services', ServiceController::class)->except(['show']);
        Route::resource('projects', ProjectController::class)->except(['show']);
        Route::resource('categories', ProjectCategoryController::class)->except(['show']);
        Route::resource('team', TeamController::class)->except(['show']);
        Route::resource('testimonials', TestimonialController::class)->except(['show']);
        Route::patch('testimonials/{testimonial}/toggle', [TestimonialController::class, 'toggle'])
            ->name('testimonials.toggle');
        Route::resource('blog', BlogPostController::class)->except(['show']);
        Route::resource('blog-categories', BlogCategoryController::class)
            ->except(['show'])
            ->parameters(['blog-categories' => 'blogCategory']);

        Route::get('media', [MediaController::class, 'index'])->name('media.index');
        Route::post('media', [MediaController::class, 'store'])->name('media.store');
        Route::delete('media/{media}', [MediaController::class, 'destroy'])->name('media.destroy');

        Route::get('enquiries', [EnquiryController::class, 'index'])->name('enquiries.index');
        Route::get('enquiries/{enquiry}', [EnquiryController::class, 'show'])->name('enquiries.show');
        Route::patch('enquiries/{enquiry}/status', [EnquiryController::class, 'updateStatus'])->name('enquiries.status');
        Route::delete('enquiries/{enquiry}', [EnquiryController::class, 'destroy'])->name('enquiries.destroy');

        Route::get('quotes', [QuoteRequestController::class, 'index'])->name('quotes.index');
        Route::get('quotes/{quote}', [QuoteRequestController::class, 'show'])->name('quotes.show');
        Route::get('quotes/{quote}/attachment', [QuoteRequestController::class, 'attachment'])->name('quotes.attachment');
        Route::patch('quotes/{quote}/status', [QuoteRequestController::class, 'updateStatus'])->name('quotes.status');
        Route::delete('quotes/{quote}', [QuoteRequestController::class, 'destroy'])->name('quotes.destroy');

        Route::get('subscribers', [SubscriberController::class, 'index'])->name('subscribers.index');
        Route::get('subscribers/export', [SubscriberController::class, 'export'])->name('subscribers.export');
        Route::patch('subscribers/{subscriber}/toggle', [SubscriberController::class, 'toggle'])->name('subscribers.toggle');
        Route::delete('subscribers/{subscriber}', [SubscriberController::class, 'destroy'])->name('subscribers.destroy');

        Route::resource('clients', ClientController::class)->except(['show']);

        Route::get('seo', [SeoController::class, 'index'])->name('seo.index');
        Route::put('seo', [SeoController::class, 'update'])->name('seo.update');

        Route::get('settings', [SettingsController::class, 'index'])->name('settings.index');
        Route::put('settings', [SettingsController::class, 'update'])->name('settings.update');
        Route::post('socials', [SocialLinkController::class, 'store'])->name('socials.store');
        Route::put('socials/{social}', [SocialLinkController::class, 'update'])->name('socials.update');
        Route::delete('socials/{social}', [SocialLinkController::class, 'destroy'])->name('socials.destroy');

        Route::get('{module}', ComingSoonController::class)
            ->where('module', '[a-z0-9-]+')
            ->name('coming-soon');
    });
