<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Support\Arr;

class DetectLanguagePrefer
{
    public function handle(Request $request, \Closure $next)
    {
        $locale = $request->input('lang')
            ?? $request->cookie('locale')
            ?? $request->getPreferredLanguage();
        if (
            ($info = Arr::get(config('locales'), $locale)) &&
            ($alias = Arr::get($info, 'alias'))
        ) {
            $locale = $alias;
        }
        $locale ?? app()->getLocale();
        if (!Arr::has(config('locales'), $locale)) {
            $locale = config('app.fallback_locale');
        }

        app()->setLocale($locale);

        $response = $next($request);
        $response->headers->setCookie(cookie('locale', $locale, 120));

        return $response;
    }
}
