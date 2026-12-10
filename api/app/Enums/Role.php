<?php

namespace App\Enums;

enum Role: string
{
    case Owner = 'owner';
    case Staff = 'staff';
    case Customer = 'customer';

    public function managesTenant(): bool
    {
        return $this === self::Owner || $this === self::Staff;
    }
}
