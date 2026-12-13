<?php

namespace App\Http\Requests;

use App\Enums\NotificationType;
use Illuminate\Foundation\Http\FormRequest;

class NotificationPreferencesRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        $rules = [];
        foreach (NotificationType::cases() as $type) {
            $rules[$type->value] = ['sometimes', 'array:push,in_app'];
            $rules["{$type->value}.push"] = ['sometimes', 'boolean'];
            $rules["{$type->value}.in_app"] = ['sometimes', 'boolean'];
        }

        return $rules;
    }
}
