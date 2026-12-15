<?php

namespace App\Policies;

use App\Models\Service;
use App\Models\User;

/**
 * Example policy demonstrating permission-based authorization.
 * Additional model policies follow the same pattern.
 */
class ServicePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('services.view');
    }

    public function view(User $user, Service $service): bool
    {
        return $user->can('services.view');
    }

    public function create(User $user): bool
    {
        return $user->can('services.create');
    }

    public function update(User $user, Service $service): bool
    {
        return $user->can('services.edit');
    }

    public function delete(User $user, Service $service): bool
    {
        return $user->can('services.delete');
    }
}
