<?php

namespace App\Models;

use App\Support\Tenancy\BelongsToTenant;
use Database\Factories\ServiceFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property int $tenant_id
 * @property string $name
 * @property string|null $description
 * @property int $duration_minutes
 * @property int $price_cents
 * @property bool $active
 */
class Service extends Model
{
    /** @use HasFactory<ServiceFactory> */
    use BelongsToTenant, HasFactory;

    protected $fillable = ['name', 'description', 'duration_minutes', 'price_cents', 'active'];

    protected function casts(): array
    {
        return ['active' => 'boolean', 'duration_minutes' => 'integer', 'price_cents' => 'integer'];
    }
}
