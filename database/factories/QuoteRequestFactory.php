<?php

namespace Database\Factories;

use App\Models\QuoteRequest;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<QuoteRequest>
 */
class QuoteRequestFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'company_name' => fake()->optional()->company(),
            'email' => fake()->unique()->safeEmail(),
            'phone' => fake()->phoneNumber(),
            'service_required' => fake()->randomElement(['Consulting', 'Web Development', 'Cloud Solutions', 'IT Support']),
            'budget' => fake()->randomElement(['$1k-$5k', '$5k-$10k', '$10k-$25k', '$25k+']),
            'details' => fake()->paragraph(),
            'attachment' => null,
            'status' => fake()->randomElement(['new', 'in_progress', 'quoted', 'accepted', 'rejected', 'closed']),
            'ip_address' => fake()->ipv4(),
        ];
    }
}
