<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_returns_a_token_and_the_user(): void
    {
        $b = $this->business();

        $this->withHeader('X-Tenant', $b['tenant']->slug)
            ->postJson('/api/v1/auth/login', ['email' => $b['owner']->email, 'password' => 'password'])
            ->assertOk()->assertJsonStructure(['token', 'user' => ['id', 'name', 'email', 'role']])
            ->assertJsonPath('user.role', 'owner')
            ->assertJsonPath('tenant.slug', $b['tenant']->slug)
            ->assertJsonStructure(['tenant' => ['name', 'timezone', 'cancellation_cutoff_hours']]);
        $this->api('GET', 'auth/me', $b['customer'])->assertOk()->assertJsonPath('tenant.slug', $b['tenant']->slug);
    }

    public function test_a_token_expires_after_the_configured_lifetime(): void
    {
        $b = $this->business();
        $token = $this->withHeader('X-Tenant', $b['tenant']->slug)
            ->postJson('/api/v1/auth/login', ['email' => $b['owner']->email, 'password' => 'password'])
            ->assertOk()->json('token');

        $this->travel(config('sanctum.expiration') + 1)->minutes();
        $this->app['auth']->forgetGuards();

        $this->withHeaders(['X-Tenant' => $b['tenant']->slug, 'Authorization' => "Bearer {$token}"])
            ->getJson('/api/v1/auth/me')
            ->assertUnauthorized()->assertJsonPath('code', 'unauthenticated');
    }

    public function test_the_panel_origin_passes_cors_and_others_do_not(): void
    {
        $preflight = fn (string $origin) => $this->call('OPTIONS', '/api/v1/auth/login', server: [
            'HTTP_ORIGIN' => $origin,
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
        ]);

        $this->assertSame('http://localhost:5173', $preflight('http://localhost:5173')->headers->get('Access-Control-Allow-Origin'));
        $this->assertNull($preflight('https://evil.example.com')->headers->get('Access-Control-Allow-Origin'));
    }

    public function test_wrong_password_is_a_validation_error(): void
    {
        $b = $this->business();

        $this->withHeader('X-Tenant', $b['tenant']->slug)
            ->postJson('/api/v1/auth/login', ['email' => $b['owner']->email, 'password' => 'wrong-password'])
            ->assertUnprocessable()->assertJson(['code' => 'validation_failed']);
    }

    public function test_register_always_creates_a_customer(): void
    {
        $b = $this->business();

        $this->withHeader('X-Tenant', $b['tenant']->slug)->postJson('/api/v1/auth/register', [
            'name' => 'New Client', 'email' => 'new@example.com', 'password' => 'secret-pass', 'role' => 'owner',
        ])->assertCreated()->assertJsonPath('user.role', 'customer');
        $this->assertDatabaseHas('users', ['email' => 'new@example.com', 'tenant_id' => $b['tenant']->id, 'role' => 'customer']);
    }

    public function test_login_is_rate_limited(): void
    {
        $b = $this->business();
        $attempt = fn () => $this->withHeader('X-Tenant', $b['tenant']->slug)
            ->postJson('/api/v1/auth/login', ['email' => $b['owner']->email, 'password' => 'wrong-password']);

        foreach (range(1, 5) as $_) {
            $attempt()->assertUnprocessable();
        }
        $attempt()->assertStatus(429)->assertJson(['code' => 'rate_limited']);
    }

    public function test_protected_routes_need_a_token(): void
    {
        $b = $this->business();

        $this->withHeader('X-Tenant', $b['tenant']->slug)->getJson('/api/v1/bookings')
            ->assertUnauthorized()->assertJson(['code' => 'unauthenticated']);
    }
}
