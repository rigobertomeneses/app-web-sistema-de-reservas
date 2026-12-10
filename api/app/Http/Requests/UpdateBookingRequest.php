<?php

namespace App\Http\Requests;

use App\Support\Tenancy\CurrentTenant;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateBookingRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'staff_member_id' => ['sometimes', 'integer', Rule::exists('staff_members', 'id')
                ->where('tenant_id', app(CurrentTenant::class)->id())->where('active', true)],
            'starts_at' => ['sometimes', 'date', 'after:now'],
            'notes' => ['sometimes', 'nullable', 'string', 'max:1000'],
        ];
    }
}
