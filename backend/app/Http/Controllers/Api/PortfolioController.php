<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Portfolio;
use App\Models\PortfolioCategory;
use App\Support\MediaUpload;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PortfolioController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Portfolio::query()
            ->with('category')
            ->where('is_published', true)
            ->orderByDesc('is_featured')
            ->orderBy('sort_order')
            ->orderByDesc('id');

        if ($category = trim((string) $request->query('category', ''))) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $category)->orWhere('id', $category));
        }

        if ($industry = trim((string) $request->query('industry', ''))) {
            $query->where('industry', 'like', "%{$industry}%");
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('summary', 'like', "%{$search}%")
                    ->orWhere('industry', 'like', "%{$search}%");
            });
        }

        $perPage = min(max((int) $request->query('per_page', 12), 1), 50);

        return response()->json([
            'data' => $query->paginate($perPage),
            'categories' => PortfolioCategory::query()->orderBy('sort_order')->get(),
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $portfolio = Portfolio::query()
            ->with('category')
            ->where('slug', $slug)
            ->where('is_published', true)
            ->firstOrFail();

        $related = Portfolio::query()
            ->with('category')
            ->where('is_published', true)
            ->where('id', '!=', $portfolio->id)
            ->when($portfolio->category_id, fn ($q) => $q->where('category_id', $portfolio->category_id))
            ->limit(3)
            ->get();

        return response()->json([
            'data' => $portfolio,
            'related' => $related,
        ]);
    }

    public function adminIndex(Request $request): JsonResponse
    {
        $query = Portfolio::query()->with('category')->orderBy('sort_order')->orderByDesc('id');

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('industry', 'like', "%{$search}%")
                    ->orWhere('client_name', 'like', "%{$search}%");
            });
        }

        $perPage = min(max((int) $request->query('per_page', 20), 1), 100);

        return response()->json($query->paginate($perPage));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['nullable', 'exists:portfolio_categories,id'],
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'industry' => ['nullable', 'string', 'max:120'],
            'client_name' => ['nullable', 'string', 'max:255'],
            'summary' => ['required', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'challenge' => ['nullable', 'string'],
            'solution' => ['nullable', 'string'],
            'results' => ['nullable', 'string'],
            'technologies' => ['nullable'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'thumbnail_url' => ['nullable', 'string', 'max:500'],
            'live_url' => ['nullable', 'url', 'max:500'],
            'is_featured' => ['nullable', 'boolean'],
            'completed_at' => ['nullable', 'date'],
            'is_published' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $thumbnail = $request->hasFile('thumbnail')
            ? MediaUpload::storeImage($request, 'thumbnail', 'portfolios')
            : ($validated['thumbnail_url'] ?? null);

        $portfolio = Portfolio::create([
            'category_id' => $validated['category_id'] ?? null,
            'title' => $validated['title'],
            'slug' => MediaUpload::uniqueSlug(Portfolio::class, $validated['slug'] ?: $validated['title']),
            'industry' => $validated['industry'] ?? null,
            'client_name' => $validated['client_name'] ?? null,
            'summary' => $validated['summary'],
            'description' => $validated['description'] ?? null,
            'challenge' => $validated['challenge'] ?? null,
            'solution' => $validated['solution'] ?? null,
            'results' => $validated['results'] ?? null,
            'technologies' => MediaUpload::parseArrayField($request->input('technologies')),
            'thumbnail' => $thumbnail,
            'live_url' => $validated['live_url'] ?? null,
            'is_featured' => $request->boolean('is_featured', false),
            'completed_at' => $validated['completed_at'] ?? null,
            'is_published' => $request->has('is_published') ? $request->boolean('is_published') : true,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
        ]);

        return response()->json([
            'message' => 'Portfolio project created successfully.',
            'data' => $portfolio->load('category'),
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $portfolio = Portfolio::query()->findOrFail($id);

        $validated = $request->validate([
            'category_id' => ['nullable', 'exists:portfolio_categories,id'],
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'industry' => ['nullable', 'string', 'max:120'],
            'client_name' => ['nullable', 'string', 'max:255'],
            'summary' => ['sometimes', 'required', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'challenge' => ['nullable', 'string'],
            'solution' => ['nullable', 'string'],
            'results' => ['nullable', 'string'],
            'technologies' => ['nullable'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'thumbnail_url' => ['nullable', 'string', 'max:500'],
            'live_url' => ['nullable', 'url', 'max:500'],
            'is_featured' => ['nullable', 'boolean'],
            'completed_at' => ['nullable', 'date'],
            'is_published' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $thumbnail = $portfolio->thumbnail;
        if ($request->hasFile('thumbnail')) {
            $thumbnail = MediaUpload::storeImage($request, 'thumbnail', 'portfolios', $portfolio->thumbnail);
        } elseif ($request->filled('thumbnail_url')) {
            $thumbnail = $validated['thumbnail_url'];
        }

        $title = $validated['title'] ?? $portfolio->title;
        $slugSource = $validated['slug'] ?? $title;

        $portfolio->update([
            'category_id' => array_key_exists('category_id', $validated) ? $validated['category_id'] : $portfolio->category_id,
            'title' => $title,
            'slug' => MediaUpload::uniqueSlug(Portfolio::class, $slugSource, $portfolio->id),
            'industry' => array_key_exists('industry', $validated) ? $validated['industry'] : $portfolio->industry,
            'client_name' => array_key_exists('client_name', $validated) ? $validated['client_name'] : $portfolio->client_name,
            'summary' => $validated['summary'] ?? $portfolio->summary,
            'description' => array_key_exists('description', $validated) ? $validated['description'] : $portfolio->description,
            'challenge' => array_key_exists('challenge', $validated) ? $validated['challenge'] : $portfolio->challenge,
            'solution' => array_key_exists('solution', $validated) ? $validated['solution'] : $portfolio->solution,
            'results' => array_key_exists('results', $validated) ? $validated['results'] : $portfolio->results,
            'technologies' => $request->has('technologies') ? MediaUpload::parseArrayField($request->input('technologies')) : $portfolio->technologies,
            'thumbnail' => $thumbnail,
            'live_url' => array_key_exists('live_url', $validated) ? $validated['live_url'] : $portfolio->live_url,
            'is_featured' => $request->has('is_featured') ? $request->boolean('is_featured') : $portfolio->is_featured,
            'completed_at' => array_key_exists('completed_at', $validated) ? $validated['completed_at'] : $portfolio->completed_at,
            'is_published' => $request->has('is_published') ? $request->boolean('is_published') : $portfolio->is_published,
            'sort_order' => array_key_exists('sort_order', $validated) ? (int) $validated['sort_order'] : $portfolio->sort_order,
        ]);

        return response()->json([
            'message' => 'Portfolio project updated successfully.',
            'data' => $portfolio->fresh()->load('category'),
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $portfolio = Portfolio::query()->findOrFail($id);
        MediaUpload::deleteImage($portfolio->thumbnail);
        $portfolio->delete();

        return response()->json([
            'message' => 'Portfolio project deleted successfully.',
        ]);
    }
}
