<?php

namespace App\Support;

use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaUpload
{
    public static function storeImage(Request $request, string $field, string $folder, ?string $oldPath = null): ?string
    {
        if (! $request->hasFile($field)) {
            return $oldPath;
        }

        $file = $request->file($field);

        if (self::isCloudinaryConfigured()) {
            $secureUrl = self::uploadToCloudinary($file, $folder);
            self::deleteImage($oldPath);

            return $secureUrl;
        }

        $extension = strtolower($file->getClientOriginalExtension() ?: 'png');
        $allowed = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

        if (! in_array($extension, $allowed, true)) {
            $extension = 'png';
        }

        $filename = Str::uuid()->toString().'.'.$extension;
        $path = $file->storeAs($folder, $filename, 'public');

        self::deleteImage($oldPath);

        return $path;
    }

    public static function deleteImage(?string $path): void
    {
        if (! $path) {
            return;
        }

        if (self::isCloudinaryConfigured() && self::isCloudinaryUrl($path)) {
            self::deleteFromCloudinary($path);

            return;
        }

        if (! str_starts_with($path, 'http') && Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }

    private static function isCloudinaryConfigured(): bool
    {
        return filled(config('services.cloudinary.cloud_name'))
            && filled(config('services.cloudinary.api_key'))
            && filled(config('services.cloudinary.api_secret'));
    }

    private static function isCloudinaryUrl(string $url): bool
    {
        $cloudName = (string) config('services.cloudinary.cloud_name', '');

        return $cloudName !== ''
            && str_contains($url, 'res.cloudinary.com/'.$cloudName.'/');
    }

    private static function uploadToCloudinary(UploadedFile $file, string $folder): string
    {
        $cloudName = (string) config('services.cloudinary.cloud_name');
        $apiKey = (string) config('services.cloudinary.api_key');
        $apiSecret = (string) config('services.cloudinary.api_secret');
        $prefix = trim((string) config('services.cloudinary.folder_prefix', 'agency-nv'), '/');
        $targetFolder = $prefix !== '' ? $prefix.'/'.trim($folder, '/') : trim($folder, '/');

        $timestamp = time();
        // Cloudinary signed params must be sorted alphabetically before hashing
        $paramsToSign = "folder={$targetFolder}&timestamp={$timestamp}";
        $signature = sha1($paramsToSign.$apiSecret);

        $response = Http::timeout(20)
            ->attach(
                'file',
                file_get_contents($file->getRealPath()),
                $file->getClientOriginalName()
            )
            ->post("https://api.cloudinary.com/v1_1/{$cloudName}/image/upload", [
                'api_key' => $apiKey,
                'timestamp' => $timestamp,
                'folder' => $targetFolder,
                'signature' => $signature,
            ]);

        if (! $response->successful()) {
            Log::error('Cloudinary upload failed', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            $errorMessage = $response->json('error.message') ?? 'Failed to upload image to Cloudinary.';
            throw new \RuntimeException($errorMessage);
        }

        $secureUrl = (string) $response->json('secure_url', '');
        if ($secureUrl === '') {
            throw new \RuntimeException('Cloudinary upload succeeded but did not return a secure URL.');
        }

        return $secureUrl;
    }

    private static function deleteFromCloudinary(string $url): void
    {
        $publicId = self::extractCloudinaryPublicId($url);
        if (! $publicId) {
            return;
        }

        $cloudName = (string) config('services.cloudinary.cloud_name');
        $apiKey = (string) config('services.cloudinary.api_key');
        $apiSecret = (string) config('services.cloudinary.api_secret');
        $timestamp = time();
        $signature = sha1("public_id={$publicId}&timestamp={$timestamp}{$apiSecret}");

        try {
            $response = Http::timeout(10)->asForm()->post(
                "https://api.cloudinary.com/v1_1/{$cloudName}/image/destroy",
                [
                    'public_id' => $publicId,
                    'api_key' => $apiKey,
                    'timestamp' => $timestamp,
                    'signature' => $signature,
                ]
            );

            if (! $response->successful()) {
                Log::warning('Cloudinary delete failed', [
                    'public_id' => $publicId,
                    'status' => $response->status(),
                ]);
            }
        } catch (\Throwable $e) {
            Log::warning('Cloudinary delete exception', [
                'public_id' => $publicId,
                'error' => $e->getMessage(),
            ]);
        }
    }

    private static function extractCloudinaryPublicId(string $url): ?string
    {
        $path = parse_url($url, PHP_URL_PATH);
        if (! is_string($path) || ! str_contains($path, '/image/upload/')) {
            return null;
        }

        $afterUpload = explode('/image/upload/', $path, 2)[1] ?? '';
        // Strip optional version segment like v1712345678/
        $afterUpload = preg_replace('/^v\d+\//', '', $afterUpload) ?? $afterUpload;
        // Strip file extension
        $publicId = preg_replace('/\.[^.\/]+$/', '', $afterUpload);

        return $publicId !== '' ? $publicId : null;
    }

    public static function parseArrayField(mixed $value): array
    {
        if (is_array($value)) {
            return array_values(array_filter(array_map('trim', $value), fn ($item) => $item !== ''));
        }

        if (is_string($value)) {
            $trimmed = trim($value);
            if ($trimmed === '') {
                return [];
            }

            $decoded = json_decode($trimmed, true);
            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                return array_values(array_filter(array_map('trim', $decoded), fn ($item) => $item !== ''));
            }

            return array_values(array_filter(array_map('trim', preg_split('/[\r\n,]+/', $trimmed) ?: []), fn ($item) => $item !== ''));
        }

        return [];
    }

    public static function uniqueSlug(string $modelClass, string $source, ?int $ignoreId = null): string
    {
        $base = Str::slug($source) ?: 'item';
        $slug = $base;
        $counter = 1;

        while ($modelClass::query()
            ->where('slug', $slug)
            ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->exists()) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
