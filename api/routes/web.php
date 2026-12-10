<?php

use Illuminate\Support\Facades\Route;

// API-only application: the root answers with a pointer to the API instead of a page.
Route::get('/', fn () => response()->json(['name' => config('app.name'), 'api' => url('/api/v1'), 'health' => url('/up')]));
