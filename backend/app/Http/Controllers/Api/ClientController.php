<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Support\MediaUpload;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ClientController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Client::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(),
        ]);
    }

    public function adminIndex(): JsonResponse
    {
        return response()->json([
            'data' => Client::query()->orderBy('sort_order')->orderBy('id')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'logo_url' => ['nullable', 'string', 'max:500'],
            'website_url' => ['nullable', 'url', 'max:500'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $logo = $request->hasFile('logo')
            ? MediaUpload::storeImage($request, 'logo', 'clients')
            : ($validated['logo_url'] ?? null);

        $client = Client::create([
            'name' => $validated['name'],
            'logo' => $logo,
            'website_url' => $validated['website_url'] ?? null,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : true,
        ]);

        return response()->json(['message' => 'Client created successfully.', 'data' => $client], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $client = Client::query()->findOrFail($id);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:120'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'logo_url' => ['nullable', 'string', 'max:500'],
            'website_url' => ['nullable', 'url', 'max:500'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $logo = $client->logo;
        if ($request->hasFile('logo')) {
            $logo = MediaUpload::storeImage($request, 'logo', 'clients', $client->logo);
        } elseif ($request->filled('logo_url')) {
            $logo = $validated['logo_url'];
        }

        $client->update([
            'name' => $validated['name'] ?? $client->name,
            'logo' => $logo,
            'website_url' => array_key_exists('website_url', $validated) ? $validated['website_url'] : $client->website_url,
            'sort_order' => array_key_exists('sort_order', $validated) ? (int) $validated['sort_order'] : $client->sort_order,
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : $client->is_active,
        ]);

        return response()->json(['message' => 'Client updated successfully.', 'data' => $client->fresh()]);
    }

    public function destroy(int $id): JsonResponse
    {
        $client = Client::query()->findOrFail($id);
        MediaUpload::deleteImage($client->logo);
        $client->delete();

        return response()->json(['message' => 'Client deleted successfully.']);
    }
}
