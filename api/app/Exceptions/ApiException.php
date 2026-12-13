<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * An expected business error with a stable machine-readable code. Rendered as {"message", "code"} with its status;
 * the message follows the request's language (lang/{es,en}/api.php), the code never changes.
 */
class ApiException extends RuntimeException
{
    public function __construct(string $message, public readonly string $errorCode, public readonly int $status)
    {
        parent::__construct($message);
    }

    public static function tenantRequired(): self
    {
        return new self(__('api.tenant_required'), 'tenant_required', 400);
    }

    public static function tenantNotFound(): self
    {
        return new self(__('api.tenant_not_found'), 'tenant_not_found', 404);
    }

    public static function wrongTenant(): self
    {
        return new self(__('api.tenant_mismatch'), 'tenant_mismatch', 403);
    }

    public static function slotUnavailable(): self
    {
        return new self(__('api.slot_unavailable'), 'slot_unavailable', 409);
    }

    public static function notCancellable(): self
    {
        return new self(__('api.booking_not_changeable'), 'booking_not_changeable', 409);
    }
}
