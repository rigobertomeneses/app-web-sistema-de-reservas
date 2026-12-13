<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\NotificationPreferencesRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Which notices the user wants, per type and channel. Stored on the account, so every device follows them. */
class NotificationPreferenceController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        return response()->json(['data' => $request->user()->notificationPreferences()]);
    }

    public function update(NotificationPreferencesRequest $request): JsonResponse
    {
        $user = $request->user();
        $user->notification_preferences = array_replace_recursive($user->notificationPreferences(), $request->validated());
        $user->save();

        return response()->json(['data' => $user->notificationPreferences()]);
    }
}
