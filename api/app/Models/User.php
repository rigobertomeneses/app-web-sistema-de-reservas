<?php

namespace App\Models;

use App\Enums\NotificationType;
use App\Enums\Role;
use App\Support\Tenancy\BelongsToTenant;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

/**
 * @property int $id
 * @property int $tenant_id
 * @property string $name
 * @property string $email
 * @property Role $role
 * @property array<string, array{push?: bool, in_app?: bool}>|null $notification_preferences
 */
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use BelongsToTenant, HasApiTokens, HasFactory, Notifiable;

    // role and tenant_id are not fillable: they are set explicitly, never from request input.
    protected $fillable = ['name', 'email', 'password'];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return ['password' => 'hashed', 'role' => Role::class, 'notification_preferences' => 'array'];
    }

    public function isOwner(): bool
    {
        return $this->role === Role::Owner;
    }

    public function managesTenant(): bool
    {
        return $this->role->managesTenant();
    }

    /** @return HasMany<PushToken, $this> */
    public function pushTokens(): HasMany
    {
        return $this->hasMany(PushToken::class);
    }

    /**
     * The user's choices merged over the defaults, so a new type or channel starts with its default.
     *
     * @return array<string, array{push: bool, in_app: bool}>
     */
    public function notificationPreferences(): array
    {
        $saved = $this->notification_preferences ?? [];
        $result = [];
        foreach (NotificationType::defaults() as $type => $channels) {
            $result[$type] = [
                'push' => (bool) ($saved[$type]['push'] ?? $channels['push']),
                'in_app' => (bool) ($saved[$type]['in_app'] ?? $channels['in_app']),
            ];
        }

        return $result;
    }

    /** @param 'push'|'in_app' $channel */
    public function wantsNotification(NotificationType $type, string $channel): bool
    {
        return $this->notificationPreferences()[$type->value][$channel];
    }
}
