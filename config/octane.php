<?php

use App\Services\Option;

$defaults = require base_path('vendor/laravel/octane/config/octane.php');
$listeners = $defaults['listeners'];
$listeners[Laravel\Octane\Events\RequestReceived::class][] = App\OctaneClientAddress::class;

return [
    'listeners' => $listeners,
    'server' => env('OCTANE_SERVER', 'swoole'),
    'flush' => [Option::class],
];
