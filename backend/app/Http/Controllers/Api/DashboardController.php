<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use App\Models\Client;
use App\Models\ContactMessage;
use App\Models\DiscoveryBooking;
use App\Models\Portfolio;
use App\Models\Service;
use App\Models\Testimonial;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function stats(): JsonResponse
    {
        $months = collect(range(5, 0))->map(function (int $offset) {
            $date = now()->subMonths($offset);
            $start = $date->copy()->startOfMonth();
            $end = $date->copy()->endOfMonth();

            return [
                'month' => $date->format('M'),
                'messages' => ContactMessage::query()->whereBetween('created_at', [$start, $end])->count(),
                'bookings' => DiscoveryBooking::query()->whereBetween('created_at', [$start, $end])->count(),
                'posts' => BlogPost::query()->whereBetween('created_at', [$start, $end])->count(),
            ];
        })->values();

        return response()->json([
            'totals' => [
                'projects' => Portfolio::query()->count(),
                'services' => Service::query()->count(),
                'blog_posts' => BlogPost::query()->count(),
                'new_messages' => ContactMessage::query()->where('status', 'new')->count(),
                'pending_bookings' => DiscoveryBooking::query()->where('status', 'pending')->count(),
                'testimonials' => Testimonial::query()->count(),
                'clients' => Client::query()->count(),
            ],
            'monthly_activity' => $months,
            'recent_messages' => ContactMessage::query()->orderByDesc('created_at')->limit(5)->get(),
            'recent_bookings' => DiscoveryBooking::query()->orderByDesc('created_at')->limit(5)->get(),
        ]);
    }
}
