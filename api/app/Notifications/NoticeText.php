<?php

namespace App\Notifications;

use Illuminate\Support\Carbon;

/** Title and body of a booking notice in a given language, with the time in the business's timezone. */
class NoticeText
{
    /**
     * @param  array<string, mixed>  $data  the stored payload of a BookingNotice
     * @return array{title: string, body: string}
     */
    public static function for(array $data, string $locale): array
    {
        $kind = (string) ($data['kind'] ?? '');
        $key = $kind.(($data['by_customer'] ?? false) ? '_by_you' : '');
        if (! trans()->has("notifications.$key.body", $locale)) {
            $key = $kind;
        }

        $when = Carbon::parse((string) $data['starts_at'])
            ->setTimezone((string) ($data['timezone'] ?? 'UTC'))
            ->locale($locale)
            ->isoFormat(__('notifications.when', [], $locale));

        $params = [
            'service' => $data['service'] ?? '',
            'staff' => $data['staff'] ?? '',
            'business' => $data['business'] ?? '',
            'when' => $when,
        ];
        $body = __("notifications.$key.body", $params, $locale);
        if ($kind === 'cancelled' && ($data['late'] ?? false)) {
            $body .= ' '.__('notifications.late', [], $locale);
        }

        return ['title' => __("notifications.$key.title", [], $locale), 'body' => $body];
    }
}
