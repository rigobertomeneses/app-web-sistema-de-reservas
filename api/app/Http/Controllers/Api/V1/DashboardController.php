<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\DashboardRequest;
use App\Models\Booking;
use App\Support\Tenancy\CurrentTenant;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;

/**
 * The figures of the panel's "Today" screen, computed in the business's timezone. Owners and staff only: a customer
 * has no business seeing the shop's revenue.
 */
class DashboardController extends Controller
{
    public function __invoke(DashboardRequest $request, CurrentTenant $current): JsonResponse
    {
        abort_unless($request->user()->managesTenant(), 403);

        $timezone = $current->getOrFail()->timezone;
        $day = $request->filled('date')
            ? Carbon::createFromFormat('Y-m-d', $request->string('date')->value(), $timezone)->startOfDay()
            : Carbon::now($timezone)->startOfDay();
        $week = $day->copy()->startOfWeek(Carbon::MONDAY);
        $month = $day->copy()->startOfMonth();

        return response()->json(['data' => [
            'date' => $day->toDateString(),
            'timezone' => $timezone,
            'bookings_today' => $this->active($day, $day->copy()->addDay())->count(),
            'bookings_same_day_last_week' => $this->active($day->copy()->subWeek(), $day->copy()->subWeek()->addDay())->count(),
            'pending_to_confirm' => Booking::query()
                ->where('status', BookingStatus::Pending)
                ->where('starts_at', '>=', now())
                ->count(),
            'revenue_week_cents' => (int) $this->active($week, $week->copy()->addWeek())->sum('price_cents'),
            'revenue_previous_week_cents' => (int) $this->active($week->copy()->subWeek(), $week)->sum('price_cents'),
            'late_cancellations_month' => Booking::query()
                ->where('cancelled_late', true)
                ->whereBetween('cancelled_at', [$month->copy()->utc(), $month->copy()->addMonth()->utc()])
                ->count(),
        ]]);
    }

    /**
     * Bookings that still count (pending or confirmed) starting in [from, to).
     *
     * @return Builder<Booking>
     */
    private function active(Carbon $from, Carbon $to): Builder
    {
        return Booking::query()
            ->whereIn('status', BookingStatus::blocking())
            ->where('starts_at', '>=', $from->copy()->utc())
            ->where('starts_at', '<', $to->copy()->utc());
    }
}
