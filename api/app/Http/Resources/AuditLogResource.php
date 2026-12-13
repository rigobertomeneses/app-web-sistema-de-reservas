<?php

namespace App\Http\Resources;

use App\Models\AuditLog;
use App\Models\Booking;
use App\Models\Service;
use App\Models\StaffMember;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin AuditLog */
class AuditLogResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'action' => $this->action,
            'auditable_type' => class_basename((string) $this->auditable_type),
            'auditable_id' => $this->auditable_id,
            'subject' => $this->subject(),
            'changes' => $this->changes,
            'user' => new UserResource($this->whenLoaded('user')),
            'created_at' => $this->created_at->toIso8601String(),
        ];
    }

    /** A human label for what changed ("#12 · Casey Morgan · Corte y barba"), so clients need no extra request. */
    private function subject(): ?string
    {
        $model = $this->resource->relationLoaded('auditable') ? $this->auditable : null;

        return match (true) {
            $model instanceof Booking => "#{$model->id} · {$model->customer?->name} · {$model->service?->name}",
            $model instanceof Service, $model instanceof StaffMember => $model->name,
            default => null,
        };
    }
}
