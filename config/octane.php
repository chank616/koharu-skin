<?php

use App\Services\Option;

return [
    'server' => env('OCTANE_SERVER', 'swoole'),
    'flush' => [Option::class],
];
