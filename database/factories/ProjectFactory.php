<?php

namespace Database\Factories;

use App\Models\Project;
use App\Models\ProjectCategory;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    public function definition(): array
    {
        $title = fake()->unique()->sentence(4);
        $start = fake()->dateTimeBetween('-2 years', '-2 months');

        return [
            'project_category_id' => ProjectCategory::factory(),
            'title' => $title,
            'slug' => Str::slug($title).'-'.fake()->unique()->numberBetween(1, 99999),
            'image' => null,
            'client_name' => fake()->company(),
            'description' => fake()->paragraphs(3, true),
            'start_date' => $start,
            'completion_date' => fake()->dateTimeBetween($start, 'now'),
            'project_url' => fake()->optional()->url(),
            'status' => fake()->randomElement(['in_progress', 'completed', 'on_hold']),
            'is_featured' => fake()->boolean(40),
            'display_order' => fake()->numberBetween(0, 20),
        ];
    }
}
