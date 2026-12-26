<?php

namespace App\Http\Middleware;

use Closure;
use App\Support\TelegramNotifier;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || $user->role !== 'admin') {
            TelegramNotifier::notifyUnauthorizedAccess($user?->email, $request);

            return response()->json([
                'message' => 'Forbidden. Administrator access required.',
            ], 403);
        }

        return $next($request);
    }
}
