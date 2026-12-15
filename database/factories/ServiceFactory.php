<?php

namespace Database\Factories;

use App\Models\Service;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Service>
 */
class ServiceFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->words(3, true);

        return [
            'name' => ucfirst($name),
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(1, 99999),
            'image' => null,
            'icon' => fake()->randomElement(['briefcase', 'chart', 'code', 'shield', 'users']),
            'short_description' => fake()->sentence(12),
            'full_description' => fake()->paragraphs(3, true),
            'status' => 'active',
            'display_order' => fake()->numberBetween(0, 20),
        ];
    }
}
