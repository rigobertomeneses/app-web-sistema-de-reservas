<?php

namespace App\Http\Requests;

use App\Support\Tenancy\CurrentTenant;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBookingRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        $tenantId = app(CurrentTenant::class)->id();

        // exists rules are scoped to the tenant: an id from another tenant is a validation error, not a leak.
        return [
            'service_id' => ['required', 'integer',
                Rule::exists('services', 'id')->where('tenant_id', $tenantId)->where('active', true)],
            'staff_member_id' => ['required', 'integer',
                Rule::exists('staff_members', 'id')->where('tenant_id', $tenantId)->where('active', true)],
            'starts_at' => ['required', 'date', 'after:now'],
            'customer_id' => ['sometimes', 'integer',
                Rule::exists('users', 'id')->where('tenant_id', $tenantId)->where('role', 'customer')],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
