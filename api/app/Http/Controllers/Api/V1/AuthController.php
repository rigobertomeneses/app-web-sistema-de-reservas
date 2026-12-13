<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\TenantResource;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Support\Tenancy\CurrentTenant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(LoginRequest $request): JsonResponse
    {
        // The tenant scope is active here: the same email in another tenant is a different account.
        $user = User::query()->where('email', $request->string('email'))->first();

        if ($user === null || ! Hash::check($request->string('password'), $user->password)) {
            throw ValidationException::withMessages(['email' => __('auth.failed')]);
        }

        return $this->tokenResponse($user, $request->input('device_name', 'api'));
    }

    public function register(RegisterRequest $request): JsonResponse
    {
        $user = new User($request->only('name', 'email', 'password'));
        $user->role = Role::Customer;
        $user->save();

        return $this->tokenResponse($user, $request->input('device_name', 'api'), Response::HTTP_CREATED);
    }

    public function me(Request $request, CurrentTenant $current): UserResource
    {
        return (new UserResource($request->user()))->additional(['tenant' => new TenantResource($current->getOrFail())]);
    }

    public function logout(Request $request): Response
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->noContent();
    }

    private function tokenResponse(User $user, string $device, int $status = Response::HTTP_OK): JsonResponse
    {
        return response()->json([
            'token' => $user->createToken($device)->plainTextToken,
            'user' => new UserResource($user),
            'tenant' => new TenantResource(app(CurrentTenant::class)->getOrFail()),
        ], $status);
    }
}
