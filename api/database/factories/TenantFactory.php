<?php

namespace Database\Factories;

use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<Tenant> */
class TenantFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->company();

        return ['slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(1, 9999), 'name' => $name,
            'timezone' => 'UTC', 'cancellation_cutoff_hours' => 24, 'active' => true];
    }
}
