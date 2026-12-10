<?php

namespace App\Http\Middleware;

use App\Exceptions\ApiException;
use App\Support\Tenancy\CurrentTenant;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** A token issued for one tenant is useless with another tenant's header. */
class EnsureUserBelongsToTenant
{
    public function __construct(private readonly CurrentTenant $current) {}

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if ($user === null || $user->tenant_id !== $this->current->id()) {
            throw ApiException::wrongTenant();
        }

        return $next($request);
    }
}
