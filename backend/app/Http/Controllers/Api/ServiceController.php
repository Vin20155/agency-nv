<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Support\MediaUpload;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Service::query()->orderBy('sort_order')->orderBy('id');

        if (! $request->boolean('include_inactive')) {
            $query->where('is_active', true);
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%");
            });
        }

        return response()->json([
            'data' => $query->get(),
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $service = Service::query()
            ->where('slug', $slug)
            ->where('is_active', true)
            ->firstOrFail();

        return response()->json([
            'data' => $service,
        ]);
    }

    public function adminIndex(Request $request): JsonResponse
    {
        $query = Service::query()->orderBy('sort_order')->orderBy('id');

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%");
            });
        }

        return response()->json([
            'data' => $query->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'icon' => ['nullable', 'string', 'max:64'],
            'short_description' => ['required', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'features' => ['nullable'],
            'deliverables' => ['nullable'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'image_url' => ['nullable', 'string', 'max:500'],
            'is_featured' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $imagePath = $request->hasFile('image')
            ? MediaUpload::storeImage($request, 'image', 'services')
            : ($validated['image_url'] ?? null);

        $service = Service::create([
            'title' => $validated['title'],
            'slug' => MediaUpload::uniqueSlug(Service::class, $validated['slug'] ?: $validated['title']),
            'icon' => $validated['icon'] ?? 'Layers',
            'short_description' => $validated['short_description'],
            'description' => $validated['description'] ?? null,
            'features' => MediaUpload::parseArrayField($request->input('features')),
            'deliverables' => MediaUpload::parseArrayField($request->input('deliverables')),
            'image' => $imagePath,
            'is_featured' => $request->boolean('is_featured', false),
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : true,
        ]);

        return response()->json([
            'message' => 'Service created successfully.',
            'data' => $service,
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $service = Service::query()->findOrFail($id);

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'icon' => ['nullable', 'string', 'max:64'],
            'short_description' => ['sometimes', 'required', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'features' => ['nullable'],
            'deliverables' => ['nullable'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'image_url' => ['nullable', 'string', 'max:500'],
            'is_featured' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $imagePath = $service->image;
        if ($request->hasFile('image')) {
            $imagePath = MediaUpload::storeImage($request, 'image', 'services', $service->image);
        } elseif ($request->filled('image_url')) {
            $imagePath = $validated['image_url'];
        }

        $title = $validated['title'] ?? $service->title;
        $slugSource = $validated['slug'] ?? $title;

        $service->update([
            'title' => $title,
            'slug' => MediaUpload::uniqueSlug(Service::class, $slugSource, $service->id),
            'icon' => $validated['icon'] ?? $service->icon,
            'short_description' => $validated['short_description'] ?? $service->short_description,
            'description' => array_key_exists('description', $validated) ? $validated['description'] : $service->description,
            'features' => $request->has('features') ? MediaUpload::parseArrayField($request->input('features')) : $service->features,
            'deliverables' => $request->has('deliverables') ? MediaUpload::parseArrayField($request->input('deliverables')) : $service->deliverables,
            'image' => $imagePath,
            'is_featured' => $request->has('is_featured') ? $request->boolean('is_featured') : $service->is_featured,
            'sort_order' => array_key_exists('sort_order', $validated) ? (int) $validated['sort_order'] : $service->sort_order,
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : $service->is_active,
        ]);

        return response()->json([
            'message' => 'Service updated successfully.',
            'data' => $service->fresh(),
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $service = Service::query()->findOrFail($id);
        MediaUpload::deleteImage($service->image);
        $service->delete();

        return response()->json([
            'message' => 'Service deleted successfully.',
        ]);
    }
}
