<?php

namespace App\Enums;

/** What a notice is about. Each type has its own on/off switch per channel in the user's preferences. */
enum NotificationType: string
{
    case Confirmations = 'confirmations';
    case Reminders = 'reminders';
    case Changes = 'changes';
    case News = 'news';

    /** @return array<string, array{push: bool, in_app: bool}> */
    public static function defaults(): array
    {
        return [
            self::Confirmations->value => ['push' => true, 'in_app' => true],
            self::Reminders->value => ['push' => true, 'in_app' => true],
            self::Changes->value => ['push' => true, 'in_app' => true],
            self::News->value => ['push' => false, 'in_app' => false],
        ];
    }
}
