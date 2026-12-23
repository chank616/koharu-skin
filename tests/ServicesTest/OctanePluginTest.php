<?php

namespace Tests;

use App\Services\Hook;
use Blessing\Filter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Event;
use Laravel\Octane\CurrentApplication;
use Laravel\Octane\Events\RequestReceived;

class OctanePluginTest extends TestCase
{
    public function testRequestHooksDoNotLeakIntoTheNextRequest(): void
    {
        Hook::addScriptFileToPage('/boot.js');
        $worker = $this->app;

        try {
            foreach (['first', 'second'] as $name) {
                $sandbox = clone $worker;
                CurrentApplication::set($sandbox);
                $request = Request::create('/auth/login');
                $sandbox->instance('request', $request);
                event(new RequestReceived($worker, $sandbox, $request));

                Hook::addScriptFileToPage("/$name.js");
                Event::listen('plugin.probe', fn () => $name);

                $scripts = resolve(Filter::class)->apply('scripts', []);
                $this->assertSame(['/boot.js', "/$name.js"], array_column($scripts, 'src'));
                $this->assertSame([$name], event('plugin.probe'));
            }
        } finally {
            CurrentApplication::set($worker);
        }
    }
}
