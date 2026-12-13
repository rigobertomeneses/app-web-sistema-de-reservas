<?php

namespace App\Console\Commands;

use App\Enums\BookingNoticeKind;
use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Notifications\BookingNotice;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;

/**
 * Reminds customers of the bookings that start within the next 24 hours, once per booking (reminded_at). Runs every
 * hour from the scheduler; it works across tenants on purpose, so it reads bookings without the tenant scope.
 */
class SendBookingReminders extends Command
{
    protected $signature = 'bookings:remind';

    protected $description = 'Send a reminder for each active booking that starts within 24 hours';

    public function handle(): int
    {
        $now = Carbon::now();
        $sent = 0;

        Booking::query()
            ->withoutGlobalScope('tenant')
            ->with(['customer' => fn ($q) => $q->withoutGlobalScope('tenant'), 'service' => fn ($q) => $q->withoutGlobalScope('tenant'),
                'staffMember' => fn ($q) => $q->withoutGlobalScope('tenant'), 'tenant'])
            ->whereIn('status', BookingStatus::blocking())
            ->whereNull('reminded_at')
            ->where('starts_at', '>', $now)
            ->where('starts_at', '<=', $now->copy()->addDay())
            ->each(function (Booking $booking) use ($now, &$sent) {
                $booking->customer->notify(new BookingNotice($booking, BookingNoticeKind::Reminder));
                $booking->reminded_at = $now;
                $booking->save();
                $sent++;
            });

        $this->info("Reminders sent: {$sent}");

        return self::SUCCESS;
    }
}
