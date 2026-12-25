<?php

namespace App\Support;

use Illuminate\Http\Request;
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
        $extension = strtolower($file->getClientOriginalExtension() ?: 'png');
        $allowed = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

        if (! in_array($extension, $allowed, true)) {
            $extension = 'png';
        }

        $filename = Str::uuid()->toString().'.'.$extension;
        $path = $file->storeAs($folder, $filename, 'public');

        if ($oldPath && ! str_starts_with($oldPath, 'http') && Storage::disk('public')->exists($oldPath)) {
            Storage::disk('public')->delete($oldPath);
        }

        return $path;
    }

    public static function deleteImage(?string $path): void
    {
        if ($path && ! str_starts_with($path, 'http') && Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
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
