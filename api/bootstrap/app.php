<?php

use App\Exceptions\ApiException;
use App\Http\Middleware\EnsureUserBelongsToTenant;
use App\Http\Middleware\ResolveTenant;
use App\Http\Middleware\SetLocale;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Language first, so even the tenant errors come back in the client's language.
        $middleware->prependToGroup('api', SetLocale::class);

        $middleware->alias([
            'tenant' => ResolveTenant::class,
            'tenant.user' => EnsureUserBelongsToTenant::class,
        ]);

        // Route model binding ({booking}) must run AFTER the tenant is resolved and the token is checked against it.
        // Otherwise the model is loaded without the tenant scope and another tenant's record could reach the policy.
        $middleware->prependToPriorityList(SubstituteBindings::class, ResolveTenant::class);
        $middleware->prependToPriorityList(SubstituteBindings::class, EnsureUserBelongsToTenant::class);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(fn (Request $request) => $request->is('api/*'));

        // One error shape for every client: {"message", "code", "errors"?}. Internal messages never leave the API.
        $exceptions->render(fn (ApiException $e) => response()->json(
            ['message' => $e->getMessage(), 'code' => $e->errorCode], $e->status));

        $exceptions->render(fn (ValidationException $e, Request $request) => $request->is('api/*')
            ? response()->json(['message' => $e->getMessage(), 'code' => 'validation_failed', 'errors' => $e->errors()], 422)
            : null);

        $exceptions->render(fn (AuthenticationException $e, Request $request) => $request->is('api/*')
            ? response()->json(['message' => __('api.unauthenticated'), 'code' => 'unauthenticated'], 401)
            : null);

        $exceptions->render(fn (AuthorizationException $e, Request $request) => $request->is('api/*')
            ? response()->json(['message' => __('api.forbidden'), 'code' => 'forbidden'], 403)
            : null);

        $exceptions->render(function (NotFoundHttpException $e, Request $request) {
            if (! $request->is('api/*')) {
                return null;
            }

            return response()->json(['message' => __('api.not_found'), 'code' => 'not_found'], 404);
        });

        $exceptions->render(function (HttpExceptionInterface $e, Request $request) {
            if (! $request->is('api/*')) {
                return null;
            }

            // abort(403) in a controller keeps the same shape as a policy denial.
            return match ($e->getStatusCode()) {
                403 => response()->json(['message' => __('api.forbidden'), 'code' => 'forbidden'], 403),
                429 => response()->json(['message' => __('api.rate_limited'), 'code' => 'rate_limited'], 429),
                default => null,
            };
        });

        $exceptions->dontReport(ApiException::class);
        $exceptions->dontReport(ModelNotFoundException::class);
    })->create();
