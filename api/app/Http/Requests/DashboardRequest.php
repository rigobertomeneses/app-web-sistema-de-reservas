<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class DashboardRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return ['date' => ['sometimes', 'date_format:Y-m-d']];
    }
}
