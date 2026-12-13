<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\AvailabilityRequest;
use App\Models\Booking;
use App\Models\StaffMember;
use App\Support\Tenancy\CurrentTenant;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;

/**
 * Busy intervals per staff member for one day of the business, so clients can grey out taken slots. It only says
 * WHEN someone is busy, never with whom: any signed-in customer can call it. It does not reserve anything; the 409
 * from ScheduleBooking stays the only guarantee.
 */
class AvailabilityController extends Controller
{
    public function __invoke(AvailabilityRequest $request, CurrentTenant $current): JsonResponse
    {
        $timezone = $current->getOrFail()->timezone;
        $dayStart = Carbon::createFromFormat('Y-m-d', $request->string('date')->value(), $timezone)->startOfDay();
        $dayEnd = $dayStart->copy()->addDay();

        $staff = StaffMember::query()
            ->where('active', true)
            ->when($request->filled('staff_member_id'), fn ($q) => $q->whereKey($request->integer('staff_member_id')))
            ->orderBy('name')
            ->get(['id', 'name']);

        $busy = Booking::query()
            ->whereIn('staff_member_id', $staff->pluck('id'))
            ->whereIn('status', BookingStatus::blocking())
            ->where('starts_at', '<', $dayEnd->copy()->utc())
            ->where('ends_at', '>', $dayStart->copy()->utc())
            ->orderBy('starts_at')
            ->get(['staff_member_id', 'starts_at', 'ends_at'])
            ->groupBy('staff_member_id');

        return response()->json(['data' => [
            'date' => $dayStart->toDateString(),
            'timezone' => $timezone,
            'staff' => $staff->map(fn (StaffMember $member) => [
                'staff_member_id' => $member->id,
                'name' => $member->name,
                'busy' => $busy->get($member->id, collect())->map(fn (Booking $b) => [
                    'starts_at' => $b->starts_at->toIso8601String(),
                    'ends_at' => $b->ends_at->toIso8601String(),
                ])->values(),
            ])->values(),
        ]]);
    }
}
