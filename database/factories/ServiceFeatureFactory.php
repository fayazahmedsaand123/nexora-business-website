<?php

namespace Database\Factories;

use App\Models\Service;
use App\Models\ServiceFeature;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ServiceFeature>
 */
class ServiceFeatureFactory extends Factory
{
    public function definition(): array
    {
        return [
            'service_id' => Service::factory(),
            'feature' => fake()->sentence(4),
            'display_order' => fake()->numberBetween(0, 10),
        ];
    }
}
