<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * An expected business error with a stable machine-readable code. Rendered as {"message", "code"} with its status.
 */
class ApiException extends RuntimeException
{
    public function __construct(string $message, public readonly string $errorCode, public readonly int $status)
    {
        parent::__construct($message);
    }

    public static function tenantRequired(): self
    {
        return new self('The X-Tenant header is required.', 'tenant_required', 400);
    }

    public static function tenantNotFound(): self
    {
        return new self('Unknown tenant.', 'tenant_not_found', 404);
    }

    public static function wrongTenant(): self
    {
        return new self('This token does not belong to the requested tenant.', 'tenant_mismatch', 403);
    }

    public static function slotUnavailable(): self
    {
        return new self('The staff member already has a booking at that time.', 'slot_unavailable', 409);
    }

    public static function notCancellable(): self
    {
        return new self('This booking can no longer be changed.', 'booking_not_changeable', 409);
    }
}
