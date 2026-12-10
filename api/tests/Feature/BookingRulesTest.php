<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class BookingRulesTest extends TestCase
{
    use RefreshDatabase;

    private array $b;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-12-10 08:00:00');
        $this->b = $this->business();
    }

    private function existing(string $start, BookingStatus $status = BookingStatus::Pending): Booking
    {
        return Booking::factory()->at(Carbon::parse($start))->create([
            'tenant_id' => $this->b['tenant']->id, 'service_id' => $this->b['service']->id,
            'staff_member_id' => $this->b['member']->id, 'customer_id' => $this->b['customer']->id, 'status' => $status,
        ]);
    }

    private function book(string $start)
    {
        return $this->api('POST', 'bookings', $this->b['customer'], [
            'service_id' => $this->b['service']->id, 'staff_member_id' => $this->b['member']->id, 'starts_at' => $start,
        ]);
    }

    public function test_booking_takes_duration_and_price_from_the_service(): void
    {
        $this->book('2026-12-11 10:00:00')->assertCreated()
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.price_cents', $this->b['service']->price_cents)
            ->assertJsonPath('data.ends_at', Carbon::parse('2026-12-11 10:30:00')->toIso8601String());
    }

    public function test_overlapping_booking_for_the_same_staff_member_is_a_conflict(): void
    {
        $this->existing('2026-12-11 10:00:00');

        $this->book('2026-12-11 10:15:00')->assertStatus(409)->assertJson(['code' => 'slot_unavailable']);
        $this->assertSame(1, Booking::query()->count());
    }

    public function test_touching_edges_do_not_overlap(): void
    {
        $this->existing('2026-12-11 10:00:00');

        $this->book('2026-12-11 10:30:00')->assertCreated();
        $this->book('2026-12-11 09:30:00')->assertCreated();
    }

    public function test_cancelled_bookings_free_the_slot(): void
    {
        $this->existing('2026-12-11 10:00:00', BookingStatus::Cancelled);

        $this->book('2026-12-11 10:00:00')->assertCreated();
    }

    public function test_bookings_in_the_past_are_rejected(): void
    {
        $this->book('2026-12-09 10:00:00')->assertUnprocessable()->assertJsonValidationErrors('starts_at');
    }

    public function test_reschedule_into_a_taken_slot_is_a_conflict_but_moving_inside_its_own_slot_is_not(): void
    {
        $this->existing('2026-12-11 11:00:00');
        $mine = $this->existing('2026-12-11 10:00:00');

        $this->api('PATCH', "bookings/{$mine->id}", $this->b['customer'], ['starts_at' => '2026-12-11 10:45:00'])
            ->assertStatus(409);
        $this->api('PATCH', "bookings/{$mine->id}", $this->b['customer'], ['starts_at' => '2026-12-11 10:15:00'])
            ->assertOk()->assertJsonPath('data.starts_at', Carbon::parse('2026-12-11 10:15:00')->toIso8601String());
        $this->assertDatabaseHas('audit_logs', ['auditable_id' => $mine->id, 'action' => 'booking.rescheduled']);
    }

    public function test_staff_can_book_for_a_customer_but_a_customer_cannot_book_for_someone_else(): void
    {
        $other = User::factory()->for($this->b['tenant'])->create();
        $payload = ['service_id' => $this->b['service']->id, 'staff_member_id' => $this->b['member']->id,
            'starts_at' => '2026-12-11 15:00:00', 'customer_id' => $other->id];

        $this->api('POST', 'bookings', $this->b['customer'], $payload)->assertForbidden();
        $this->api('POST', 'bookings', $this->b['staff'], $payload)->assertCreated()
            ->assertJsonPath('data.customer.id', $other->id);
    }
}
