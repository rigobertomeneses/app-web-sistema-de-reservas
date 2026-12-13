<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LocaleTest extends TestCase
{
    use RefreshDatabase;

    public function test_messages_follow_accept_language_and_codes_do_not_change(): void
    {
        $b = $this->business();

        $this->withHeader('Accept-Language', 'es')->api('POST', 'bookings', $b['customer'])->assertStatus(422)
            ->assertHeader('Content-Language', 'es')
            ->assertJsonPath('code', 'validation_failed')
            ->assertJsonPath('errors.service_id.0', 'El campo servicio es obligatorio.');
    }

    public function test_tenant_errors_come_back_in_the_client_language_too(): void
    {
        // A public route: the tenant check runs before any authentication.
        $this->withHeader('Accept-Language', 'en')->api('POST', 'auth/login')->assertStatus(400)
            ->assertJsonPath('code', 'tenant_required')
            ->assertJsonPath('message', 'The X-Tenant header is required.');
    }

    public function test_unsupported_languages_fall_back_to_the_default(): void
    {
        $this->withHeader('Accept-Language', 'de')->api('POST', 'auth/login')->assertStatus(400)
            ->assertHeader('Content-Language', 'en');
    }
}
