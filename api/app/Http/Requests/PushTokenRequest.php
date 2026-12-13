<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PushTokenRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            // Expo push tokens look like ExponentPushToken[xxxxxxxx].
            'token' => ['required', 'string', 'max:200', 'regex:/^Expo(nent)?PushToken\[[A-Za-z0-9_-]+\]$/'],
            'platform' => [$this->isMethod('DELETE') ? 'sometimes' : 'required', 'in:android,ios'],
            'locale' => ['sometimes', 'in:es,en'],
        ];
    }
}
