<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Models\Booking;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_it_counts_the_day_and_the_week_in_the_business_timezone(): void
    {
        $b = $this->business();
        $tz = $b['tenant']->timezone;
        Carbon::setTestNow(Carbon::parse('2030-03-06 08:00', $tz));
        $make = fn (string $at, BookingStatus $status, int $price) => Booking::factory()->at(Carbon::parse($at, $tz)->utc())->create([
            'tenant_id' => $b['tenant']->id, 'service_id' => $b['service']->id, 'staff_member_id' => $b['member']->id,
            'customer_id' => $b['customer']->id, 'status' => $status, 'price_cents' => $price,
        ]);
        $make('2030-03-06 10:00', BookingStatus::Pending, 1000);
        $make('2030-03-06 11:00', BookingStatus::Confirmed, 2000);
        $make('2030-03-06 12:00', BookingStatus::Cancelled, 9900);
        $make('2030-03-04 10:00', BookingStatus::Confirmed, 500);
        $make('2030-02-26 10:00', BookingStatus::Confirmed, 700);

        $this->api('GET', 'dashboard?date=2030-03-06', $b['owner'])->assertOk()
            ->assertJsonPath('data.bookings_today', 2)
            ->assertJsonPath('data.pending_to_confirm', 1)
            ->assertJsonPath('data.revenue_week_cents', 3500)
            ->assertJsonPath('data.revenue_previous_week_cents', 700);
    }

    public function test_customers_cannot_see_the_figures(): void
    {
        $b = $this->business();

        $this->api('GET', 'dashboard', $b['customer'])->assertForbidden()->assertJsonPath('code', 'forbidden');
        $this->api('GET', 'dashboard', $b['staff'])->assertOk();
    }
}
