<?php

namespace App\Policies;

use App\Models\Booking;
use App\Models\User;

/**
 * Tenant isolation is enforced by the global scope (another tenant's booking is a 404 before reaching here).
 * This policy decides by role and ownership inside the tenant.
 */
class BookingPolicy
{
    public function view(User $user, Booking $booking): bool
    {
        return $user->managesTenant() || $booking->customer_id === $user->id;
    }

    public function update(User $user, Booking $booking): bool
    {
        return $this->view($user, $booking);
    }

    public function cancel(User $user, Booking $booking): bool
    {
        return $this->view($user, $booking);
    }

    public function confirm(User $user): bool
    {
        return $user->managesTenant();
    }

    public function bookForOthers(User $user): bool
    {
        return $user->managesTenant();
    }
}
