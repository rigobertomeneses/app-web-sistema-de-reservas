<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\StaffMember;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class AvailabilityTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_lists_busy_intervals_per_staff_member_without_customer_data(): void
    {
        $b = $this->business();
        $start = Carbon::parse('2030-03-04 10:00', $b['tenant']->timezone)->utc();
        Booking::factory()->at($start, 30)->create([
            'tenant_id' => $b['tenant']->id, 'service_id' => $b['service']->id,
            'staff_member_id' => $b['member']->id, 'customer_id' => $b['customer']->id,
        ]);

        $response = $this->api('GET', 'availability?date=2030-03-04', $b['customer'])->assertOk()
            ->assertJsonPath('data.date', '2030-03-04')
            ->assertJsonPath('data.staff.0.staff_member_id', $b['member']->id)
            ->assertJsonPath('data.staff.0.busy.0.starts_at', $start->toIso8601String());

        $this->assertStringNotContainsString($b['customer']->email, $response->getContent());
    }

    public function test_cancelled_bookings_and_other_days_are_free(): void
    {
        $b = $this->business();
        $tz = $b['tenant']->timezone;
        foreach ([['2030-03-04 10:00', BookingStatus::Cancelled], ['2030-03-05 10:00', BookingStatus::Pending]] as [$at, $status]) {
            Booking::factory()->at(Carbon::parse($at, $tz)->utc())->create([
                'tenant_id' => $b['tenant']->id, 'service_id' => $b['service']->id,
                'staff_member_id' => $b['member']->id, 'customer_id' => $b['customer']->id, 'status' => $status,
            ]);
        }

        $this->api('GET', 'availability?date=2030-03-04', $b['customer'])->assertOk()
            ->assertJsonCount(0, 'data.staff.0.busy');
    }

    public function test_it_filters_by_staff_member_and_validates_the_date(): void
    {
        $b = $this->business();
        StaffMember::factory()->for($b['tenant'])->create();

        $this->api('GET', "availability?date=2030-03-04&staff_member_id={$b['member']->id}", $b['customer'])->assertOk()
            ->assertJsonCount(1, 'data.staff');
        $this->api('GET', 'availability?date=04/03/2030', $b['customer'])->assertStatus(422)
            ->assertJsonPath('code', 'validation_failed');
    }

    public function test_it_never_shows_another_tenants_bookings(): void
    {
        $mine = $this->business();
        $other = $this->business();
        Booking::factory()->at(Carbon::parse('2030-03-04 10:00', $other['tenant']->timezone)->utc())->create([
            'tenant_id' => $other['tenant']->id, 'service_id' => $other['service']->id,
            'staff_member_id' => $other['member']->id, 'customer_id' => $other['customer']->id,
        ]);

        $this->api('GET', "availability?date=2030-03-04&staff_member_id={$other['member']->id}", $mine['customer'])->assertOk()
            ->assertJsonCount(0, 'data.staff');
    }
}
