<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TenantResolutionTest extends TestCase
{
    use RefreshDatabase;

    public function test_missing_header_is_rejected(): void
    {
        $this->postJson('/api/v1/auth/login', ['email' => 'a@example.com', 'password' => 'x'])
            ->assertStatus(400)->assertJson(['code' => 'tenant_required']);
    }

    public function test_unknown_tenant_is_rejected(): void
    {
        $this->withHeader('X-Tenant', 'does-not-exist')
            ->postJson('/api/v1/auth/login', ['email' => 'a@example.com', 'password' => 'x'])
            ->assertStatus(404)->assertJson(['code' => 'tenant_not_found']);
    }

    public function test_token_of_one_tenant_is_rejected_with_another_tenants_header(): void
    {
        $a = $this->business();
        $b = $this->business();

        $this->api('GET', 'auth/me', $a['owner'], tenant: $b['tenant'])
            ->assertStatus(403)->assertJson(['code' => 'tenant_mismatch']);
    }

    public function test_same_email_logs_into_the_tenant_of_the_header(): void
    {
        $a = $this->business();
        $b = $this->business();
        User::factory()->owner()->for($a['tenant'])->create(['email' => 'shared@example.com']);
        User::factory()->for($b['tenant'])->create(['email' => 'shared@example.com']);

        $this->withHeader('X-Tenant', $b['tenant']->slug)
            ->postJson('/api/v1/auth/login', ['email' => 'shared@example.com', 'password' => 'password'])
            ->assertOk()->assertJsonPath('user.role', 'customer');
    }
}
