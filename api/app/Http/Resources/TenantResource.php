<?php

namespace App\Http\Resources;

use App\Models\Tenant;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * What clients need to know about the business: its name for the header, its timezone to show and pick times in,
 * and how many hours before a booking a cancellation stops being free.
 *
 * @mixin Tenant
 */
class TenantResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'slug' => $this->slug,
            'name' => $this->name,
            'timezone' => $this->timezone,
            'cancellation_cutoff_hours' => $this->cancellation_cutoff_hours,
        ];
    }
}
