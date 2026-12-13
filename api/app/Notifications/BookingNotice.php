<?php

namespace App\Notifications;

use App\Enums\BookingNoticeKind;
use App\Models\Booking;
use App\Models\User;
use App\Notifications\Channels\ExpoPushChannel;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;

/**
 * Tells a customer that something happened to their booking. The channels come from the customer's preferences:
 * the in-app inbox (database) and the phone (Expo push). A change the customer made themselves only goes to the inbox.
 *
 * The inbox is written in the same request (sync connection), so the badge is right on the next refresh; the push
 * goes through the queue after the transaction commits, so a slow push service never delays the answer.
 */
class BookingNotice extends Notification implements ShouldQueue
{
    use Queueable;

    /** @var array<string, mixed> */
    private readonly array $payload;

    public function __construct(Booking $booking, public readonly BookingNoticeKind $kind, private readonly bool $byCustomer = false)
    {
        $this->afterCommit();
        $booking->loadMissing(['service', 'staffMember', 'tenant']);

        // A snapshot: the inbox keeps telling what happened even if the service is renamed later.
        $this->payload = [
            'kind' => $kind->value,
            'booking_id' => $booking->id,
            'service' => $booking->service->name,
            'staff' => $booking->staffMember->name,
            'business' => $booking->tenant->name,
            'starts_at' => $booking->starts_at->toIso8601String(),
            'timezone' => $booking->tenant->timezone,
            'by_customer' => $byCustomer,
            'late' => $booking->cancelled_late,
        ];
    }

    /** @return list<string> */
    public function via(User $notifiable): array
    {
        $type = $this->kind->type();
        $channels = [];
        if ($notifiable->wantsNotification($type, 'in_app')) {
            $channels[] = 'database';
        }
        if (! $this->byCustomer && $notifiable->wantsNotification($type, 'push')) {
            $channels[] = ExpoPushChannel::class;
        }

        return $channels;
    }

    /** @return array<string, string> */
    public function viaConnections(): array
    {
        return ['database' => 'sync'];
    }

    /** @return array<string, mixed> */
    public function toArray(User $notifiable): array
    {
        return $this->payload;
    }

    /** @return array{title: string, body: string, data: array<string, mixed>} */
    public function toExpoPush(User $notifiable, string $locale): array
    {
        return NoticeText::for($this->payload, $locale) + ['data' => ['kind' => $this->kind->value, 'booking_id' => $this->payload['booking_id']]];
    }
}
