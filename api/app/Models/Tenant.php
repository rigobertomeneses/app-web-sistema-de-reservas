<?php

namespace App\Models;

use Database\Factories\TenantFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $slug
 * @property string $name
 * @property string $timezone
 * @property int $cancellation_cutoff_hours
 * @property bool $active
 */
class Tenant extends Model
{
    /** @use HasFactory<TenantFactory> */
    use HasFactory;

    protected $fillable = ['slug', 'name', 'timezone', 'cancellation_cutoff_hours', 'active'];

    protected function casts(): array
    {
        return ['active' => 'boolean', 'cancellation_cutoff_hours' => 'integer'];
    }
}
