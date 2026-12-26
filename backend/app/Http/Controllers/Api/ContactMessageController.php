<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Support\TelegramNotifier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContactMessageController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        // Honeypot spam trap: silently succeed without saving if filled by a bot
        if ($request->filled('website')) {
            TelegramNotifier::notifySpamBlocked('Contact Form', $request);

            return response()->json([
                'message' => 'Thank you! Your message has been received. Our team will respond shortly.',
            ], 201);
        }

        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:64'],
            'subject' => ['required', 'string', 'max:255'],
            'message' => ['required', 'string', 'min:10', 'max:5000'],
        ]);

        $message = ContactMessage::create([
            ...$validated,
            'status' => 'new',
        ]);

        TelegramNotifier::notifyContact($validated);

        return response()->json([
            'message' => 'Thank you! Your message has been received. Our team will respond shortly.',
            'data' => $message,
        ], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $query = ContactMessage::query()->orderByDesc('created_at');

        if ($status = trim((string) $request->query('status', ''))) {
            $query->where('status', $status);
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('subject', 'like', "%{$search}%");
            });
        }

        $perPage = min(max((int) $request->query('per_page', 20), 1), 100);

        return response()->json($query->paginate($perPage));
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $message = ContactMessage::query()->findOrFail($id);

        $validated = $request->validate([
            'status' => ['nullable', 'in:new,read,replied,archived'],
            'admin_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $status = $validated['status'] ?? $message->status;

        $message->update([
            'status' => $status,
            'admin_notes' => array_key_exists('admin_notes', $validated) ? $validated['admin_notes'] : $message->admin_notes,
            'read_at' => $status !== 'new' && ! $message->read_at ? now() : $message->read_at,
        ]);

        return response()->json([
            'message' => 'Message updated successfully.',
            'data' => $message->fresh(),
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        ContactMessage::query()->findOrFail($id)->delete();

        return response()->json([
            'message' => 'Message deleted successfully.',
        ]);
    }
}
