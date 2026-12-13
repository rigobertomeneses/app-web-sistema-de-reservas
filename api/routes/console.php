<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('bookings:remind')->hourly()->withoutOverlapping();
Schedule::command('sanctum:prune-expired --hours=24')->daily();
