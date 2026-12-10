<?php

namespace Tests\Feature;

use App\Models\Booking;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class CancellationTest extends TestCase
{
    use RefreshDatabase;

    private function bookingAt(array $b, string $start): Booking
    {
        return Booking::factory()->at(Carbon::parse($start))->create([
            'tenant_id' => $b['tenant']->id, 'service_id' => $b['service']->id,
            'staff_member_id' => $b['member']->id, 'customer_id' => $b['customer']->id,
        ]);
    }

    public function test_cancelling_before_the_cutoff_is_not_late(): void
    {
        Carbon::setTestNow('2026-12-10 08:00:00');
        $b = $this->business();
        $booking = $this->bookingAt($b, '2026-12-12 10:00:00');

        $this->api('POST', "bookings/{$booking->id}/cancel", $b['customer'])->assertOk()
            ->assertJsonPath('data.status', 'cancelled')->assertJsonPath('data.cancelled_late', false);
    }

    public function test_cancelling_inside_the_cutoff_is_allowed_but_flagged_late(): void
    {
        Carbon::setTestNow('2026-12-10 08:00:00');
        $b = $this->business();
        $booking = $this->bookingAt($b, '2026-12-10 20:00:00');

        $this->api('POST', "bookings/{$booking->id}/cancel", $b['customer'])->assertOk()
            ->assertJsonPath('data.cancelled_late', true);
    }

    public function test_the_cutoff_comes_from_the_tenant(): void
    {
        Carbon::setTestNow('2026-12-10 08:00:00');
        $b = $this->business();
        $b['tenant']->update(['cancellation_cutoff_hours' => 6]);
        $booking = $this->bookingAt($b, '2026-12-10 20:00:00');

        $this->api('POST', "bookings/{$booking->id}/cancel", $b['customer'])->assertOk()
            ->assertJsonPath('data.cancelled_late', false);
    }

    public function test_a_cancelled_booking_cannot_be_cancelled_again(): void
    {
        Carbon::setTestNow('2026-12-10 08:00:00');
        $b = $this->business();
        $booking = $this->bookingAt($b, '2026-12-12 10:00:00');

        $this->api('POST', "bookings/{$booking->id}/cancel", $b['customer'])->assertOk();
        $this->api('POST', "bookings/{$booking->id}/cancel", $b['customer'])
            ->assertStatus(409)->assertJson(['code' => 'booking_not_changeable']);
    }

    public function test_cancellation_is_audited_and_keeps_the_row(): void
    {
        Carbon::setTestNow('2026-12-10 08:00:00');
        $b = $this->business();
        $booking = $this->bookingAt($b, '2026-12-12 10:00:00');

        $this->api('POST', "bookings/{$booking->id}/cancel", $b['customer'])->assertOk();
        $this->assertDatabaseHas('bookings', ['id' => $booking->id, 'status' => 'cancelled']);
        $this->assertDatabaseHas('audit_logs', ['auditable_id' => $booking->id, 'action' => 'booking.cancelled']);
    }
}
