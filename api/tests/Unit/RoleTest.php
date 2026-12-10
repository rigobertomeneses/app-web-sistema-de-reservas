<?php

namespace Tests\Unit;

use App\Enums\BookingStatus;
use App\Enums\Role;
use PHPUnit\Framework\TestCase;

class RoleTest extends TestCase
{
    public function test_owner_and_staff_manage_the_tenant_but_customers_do_not(): void
    {
        $this->assertTrue(Role::Owner->managesTenant());
        $this->assertTrue(Role::Staff->managesTenant());
        $this->assertFalse(Role::Customer->managesTenant());
    }

    public function test_cancelled_bookings_do_not_block_a_slot(): void
    {
        $this->assertSame(['pending', 'confirmed'], BookingStatus::blocking());
    }
}
