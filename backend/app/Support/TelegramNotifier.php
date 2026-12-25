<?php

namespace App\Support;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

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
}
