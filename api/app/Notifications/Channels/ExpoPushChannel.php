<?php

namespace App\Notifications\Channels;

use App\Models\PushToken;
use App\Models\User;
use App\Notifications\BookingNotice;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Sends a notice to every registered device of the user through the Expo push service, in each device's language.
 *
 * Off unless EXPO_PUSH_ENABLED=true, so local runs and tests never reach the network. A device that Expo reports as
 * no longer registered is forgotten.
 */
class ExpoPushChannel
{
    public const ENDPOINT = 'https://exp.host/--/api/v2/push/send';

    public function send(User $notifiable, BookingNotice $notice): void
    {
        $tokens = $notifiable->pushTokens()->get();
        if ($tokens->isEmpty()) {
            return;
        }

        $messages = $tokens->map(fn (PushToken $token) => ['to' => $token->token, 'sound' => 'default']
            + $notice->toExpoPush($notifiable, $token->locale))->values()->all();

        if (! config('services.expo.push_enabled')) {
            Log::debug('Expo push disabled; message not sent.', ['devices' => count($messages), 'kind' => $notice->kind->value]);

            return;
        }

        $response = Http::acceptJson()
            ->withToken(config('services.expo.access_token'))
            ->timeout(10)
            ->post(self::ENDPOINT, $messages);

        foreach ((array) $response->json('data', []) as $i => $ticket) {
            if (($ticket['details']['error'] ?? null) === 'DeviceNotRegistered' && isset($messages[$i])) {
                PushToken::query()->where('token', $messages[$i]['to'])->delete();
            }
        }
    }
}
