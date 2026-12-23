<?php

namespace App\Providers;

use App\Services\PluginManager;
use App\Services\RequestFilter;
use Blessing\Filter;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\ServiceProvider;
use Laravel\Octane\Events\RequestReceived;

class PluginServiceProvider extends ServiceProvider
{
    public function register()
    {
        $this->app->singleton(PluginManager::class);
        $this->app->alias(PluginManager::class, 'plugins');
    }

    public function boot(PluginManager $plugins)
    {
        $plugins->boot();

        Event::listen(RequestReceived::class, static function (RequestReceived $event) {
            $app = $event->sandbox;
            $app->instance(Filter::class, new RequestFilter($app, $app->make(Filter::class)));
            $app->instance('events', clone $app['events']);
            Event::clearResolvedInstance('events');
        });
    }
}
