<?php

namespace App\Enums;

/** Something that happened to a customer's booking, and the preference that controls the notice. */
enum BookingNoticeKind: string
{
    case Created = 'created';
    case Confirmed = 'confirmed';
    case Cancelled = 'cancelled';
    case Rescheduled = 'rescheduled';
    case Reminder = 'reminder';

    public function type(): NotificationType
    {
        return match ($this) {
            self::Created, self::Confirmed => NotificationType::Confirmations,
            self::Cancelled, self::Rescheduled => NotificationType::Changes,
            self::Reminder => NotificationType::Reminders,
        };
    }
}
