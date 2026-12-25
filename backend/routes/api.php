<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BlogController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\ContactMessageController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DiscoveryBookingController;
use App\Http\Controllers\Api\PortfolioController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\SiteSettingController;
use App\Http\Controllers\Api\TestimonialController;
use Illuminate\Support\Facades\Route;

// Public Authentication
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');

// Public Content Endpoints
Route::get('/site-settings', [SiteSettingController::class, 'publicIndex']);
Route::get('/services', [ServiceController::class, 'index']);
Route::get('/services/{slug}', [ServiceController::class, 'show']);

Route::get('/portfolios', [PortfolioController::class, 'index']);
Route::get('/portfolios/{slug}', [PortfolioController::class, 'show']);

Route::get('/blog', [BlogController::class, 'index']);
Route::get('/blog/{slug}', [BlogController::class, 'show']);

Route::get('/testimonials', [TestimonialController::class, 'index']);
Route::get('/clients', [ClientController::class, 'index']);

// Public Lead Submission Endpoints
Route::post('/contact', [ContactMessageController::class, 'store'])->middleware('throttle:10,1');
Route::post('/bookings', [DiscoveryBookingController::class, 'store'])->middleware('throttle:10,1');

// Authenticated Endpoints
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    // Admin-only Endpoints
    Route::middleware('admin')->prefix('admin')->group(function () {
        Route::post('/change-password', [AuthController::class, 'changePassword']);
        Route::get('/dashboard', [DashboardController::class, 'stats']);

        // Services
        Route::get('/services', [ServiceController::class, 'adminIndex']);
        Route::post('/services', [ServiceController::class, 'store']);
        Route::put('/services/{id}', [ServiceController::class, 'update']);
        Route::delete('/services/{id}', [ServiceController::class, 'destroy']);

        // Portfolio
        Route::get('/portfolios', [PortfolioController::class, 'adminIndex']);
        Route::post('/portfolios', [PortfolioController::class, 'store']);
        Route::put('/portfolios/{id}', [PortfolioController::class, 'update']);
        Route::delete('/portfolios/{id}', [PortfolioController::class, 'destroy']);

        // Blog
        Route::get('/blog', [BlogController::class, 'adminIndex']);
        Route::post('/blog', [BlogController::class, 'store']);
        Route::put('/blog/{id}', [BlogController::class, 'update']);
        Route::delete('/blog/{id}', [BlogController::class, 'destroy']);

        // Categories
        Route::get('/portfolio-categories', [CategoryController::class, 'portfolioIndex']);
        Route::post('/portfolio-categories', [CategoryController::class, 'portfolioStore']);
        Route::put('/portfolio-categories/{id}', [CategoryController::class, 'portfolioUpdate']);
        Route::delete('/portfolio-categories/{id}', [CategoryController::class, 'portfolioDestroy']);

        Route::get('/blog-categories', [CategoryController::class, 'blogIndex']);
        Route::post('/blog-categories', [CategoryController::class, 'blogStore']);
        Route::put('/blog-categories/{id}', [CategoryController::class, 'blogUpdate']);
        Route::delete('/blog-categories/{id}', [CategoryController::class, 'blogDestroy']);

        // Testimonials
        Route::get('/testimonials', [TestimonialController::class, 'adminIndex']);
        Route::post('/testimonials', [TestimonialController::class, 'store']);
        Route::put('/testimonials/{id}', [TestimonialController::class, 'update']);
        Route::delete('/testimonials/{id}', [TestimonialController::class, 'destroy']);

        // Clients
        Route::get('/clients', [ClientController::class, 'adminIndex']);
        Route::post('/clients', [ClientController::class, 'store']);
        Route::put('/clients/{id}', [ClientController::class, 'update']);
        Route::delete('/clients/{id}', [ClientController::class, 'destroy']);

        // Contact Messages
        Route::get('/contact-messages', [ContactMessageController::class, 'index']);
        Route::put('/contact-messages/{id}', [ContactMessageController::class, 'update']);
        Route::delete('/contact-messages/{id}', [ContactMessageController::class, 'destroy']);

        // Discovery Bookings
        Route::get('/bookings', [DiscoveryBookingController::class, 'index']);
        Route::put('/bookings/{id}', [DiscoveryBookingController::class, 'update']);
        Route::delete('/bookings/{id}', [DiscoveryBookingController::class, 'destroy']);

        // Settings & Social Links
        Route::get('/settings', [SiteSettingController::class, 'adminIndex']);
        Route::put('/settings', [SiteSettingController::class, 'update']);
        Route::post('/settings', [SiteSettingController::class, 'update']);
        Route::post('/social-links', [SiteSettingController::class, 'storeSocial']);
        Route::put('/social-links/{id}', [SiteSettingController::class, 'updateSocial']);
        Route::delete('/social-links/{id}', [SiteSettingController::class, 'destroySocial']);
    });
});
