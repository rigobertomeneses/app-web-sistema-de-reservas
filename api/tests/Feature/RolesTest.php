<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RolesTest extends TestCase
{
    use RefreshDatabase;

    private function bookingOf(array $b, User $customer): Booking
    {
        return Booking::factory()->create([
            'tenant_id' => $b['tenant']->id, 'service_id' => $b['service']->id,
            'staff_member_id' => $b['member']->id, 'customer_id' => $customer->id,
        ]);
    }

    public function test_only_the_owner_manages_services_and_staff(): void
    {
        $b = $this->business();
        $service = ['name' => 'Color', 'duration_minutes' => 60, 'price_cents' => 5000];

        $this->api('POST', 'services', $b['customer'], $service)->assertForbidden();
        $this->api('POST', 'services', $b['staff'], $service)->assertForbidden();
        $this->api('POST', 'services', $b['owner'], $service)->assertCreated();
        $this->api('POST', 'staff-members', $b['staff'], ['name' => 'New'])->assertForbidden();
        $this->api('PUT', "services/{$b['service']->id}", $b['owner'], ['active' => false])->assertOk()
            ->assertJsonPath('data.active', false);
    }

    public function test_customers_only_see_their_own_bookings(): void
    {
        $b = $this->business();
        $other = User::factory()->for($b['tenant'])->create();
        $mine = $this->bookingOf($b, $b['customer']);
        $theirs = $this->bookingOf($b, $other);

        $this->api('GET', 'bookings', $b['customer'])->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $mine->id);
        $this->api('GET', "bookings/{$theirs->id}", $b['customer'])->assertForbidden();
        $this->api('GET', 'bookings', $b['staff'])->assertOk()->assertJsonCount(2, 'data');
    }

    public function test_staff_confirms_and_customers_cannot(): void
    {
        $b = $this->business();
        $booking = $this->bookingOf($b, $b['customer']);

        $this->api('POST', "bookings/{$booking->id}/confirm", $b['customer'])->assertForbidden();
        $this->api('POST', "bookings/{$booking->id}/confirm", $b['staff'])->assertOk()
            ->assertJsonPath('data.status', 'confirmed');
    }

    public function test_inactive_services_are_hidden_from_customers(): void
    {
        $b = $this->business();
        $b['service']->update(['active' => false]);

        $this->api('GET', 'services', $b['customer'])->assertOk()->assertJsonCount(0, 'data');
        $this->api('GET', 'services', $b['owner'])->assertOk()->assertJsonCount(1, 'data');
    }

    public function test_only_the_owner_reads_the_audit_log(): void
    {
        $b = $this->business();

        $this->api('GET', 'audit-logs', $b['staff'])->assertForbidden();
        $this->api('GET', 'audit-logs', $b['owner'])->assertOk();
    }
}
