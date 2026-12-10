<?php

namespace App\Actions;

use App\Enums\BookingStatus;
use App\Exceptions\ApiException;
use App\Models\AuditLog;
use App\Models\Booking;
use App\Support\Tenancy\CurrentTenant;
use Illuminate\Support\Carbon;

class ChangeBookingStatus
{
    public function __construct(private readonly CurrentTenant $tenant) {}

    public function confirm(Booking $booking): Booking
    {
        if ($booking->status !== BookingStatus::Pending || ! $booking->isChangeable()) {
            throw ApiException::notCancellable();
        }

        $booking->status = BookingStatus::Confirmed;
        $booking->save();
        AuditLog::record($booking, 'booking.confirmed');

        return $booking;
    }

    /**
     * Cancelling is a status change, never a delete, so the history stays. Inside the tenant's cutoff window the
     * booking is still cancelled but flagged as late; the cutoff is tenant configuration, not a constant.
     */
    public function cancel(Booking $booking, ?Carbon $now = null): Booking
    {
        if (! $booking->isChangeable()) {
            throw ApiException::notCancellable();
        }

        $now ??= Carbon::now();
        $cutoff = $this->tenant->getOrFail()->cancellation_cutoff_hours;

        $booking->status = BookingStatus::Cancelled;
        $booking->cancelled_at = $now;
        $booking->cancelled_late = $now->diffInMinutes($booking->starts_at, false) < $cutoff * 60;
        $booking->save();

        AuditLog::record($booking, 'booking.cancelled', ['late' => $booking->cancelled_late]);

        return $booking;
    }
}
