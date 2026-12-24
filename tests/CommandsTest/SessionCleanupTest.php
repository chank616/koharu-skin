<?php

namespace Tests;

use App\Providers\AppServiceProvider;
use Laravel\Octane\Events\TickReceived;
use Swoole\Http\Server;

class SessionCleanupTest extends TestCase
{
    public function testFileCleanupRespectsTheConfiguredLifetime(): void
    {
        $dir = sys_get_temp_dir().'/koharu-session-'.bin2hex(random_bytes(8));
        mkdir($dir);
        try {
            config(['session.driver' => 'file', 'session.files' => $dir, 'session.lifetime' => 10]);
            touch($dir.'/expired', time() - 660);
            touch($dir.'/active', time() - 540);

            $this->freezeTime();
            $this->bootWorker();
            $this->assertSame([0, 100], config('session.lottery'));
            $this->tick();
            $this->assertFileDoesNotExist($dir.'/expired');
            $this->assertFileExists($dir.'/active');

            touch($dir.'/next', time() - 660);
            $this->travel(299)->seconds();
            $this->tick();
            $this->assertFileExists($dir.'/next');
            $this->travel(1)->second();
            $this->tick();
            $this->assertFileDoesNotExist($dir.'/next');
        } finally {
            $this->travelBack();
            $this->app['files']->deleteDirectory($dir);
        }
    }

    public function testRedisDoesNotScheduleFileCleanup(): void
    {
        config(['session.driver' => 'redis']);
        $this->bootWorker();
        $this->tick();
        $this->assertFalse(app('octane.tickCache')->has('tick-session:prune-files'));
    }

    public function testFileCleanupFallsBackToTheLotteryWithoutTaskWorkers(): void
    {
        config(['session.driver' => 'file', 'session.lottery' => [2, 100]]);
        $this->bootWorker(0);
        $this->assertSame([2, 100], config('session.lottery'));
    }

    private function bootWorker(int $tasks = 1): void
    {
        $this->app->instance(Server::class, (object) ['setting' => ['task_worker_num' => $tasks]]);
        $this->app->getProvider(AppServiceProvider::class)->boot(request());
    }

    private function tick(): void
    {
        event(new TickReceived($this->app, $this->app));
    }
}
