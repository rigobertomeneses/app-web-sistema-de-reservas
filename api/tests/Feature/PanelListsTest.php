<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class PanelListsTest extends TestCase
{
    use RefreshDatabase;

    public function test_bookings_can_be_searched_and_come_with_counts_per_status(): void
    {
        $b = $this->business();
        $ana = User::factory()->for($b['tenant'])->create(['name' => 'Ana Example']);
        foreach ([[$ana, BookingStatus::Pending], [$ana, BookingStatus::Cancelled], [$b['customer'], BookingStatus::Confirmed]] as [$who, $status]) {
            Booking::factory()->create([
                'tenant_id' => $b['tenant']->id, 'service_id' => $b['service']->id, 'staff_member_id' => $b['member']->id,
                'customer_id' => $who->id, 'status' => $status,
                'starts_at' => now()->addDays(3),
            ]);
        }

        $this->api('GET', 'bookings?search=ana&status=pending', $b['owner'])->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('counts', ['all' => 2, 'pending' => 1, 'confirmed' => 0, 'cancelled' => 1]);
    }

    public function test_day_filters_are_days_of_the_business_not_of_utc(): void
    {
        $b = $this->business();
        $b['tenant']->update(['timezone' => 'America/Bogota']);
        // 20:00 in Bogota on March 4 is already March 5 in UTC.
        Booking::factory()->at(Carbon::parse('2030-03-04 20:00', 'America/Bogota')->utc())->create([
            'tenant_id' => $b['tenant']->id, 'service_id' => $b['service']->id,
            'staff_member_id' => $b['member']->id, 'customer_id' => $b['customer']->id,
        ]);

        $this->api('GET', 'bookings?from=2030-03-04&to=2030-03-04', $b['owner'])->assertOk()->assertJsonCount(1, 'data');
        $this->api('GET', 'bookings?from=2030-03-05&to=2030-03-05', $b['owner'])->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_staff_can_search_customers_and_customers_cannot_list_them(): void
    {
        $b = $this->business();
        User::factory()->for($b['tenant'])->create(['name' => 'Ana Example']);
        User::factory()->staff()->for($b['tenant'])->create(['name' => 'Ana Staff']);

        $this->api('GET', 'customers?search=ana', $b['staff'])->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.name', 'Ana Example');
        $this->api('GET', 'customers', $b['customer'])->assertForbidden();
    }

    public function test_audit_entries_carry_a_readable_subject_and_filter_by_type(): void
    {
        $b = $this->business();
        $this->api('POST', 'services', $b['owner'], ['name' => 'Color', 'duration_minutes' => 60, 'price_cents' => 5000])->assertCreated();

        $this->api('GET', 'audit-logs?type=service', $b['owner'])->assertOk()
            ->assertJsonPath('data.0.action', 'service.created')
            ->assertJsonPath('data.0.subject', 'Color');
        $this->api('GET', 'audit-logs?type=booking', $b['owner'])->assertOk()->assertJsonCount(0, 'data');
        $this->api('GET', 'audit-logs?type=nope', $b['owner'])->assertStatus(422);
    }
}
