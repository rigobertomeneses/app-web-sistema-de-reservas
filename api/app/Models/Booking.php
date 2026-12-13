<?php

namespace App\Models;

use App\Enums\BookingStatus;
use App\Support\Tenancy\BelongsToTenant;
use Database\Factories\BookingFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $tenant_id
 * @property int $service_id
 * @property int $staff_member_id
 * @property int $customer_id
 * @property Carbon $starts_at
 * @property Carbon $ends_at
 * @property BookingStatus $status
 * @property int $price_cents
 * @property string|null $notes
 * @property Carbon|null $cancelled_at
 * @property bool $cancelled_late
 * @property Carbon|null $reminded_at
 */
class Booking extends Model
{
    /** @use HasFactory<BookingFactory> */
    use BelongsToTenant, HasFactory;

    // Status, price, customer and cancellation fields are set by actions, never mass-assigned from input.
    protected $fillable = ['notes'];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'cancelled_late' => 'boolean',
            'reminded_at' => 'datetime',
            'status' => BookingStatus::class,
            'price_cents' => 'integer',
        ];
    }

    /** @return BelongsTo<Service, $this> */
    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    /** @return BelongsTo<StaffMember, $this> */
    public function staffMember(): BelongsTo
    {
        return $this->belongsTo(StaffMember::class);
    }

    /** @return BelongsTo<User, $this> */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    /**
     * Bookings that keep the staff member busy and intersect [start, end). Touching edges do not overlap:
     * a 10:00-10:30 booking and a 10:30-11:00 booking can coexist.
     *
     * @param  Builder<Booking>  $query
     */
    public function scopeOverlapping(Builder $query, int $staffMemberId, Carbon $start, Carbon $end, ?int $ignoreId = null): void
    {
        $query->where('staff_member_id', $staffMemberId)
            ->whereIn('status', BookingStatus::blocking())
            ->where('starts_at', '<', $end)
            ->where('ends_at', '>', $start)
            ->when($ignoreId !== null, fn (Builder $q) => $q->whereKeyNot($ignoreId));
    }

    public function isChangeable(): bool
    {
        return $this->status !== BookingStatus::Cancelled && $this->starts_at->isFuture();
    }
}
