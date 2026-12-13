<?php

namespace Database\Seeders;

use App\Enums\BookingNoticeKind;
use App\Enums\BookingStatus;
use App\Models\AuditLog;
use App\Models\Booking;
use App\Models\Service;
use App\Models\StaffMember;
use App\Models\Tenant;
use App\Models\User;
use App\Notifications\BookingNotice;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

/**
 * Two fictional businesses with a realistic week around today, so every screen of the panel and the app has
 * something to show. Both have users with the same emails on purpose: accounts are per tenant, so
 * owner@example.com logs into Northwind or Lumen depending on the X-Tenant header. Password for every user: password.
 */
class DatabaseSeeder extends Seeder
{
    /** Same people in both businesses: different tenants, so they are different accounts. */
    private const CUSTOMERS = [
        ['Casey Morgan', 'customer@example.com'], ['Alex Park', 'alex.park@example.com'],
        ['Morgan Fox', 'morgan.fox@example.com'], ['Drew Nash', 'drew.nash@example.com'],
        ['Jamie Lane', 'jamie.lane@example.com'], ['Riley Tate', 'riley.tate@example.com'],
        ['Quinn Bell', 'quinn.bell@example.com'], ['Sky Holt', 'sky.holt@example.com'],
    ];

    /**
     * [day offset, staff index, local time, service index, customer index, status]. Status "late" is a late
     * cancellation. No two rows overlap for the same person with either business's durations.
     */
    private const SCHEDULE = [
        [-8, 0, '10:00', 0, 1, 'confirmed'], [-8, 1, '11:00', 2, 2, 'confirmed'], [-6, 0, '16:00', 1, 5, 'confirmed'],
        [-2, 1, '15:00', 2, 2, 'confirmed'], [-1, 0, '10:00', 0, 0, 'confirmed'],
        [0, 0, '09:00', 0, 1, 'confirmed'], [0, 0, '10:00', 2, 0, 'pending'], [0, 0, '13:00', 1, 5, 'confirmed'],
        [0, 0, '15:30', 2, 7, 'confirmed'], [0, 1, '09:30', 2, 2, 'confirmed'], [0, 1, '11:00', 0, 4, 'pending'],
        [0, 1, '14:00', 1, 3, 'late'],
        [1, 0, '09:30', 1, 6, 'pending'], [1, 1, '10:00', 1, 0, 'confirmed'], [1, 1, '12:00', 0, 7, 'cancelled'],
        [2, 0, '10:00', 0, 0, 'pending'], [2, 1, '16:00', 2, 1, 'confirmed'], [3, 0, '11:00', 2, 3, 'confirmed'],
    ];

    public function run(): void
    {
        $this->business('northwind', 'Northwind Barbers', 'America/Bogota', 12, 'Nora Owens', [
            ['Corte clásico', 'Corte a tijera y máquina, con lavado y peinado.', 30, 2000],
            ['Arreglo de barba', 'Perfilado con navaja y toalla caliente.', 20, 1500],
            ['Corte y barba', 'El combo completo: corte, barba y masaje facial.', 60, 3500],
        ], ['Jordan Lee', 'Sam Rivera']);

        $this->business('lumen', 'Lumen Spa', 'America/Mexico_City', 24, 'Lena Ortiz', [
            ['Masaje relajante', 'Masaje de cuerpo completo con aceites tibios.', 60, 6000],
            ['Tratamiento facial', 'Limpieza profunda e hidratación.', 45, 4500],
            ['Piedras calientes', 'Piedras volcánicas para soltar la tensión de la espalda.', 75, 8000],
        ], ['Jordan Lee', 'Sam Rivera']);
    }

    /**
     * @param  array<int, array{0: string, 1: string, 2: int, 3: int}>  $services
     * @param  array<int, string>  $staffNames
     */
    private function business(string $slug, string $name, string $timezone, int $cutoffHours, string $ownerName, array $services, array $staffNames): void
    {
        $tenant = Tenant::factory()->create([
            'slug' => $slug, 'name' => $name, 'timezone' => $timezone, 'cancellation_cutoff_hours' => $cutoffHours,
        ]);

        $owner = User::factory()->owner()->create(['tenant_id' => $tenant->id, 'name' => $ownerName, 'email' => 'owner@example.com']);
        $staffUser = User::factory()->staff()->create(['tenant_id' => $tenant->id, 'name' => $staffNames[0], 'email' => 'staff@example.com']);
        $customers = collect(self::CUSTOMERS)->map(fn (array $c) => User::factory()->create([
            'tenant_id' => $tenant->id, 'name' => $c[0], 'email' => $c[1],
        ]));

        $serviceModels = collect($services)->map(fn (array $s) => Service::factory()->create([
            'tenant_id' => $tenant->id, 'name' => $s[0], 'description' => $s[1], 'duration_minutes' => $s[2], 'price_cents' => $s[3],
        ]));

        $staff = collect($staffNames)->map(fn (string $staffName, int $i) => StaffMember::factory()->create([
            'tenant_id' => $tenant->id, 'name' => $staffName, 'user_id' => $i === 0 ? $staffUser->id : null,
        ]));

        foreach (self::SCHEDULE as [$day, $staffIndex, $time, $serviceIndex, $customerIndex, $status]) {
            $this->booking($tenant, $owner, $serviceModels[$serviceIndex], $staff[$staffIndex], $customers[$customerIndex],
                Carbon::now($timezone)->startOfDay()->addDays($day)->setTimeFromTimeString($time)->utc(), $status);
        }

        $this->audit($tenant, $owner, $serviceModels[2], 'service.updated', ['price_cents' => $services[2][3]], Carbon::now()->subDay());
        $this->demoNotices($customers[0]);
    }

    /** A reminder for the demo customer's next visit and a change made by the team, unread: every tone in the inbox. */
    private function demoNotices(User $customer): void
    {
        $upcoming = Booking::query()->withoutGlobalScope('tenant')
            ->with(['service' => fn ($q) => $q->withoutGlobalScope('tenant'), 'staffMember' => fn ($q) => $q->withoutGlobalScope('tenant'), 'tenant'])
            ->where('customer_id', $customer->id)->where('status', '!=', BookingStatus::Cancelled)
            ->where('starts_at', '>', Carbon::now())->orderBy('starts_at')->get();

        foreach ([[0, BookingNoticeKind::Reminder, 90], [1, BookingNoticeKind::Rescheduled, 25]] as [$index, $kind, $minutesAgo]) {
            $booking = $upcoming->get($index);
            if ($booking === null) {
                continue;
            }
            $customer->notify(new BookingNotice($booking, $kind));
            $customer->notifications()->latest()->first()?->forceFill(['created_at' => Carbon::now()->subMinutes($minutesAgo)])->save();
            if ($kind === BookingNoticeKind::Reminder) {
                $booking->forceFill(['reminded_at' => Carbon::now()->subMinutes($minutesAgo)])->save();
            }
        }
    }

    private function booking(Tenant $tenant, User $owner, Service $service, StaffMember $member, User $customer, Carbon $start, string $status): void
    {
        $booking = Booking::factory()->at($start, $service->duration_minutes)->create([
            'tenant_id' => $tenant->id, 'service_id' => $service->id, 'staff_member_id' => $member->id,
            'customer_id' => $customer->id, 'price_cents' => $service->price_cents,
            'status' => $status === 'late' ? BookingStatus::Cancelled : BookingStatus::from($status),
            'cancelled_at' => match ($status) {
                'late' => Carbon::now()->subHour(),
                'cancelled' => Carbon::now()->subDay(),
                default => null,
            },
            'cancelled_late' => $status === 'late',
        ]);

        $createdAt = $start->isPast() ? $start->copy()->subDays(2) : Carbon::now()->subHours(3 + $booking->id % 20);
        $this->audit($tenant, $customer, $booking, 'booking.created', ['starts_at' => $start->toIso8601String()], $createdAt);
        if ($status === 'confirmed') {
            $this->audit($tenant, $owner, $booking, 'booking.confirmed', null, $createdAt->copy()->addHour());
        }
        if ($status === 'late' || $status === 'cancelled') {
            $this->audit($tenant, $customer, $booking, 'booking.cancelled', ['late' => $status === 'late'], $booking->cancelled_at ?? Carbon::now());
        }

        // The demo customer opens the app with an inbox that tells what happened to their bookings.
        if ($customer->email === 'customer@example.com') {
            $notice = match ($status) {
                'confirmed' => [BookingNoticeKind::Confirmed, false, $createdAt->copy()->addHour()],
                'late', 'cancelled' => [BookingNoticeKind::Cancelled, true, $booking->cancelled_at ?? Carbon::now()],
                default => null,
            };
            if ($notice !== null) {
                $customer->notify(new BookingNotice($booking, $notice[0], $notice[1]));
                $customer->notifications()->latest()->first()?->forceFill([
                    'created_at' => $notice[2], 'read_at' => $notice[2]->lt(Carbon::now()->subDay()) ? $notice[2] : null,
                ])->save();
            }
        }
    }

    /** @param array<string, mixed>|null $changes */
    private function audit(Tenant $tenant, User $user, Booking|Service $subject, string $action, ?array $changes, Carbon $at): void
    {
        $log = new AuditLog(['user_id' => $user->id, 'action' => $action, 'changes' => $changes]);
        $log->forceFill(['tenant_id' => $tenant->id, 'created_at' => $at]);
        $log->auditable()->associate($subject);
        $log->save();
    }
}
