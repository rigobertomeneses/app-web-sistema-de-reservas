<?php

namespace App\Actions;

use App\Enums\BookingStatus;
use App\Exceptions\ApiException;
use App\Models\AuditLog;
use App\Models\Booking;
use App\Models\Service;
use App\Models\StaffMember;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Creates or moves a booking without double-booking the staff member.
 *
 * The staff member row is locked for the duration of the transaction, so two requests for the same person are
 * serialized: the second one sees the first booking and gets a 409. On SQLite (local and tests) the whole database is
 * locked during a write, which gives the same guarantee.
 */
class ScheduleBooking
{
    public function create(User $customer, Service $service, StaffMember $staff, Carbon $startsAt, ?string $notes): Booking
    {
        return DB::transaction(function () use ($customer, $service, $staff, $startsAt, $notes) {
            $endsAt = $startsAt->copy()->addMinutes($service->duration_minutes);
            $this->lockAndAssertFree($staff, $startsAt, $endsAt);

            $booking = new Booking(['notes' => $notes]);
            $booking->service()->associate($service);
            $booking->staffMember()->associate($staff);
            $booking->customer()->associate($customer);
            $booking->starts_at = $startsAt;
            $booking->ends_at = $endsAt;
            $booking->status = BookingStatus::Pending;
            $booking->price_cents = $service->price_cents;
            $booking->save();

            AuditLog::record($booking, 'booking.created', ['starts_at' => $startsAt->toIso8601String()]);

            return $booking;
        });
    }

    public function reschedule(Booking $booking, StaffMember $staff, Carbon $startsAt): Booking
    {
        if (! $booking->isChangeable()) {
            throw ApiException::notCancellable();
        }

        return DB::transaction(function () use ($booking, $staff, $startsAt) {
            $endsAt = $startsAt->copy()->addMinutes($booking->loadMissing('service')->service->duration_minutes);
            $this->lockAndAssertFree($staff, $startsAt, $endsAt, $booking->id);

            $before = ['staff_member_id' => $booking->staff_member_id, 'starts_at' => $booking->starts_at->toIso8601String()];
            $booking->staffMember()->associate($staff);
            $booking->starts_at = $startsAt;
            $booking->ends_at = $endsAt;
            $booking->save();

            AuditLog::record($booking, 'booking.rescheduled', [
                'before' => $before,
                'after' => ['staff_member_id' => $staff->id, 'starts_at' => $startsAt->toIso8601String()],
            ]);

            return $booking;
        });
    }

    private function lockAndAssertFree(StaffMember $staff, Carbon $start, Carbon $end, ?int $ignoreId = null): void
    {
        StaffMember::query()->whereKey($staff->id)->lockForUpdate()->first();

        if (Booking::query()->overlapping($staff->id, $start, $end, $ignoreId)->exists()) {
            throw ApiException::slotUnavailable();
        }
    }
}
