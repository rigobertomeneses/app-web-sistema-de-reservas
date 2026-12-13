<?php

namespace App\Http\Resources;

use App\Notifications\NoticeText;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Notifications\DatabaseNotification;

/**
 * An inbox entry. The text is built when it is read, in the request's language, so switching the app's language also
 * switches the inbox.
 *
 * @mixin DatabaseNotification
 */
class NotificationResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var array<string, mixed> $data */
        $data = $this->data;

        return [
            'id' => $this->id,
            'kind' => $data['kind'] ?? null,
            'booking_id' => $data['booking_id'] ?? null,
            ...NoticeText::for($data, app()->getLocale()),
            'read_at' => $this->read_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
