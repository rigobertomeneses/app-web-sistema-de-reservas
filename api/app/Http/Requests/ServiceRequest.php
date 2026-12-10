<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ServiceRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        $required = $this->isMethod('POST') ? 'required' : 'sometimes';

        return [
            'name' => [$required, 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:2000'],
            'duration_minutes' => [$required, 'integer', 'min:5', 'max:480'],
            'price_cents' => [$required, 'integer', 'min:0', 'max:10000000'],
            'active' => ['sometimes', 'boolean'],
        ];
    }
}
