<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BlogCategory;
use App\Models\PortfolioCategory;
use App\Support\MediaUpload;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function portfolioIndex(): JsonResponse
    {
        return response()->json([
            'data' => PortfolioCategory::query()->withCount('portfolios')->orderBy('sort_order')->orderBy('name')->get(),
        ]);
    }

    public function portfolioStore(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:500'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $cat = PortfolioCategory::create([
            'name' => $validated['name'],
            'slug' => MediaUpload::uniqueSlug(PortfolioCategory::class, $validated['name']),
            'description' => $validated['description'] ?? null,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
        ]);

        return response()->json(['message' => 'Portfolio category created.', 'data' => $cat], 201);
    }

    public function portfolioUpdate(Request $request, int $id): JsonResponse
    {
        $cat = PortfolioCategory::query()->findOrFail($id);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:500'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $cat->update([
            'name' => $validated['name'],
            'slug' => MediaUpload::uniqueSlug(PortfolioCategory::class, $validated['name'], $cat->id),
            'description' => $validated['description'] ?? $cat->description,
            'sort_order' => (int) ($validated['sort_order'] ?? $cat->sort_order),
        ]);

        return response()->json(['message' => 'Portfolio category updated.', 'data' => $cat->fresh()]);
    }

    public function portfolioDestroy(int $id): JsonResponse
    {
        PortfolioCategory::query()->findOrFail($id)->delete();

        return response()->json(['message' => 'Portfolio category deleted.']);
    }

    public function blogIndex(): JsonResponse
    {
        return response()->json([
            'data' => BlogCategory::query()->withCount('posts')->orderBy('name')->get(),
        ]);
    }

    public function blogStore(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        $cat = BlogCategory::create([
            'name' => $validated['name'],
            'slug' => MediaUpload::uniqueSlug(BlogCategory::class, $validated['name']),
            'description' => $validated['description'] ?? null,
        ]);

        return response()->json(['message' => 'Blog category created.', 'data' => $cat], 201);
    }

    public function blogUpdate(Request $request, int $id): JsonResponse
    {
        $cat = BlogCategory::query()->findOrFail($id);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        $cat->update([
            'name' => $validated['name'],
            'slug' => MediaUpload::uniqueSlug(BlogCategory::class, $validated['name'], $cat->id),
            'description' => $validated['description'] ?? $cat->description,
        ]);

        return response()->json(['message' => 'Blog category updated.', 'data' => $cat->fresh()]);
    }

    public function blogDestroy(int $id): JsonResponse
    {
        BlogCategory::query()->findOrFail($id)->delete();

        return response()->json(['message' => 'Blog category deleted.']);
    }
}
