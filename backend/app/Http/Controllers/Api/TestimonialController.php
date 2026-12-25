<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use App\Support\MediaUpload;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TestimonialController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Testimonial::query()
                ->where('is_featured', true)
                ->orderBy('sort_order')
                ->orderByDesc('id')
                ->get(),
        ]);
    }

    public function adminIndex(): JsonResponse
    {
        return response()->json([
            'data' => Testimonial::query()->orderBy('sort_order')->orderByDesc('id')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'client_name' => ['required', 'string', 'max:255'],
            'role' => ['nullable', 'string', 'max:120'],
            'company' => ['required', 'string', 'max:255'],
            'avatar' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'avatar_url' => ['nullable', 'string', 'max:500'],
            'quote' => ['required', 'string', 'max:1500'],
            'rating' => ['nullable', 'integer', 'min:1', 'max:5'],
            'is_sample' => ['nullable', 'boolean'],
            'is_featured' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $avatar = $request->hasFile('avatar')
            ? MediaUpload::storeImage($request, 'avatar', 'testimonials')
            : ($validated['avatar_url'] ?? null);

        $testimonial = Testimonial::create([
            'client_name' => $validated['client_name'],
            'role' => $validated['role'] ?? null,
            'company' => $validated['company'],
            'avatar' => $avatar,
            'quote' => $validated['quote'],
            'rating' => (int) ($validated['rating'] ?? 5),
            'is_sample' => $request->has('is_sample') ? $request->boolean('is_sample') : true,
            'is_featured' => $request->has('is_featured') ? $request->boolean('is_featured') : true,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
        ]);

        return response()->json(['message' => 'Testimonial created successfully.', 'data' => $testimonial], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $testimonial = Testimonial::query()->findOrFail($id);

        $validated = $request->validate([
            'client_name' => ['sometimes', 'required', 'string', 'max:255'],
            'role' => ['nullable', 'string', 'max:120'],
            'company' => ['sometimes', 'required', 'string', 'max:255'],
            'avatar' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'avatar_url' => ['nullable', 'string', 'max:500'],
            'quote' => ['sometimes', 'required', 'string', 'max:1500'],
            'rating' => ['nullable', 'integer', 'min:1', 'max:5'],
            'is_sample' => ['nullable', 'boolean'],
            'is_featured' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $avatar = $testimonial->avatar;
        if ($request->hasFile('avatar')) {
            $avatar = MediaUpload::storeImage($request, 'avatar', 'testimonials', $testimonial->avatar);
        } elseif ($request->filled('avatar_url')) {
            $avatar = $validated['avatar_url'];
        }

        $testimonial->update([
            'client_name' => $validated['client_name'] ?? $testimonial->client_name,
            'role' => array_key_exists('role', $validated) ? $validated['role'] : $testimonial->role,
            'company' => $validated['company'] ?? $testimonial->company,
            'avatar' => $avatar,
            'quote' => $validated['quote'] ?? $testimonial->quote,
            'rating' => array_key_exists('rating', $validated) ? (int) $validated['rating'] : $testimonial->rating,
            'is_sample' => $request->has('is_sample') ? $request->boolean('is_sample') : $testimonial->is_sample,
            'is_featured' => $request->has('is_featured') ? $request->boolean('is_featured') : $testimonial->is_featured,
            'sort_order' => array_key_exists('sort_order', $validated) ? (int) $validated['sort_order'] : $testimonial->sort_order,
        ]);

        return response()->json(['message' => 'Testimonial updated successfully.', 'data' => $testimonial->fresh()]);
    }

    public function destroy(int $id): JsonResponse
    {
        $testimonial = Testimonial::query()->findOrFail($id);
        MediaUpload::deleteImage($testimonial->avatar);
        $testimonial->delete();

        return response()->json(['message' => 'Testimonial deleted successfully.']);
    }
}
