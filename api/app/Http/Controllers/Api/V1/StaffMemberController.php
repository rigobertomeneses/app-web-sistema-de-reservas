<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StaffMemberRequest;
use App\Http\Resources\StaffMemberResource;
use App\Models\AuditLog;
use App\Models\StaffMember;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class StaffMemberController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = StaffMember::query()->orderBy('name');
        if (! $request->user()->managesTenant()) {
            $query->where('active', true);
        }

        return StaffMemberResource::collection($query->paginate(50));
    }

    public function store(StaffMemberRequest $request): StaffMemberResource
    {
        Gate::authorize('manage', StaffMember::class);
        $staff = StaffMember::create($request->validated());
        AuditLog::record($staff, 'staff.created');

        return new StaffMemberResource($staff);
    }

    public function update(StaffMemberRequest $request, StaffMember $staffMember): StaffMemberResource
    {
        Gate::authorize('manage', StaffMember::class);
        $staffMember->update($request->validated());
        AuditLog::record($staffMember, 'staff.updated', $staffMember->getChanges());

        return new StaffMemberResource($staffMember);
    }
}
