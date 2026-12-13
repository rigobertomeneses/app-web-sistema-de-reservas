<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\PushTokenRequest;
use App\Models\PushToken;
use Illuminate\Http\Response;

/** Registers the device of the signed-in user for push notices, or forgets it (on sign-out or when push is turned off). */
class PushTokenController extends Controller
{
    public function store(PushTokenRequest $request): Response
    {
        // The token identifies the device: if another account used this phone before, the device moves to this user.
        $token = PushToken::query()->firstOrNew(['token' => $request->string('token')->value()]);
        $token->user()->associate($request->user());
        $token->platform = $request->string('platform')->value();
        $token->locale = $request->string('locale', 'es')->value();
        $token->save();

        return response()->noContent();
    }

    public function destroy(PushTokenRequest $request): Response
    {
        $request->user()->pushTokens()->where('token', $request->string('token')->value())->delete();

        return response()->noContent();
    }
}
