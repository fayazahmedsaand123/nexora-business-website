<?php

namespace Database\Factories;

use App\Models\Project;
use App\Models\ProjectImage;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProjectImage>
 */
class ProjectImageFactory extends Factory
{
    public function definition(): array
    {
        return [
            'project_id' => Project::factory(),
            'image' => 'assets/images/projects/placeholder.jpg',
            'caption' => fake()->sentence(3),
            'display_order' => fake()->numberBetween(0, 10),
        ];
    }
}
