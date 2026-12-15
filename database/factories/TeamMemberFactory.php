<?php

namespace Database\Factories;

use App\Models\TeamMember;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TeamMember>
 */
class TeamMemberFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'designation' => fake()->jobTitle(),
            'image' => null,
            'biography' => fake()->paragraph(),
            'email' => fake()->unique()->safeEmail(),
            'phone' => fake()->phoneNumber(),
            'linkedin' => fake()->optional()->url(),
            'facebook' => fake()->optional()->url(),
            'instagram' => fake()->optional()->url(),
            'display_order' => fake()->numberBetween(0, 20),
            'status' => 'active',
        ];
    }
}
