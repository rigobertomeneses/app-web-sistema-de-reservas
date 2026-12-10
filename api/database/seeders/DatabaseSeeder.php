<?php

namespace Database\Seeders;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\Service;
use App\Models\StaffMember;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

/**
 * Two fictional businesses. Both have users with the same emails on purpose: accounts are per tenant, so
 * owner@example.com logs into Northwind or Lumen depending on the X-Tenant header. Password for every user: password.
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->business('northwind', 'Northwind Barbers', 'America/Bogota', [
            ['Classic haircut', 30, 2500], ['Beard trim', 20, 1500], ['Haircut and beard', 50, 3500],
        ], ['Alex Rivera', 'Sam Torres']);

        $this->business('lumen', 'Lumen Spa', 'America/Mexico_City', [
            ['Relaxing massage', 60, 6000], ['Facial treatment', 45, 4500],
        ], ['Jordan Lee']);
    }

    /**
     * @param  array<int, array{0: string, 1: int, 2: int}>  $services
     * @param  array<int, string>  $staffNames
     */
    private function business(string $slug, string $name, string $timezone, array $services, array $staffNames): void
    {
        $tenant = Tenant::factory()->create(['slug' => $slug, 'name' => $name, 'timezone' => $timezone]);

        User::factory()->owner()->create(['tenant_id' => $tenant->id, 'name' => "$name Owner", 'email' => 'owner@example.com']);
        $staffUser = User::factory()->staff()->create(['tenant_id' => $tenant->id, 'name' => $staffNames[0], 'email' => 'staff@example.com']);
        $customer = User::factory()->create(['tenant_id' => $tenant->id, 'name' => 'Casey Morgan', 'email' => 'customer@example.com']);

        $serviceModels = collect($services)->map(fn (array $s) => Service::factory()->create([
            'tenant_id' => $tenant->id, 'name' => $s[0], 'duration_minutes' => $s[1], 'price_cents' => $s[2],
        ]));

        $staff = collect($staffNames)->map(fn (string $staffName, int $i) => StaffMember::factory()->create([
            'tenant_id' => $tenant->id, 'name' => $staffName, 'user_id' => $i === 0 ? $staffUser->id : null,
        ]));

        foreach ([1, 2, 3] as $day) {
            $service = $serviceModels[$day % $serviceModels->count()];
            $start = Carbon::now()->addDays($day)->setTime(10, 0);
            Booking::factory()->at($start, $service->duration_minutes)->create([
                'tenant_id' => $tenant->id,
                'service_id' => $service->id,
                'staff_member_id' => $staff[$day % $staff->count()]->id,
                'customer_id' => $customer->id,
                'price_cents' => $service->price_cents,
                'status' => $day === 1 ? BookingStatus::Confirmed : BookingStatus::Pending,
            ]);
        }
    }
}
