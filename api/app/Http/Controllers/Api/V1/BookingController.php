<?php

namespace App\Http\Controllers\Api\V1;

use App\Actions\ChangeBookingStatus;
use App\Actions\ScheduleBooking;
use App\Http\Controllers\Controller;
use App\Http\Requests\ListBookingsRequest;
use App\Http\Requests\StoreBookingRequest;
use App\Http\Requests\UpdateBookingRequest;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use App\Models\Service;
use App\Models\StaffMember;
use App\Models\User;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Gate;

class BookingController extends Controller
{
    public function index(ListBookingsRequest $request): AnonymousResourceCollection
    {
        $user = $request->user();

        $bookings = Booking::query()
            ->with(['service', 'staffMember', 'customer'])
            ->when(! $user->managesTenant(), fn ($q) => $q->where('customer_id', $user->id))
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->when($request->filled('staff_member_id'), fn ($q) => $q->where('staff_member_id', $request->integer('staff_member_id')))
            ->when($request->filled('from'), fn ($q) => $q->where('starts_at', '>=', Carbon::parse($request->string('from'))))
            ->when($request->filled('to'), fn ($q) => $q->where('starts_at', '<', Carbon::parse($request->string('to'))->endOfDay()))
            ->orderBy('starts_at')
            ->paginate($request->integer('per_page', 20));

        return BookingResource::collection($bookings);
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
        }
        if ($request->has('notes')) {
            $booking->update(['notes' => $request->input('notes')]);
        }

        return new BookingResource($booking->refresh()->load(['service', 'staffMember', 'customer']));
    }

    public function confirm(Booking $booking, ChangeBookingStatus $status): BookingResource
    {
        Gate::authorize('confirm', $booking);

        return new BookingResource($status->confirm($booking)->load(['service', 'staffMember', 'customer']));
    }

    public function cancel(Booking $booking, ChangeBookingStatus $status): BookingResource
    {
        Gate::authorize('cancel', $booking);

        return new BookingResource($status->cancel($booking)->load(['service', 'staffMember', 'customer']));
    }
}
