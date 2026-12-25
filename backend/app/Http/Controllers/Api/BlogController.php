<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Support\MediaUpload;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BlogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = BlogPost::query()
            ->with(['category', 'author:id,name,avatar'])
            ->where('is_published', true)
            ->orderByDesc('published_at')
            ->orderByDesc('id');

        if ($category = trim((string) $request->query('category', ''))) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $category)->orWhere('id', $category));
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('excerpt', 'like', "%{$search}%");
            });
        }

        $perPage = min(max((int) $request->query('per_page', 9), 1), 50);

        return response()->json([
            'data' => $query->paginate($perPage),
            'categories' => BlogCategory::query()->orderBy('name')->get(),
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $post = BlogPost::query()
            ->with(['category', 'author:id,name,avatar'])
            ->where('slug', $slug)
            ->where('is_published', true)
            ->firstOrFail();

        $related = BlogPost::query()
            ->with(['category', 'author:id,name,avatar'])
            ->where('is_published', true)
            ->where('id', '!=', $post->id)
            ->orderByDesc('published_at')
            ->limit(3)
            ->get();

        return response()->json([
            'data' => $post,
            'related' => $related,
        ]);
    }

    public function adminIndex(Request $request): JsonResponse
    {
        $query = BlogPost::query()
            ->with(['category', 'author:id,name,avatar'])
            ->orderByDesc('created_at');

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('excerpt', 'like', "%{$search}%");
            });
        }

        $perPage = min(max((int) $request->query('per_page', 20), 1), 100);

        return response()->json($query->paginate($perPage));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['nullable', 'exists:blog_categories,id'],
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'excerpt' => ['required', 'string', 'max:500'],
            'content' => ['required', 'string'],
            'featured_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'featured_image_url' => ['nullable', 'string', 'max:500'],
            'is_published' => ['nullable', 'boolean'],
            'published_at' => ['nullable', 'date'],
            'read_time' => ['nullable', 'integer', 'min:1', 'max:120'],
        ]);

        $imagePath = $request->hasFile('featured_image')
            ? MediaUpload::storeImage($request, 'featured_image', 'blog')
            : ($validated['featured_image_url'] ?? null);

        $isPublished = $request->has('is_published') ? $request->boolean('is_published') : true;

        $post = BlogPost::create([
            'category_id' => $validated['category_id'] ?? null,
            'author_id' => $request->user()?->id,
            'title' => $validated['title'],
            'slug' => MediaUpload::uniqueSlug(BlogPost::class, $validated['slug'] ?: $validated['title']),
            'excerpt' => $validated['excerpt'],
            'content' => $validated['content'],
            'featured_image' => $imagePath,
            'is_published' => $isPublished,
            'published_at' => $validated['published_at'] ?? ($isPublished ? now() : null),
            'read_time' => (int) ($validated['read_time'] ?? max(1, (int) ceil(str_word_count(strip_tags($validated['content'])) / 200))),
        ]);

        return response()->json([
            'message' => 'Blog post created successfully.',
            'data' => $post->load(['category', 'author:id,name,avatar']),
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $post = BlogPost::query()->findOrFail($id);

        $validated = $request->validate([
            'category_id' => ['nullable', 'exists:blog_categories,id'],
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'excerpt' => ['sometimes', 'required', 'string', 'max:500'],
            'content' => ['sometimes', 'required', 'string'],
            'featured_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'featured_image_url' => ['nullable', 'string', 'max:500'],
            'is_published' => ['nullable', 'boolean'],
            'published_at' => ['nullable', 'date'],
            'read_time' => ['nullable', 'integer', 'min:1', 'max:120'],
        ]);

        $imagePath = $post->featured_image;
        if ($request->hasFile('featured_image')) {
            $imagePath = MediaUpload::storeImage($request, 'featured_image', 'blog', $post->featured_image);
        } elseif ($request->filled('featured_image_url')) {
            $imagePath = $validated['featured_image_url'];
        }

        $title = $validated['title'] ?? $post->title;
        $slugSource = $validated['slug'] ?? $title;
        $content = $validated['content'] ?? $post->content;
        $isPublished = $request->has('is_published') ? $request->boolean('is_published') : $post->is_published;

        $post->update([
            'category_id' => array_key_exists('category_id', $validated) ? $validated['category_id'] : $post->category_id,
            'title' => $title,
            'slug' => MediaUpload::uniqueSlug(BlogPost::class, $slugSource, $post->id),
            'excerpt' => $validated['excerpt'] ?? $post->excerpt,
            'content' => $content,
            'featured_image' => $imagePath,
            'is_published' => $isPublished,
            'published_at' => $validated['published_at'] ?? ($isPublished && ! $post->published_at ? now() : $post->published_at),
            'read_time' => (int) ($validated['read_time'] ?? $post->read_time),
        ]);

        return response()->json([
            'message' => 'Blog post updated successfully.',
            'data' => $post->fresh()->load(['category', 'author:id,name,avatar']),
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $post = BlogPost::query()->findOrFail($id);
        MediaUpload::deleteImage($post->featured_image);
        $post->delete();

        return response()->json([
            'message' => 'Blog post deleted successfully.',
        ]);
    }
}
