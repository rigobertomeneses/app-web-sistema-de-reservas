<?php

namespace Database\Factories;

use App\Models\Service;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Service> */
class ServiceFactory extends Factory
{
    public function definition(): array
    {
        return ['tenant_id' => Tenant::factory(), 'name' => ucfirst(fake()->words(2, true)),
            'description' => fake()->sentence(), 'duration_minutes' => 30, 'price_cents' => 2500, 'active' => true];
    }
}
