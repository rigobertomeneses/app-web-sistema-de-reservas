<?php

namespace App\Enums;

enum BookingStatus: string
{
    case Pending = 'pending';
    case Confirmed = 'confirmed';
    case Cancelled = 'cancelled';

    /**
     * Statuses that keep the staff member busy for that slot.
     *
     * @return list<string>
     */
    public static function blocking(): array
    {
        return [self::Pending->value, self::Confirmed->value];
    }
}
