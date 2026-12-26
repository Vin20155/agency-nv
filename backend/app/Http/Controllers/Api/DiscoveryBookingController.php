<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DiscoveryBooking;
use App\Support\TelegramNotifier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DiscoveryBookingController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        // Honeypot spam trap: silently succeed without saving if filled by a bot
        if ($request->filled('website')) {
            TelegramNotifier::notifySpamBlocked('Discovery Booking Form', $request);

            return response()->json([
                'message' => 'Your discovery call request has been submitted with status Pending.',
            ], 201);
        }

        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'company_name' => ['nullable', 'string', 'max:255'],
            'project_type' => ['required', 'string', 'max:120'],
            'preferred_date' => ['required', 'date', 'after_or_equal:today'],
            'preferred_time' => ['required', 'string', 'max:32'],
            'project_description' => ['required', 'string', 'min:10', 'max:5000'],
        ]);

        $booking = DiscoveryBooking::create([
            ...$validated,
            'status' => 'pending',
        ]);

        TelegramNotifier::notifyBooking($validated);

        return response()->json([
            'message' => 'Your discovery call request has been submitted with status Pending.',
            'data' => $booking,
        ], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $query = DiscoveryBooking::query()->orderByDesc('created_at');

        if ($status = trim((string) $request->query('status', ''))) {
            $query->where('status', $status);
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('company_name', 'like', "%{$search}%")
                    ->orWhere('project_type', 'like', "%{$search}%");
            });
        }

        $perPage = min(max((int) $request->query('per_page', 20), 1), 100);

        return response()->json($query->paginate($perPage));
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $booking = DiscoveryBooking::query()->findOrFail($id);

        $validated = $request->validate([
            'status' => ['nullable', 'in:pending,approved,rescheduled,rejected,completed'],
            'preferred_date' => ['nullable', 'date'],
            'preferred_time' => ['nullable', 'string', 'max:32'],
            'admin_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $booking->update([
            'status' => $validated['status'] ?? $booking->status,
            'preferred_date' => $validated['preferred_date'] ?? $booking->preferred_date,
            'preferred_time' => $validated['preferred_time'] ?? $booking->preferred_time,
            'admin_notes' => array_key_exists('admin_notes', $validated) ? $validated['admin_notes'] : $booking->admin_notes,
        ]);

        return response()->json([
            'message' => 'Discovery booking updated successfully.',
            'data' => $booking->fresh(),
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        DiscoveryBooking::query()->findOrFail($id)->delete();

        return response()->json([
            'message' => 'Discovery booking deleted successfully.',
        ]);
    }
}
