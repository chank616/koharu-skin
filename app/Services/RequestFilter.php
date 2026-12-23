<?php

namespace App\Services;

use Blessing\Filter;
use Illuminate\Contracts\Container\Container;

final class RequestFilter extends Filter
{
    public function __construct(Container $container, Filter $booted)
    {
        parent::__construct($container);

        // Keep plugin hooks registered at startup, but isolate mutable listener lists.
        foreach ($booted->listeners as $hook => $listeners) {
            $this->listeners[$hook] = clone $listeners;
        }
    }
}
