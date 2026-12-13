<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Picks the language of API messages (errors and validation) from Accept-Language. Only the supported locales are
 * accepted; anything else falls back to the configured default, so a client can never load an arbitrary locale.
 */
class SetLocale
{
    public const SUPPORTED = ['es', 'en'];

    public function handle(Request $request, Closure $next): Response
    {
        // getPreferredLanguage() answers the first supported locale when none matches, so match by hand: "de" must
        // fall back to the default, not to Spanish. "es-MX" counts as "es".
        foreach ($request->getLanguages() as $language) {
            $base = strtolower(substr($language, 0, 2));
            if (in_array($base, self::SUPPORTED, true)) {
                app()->setLocale($base);
                break;
            }
        }

        $response = $next($request);
        $response->headers->set('Content-Language', app()->getLocale());

        return $response;
    }
}
