<?php

namespace Database\Factories;

use App\Models\Page;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Page>
 */
class PageFactory extends Factory
{
    public function definition(): array
    {
        $title = fake()->unique()->sentence(4);

        return [
            'title' => $title,
            'slug' => Str::slug($title).'-'.fake()->unique()->numberBetween(1, 99999),
            'description' => fake()->paragraph(),
            'content' => fake()->paragraphs(4, true),
            'featured_image' => null,
            'meta_title' => $title,
            'meta_description' => fake()->sentence(),
            'meta_keywords' => 'business, corporate, services',
            'status' => fake()->randomElement(['draft', 'published']),
            'published_at' => now(),
        ];
    }
}
