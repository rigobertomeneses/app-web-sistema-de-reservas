<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/** Customers of the business, for the staff to book on their behalf. Searchable by name or email. */
class CustomerController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        abort_unless($request->user()->managesTenant(), 403);
        $request->validate(['search' => ['sometimes', 'string', 'max:100']]);
        $search = trim($request->string('search')->value());

        $customers = User::query()
            ->where('role', Role::Customer)
            ->when($search !== '', fn ($q) => $q->where(fn ($w) => $w
                ->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")))
            ->orderBy('name')
            ->paginate(20);

        return UserResource::collection($customers);
    }
}
