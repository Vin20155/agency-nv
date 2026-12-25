<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use App\Models\SocialLink;
use App\Support\MediaUpload;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SiteSettingController extends Controller
{
    public function publicIndex(): JsonResponse
    {
        $settings = SiteSetting::query()->pluck('value', 'key')->toArray();
        $socialLinks = SocialLink::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'settings' => $settings,
            'social_links' => $socialLinks,
        ]);
    }

    public function adminIndex(): JsonResponse
    {
        $settings = SiteSetting::query()->pluck('value', 'key')->toArray();
        $socialLinks = SocialLink::query()->orderBy('sort_order')->get();

        return response()->json([
            'settings' => $settings,
            'social_links' => $socialLinks,
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $allowedKeys = [
            'site_name',
            'tagline',
            'contact_email',
            'contact_phone',
            'address',
            'footer_description',
            'hero_headline',
            'hero_description',
            'logo_url',
        ];

        $settingsInput = $request->input('settings', []);
        if (is_string($settingsInput)) {
            $decoded = json_decode($settingsInput, true);
            $settingsInput = is_array($decoded) ? $decoded : [];
        }

        if (is_array($settingsInput)) {
            foreach ($settingsInput as $key => $value) {
                if (in_array($key, $allowedKeys, true)) {
                    SiteSetting::updateOrCreate(
                        ['key' => $key],
                        ['value' => (string) ($value ?? ''), 'group' => 'general']
                    );
                }
            }
        }

        foreach ($allowedKeys as $key) {
            if ($request->has($key) && ! is_array($request->input($key))) {
                SiteSetting::updateOrCreate(
                    ['key' => $key],
                    ['value' => (string) ($request->input($key) ?? ''), 'group' => 'general']
                );
            }
        }

        if ($request->hasFile('logo')) {
            $request->validate(['logo' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:2048']]);
            $current = SiteSetting::query()->where('key', 'logo_url')->value('value');
            $path = MediaUpload::storeImage($request, 'logo', 'branding', $current);
            SiteSetting::updateOrCreate(
                ['key' => 'logo_url'],
                ['value' => $path, 'group' => 'branding']
            );
        }

        return response()->json([
            'message' => 'Website settings updated successfully.',
            'settings' => SiteSetting::query()->pluck('value', 'key')->toArray(),
        ]);
    }

    public function storeSocial(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'platform' => ['required', 'string', 'max:64'],
            'url' => ['required', 'url', 'max:500'],
            'icon' => ['nullable', 'string', 'max:64'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $link = SocialLink::create([
            'platform' => $validated['platform'],
            'url' => $validated['url'],
            'icon' => $validated['icon'] ?? strtolower($validated['platform']),
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : true,
        ]);

        return response()->json(['message' => 'Social link added.', 'data' => $link], 201);
    }

    public function updateSocial(Request $request, int $id): JsonResponse
    {
        $link = SocialLink::query()->findOrFail($id);
        $validated = $request->validate([
            'platform' => ['sometimes', 'required', 'string', 'max:64'],
            'url' => ['sometimes', 'required', 'url', 'max:500'],
            'icon' => ['nullable', 'string', 'max:64'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $link->update([
            'platform' => $validated['platform'] ?? $link->platform,
            'url' => $validated['url'] ?? $link->url,
            'icon' => $validated['icon'] ?? $link->icon,
            'sort_order' => array_key_exists('sort_order', $validated) ? (int) $validated['sort_order'] : $link->sort_order,
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : $link->is_active,
        ]);

        return response()->json(['message' => 'Social link updated.', 'data' => $link->fresh()]);
    }

    public function destroySocial(int $id): JsonResponse
    {
        SocialLink::query()->findOrFail($id)->delete();

        return response()->json(['message' => 'Social link deleted.']);
    }
}
