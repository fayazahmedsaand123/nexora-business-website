<?php

namespace Database\Factories;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<BlogPost>
 */
class BlogPostFactory extends Factory
{
    public function definition(): array
    {
        $title = fake()->unique()->sentence(5);

        return [
            'blog_category_id' => BlogCategory::factory(),
            'user_id' => User::factory(),
            'title' => $title,
            'slug' => Str::slug($title).'-'.fake()->unique()->numberBetween(1, 99999),
            'featured_image' => null,
            'short_description' => fake()->sentence(15),
            'content' => fake()->paragraphs(6, true),
            'meta_title' => $title,
            'meta_description' => fake()->sentence(),
            'status' => fake()->randomElement(['draft', 'published']),
            'published_at' => now(),
            'views' => fake()->numberBetween(0, 5000),
        ];
    }
}
