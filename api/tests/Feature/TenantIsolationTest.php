<?php

namespace Tests\Feature;

use App\Models\Booking;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class TenantIsolationTest extends TestCase
{
    use RefreshDatabase;

    private function bookingFor(array $b): Booking
    {
        return Booking::factory()->create([
            'tenant_id' => $b['tenant']->id, 'service_id' => $b['service']->id,
            'staff_member_id' => $b['member']->id, 'customer_id' => $b['customer']->id,
        ]);
    }

    public function test_owner_cannot_read_another_tenants_booking_by_id(): void
    {
        $a = $this->business();
        $b = $this->business();
        $foreign = $this->bookingFor($a);

        $this->api('GET', "bookings/{$foreign->id}", $b['owner'])->assertNotFound();
        $this->api('POST', "bookings/{$foreign->id}/cancel", $b['owner'])->assertNotFound();
        $this->assertNull($foreign->fresh()->cancelled_at);
    }

    public function test_lists_only_contain_the_current_tenant(): void
    {
        $a = $this->business();
        $b = $this->business();
        $this->bookingFor($a);
        $own = $this->bookingFor($b);

        $this->api('GET', 'bookings', $b['owner'])->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $own->id);
        $this->api('GET', 'services', $b['owner'])->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $b['service']->id);
    }

    public function test_ids_from_another_tenant_are_a_validation_error(): void
    {
        $a = $this->business();
        $b = $this->business();

        $this->api('POST', 'bookings', $b['customer'], [
            'service_id' => $a['service']->id,
            'staff_member_id' => $b['member']->id,
            'starts_at' => Carbon::now()->addDay()->setTime(9, 0)->toIso8601String(),
        ])->assertUnprocessable()->assertJsonValidationErrors('service_id');
    }

    public function test_new_records_get_the_current_tenant(): void
    {
        $b = $this->business();

        $this->api('POST', 'services', $b['owner'], ['name' => 'Color', 'duration_minutes' => 60, 'price_cents' => 5000])
            ->assertCreated();
        $this->assertDatabaseHas('services', ['name' => 'Color', 'tenant_id' => $b['tenant']->id]);
    }
}
