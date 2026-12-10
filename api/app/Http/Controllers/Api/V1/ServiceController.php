<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ServiceRequest;
use App\Http\Resources\ServiceResource;
use App\Models\AuditLog;
use App\Models\Service;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class ServiceController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Service::query()->orderBy('name');
        // Customers only see what they can book.
        if (! $request->user()->managesTenant()) {
            $query->where('active', true);
        }

        return ServiceResource::collection($query->paginate(50));
    }

    public function store(ServiceRequest $request): ServiceResource
    {
        Gate::authorize('manage', Service::class);
        $service = Service::create($request->validated());
        AuditLog::record($service, 'service.created');

        return new ServiceResource($service);
    }

    public function show(Service $service): ServiceResource
    {
        return new ServiceResource($service);
    }

    public function update(ServiceRequest $request, Service $service): ServiceResource
    {
        Gate::authorize('manage', Service::class);
        $service->update($request->validated());
        AuditLog::record($service, 'service.updated', $service->getChanges());

        return new ServiceResource($service);
    }
}
