<?php

namespace Database\Factories;

use App\Models\Testimonial;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Testimonial>
 */
class TestimonialFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'image' => null,
            'designation' => fake()->jobTitle(),
            'company' => fake()->company(),
            'rating' => fake()->numberBetween(3, 5),
            'review' => fake()->paragraph(),
            'is_approved' => fake()->boolean(70),
            'display_order' => fake()->numberBetween(0, 20),
        ];
    }
}
