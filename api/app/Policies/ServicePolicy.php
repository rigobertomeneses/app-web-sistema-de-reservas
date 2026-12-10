<?php

namespace App\Policies;

use App\Models\User;

class ServicePolicy
{
    public function manage(User $user): bool
    {
        return $user->isOwner();
    }
}
