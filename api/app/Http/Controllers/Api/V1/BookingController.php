<?php

namespace App\Http\Controllers\Api\V1;

use App\Actions\ChangeBookingStatus;
use App\Actions\ScheduleBooking;
use App\Enums\BookingNoticeKind;
use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\ListBookingsRequest;
use App\Http\Requests\StoreBookingRequest;
use App\Http\Requests\UpdateBookingRequest;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use App\Models\Service;
use App\Models\StaffMember;
use App\Models\User;
use App\Notifications\BookingNotice;
use App\Support\Tenancy\CurrentTenant;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Gate;

class BookingController extends Controller
{
    /**
     * Lists bookings with filters. `counts` (top level) gives the totals per status for the same filters without the
     * status one, so the panel can label its status tabs without a second request.
     */
    public function index(ListBookingsRequest $request): AnonymousResourceCollection
    {
        $user = $request->user();
        $search = trim($request->string('search')->value());
        // `from` and `to` are days of the business, so "today" means today in its timezone, not in UTC.
        $timezone = app(CurrentTenant::class)->getOrFail()->timezone;

        $base = Booking::query()
            ->when(! $user->managesTenant(), fn ($q) => $q->where('customer_id', $user->id))
            ->when($request->filled('staff_member_id'), fn ($q) => $q->where('staff_member_id', $request->integer('staff_member_id')))
            ->when($request->filled('from'), fn ($q) => $q->where('starts_at', '>=', Carbon::parse($request->string('from'), $timezone)->startOfDay()->utc()))
            ->when($request->filled('to'), fn ($q) => $q->where('starts_at', '<', Carbon::parse($request->string('to'), $timezone)->addDay()->startOfDay()->utc()))
            ->when($search !== '', fn ($q) => $q->where(fn ($w) => $w
                ->whereKey(ctype_digit(ltrim($search, '#')) ? (int) ltrim($search, '#') : 0)
                ->orWhereHas('customer', fn ($c) => $c
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%"))));

        /** @var array<string, int> $byStatus */
        $byStatus = (clone $base)->toBase()->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status')->all();
        $counts = ['all' => array_sum($byStatus)];
        foreach (BookingStatus::cases() as $status) {
            $counts[$status->value] = (int) ($byStatus[$status->value] ?? 0);
        }

        $bookings = $base
            ->with(['service', 'staffMember', 'customer'])
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->orderBy('starts_at')
            ->paginate($request->integer('per_page', 20));

        return BookingResource::collection($bookings)->additional(['counts' => $counts]);
    }

    public function store(StoreBookingRequest $request, ScheduleBooking $schedule): BookingResource
    {
        $user = $request->user();
        $customer = $user;
        if ($request->filled('customer_id')) {
            Gate::authorize('bookForOthers', Booking::class);
            $customer = User::query()->findOrFail($request->integer('customer_id'));
        }

        $booking = $schedule->create(
            $customer,
            Service::query()->findOrFail($request->integer('service_id')),
            StaffMember::query()->findOrFail($request->integer('staff_member_id')),
            Carbon::parse($request->string('starts_at')),
            $request->input('notes'),
        );
        if ($customer->id !== $user->id) {
            $this->notifyCustomer($booking, BookingNoticeKind::Created, $user);
        }

        return new BookingResource($booking->load(['service', 'staffMember', 'customer']));
    }

    public function show(Booking $booking): BookingResource
    {
        Gate::authorize('view', $booking);

        return new BookingResource($booking->load(['service', 'staffMember', 'customer']));
    }

    public function update(UpdateBookingRequest $request, Booking $booking, ScheduleBooking $schedule): BookingResource
    {
        Gate::authorize('update', $booking);

        if ($request->hasAny(['starts_at', 'staff_member_id'])) {
            $staff = $request->filled('staff_member_id')
                ? StaffMember::query()->findOrFail($request->integer('staff_member_id'))
                : $booking->loadMissing('staffMember')->staffMember;
            $startsAt = $request->filled('starts_at') ? Carbon::parse($request->string('starts_at')) : $booking->starts_at;
            $schedule->reschedule($booking, $staff, $startsAt);
            $this->notifyCustomer($booking, BookingNoticeKind::Rescheduled, $request->user());
        }
        if ($request->has('notes')) {
            $booking->update(['notes' => $request->input('notes')]);
        }

        return new BookingResource($booking->refresh()->load(['service', 'staffMember', 'customer']));
    }

    public function confirm(Request $request, Booking $booking, ChangeBookingStatus $status): BookingResource
    {
        Gate::authorize('confirm', $booking);

        $status->confirm($booking);
        $this->notifyCustomer($booking, BookingNoticeKind::Confirmed, $request->user());

        return new BookingResource($booking->load(['service', 'staffMember', 'customer']));
    }

    public function cancel(Request $request, Booking $booking, ChangeBookingStatus $status): BookingResource
    {
        Gate::authorize('cancel', $booking);

        $status->cancel($booking);
        $this->notifyCustomer($booking, BookingNoticeKind::Cancelled, $request->user());

        return new BookingResource($booking->load(['service', 'staffMember', 'customer']));
    }

    /** After the change is committed: the customer hears about it, in the channels they chose. */
    private function notifyCustomer(Booking $booking, BookingNoticeKind $kind, User $actor): void
    {
        $booking->loadMissing('customer')->customer->notify(new BookingNotice($booking, $kind, $actor->id === $booking->customer_id));
    }
}
