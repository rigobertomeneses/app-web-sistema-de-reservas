<?php

namespace Database\Factories;

use App\Enums\BookingStatus;
use App\Models\Booking;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Carbon;

/**
 * Use forTenant() so service, staff member and customer share one tenant.
 *
 * @extends Factory<Booking>
 */
class BookingFactory extends Factory
{
    public function definition(): array
    {
        $start = Carbon::now()->addDays(3)->setTime(10, 0);

        return ['starts_at' => $start, 'ends_at' => $start->copy()->addMinutes(30),
            'status' => BookingStatus::Pending, 'price_cents' => 2500, 'notes' => null];
    }

    public function at(Carbon $start, int $minutes = 30): static
    {
        return $this->state(['starts_at' => $start, 'ends_at' => $start->copy()->addMinutes($minutes)]);
    }
}
