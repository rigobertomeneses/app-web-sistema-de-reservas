<?php

namespace App\Http\Resources;

use App\Models\Booking;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Booking */
class BookingResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status->value,
            'starts_at' => $this->starts_at->toIso8601String(),
            'ends_at' => $this->ends_at->toIso8601String(),
            'price_cents' => $this->price_cents,
            'notes' => $this->notes,
            'cancelled_at' => $this->cancelled_at?->toIso8601String(),
            'cancelled_late' => $this->cancelled_late,
            'service' => new ServiceResource($this->whenLoaded('service')),
            'staff_member' => new StaffMemberResource($this->whenLoaded('staffMember')),
            'customer' => new UserResource($this->whenLoaded('customer')),
        ];
    }
}
