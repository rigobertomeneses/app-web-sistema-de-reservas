<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\PushToken;
use App\Models\Service;
use App\Models\StaffMember;
use App\Models\Tenant;
use App\Models\User;
use App\Notifications\Channels\ExpoPushChannel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class NotificationsTest extends TestCase
{
    use RefreshDatabase;

    private const TOKEN = 'ExponentPushToken[device-1]';

    /** @param array{tenant: Tenant, service: Service, member: StaffMember, customer: User} $b */
    private function bookingFor(array $b, string $start = '2026-12-12 10:00:00'): Booking
    {
        return Booking::factory()->at(Carbon::parse($start))->create([
            'tenant_id' => $b['tenant']->id, 'service_id' => $b['service']->id,
            'staff_member_id' => $b['member']->id, 'customer_id' => $b['customer']->id,
        ]);
    }

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-12-10 08:00:00');
        config(['services.expo.push_enabled' => false]);
    }

    public function test_confirming_a_booking_puts_a_notice_in_the_customers_inbox(): void
    {
        $b = $this->business();
        $booking = $this->bookingFor($b);

        $this->api('POST', "bookings/{$booking->id}/confirm", $b['staff'])->assertOk();

        $this->withHeader('Accept-Language', 'es')->api('GET', 'notifications', $b['customer'])->assertOk()
            ->assertJsonPath('meta.unread', 1)
            ->assertJsonPath('data.0.kind', 'confirmed')
            ->assertJsonPath('data.0.booking_id', $booking->id)
            ->assertJsonPath('data.0.title', 'Reserva confirmada')
            ->assertJsonPath('data.0.read_at', null);
    }

    public function test_with_a_real_queue_the_inbox_is_written_at_once_and_the_push_waits_for_a_worker(): void
    {
        config(['queue.default' => 'database']);
        $b = $this->business();
        $b['customer']->pushTokens()->create(['token' => self::TOKEN, 'platform' => 'android']);
        $booking = $this->bookingFor($b);

        $this->api('POST', "bookings/{$booking->id}/confirm", $b['staff'])->assertOk();

        $this->assertSame(1, $b['customer']->notifications()->count());
        $this->assertDatabaseCount('jobs', 1);
    }

    public function test_the_inbox_text_follows_the_request_language(): void
    {
        $b = $this->business();
        $booking = $this->bookingFor($b);
        $this->api('POST', "bookings/{$booking->id}/confirm", $b['owner'])->assertOk();

        $this->withHeader('Accept-Language', 'en')->api('GET', 'notifications', $b['customer'])
            ->assertJsonPath('data.0.title', 'Booking confirmed');
    }

    public function test_a_customer_cancelling_their_own_booking_gets_an_inbox_entry_but_no_push(): void
    {
        config(['services.expo.push_enabled' => true]);
        Http::fake();
        $b = $this->business();
        $b['customer']->pushTokens()->create(['token' => self::TOKEN, 'platform' => 'android']);
        $booking = $this->bookingFor($b);

        $this->withHeader('Accept-Language', 'es')->api('POST', "bookings/{$booking->id}/cancel", $b['customer'])->assertOk();

        $this->api('GET', 'notifications', $b['customer'])->assertJsonPath('data.0.kind', 'cancelled')
            ->assertJsonPath('data.0.body', fn (string $body) => str_starts_with($body, 'Cancelaste'));
        Http::assertNothingSent();
    }

    public function test_the_team_booking_for_a_customer_notifies_the_customer_but_not_their_own_booking(): void
    {
        $b = $this->business();
        $body = ['service_id' => $b['service']->id, 'staff_member_id' => $b['member']->id, 'starts_at' => '2026-12-11T15:00:00Z'];

        $this->api('POST', 'bookings', $b['customer'], $body)->assertCreated();
        $this->assertSame(0, $b['customer']->notifications()->count());

        $this->api('POST', 'bookings', $b['staff'], [...$body, 'customer_id' => $b['customer']->id, 'starts_at' => '2026-12-11T16:00:00Z'])->assertCreated();
        $this->assertSame('created', $b['customer']->notifications()->first()?->data['kind']);
    }

    public function test_turning_off_the_in_app_channel_skips_the_inbox(): void
    {
        $b = $this->business();
        $this->api('PUT', 'notification-preferences', $b['customer'], ['confirmations' => ['in_app' => false]])->assertOk()
            ->assertJsonPath('data.confirmations.in_app', false)
            ->assertJsonPath('data.confirmations.push', true);
        $booking = $this->bookingFor($b);

        $this->api('POST', "bookings/{$booking->id}/confirm", $b['staff'])->assertOk();

        $this->assertSame(0, $b['customer']->notifications()->count());
    }

    public function test_preferences_start_from_the_defaults_and_reject_unknown_values(): void
    {
        $b = $this->business();

        $this->api('GET', 'notification-preferences', $b['customer'])->assertOk()
            ->assertJsonPath('data.reminders.push', true)
            ->assertJsonPath('data.news.in_app', false);
        $this->api('PUT', 'notification-preferences', $b['customer'], ['reminders' => ['push' => 'often']])
            ->assertUnprocessable()->assertJsonValidationErrors('reminders.push');
    }

    public function test_marking_one_or_all_as_read(): void
    {
        $b = $this->business();
        foreach (['2026-12-12 10:00:00', '2026-12-12 12:00:00'] as $start) {
            $this->api('POST', "bookings/{$this->bookingFor($b, $start)->id}/confirm", $b['staff'])->assertOk();
        }
        $first = $b['customer']->notifications()->first();

        $this->api('POST', "notifications/{$first->id}/read", $b['customer'])->assertOk()
            ->assertJsonPath('data.read_at', fn ($v) => $v !== null);
        $this->api('GET', 'notifications?unread=1', $b['customer'])->assertJsonPath('meta.unread', 1)->assertJsonCount(1, 'data');

        $this->api('POST', 'notifications/read-all', $b['customer'])->assertNoContent();
        $this->api('GET', 'notifications', $b['customer'])->assertJsonPath('meta.unread', 0);
    }

    public function test_another_users_notification_is_not_found(): void
    {
        $b = $this->business();
        $other = User::factory()->for($b['tenant'])->create();
        $this->api('POST', "bookings/{$this->bookingFor($b)->id}/confirm", $b['staff'])->assertOk();
        $id = $b['customer']->notifications()->first()->id;

        $this->api('POST', "notifications/{$id}/read", $other)->assertNotFound();
        $this->api('GET', 'notifications', $other)->assertJsonCount(0, 'data');
    }

    public function test_registering_a_device_moves_it_to_the_signed_in_user(): void
    {
        $b = $this->business();
        $device = ['token' => self::TOKEN, 'platform' => 'android', 'locale' => 'en'];

        $this->api('POST', 'push-tokens', $b['customer'], $device)->assertNoContent();
        $this->api('POST', 'push-tokens', $b['owner'], $device)->assertNoContent();

        $this->assertSame(1, PushToken::query()->count());
        $this->assertSame($b['owner']->id, PushToken::query()->first()?->user_id);

        $this->api('DELETE', 'push-tokens', $b['owner'], ['token' => self::TOKEN])->assertNoContent();
        $this->assertSame(0, PushToken::query()->count());
    }

    public function test_a_malformed_push_token_is_rejected(): void
    {
        $b = $this->business();

        $this->api('POST', 'push-tokens', $b['customer'], ['token' => 'not-a-token', 'platform' => 'android'])
            ->assertUnprocessable()->assertJsonValidationErrors('token');
    }

    public function test_push_goes_to_expo_in_the_device_language_when_enabled(): void
    {
        config(['services.expo.push_enabled' => true]);
        Http::fake([ExpoPushChannel::ENDPOINT => Http::response(['data' => [['status' => 'ok']]])]);
        $b = $this->business();
        $b['customer']->pushTokens()->create(['token' => self::TOKEN, 'platform' => 'ios', 'locale' => 'en']);

        $this->api('POST', "bookings/{$this->bookingFor($b)->id}/confirm", $b['staff'])->assertOk();

        Http::assertSent(fn ($request) => $request->url() === ExpoPushChannel::ENDPOINT
            && $request[0]['to'] === self::TOKEN
            && $request[0]['title'] === 'Booking confirmed'
            && $request[0]['data']['kind'] === 'confirmed');
    }

    public function test_push_is_not_sent_while_disabled_or_turned_off(): void
    {
        Http::fake();
        $b = $this->business();
        $b['customer']->pushTokens()->create(['token' => self::TOKEN, 'platform' => 'android']);

        $this->api('POST', "bookings/{$this->bookingFor($b)->id}/confirm", $b['staff'])->assertOk();

        config(['services.expo.push_enabled' => true]);
        $this->api('PUT', 'notification-preferences', $b['customer'], ['confirmations' => ['push' => false]])->assertOk();
        $this->api('POST', "bookings/{$this->bookingFor($b, '2026-12-12 12:00:00')->id}/confirm", $b['staff'])->assertOk();

        Http::assertNothingSent();
        $this->assertSame(2, $b['customer']->notifications()->count());
    }

    public function test_a_device_expo_no_longer_knows_is_forgotten(): void
    {
        config(['services.expo.push_enabled' => true]);
        Http::fake([ExpoPushChannel::ENDPOINT => Http::response(['data' => [
            ['status' => 'error', 'details' => ['error' => 'DeviceNotRegistered']],
        ]])]);
        $b = $this->business();
        $b['customer']->pushTokens()->create(['token' => self::TOKEN, 'platform' => 'android']);

        $this->api('POST', "bookings/{$this->bookingFor($b)->id}/confirm", $b['staff'])->assertOk();

        $this->assertSame(0, PushToken::query()->count());
    }

    public function test_reminders_go_out_once_for_bookings_in_the_next_day(): void
    {
        $b = $this->business();
        $soon = $this->bookingFor($b, '2026-12-11 07:00:00');
        $later = $this->bookingFor($b, '2026-12-12 10:00:00');

        $this->artisan('bookings:remind')->assertSuccessful();
        $this->artisan('bookings:remind')->assertSuccessful();

        $reminders = $b['customer']->notifications()->get()->filter(fn ($n) => $n->data['kind'] === 'reminder');
        $this->assertCount(1, $reminders);
        $this->assertSame($soon->id, $reminders->first()->data['booking_id']);
        $this->assertNotNull($soon->refresh()->reminded_at);
        $this->assertNull($later->refresh()->reminded_at);
    }
}
