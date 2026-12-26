<?php

namespace App\Support;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class TelegramNotifier
{
    public static function send(string $text): bool
    {
        $token = (string) config('services.telegram.bot_token', '');
        $chatId = (string) config('services.telegram.chat_id', '');

        if ($token === '' || $chatId === '') {
            return false;
        }

        try {
            $response = Http::timeout(5)->post("https://api.telegram.org/bot{$token}/sendMessage", [
                'chat_id' => $chatId,
                'text' => $text,
                'disable_web_page_preview' => true,
            ]);

            if (! $response->successful()) {
                Log::warning('Telegram notification failed', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);
                return false;
            }

            return true;
        } catch (\Throwable $e) {
            Log::warning('Telegram notification exception', ['error' => $e->getMessage()]);
            return false;
        }
    }

    public static function notifyContact(array $data): void
    {
        $message = "📩 New Contact Message — Agency.nv\n"
            ."━━━━━━━━━━━━━━━━━━\n"
            ."Name: {$data['full_name']}\n"
            ."Email: {$data['email']}\n"
            ."Phone: ".($data['phone'] ?? '—')."\n"
            ."Subject: {$data['subject']}\n"
            ."Message:\n{$data['message']}";

        self::send($message);
    }

    public static function notifyBooking(array $data): void
    {
        $message = "📅 New Discovery Booking — Agency.nv\n"
            ."━━━━━━━━━━━━━━━━━━\n"
            ."Name: {$data['full_name']}\n"
            ."Email: {$data['email']}\n"
            ."Company: ".($data['company_name'] ?? '—')."\n"
            ."Project: {$data['project_type']}\n"
            ."Slot: {$data['preferred_date']} at {$data['preferred_time']}\n"
            ."Description:\n{$data['project_description']}";

        self::send($message);
    }

    public static function notifyLoginSuccess(string $email, Request $request): void
    {
        $message = "🔐 Admin Login Success — Agency.nv\n"
            ."━━━━━━━━━━━━━━━━━━\n"
            ."Email: {$email}\n"
            .self::requestMeta($request);

        self::send($message);
    }

    public static function notifyLoginFailed(string $email, Request $request): void
    {
        $message = "⚠️ Failed Login Attempt — Agency.nv\n"
            ."━━━━━━━━━━━━━━━━━━\n"
            ."Email: {$email}\n"
            .self::requestMeta($request);

        self::send($message);
    }

    public static function notifyPasswordChanged(string $email, Request $request): void
    {
        $message = "🛡️ Admin Password Changed — Agency.nv\n"
            ."━━━━━━━━━━━━━━━━━━\n"
            ."Email: {$email}\n"
            ."Action: All previous sessions signed out\n"
            .self::requestMeta($request);

        self::send($message);
    }

    public static function notifyUnauthorizedAccess(?string $email, Request $request): void
    {
        $message = "🚨 Unauthorized Admin Access (403) — Agency.nv\n"
            ."━━━━━━━━━━━━━━━━━━\n"
            ."User: ".($email ?: 'Guest')."\n"
            ."Path: {$request->method()} /{$request->path()}\n"
            .self::requestMeta($request);

        self::send($message);
    }

    public static function notifySpamBlocked(string $formName, Request $request): void
    {
        $message = "🤖 Spam Bot Blocked (Honeypot) — Agency.nv\n"
            ."━━━━━━━━━━━━━━━━━━\n"
            ."Form: {$formName}\n"
            .self::requestMeta($request);

        self::send($message);
    }

    private static function requestMeta(Request $request): string
    {
        $ip = $request->ip() ?? 'unknown';
        $agent = Str::limit((string) ($request->userAgent() ?? 'unknown'), 160);
        $time = now()->toDateTimeString().' UTC';

        return "IP: {$ip}\n"
            ."Device: {$agent}\n"
            ."Time: {$time}";
    }
}
