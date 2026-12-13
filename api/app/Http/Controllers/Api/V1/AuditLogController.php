<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\AuditLogResource;
use App\Models\AuditLog;
use App\Models\Booking;
use App\Models\Service;
use App\Models\StaffMember;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class AuditLogController extends Controller
{
    private const TYPES = ['booking' => Booking::class, 'service' => Service::class, 'staff' => StaffMember::class];

    public function index(Request $request): AnonymousResourceCollection
    {
        abort_unless($request->user()->isOwner(), 403);
        $request->validate(['type' => ['sometimes', Rule::in(array_keys(self::TYPES))]]);

        $logs = AuditLog::query()
            ->with(['user', 'auditable' => fn (MorphTo $morph) => $morph->morphWith([Booking::class => ['customer', 'service']])])
            ->when($request->filled('type'), fn ($q) => $q->where('auditable_type', self::TYPES[$request->string('type')->value()]))
            ->latest('created_at')
            ->latest('id')
            ->paginate(50);

        return AuditLogResource::collection($logs);
    }
}
