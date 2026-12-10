<?php

namespace App\Http\Middleware;

use App\Exceptions\ApiException;
use App\Models\Tenant;
use App\Support\Tenancy\CurrentTenant;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Resolves the tenant from the X-Tenant header. The tenant never comes from the body or a URL parameter, and there is
 * no silent default: a missing header is a 400 and an unknown slug a 404.
 */
class ResolveTenant
{
    public function __construct(private readonly CurrentTenant $current) {}

    public function handle(Request $request, Closure $next): Response
    {
        $slug = trim((string) $request->header('X-Tenant'));
        if ($slug === '') {
            throw ApiException::tenantRequired();
        }

        $tenant = Tenant::query()->where('slug', $slug)->where('active', true)->first();
        if ($tenant === null) {
            throw ApiException::tenantNotFound();
        }

        $this->current->set($tenant);

        return $next($request);
    }
}
