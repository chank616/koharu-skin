<?php
namespace App;
use Laravel\Octane\Events\RequestReceived;
final class OctaneClientAddress
{
    public function handle(RequestReceived $event): void
    {
        // Whip reads the CLI superglobal rather than the Laravel request.
        $_SERVER['REMOTE_ADDR'] = $event->request->server('REMOTE_ADDR');
        $_SERVER['SERVER_PROTOCOL'] = $event->request->server('SERVER_PROTOCOL', 'HTTP/1.1');
    }
}
