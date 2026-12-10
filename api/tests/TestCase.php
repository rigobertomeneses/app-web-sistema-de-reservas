<?php

namespace Tests;

use App\Models\Service;
use App\Models\StaffMember;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Http\JsonResponse;
use Illuminate\Testing\TestResponse;
use Laravel\Sanctum\Sanctum;

abstract class TestCase extends BaseTestCase
{
    /**
     * Calls the API as $user with the X-Tenant header of $tenant (defaults to the user's own tenant).
     *
     * @param  array<string, mixed>  $data
     * @return TestResponse<JsonResponse>
     */
    protected function api(string $method, string $uri, ?User $user = null, array $data = [], ?Tenant $tenant = null): TestResponse
    {
        if ($user !== null) {
            Sanctum::actingAs($user);
        }
        $slug = ($tenant ?? $user?->tenant)?->slug;

        return $this->withHeaders(array_filter(['X-Tenant' => $slug, 'Accept' => 'application/json']))
            ->json($method, '/api/v1/'.ltrim($uri, '/'), $data);
    }

    /** @return array{tenant: Tenant, owner: User, staff: User, customer: User, service: Service, member: StaffMember} */
    protected function business(): array
    {
        $tenant = Tenant::factory()->create();

        return [
            'tenant' => $tenant,
            'owner' => User::factory()->owner()->for($tenant)->create(),
            'staff' => User::factory()->staff()->for($tenant)->create(),
            'customer' => User::factory()->for($tenant)->create(),
            'service' => Service::factory()->for($tenant)->create(['duration_minutes' => 30]),
            'member' => StaffMember::factory()->for($tenant)->create(),
        ];
    }
}
